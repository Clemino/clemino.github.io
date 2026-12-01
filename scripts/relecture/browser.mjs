// Drives the site in Chromium for the site review (relecteur-site agent).
//
// openSite() serves site/ locally (server.mjs), opens a browser shaped like a phone, a tablet or
// a computer, signs in as one of the PROFILES of supabase-mock.mjs, and answers every Supabase
// request from the simulated database. All other outside requests are blocked and listed.
// journey() counts what a task costs: clicks, typing, scrolling, page changes, waiting.
//
//   import { openSite } from "./scripts/relecture/browser.mjs"
//   const site = await openSite({ profile: "eleve", screen: "telephone" })
//   await site.go("/cours/")
//   const task = site.journey("Reprendre Droit administratif depuis la bibliothèque")
//   await task.click(site.page.getByRole("link", { name: /Ouvrir/ }).first())
//   console.log(task.summary(), site.problems())
//   await site.close()

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"
import { pageChecks, WORDS } from "./checks.mjs"
import { ROOT, SITE, startServer } from "./server.mjs"
import { PROFILES, SESSION_KEY, SUPABASE_HOST, answerSupabase, createDatabase, libraryCourses, storedSession } from "./supabase-mock.mjs"

const require = createRequire(import.meta.url)

function loadPlaywright() {
	try {
		return require("playwright")
	} catch {
		throw new Error(
			"Playwright est introuvable. Dans claude.ai/code, il est déjà installé : ne pas le réinstaller. Sur le PC : `npm install -g playwright` puis `npx playwright install chromium`."
		)
	}
}

/** Screens to test. Sizes in CSS pixels; touch screens behave like a phone or a tablet. */
export const SCREENS = {
	"telephone-petit": { width: 320, height: 568, touch: true },
	telephone: { width: 390, height: 844, touch: true },
	"telephone-paysage": { width: 844, height: 390, touch: true },
	tablette: { width: 768, height: 1024, touch: true },
	"tablette-paysage": { width: 1024, height: 768, touch: true },
	portable: { width: 1280, height: 800, touch: false },
	ordinateur: { width: 1440, height: 900, touch: false },
	"grand-ecran": { width: 1920, height: 1080, touch: false },
	// Zoom at 200 % on a laptop: the CSS width halves.
	"zoom-200": { width: 640, height: 400, touch: false, scale: 2 },
}

export const THEMES = { sombre: "dark", clair: "light", systeme: null }

export const COURSES = libraryCourses(SITE)

// Started once and shared by every context. Kept as promises: contexts opened side by side
// must not each start their own server or browser, which would never be closed.
let shared = null
let browser = null

async function serve() {
	shared ??= startServer()
	return (await shared).origin
}

/** Today, for folder names: 2026-12-01. */
export const today = () => new Date().toISOString().slice(0, 10)

/** Where captures and results go: .relecture/<date>/ at the root of the repository, ignored by git. */
export function outputDir(...parts) {
	const dir = join(ROOT, ".relecture", today(), ...parts)
	mkdirSync(dir, { recursive: true })
	return dir
}

const folders = (dir) => {
	try {
		return readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name)
	} catch {
		return []
	}
}

/**
 * Progress where every module is skipped, as with « Sauter ce module » (skipModule in
 * moteur/lib/actions/progression.ts): every section read, every exercise passed, every gate
 * passed, so that every page of the course opens. Same format as moteur/lib/store.ts.
 * Ids come from the published pages: a section is "<chapter>/<section>", an exercise its folder.
 */
export function unlockedProgress(course) {
	const dir = join(SITE, course, "modules")
	const modules = folders(dir)
	const at = new Date().toISOString()
	const sections = []
	const exercises = []
	for (const moduleSlug of modules)
		for (const chapter of folders(join(dir, moduleSlug, "chapter"))) {
			for (const section of folders(join(dir, moduleSlug, "chapter", chapter, "theory"))) sections.push(`${chapter}/${section}`)
			exercises.push(...folders(join(dir, moduleSlug, "chapter", chapter, "exercises")))
		}
	return {
		state: {
			attempts: exercises.map((exerciseId) => ({ exerciseId, score: 1, passed: true, source: "SKIP", createdAt: at })),
			sectionsRead: Object.fromEntries(sections.map((id) => [id, at])),
			gateRuns: modules.map((moduleSlug, i) => ({ id: `relecture-${i}`, moduleSlug, startedAt: at, endedAt: at, score: null, passed: true })),
			examRuns: [],
			mastery: {},
		},
		version: 1,
	}
}

/**
 * Opens the site in a new browser context.
 * - profile: "visiteur", "nouveau", "eleve" or "admin" (see supabase-mock.mjs)
 * - screen: a key of SCREENS; theme: "sombre", "clair" or "systeme" (systemTheme: "dark" | "light")
 * - reducedMotion: true to ask for fewer animations
 * - faults, latency: Supabase faults to inject (see answerSupabase); slow: delay for the site's own files, in ms
 * - storage: extra localStorage entries; stateFile: a file saved earlier with site.saveState()
 * - cpuSlowdown: 4 or 6 to compute like an entry-level phone
 * - unlockAll: every module of every course validated, so that every page opens (see unlockedProgress)
 * - db: the database of another context, to share it (newDevice does this)
 */
export async function openSite(options = {}) {
	const { profile = "eleve", screen = "ordinateur", theme = "sombre", systemTheme = "dark", reducedMotion = false } = options
	const size = SCREENS[screen]
	if (!size) throw new Error(`Écran inconnu : ${screen}. Écrans : ${Object.keys(SCREENS).join(", ")}`)
	if (!(profile in PROFILES)) throw new Error(`Profil inconnu : ${profile}. Profils : ${Object.keys(PROFILES).join(", ")}`)
	if (!(theme in THEMES)) throw new Error(`Thème inconnu : ${theme}. Thèmes : ${Object.keys(THEMES).join(", ")}`)
	const origin = await serve()
	browser ??= loadPlaywright().chromium.launch()
	const chromium = await browser

	const state = {
		db: options.db ?? createDatabase(COURSES),
		signInAs: PROFILES[profile].signInAs ?? profile,
		faults: { ...(options.faults ?? {}) },
		latency: options.latency ?? 0,
		log: [],
	}
	const problems = { console: [], pageErrors: [], failedRequests: [], httpErrors: [], blocked: [], dialogs: [], popups: [] }

	let storageState
	if (options.stateFile) {
		// The local server changes port from one run to the next: the saved storage moves with it.
		const saved = JSON.parse(readFileSync(options.stateFile, "utf8"))
		storageState = { cookies: [], origins: saved.origins.filter((o) => o.origin.startsWith("http://127.0.0.1")).map((o) => ({ ...o, origin })) }
	} else {
		const entries = []
		const session = storedSession(profile)
		if (session) entries.push({ name: SESSION_KEY, value: session })
		if (THEMES[theme]) entries.push({ name: "theme", value: THEMES[theme] })
		if (options.unlockAll) for (const course of COURSES) entries.push({ name: `${course}-progress`, value: JSON.stringify(unlockedProgress(course)) })
		for (const [name, value] of Object.entries(options.storage ?? {})) entries.push({ name, value: typeof value === "string" ? value : JSON.stringify(value) })
		storageState = { cookies: [], origins: [{ origin, localStorage: entries }] }
	}

	const context = await chromium.newContext({
		viewport: { width: size.width, height: size.height },
		deviceScaleFactor: size.scale ?? 1,
		isMobile: size.touch,
		hasTouch: size.touch,
		locale: "fr-FR",
		timezoneId: "Europe/Paris",
		colorScheme: THEMES[theme] ?? systemTheme,
		reducedMotion: reducedMotion ? "reduce" : "no-preference",
		serviceWorkers: "block",
		storageState,
	})

	// Nothing leaves this machine: the site comes from the local server, Supabase from the simulation.
	await context.route("**/*", async (route) => {
		const url = new URL(route.request().url())
		if (url.origin === origin) {
			if (options.slow) await new Promise((resolve) => setTimeout(resolve, options.slow))
			return route.continue()
		}
		if (url.hostname === SUPABASE_HOST) return answerSupabase(route, state)
		problems.blocked.push(url.href)
		return route.abort("blockedbyclient")
	})

	// Counts changes to the page, to tell a click that does something from one that does nothing.
	await context.addInitScript(() => {
		window.__changes = 0
		const watch = () =>
			new MutationObserver((records) => {
				for (const record of records) if (record.attributeName !== "style") window.__changes++
			}).observe(document, { subtree: true, childList: true, attributes: true, characterData: true })
		if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch)
		else watch()
	})

	const watchPage = (page) => {
		page.on("console", (message) => {
			if (["error", "warning"].includes(message.type())) problems.console.push({ type: message.type(), text: message.text().slice(0, 500), url: page.url() })
		})
		page.on("pageerror", (error) => problems.pageErrors.push({ message: String(error.message).slice(0, 500), url: page.url() }))
		page.on("requestfailed", (request) => {
			const reason = request.failure()?.errorText ?? ""
			if (!reason.includes("BLOCKED_BY_CLIENT")) problems.failedRequests.push({ url: request.url(), reason, page: page.url() })
		})
		page.on("response", (response) => {
			if (response.status() >= 400 && response.url().startsWith(origin)) problems.httpErrors.push({ url: response.url(), status: response.status(), page: page.url() })
		})
		page.on("dialog", async (dialog) => {
			problems.dialogs.push({ type: dialog.type(), message: dialog.message(), page: page.url() })
			if (site.acceptDialogs) await dialog.accept()
			else await dialog.dismiss()
		})
		page.on("popup", (popup) => {
			problems.popups.push(popup.url())
			watchPage(popup)
		})
	}

	// Requests under way. One still open after 5 s (polling, a preload that never ends) no longer counts.
	const inFlight = new Map()
	context.on("request", (request) => inFlight.set(request, Date.now()))
	context.on("requestfinished", (request) => inFlight.delete(request))
	context.on("requestfailed", (request) => inFlight.delete(request))
	const busyNetwork = () => [...inFlight.values()].some((since) => Date.now() - since < 5000)

	const page = await context.newPage()
	watchPage(page)
	// An entry-level phone computes several times slower than this machine.
	if (options.cpuSlowdown) await (await context.newCDPSession(page)).send("Emulation.setCPUThrottlingRate", { rate: options.cpuSlowdown })

	/** Waits until the page is loaded, the network has been quiet for 300 ms, and two frames are drawn. */
	async function settle(target = page, max = 8000) {
		const start = Date.now()
		await target.waitForLoadState("load", { timeout: max }).catch(() => {})
		let quietSince = Date.now()
		while (Date.now() - start < max) {
			if (busyNetwork()) quietSince = Date.now()
			else if (Date.now() - quietSince >= 300) break
			await new Promise((resolve) => setTimeout(resolve, 50))
		}
		await target.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))).catch(() => {})
		return Date.now() - start
	}

	const site = {
		page,
		context,
		origin,
		state,
		screen,
		size,
		profile,
		theme,
		acceptDialogs: false,

		/** Opens an address of the site ("/cours/", "/admin/modules/…") and waits for it. */
		async go(path, target = page) {
			const response = await target.goto(new URL(path, origin).href, { waitUntil: "domcontentloaded" })
			await settle(target)
			return response
		},

		settle,

		/** A capture of the screen (or of the whole page), in .relecture/<date>/captures/ ("a/b" goes in a subfolder). Returns its path. */
		async shot(name, { fullPage = false, target = page, element } = {}) {
			const parts = name.split("/").map((part) => part.replace(/[^\w.-]+/g, "-"))
			const file = join(outputDir("captures", ...parts.slice(0, -1)), `${parts.at(-1)}.jpg`)
			const options = { path: file, type: "jpeg", quality: 80, animations: "disabled" }
			if (element) await element.screenshot(options)
			else await target.screenshot({ ...options, fullPage })
			return file
		},

		/** Layout and wording checks on the page as it is now (see checks.mjs). */
		async check(target = page) {
			return target.evaluate(pageChecks, { touch: size.touch, words: WORDS })
		},

		/** Accessibility rules of axe-core, if it is installed (npm install in scripts/relecture). */
		async axe(target = page) {
			let source
			try {
				source = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8")
			} catch {
				return { skipped: "axe-core absent : lancer `npm install` dans scripts/relecture" }
			}
			await target.addScriptTag({ content: source })
			return target.evaluate(async () => {
				const result = await window.axe.run(document, {
					runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
					resultTypes: ["violations"],
				})
				return result.violations.map((v) => ({
					id: v.id,
					impact: v.impact,
					help: v.help,
					count: v.nodes.length,
					examples: v.nodes.slice(0, 3).map((n) => ({ target: n.target.join(" "), summary: n.failureSummary?.split("\n").slice(0, 3).join(" ") })),
				}))
			})
		},

		/** Navigation timing, layout shift and weight of the page as loaded. */
		async timing(target = page) {
			return target.evaluate(
				() =>
					new Promise((resolve) => {
						let cls = 0
						let lcp = 0
						new PerformanceObserver((list) => {
							for (const entry of list.getEntries()) if (!entry.hadRecentInput) cls += entry.value
						}).observe({ type: "layout-shift", buffered: true })
						new PerformanceObserver((list) => {
							for (const entry of list.getEntries()) lcp = Math.max(lcp, entry.startTime)
						}).observe({ type: "largest-contentful-paint", buffered: true })
						setTimeout(() => {
							const nav = performance.getEntriesByType("navigation")[0]
							const resources = performance.getEntriesByType("resource")
							resolve({
								domContentLoaded: Math.round(nav?.domContentLoadedEventEnd ?? 0),
								load: Math.round(nav?.loadEventEnd ?? 0),
								lcp: Math.round(lcp),
								cls: Math.round(cls * 1000) / 1000,
								requests: resources.length,
								kilobytes: Math.round((resources.reduce((sum, r) => sum + (r.encodedBodySize || 0), 0) + (nav?.encodedBodySize ?? 0)) / 1024),
							})
						}, 100)
					})
			)
		},

		/** Everything that went wrong since the context opened. */
		problems() {
			return {
				...problems,
				supabaseUnsupported: state.log.filter((entry) => entry.unsupported),
			}
		},

		/** Calls made to the simulated Supabase, oldest first. */
		supabaseLog: () => state.log,

		/** Saves localStorage (session, theme, progress) to reuse it later with openSite({ stateFile }). */
		async saveState(file) {
			await context.storageState({ path: file })
			return file
		},

		/** Same account on another device: same database, empty browser storage apart from the session. */
		async newDevice(more = {}) {
			return openSite({ profile, theme, ...more, db: state.db })
		},

		journey: (name) => journey(name, site),

		async close() {
			await context.close()
		},
	}
	return site
}

/**
 * Measures what a task costs, step by step. Every step waits for the page to settle and notes
 * if nothing visible changed. summary() gives the totals and the warnings.
 */
export function journey(name, site) {
	const { page } = site
	const steps = []
	const warnings = []
	const started = Date.now()
	const totals = { clicks: 0, fields: 0, characters: 0, keys: 0, screensScrolled: 0, pageChanges: 0, waitMs: 0 }

	const snapshot = async () => ({ url: page.url(), changes: await page.evaluate(() => window.__changes ?? 0).catch(() => 0) })

	async function reach(locator, label) {
		await locator.waitFor({ state: "visible", timeout: 8000 }).catch(() => {
			throw new Error(`Étape « ${label} » : élément introuvable ou invisible`)
		})
		const box = await locator.boundingBox()
		const { height } = page.viewportSize()
		let scrolled = 0
		if (box && (box.y < 0 || box.y + box.height > height)) {
			const before = await page.evaluate(() => window.scrollY)
			await locator.scrollIntoViewIfNeeded()
			const after = await page.evaluate(() => window.scrollY)
			scrolled = Math.abs(after - before) / height
			if (scrolled === 0 && box) scrolled = Math.abs(box.y) / height
			totals.screensScrolled += scrolled
		}
		const finalBox = await locator.boundingBox()
		// A link stretched over its card by an absolute ::before or ::after is as big as the card.
		const stretched = await locator
			.evaluate((el) => ["::before", "::after"].some((p) => getComputedStyle(el, p).content !== "none" && getComputedStyle(el, p).position === "absolute"))
			.catch(() => false)
		if (finalBox && !stretched) {
			const min = site.size.touch ? 44 : 24
			if (finalBox.width < min || finalBox.height < min)
				warnings.push(`« ${label} » : cible de ${Math.round(finalBox.width)}×${Math.round(finalBox.height)} px (moins de ${min} px)`)
		}
		return scrolled
	}

	async function step(kind, label, act, locator) {
		const scrolled = locator ? await reach(locator, label) : 0
		const before = await snapshot()
		const t0 = Date.now()
		await act()
		const waited = await site.settle()
		const after = await snapshot()
		const changedPage = after.url !== before.url
		if (changedPage) totals.pageChanges++
		totals.waitMs += waited
		const record = {
			kind,
			label,
			ms: Date.now() - t0,
			url: after.url.replace(site.origin, ""),
			changedPage,
			domChanges: after.changes - before.changes,
			screensScrolled: Math.round(scrolled * 10) / 10,
		}
		if (kind === "clic" && !changedPage && record.domChanges === 0) {
			record.noEffect = true
			warnings.push(`« ${label} » : aucun changement visible après le clic`)
		}
		if (waited > 1500) warnings.push(`« ${label} » : ${waited} ms d'attente`)
		steps.push(record)
		return record
	}

	return {
		/** A click (a tap on a touch screen). `label` says what the user is doing. */
		async click(locator, label = String(locator)) {
			totals.clicks++
			return step("clic", label, () => (site.size.touch ? locator.tap() : locator.click()), locator)
		},
		/** Typing into a field counts once as a field, plus its characters. */
		async type(locator, text, label = `saisir « ${text} »`) {
			totals.fields++
			totals.characters += text.length
			return step("saisie", label, () => locator.fill(text), locator)
		},
		async press(key, label = `touche ${key}`) {
			totals.keys++
			return step("touche", label, () => page.keyboard.press(key))
		},
		/** Scrolls until the element is on screen, without acting on it. */
		async scrollTo(locator, label = "défiler") {
			return step("défilement", label, async () => {}, locator)
		},
		/** Files picked in a file field. */
		async upload(locator, files, label = "choisir des fichiers") {
			totals.clicks++
			return step("fichiers", label, () => locator.setInputFiles(files), null)
		},
		note(text) {
			steps.push({ kind: "note", label: text })
		},
		summary() {
			return {
				name,
				screen: site.screen,
				profile: site.profile,
				...totals,
				screensScrolled: Math.round(totals.screensScrolled * 10) / 10,
				actions: totals.clicks + totals.fields + totals.keys,
				durationMs: Date.now() - started,
				steps,
				warnings,
			}
		},
	}
}

/** Closes the shared browser and the local server: call once, at the very end. */
export async function closeAll() {
	if (browser) await (await browser).close()
	browser = null
	if (shared) {
		const { server } = await shared
		server.closeAllConnections()
		await new Promise((resolve) => server.close(resolve))
	}
	shared = null
}

/** Writes JSON to a file of the output folder and returns its path. */
export function saveJson(name, data) {
	const file = join(outputDir(), name)
	writeFileSync(file, JSON.stringify(data, null, "\t"))
	return file
}
