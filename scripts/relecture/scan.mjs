// Automatic sweep of the site, for the site review (relecteur-site agent).
//
// 1. Reads every HTML file of site/: broken links, titles, descriptions, icons.
// 2. Opens a sample of every kind of page (library for each profile, Palworld, 404, and for each
//    course one page per kind of route and one exercise per type) on several screens and themes,
//    and runs the checks of checks.mjs, axe-core, timing, and a capture of each.
// 3. Writes .relecture/<date>/scan/resultats.json and resume.md, grouped by problem.
//
//   node scripts/relecture/scan.mjs [--cours admin,contrats] [--ecrans telephone,ordinateur]
//                                   [--themes sombre,clair] [--rapide] [--sans-axe]

import { execSync } from "node:child_process"
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { join, relative } from "node:path"
import { COURSES, closeAll, openSite, outputDir, SCREENS, today } from "./browser.mjs"
import { resolvePath, SITE } from "./server.mjs"

const args = process.argv.slice(2)
const option = (name, fallback) => {
	const index = args.indexOf(`--${name}`)
	return index === -1 ? fallback : args[index + 1].split(",")
}
const quick = args.includes("--rapide")
const withAxe = !args.includes("--sans-axe")
const courses = option("cours", COURSES)
const screens = option("ecrans", quick ? ["telephone", "ordinateur"] : ["telephone", "tablette", "ordinateur"])
const themes = option("themes", quick ? ["sombre"] : ["sombre", "clair"])
for (const screen of screens) if (!SCREENS[screen]) throw new Error(`Écran inconnu : ${screen}`)

// The dark theme on every screen; the light one on the first and last screens only.
const combos = screens.flatMap((screen, i) =>
	themes.filter((theme, t) => t === 0 || i === 0 || i === screens.length - 1).map((theme) => ({ screen, theme }))
)
const started = Date.now()
const out = outputDir("scan")
const log = (...parts) => console.log(`[${Math.round((Date.now() - started) / 1000)} s]`, ...parts)

/* 1. Static pass over every HTML file */

function htmlFiles(dir) {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name)
		if (entry.isDirectory()) return entry.name === "_next" ? [] : htmlFiles(path)
		return entry.name.endsWith(".html") ? [path] : []
	})
}

const attr = (html, pattern) => html.match(pattern)?.[1] ?? null
const files = htmlFiles(SITE)
const statics = { pages: 0, noTitle: [], noDescription: [], noIcon: [], noLang: [], titles: new Map(), broken: new Map() }
const resolved = new Map()

for (const file of files) {
	const html = readFileSync(file, "utf8")
	const url = `/${relative(SITE, file).replace(/index\.html$/, "")}`
	statics.pages++
	const title = attr(html, /<title[^>]*>([^<]*)<\/title>/i)
	if (!title) statics.noTitle.push(url)
	else statics.titles.set(title, [...(statics.titles.get(title) ?? []), url])
	if (!/<meta[^>]+name="description"/i.test(html)) statics.noDescription.push(url)
	if (!/<link[^>]+rel="[^"]*icon[^"]*"/i.test(html)) statics.noIcon.push(url)
	if (!/<html[^>]+lang="[^"]+"/i.test(html)) statics.noLang.push(url)

	for (const [, link] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
		if (/^(https?:|mailto:|tel:|data:|javascript:|#|blob:)/i.test(link) && !link.startsWith("https://clemino.github.io")) continue
		const target = new URL(link.replace("https://clemino.github.io", ""), `http://site${url}`)
		if (!resolved.has(target.pathname)) {
			let found = resolvePath(target.pathname)
			if (found.status === 301) found = resolvePath(found.location)
			resolved.set(target.pathname, found.status === 200)
		}
		if (!resolved.get(target.pathname)) statics.broken.set(target.pathname, [...(statics.broken.get(target.pathname) ?? []), url])
	}
}
log(`${statics.pages} pages HTML lues, ${statics.broken.size} adresses cassées`)

/* 2. Which pages to open */

const STATIC_SEGMENTS = new Set(["modules", "chapter", "theory", "exercises", "gate", "run", "result", "exam", "review", "concept", "stats", "settings"])

function coursePages(course) {
	const root = join(SITE, course)
	const byPattern = new Map()
	for (const file of htmlFiles(root)) {
		const path = relative(root, file).replace(/index\.html$/, "").replace(/\.html$/, "/")
		if (/^(404|_not-found)\b/.test(path)) continue
		const pattern = `/${path.split("/").filter(Boolean).map((s) => (STATIC_SEGMENTS.has(s) ? s : "*")).join("/")}`
		byPattern.set(pattern, [...(byPattern.get(pattern) ?? []), `/${course}/${path}`])
	}
	const pages = []
	for (const [pattern, paths] of byPattern) {
		paths.sort()
		if (pattern.endsWith("/exercises/*")) {
			// One exercise of each type.
			const seen = new Set()
			for (const path of paths) {
				const payload = readFileSync(join(SITE, path, "index.txt"), "utf8")
				const type = payload.match(/"type":"([A-Z_]+)"/)?.[1] ?? "?"
				if (seen.has(type)) continue
				seen.add(type)
				pages.push({ course, pattern: `${pattern} (${type})`, path })
			}
		} else if (pattern.endsWith("/theory/*")) {
			// The first section, and the longest one.
			const size = (path) => statSync(join(SITE, path, "index.html")).size
			const longest = paths.reduce((a, b) => (size(b) > size(a) ? b : a))
			pages.push({ course, pattern, path: paths[0] })
			if (!quick && longest !== paths[0]) pages.push({ course, pattern: `${pattern} (la plus longue)`, path: longest })
		} else if (pattern === "/modules/*" && !quick) {
			pages.push({ course, pattern, path: paths[0] })
			if (paths.length > 1) pages.push({ course, pattern: `${pattern} (dernier)`, path: paths.at(-1) })
		} else pages.push({ course, pattern, path: paths[0] })
	}
	return pages
}

const libraryPages = [
	...["visiteur", "nouveau", "eleve", "admin"].map((profile) => ({ course: "bibliothèque", pattern: `/cours/ (${profile})`, path: "/cours/", profile })),
	{ course: "accueil", pattern: "/", path: "/", profile: "visiteur" },
	{ course: "palworld", pattern: "/palworld/", path: "/palworld/", profile: "visiteur" },
	{ course: "404", pattern: "adresse inconnue", path: "/nexiste-pas/", profile: "visiteur" },
	{ course: "404", pattern: "adresse inconnue dans un cours", path: `/${courses[0]}/nexiste-pas/`, profile: "admin" },
]
const pages = [...libraryPages, ...courses.flatMap(coursePages)]
log(`${pages.length} pages à ouvrir × ${combos.length} combinaisons (${combos.map((c) => `${c.screen}-${c.theme}`).join(", ")})`)

/* 3. Opening them */

const results = []

async function sweep({ screen, theme }, axe, timing) {
	const sites = new Map()
	const siteFor = async (profile) => {
		// The administrator opens the courses, with every module validated so that no page is locked.
		if (!sites.has(profile)) sites.set(profile, await openSite({ profile, screen, theme, unlockAll: profile === "admin" }))
		return sites.get(profile)
	}
	for (const entry of pages) {
		const site = await siteFor(entry.profile ?? "admin")
		const before = site.problems()
		const counts = Object.fromEntries(Object.entries(before).map(([key, list]) => [key, list.length]))
		const record = { ...entry, screen, theme }
		const pageStart = Date.now()
		try {
			const response = await site.go(entry.path)
			record.status = response?.status() ?? null
			record.finalUrl = site.page.url().replace(site.origin, "")
			record.checks = await site.check()
			if (timing) record.timing = await site.timing()
			if (axe) record.axe = await site.axe()
			const name = `${screen}-${theme}-${entry.course}-${entry.pattern}`.replace(/[^\w-]+/g, "-").replace(/-+/g, "-")
			record.capture = relative(out, await site.shot(`scan/${name}`))
		} catch (error) {
			record.error = String(error.message).split("\n")[0]
		}
		record.ms = Date.now() - pageStart
		if (record.ms > 6000) log(`lent : ${entry.path} (${screen}-${theme}) en ${record.ms} ms`)
		const after = site.problems()
		record.problems = Object.fromEntries(Object.entries(after).map(([key, list]) => [key, list.slice(counts[key])]).filter(([, list]) => list.length))
		results.push(record)
	}
	for (const site of sites.values()) await site.close()
	log(`${screen}-${theme} terminé`)
}

// Combinations run side by side. axe runs on the first screen and on the computer, timing once.
const timed = combos.find((c) => c.screen === "ordinateur" && c.theme === themes[0]) ?? combos[0]
await Promise.all(
	combos.map((combo, i) => sweep(combo, withAxe && combo.theme === themes[0] && (i === 0 || combo.screen === "ordinateur"), combo === timed))
)
await closeAll()

/* 4. Results */

writeFileSync(join(out, "resultats.json"), JSON.stringify({ statics: { ...statics, titles: [...statics.titles], broken: [...statics.broken] }, results }, null, "\t"))

const where = (r) => `${r.path} (${r.screen}, ${r.theme})`
function group(items) {
	const groups = new Map()
	for (const { key, record, detail } of items) {
		if (!groups.has(key)) groups.set(key, { key, count: 0, records: [], details: new Set() })
		const g = groups.get(key)
		g.count++
		if (g.records.length < 4) g.records.push(record)
		if (detail && g.details.size < 3) g.details.add(detail)
	}
	return [...groups.values()].sort((a, b) => b.count - a.count)
}
const section = (title, groups, limit = 25) => {
	const lines = [`## ${title}`, ""]
	if (!groups.length) return [...lines, "Rien relevé.", ""]
	for (const g of groups.slice(0, limit)) {
		lines.push(`- **${g.key}** — ${g.count} fois, par exemple ${g.records.map(where).join(" ; ")}`)
		for (const detail of g.details) lines.push(`  - ${detail}`)
	}
	if (groups.length > limit) lines.push(`- … et ${groups.length - limit} autres : voir resultats.json`)
	return [...lines, ""]
}
const each = (pick) => results.flatMap((record) => (pick(record) ?? []).map((item) => ({ ...item, record })))

let commit = ""
try {
	commit = execSync("git log -1 --format='%h %s'", { encoding: "utf8" }).trim()
} catch {}
const duplicated = [...statics.titles].filter(([, urls]) => urls.length > 5).sort((a, b) => b[1].length - a[1].length)
const slow = results.filter((r) => r.timing).sort((a, b) => b.timing.load - a.timing.load).slice(0, 8)
const shifting = results.filter((r) => r.timing?.cls > 0.1)
const unsupported = new Set(results.flatMap((r) => (r.problems.supabaseUnsupported ?? []).map((e) => `${e.method} ${e.path.split("?")[0]}`)))
const blocked = new Set(results.flatMap((r) => (r.problems.blocked ?? []).map((u) => new URL(u).host)))

const failed = results.filter((r) => r.error || (r.status && r.status >= 400 && !r.course.startsWith("404")))
// A quiz or exam page without a run in progress sends back to its start page: expected.
const expected = (r) => /\/(run|result)\/$/.test(r.path) && r.path.startsWith(r.finalUrl)
const redirected = results.filter((r) => r.finalUrl && r.finalUrl !== r.path && !expected(r))

const summary = [
	`# Balayage automatique du ${new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }).replace(/^1 /, "1er ")}`,
	"",
	`Version du site : \`${commit}\`. ${statics.pages} pages HTML lues ; ${pages.length} pages ouvertes sur ${combos.length} combinaisons d'écran et de thème, soit ${results.length} ouvertures, en ${Math.round((Date.now() - started) / 1000)} s. Captures dans \`.relecture/${today()}/captures/scan/\`, détail dans \`resultats.json\`. Les cours sont ouverts en administrateur, tous les modules validés : aucune page n'y est verrouillée.`,
	"",
	"Ce relevé est automatique : chaque point est une piste à vérifier à l'œil, pas un problème confirmé.",
	"",
	"## Pages qui ne s'ouvrent pas",
	"",
	...(failed.length ? failed.map((r) => `- ${where(r)} : ${r.error ?? `statut ${r.status}`}`) : ["Aucune."]),
	...(redirected.length ? ["", "Renvois inattendus :", ...new Set(redirected.map((r) => `- ${r.path} → ${r.finalUrl} (profil ${r.profile ?? "admin"})`))] : []),
	"",
	"Les pages d'un quiz ou d'un examen en cours (`run/`, `result/`) renvoient à leur page de départ quand rien n'est en cours : c'est attendu, et elles ne sont pas listées.",
	"",
	"## Liens cassés",
	"",
	...([...statics.broken].slice(0, 30).map(([target, from]) => `- \`${target}\` : ${from.length} page(s), dont ${from.slice(0, 2).join(", ")}`) ),
	...(statics.broken.size ? [] : ["Aucun."]),
	"",
	...section("Erreurs JavaScript", group(each((r) => r.problems.pageErrors?.map((e) => ({ key: e.message.slice(0, 140) }))))),
	// Files not found are listed in the next section, and requests blocked by the review are not the site's fault.
	...section("Messages d'erreur de la console", group(each((r) => r.problems.console?.filter((e) => !/Failed to load resource: the server responded|ERR_BLOCKED_BY_CLIENT/.test(e.text)).map((e) => ({ key: `${e.type} : ${e.text.slice(0, 140)}` }))))),
	...section("Fichiers du site introuvables (404) ou en erreur", group(each((r) => r.problems.httpErrors?.map((e) => ({ key: `${e.status} ${new URL(e.url).pathname.replace(/^(\/[^/]+\/).*(__next\.[^/]*)$/, "$1…/$2")}` }))))),
	...section("Fenêtres du navigateur (alert, confirm)", group(each((r) => r.problems.dialogs?.map((d) => ({ key: `${d.type} : ${d.message.slice(0, 120)}` }))))),
	...section("Page plus large que l'écran", group(each((r) => r.checks?.overflow.map((o) => ({ key: `${r.screen} : page de ${o.pageWidth} px pour ${o.screenWidth} px`, detail: o.elements.map((e) => `${e.element} (bord droit à ${e.right} px)`).join(" ; ") }))))),
	...section("Texte coupé", group(each((r) => r.checks?.clipped.map((c) => ({ key: `${c.element}`, detail: `texte complet : « ${c.full} » dans ${c.box} px` }))))),
	...section("Cibles trop petites", group(each((r) => r.checks?.smallTargets.map((t) => ({ key: `${t.element} : ${t.size} px, ${t.rule}` }))))),
	...section("Éléments cachés sous un autre", group(each((r) => r.checks?.covered.map((c) => ({ key: `${c.element} sous ${c.coveredBy}` }))))),
	...section("Boutons et liens sans nom", group(each((r) => r.checks?.unnamed.map((u) => ({ key: u.element, detail: `\`${u.html.replace(/`/g, "'")}\`` }))))),
	...section("Images cassées", group(each((r) => r.checks?.brokenImages.map((i) => ({ key: i.src }))))),
	...section("Texte de moins de 12 px", group(each((r) => r.checks?.tinyText.map((t) => ({ key: `${t.element} : ${t.fontSize} px` }))))),
	...section("Champs de moins de 16 px sur écran tactile (zoom automatique sur iPhone)", group(each((r) => r.checks?.smallInputs.map((t) => ({ key: `${t.element} : ${t.fontSize} px` }))))),
	...section("Mots à vérifier", group(each((r) => r.checks?.words.map((w) => ({ key: `${w.why} : « ${w.match} »`, detail: `… ${w.context} …` })))), 40),
	...section("Accessibilité (axe-core)", group(each((r) => (Array.isArray(r.axe) ? r.axe : []).map((v) => ({ key: `${v.impact} · ${v.id} : ${v.help}`, detail: v.examples.map((e) => `\`${e.target}\``).join(", ") }))))),
	"## Titres d'onglet, descriptions et icônes",
	"",
	`- Sans titre : ${statics.noTitle.length} page(s). Sans \`<meta name="description">\` : ${statics.noDescription.length}. Sans icône d'onglet déclarée : ${statics.noIcon.length}. Sans langue : ${statics.noLang.length}.`,
	...duplicated.slice(0, 10).map(([title, urls]) => `- « ${title} » : ${urls.length} pages portent ce titre`),
	"",
	"## Vitesse et stabilité",
	"",
	...slow.map((r) => `- ${where(r)} : chargée en ${r.timing.load} ms, ${r.timing.kilobytes} ko, ${r.timing.requests} requêtes, LCP ${r.timing.lcp} ms, CLS ${r.timing.cls}`),
	...(shifting.length ? ["", "La mise en page bouge pendant le chargement (CLS au-dessus de 0,1) :", ...shifting.map((r) => `- ${where(r)} : ${r.timing.cls}`)] : []),
	"",
	"## Limites de ce balayage",
	"",
	"- Le site est servi depuis le dossier `site/` de cette copie du dépôt, comme le ferait GitHub Pages ; Supabase est simulé (`supabase-mock.mjs`) : rien n'atteint la vraie base.",
	`- Requêtes extérieures bloquées : ${blocked.size ? [...blocked].join(", ") : "aucune"}. Sur le vrai site elles aboutissent : ne pas les relever comme des pannes.`,
	`- Appels à Supabase que la simulation ne sait pas traiter : ${unsupported.size ? [...unsupported].join(", ") : "aucun"}. Leurs erreurs viennent de la simulation, pas du site.`,
	"",
]

writeFileSync(join(out, "resume.md"), summary.join("\n"))
log(`Résumé : ${join(out, "resume.md")}`)
