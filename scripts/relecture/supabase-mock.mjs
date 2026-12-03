// Simulated Supabase for the site review (relecteur-site agent).
//
// Every request a test browser sends to the real project is answered here, from an in-memory
// database that follows the rules of supabase/*.sql. Nothing ever reaches the real project:
// the network proxy of claude.ai/code adds the secret key to Supabase requests, so a request
// that got through would act on real data with every right.

import { randomUUID } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"

export const SUPABASE_HOST = "fcxrvoloiuicbgbqjoco.supabase.co"
export const SESSION_KEY = "sb-fcxrvoloiuicbgbqjoco-auth-token"

/** Course ids, in the order of LIBRARY in site/cours/index.html. */
export function libraryCourses(siteDir) {
	const page = readFileSync(join(siteDir, "cours/index.html"), "utf8")
	const start = page.indexOf("const LIBRARY = [")
	const block = page.slice(start, page.indexOf("\n\t\t\t]", start))
	return [...block.matchAll(/^\t+id: "([^"]+)"/gm)].map((match) => match[1])
}

const ID = {
	clement: "00000000-0000-4000-8000-00000000c1e0",
	oceane: "00000000-0000-4000-8000-0000000000ce",
	nouveau: "00000000-0000-4000-8000-00000000ab01",
	lea: "00000000-0000-4000-8000-0000000001ea",
	yanis: "00000000-0000-4000-8000-00000000ba01",
	camille: "00000000-0000-4000-8000-00000000ca01",
	sans_nom: "00000000-0000-4000-8000-0000000000aa",
	long: "00000000-0000-4000-8000-0000000000bb",
}

const PEOPLE = [
	{ id: ID.clement, email: "clement.exemple@gmail.com", name: "Clément Exemple", given_name: "Clément" },
	{ id: ID.oceane, email: "oceane.exemple@gmail.com", name: "Océane Exemple", given_name: "Océane" },
	{ id: ID.nouveau, email: "nouveau.compte@gmail.com", name: "Nouveau Compte", given_name: "Nouveau" },
	{ id: ID.lea, email: "lea.martin@gmail.com", name: "Léa Martin", given_name: "Léa" },
	{ id: ID.yanis, email: "yanis.b@gmail.com", name: "Yanis Benali", given_name: "Yanis" },
	{ id: ID.camille, email: "camille.d@gmail.com", name: "Camille Durand", given_name: "Camille" },
	{ id: ID.sans_nom, email: "sans.nom.42@gmail.com", name: null, given_name: null },
	{
		id: ID.long,
		email: "marie-alexandrine.de-la-tour-dauvergne.etudiante@gmail.com",
		name: "Marie-Alexandrine de La Tour d'Auvergne-Montmorency",
		given_name: "Marie-Alexandrine",
	},
]

/**
 * Who the browser is. `user` is null for a visitor. `signInAs` is the account a visitor
 * becomes when they click « Se connecter » (the Google step is skipped).
 */
export const PROFILES = {
	visiteur: { user: null, signInAs: "nouveau" },
	nouveau: { user: ID.nouveau },
	eleve: { user: ID.oceane },
	admin: { user: ID.clement },
}

const daysAgo = (days) => new Date(Date.now() - days * 86400000).toISOString()

/**
 * A fresh database: Clément is the administrator and follows every course; Océane can open
 * three courses, follows two, and has proposals in each state; the new account has nothing.
 */
export function createDatabase(courses) {
	const [first = "admin", second = "contrats", third = "culture"] = courses
	return {
		admins: [{ user_id: ID.clement }],
		people: PEOPLE.map(({ id, email, name }) => ({ id, email, name })),
		course_access: [
			...[first, second, third].map((course) => ({ user_id: ID.oceane, course })),
			{ user_id: ID.lea, course: first },
			{ user_id: ID.yanis, course: first },
			{ user_id: ID.yanis, course: second },
			{ user_id: ID.long, course: third },
		],
		followed_courses: [
			...courses.map((course) => ({ user_id: ID.clement, course })),
			{ user_id: ID.oceane, course: first },
			{ user_id: ID.oceane, course: second },
		],
		course_proposals: [
			{
				id: randomUUID(),
				user_id: ID.oceane,
				title: "Droit des biens",
				category: "Droit",
				files: ["CM biens.pdf", "TD 1.pdf"],
				status: "pending",
				course_id: null,
				created_at: daysAgo(1),
			},
			{
				id: randomUUID(),
				user_id: ID.oceane,
				title: "matiere proposee par oceane",
				category: "catégorie saisie à la main",
				files: ["Culture generale.pdf"],
				status: "created",
				course_id: third,
				created_at: daysAgo(8),
			},
			{
				id: randomUUID(),
				user_id: ID.oceane,
				title: "Anglais",
				category: "Langues",
				files: ["anglais.pdf"],
				status: "rejected",
				course_id: null,
				created_at: daysAgo(400),
			},
			{
				id: randomUUID(),
				user_id: ID.lea,
				title: "Histoire du droit",
				category: "Droit",
				files: ["histoire.pdf"],
				status: "pending",
				course_id: null,
				created_at: daysAgo(2),
			},
		],
		progress: [],
		palworld_items: [],
		storage: [],
	}
}

/* Tokens */

const base64url = (value) => Buffer.from(JSON.stringify(value)).toString("base64url")

function sessionFor(userId) {
	const person = PEOPLE.find((p) => p.id === userId)
	const now = Math.floor(Date.now() / 1000)
	const expiresAt = now + 30 * 86400
	const user = {
		id: userId,
		aud: "authenticated",
		role: "authenticated",
		email: person.email,
		app_metadata: { provider: "google", providers: ["google"] },
		user_metadata: person.name
			? { full_name: person.name, name: person.name, given_name: person.given_name, email: person.email }
			: { email: person.email },
		created_at: daysAgo(30),
	}
	const accessToken = [
		base64url({ alg: "HS256", typ: "JWT" }),
		base64url({ sub: userId, email: person.email, role: "authenticated", aud: "authenticated", exp: expiresAt, iat: now }),
		"simulation",
	].join(".")
	return {
		access_token: accessToken,
		token_type: "bearer",
		expires_in: expiresAt - now,
		expires_at: expiresAt,
		refresh_token: `simulation-${userId}`,
		user,
	}
}

/** What supabase-js keeps in localStorage for a signed-in account. */
export function storedSession(profileName) {
	const profile = PROFILES[profileName]
	if (!profile) throw new Error(`Profil inconnu : ${profileName}. Profils : ${Object.keys(PROFILES).join(", ")}`)
	return profile.user ? JSON.stringify(sessionFor(profile.user)) : null
}

function userOf(request) {
	const token = (request.headers()["authorization"] ?? "").replace(/^Bearer\s+/i, "")
	const payload = token.split(".")[1]
	if (!payload) return null
	try {
		return JSON.parse(Buffer.from(payload, "base64url").toString()).sub ?? null
	} catch {
		return null
	}
}

/* PostgREST */

const KEYS = {
	followed_courses: ["user_id", "course"],
	course_access: ["user_id", "course"],
	people: ["id"],
	course_proposals: ["id"],
	progress: ["user_id", "course"],
	palworld_items: ["id"],
}

function parseValue(value) {
	if (value === "null") return null
	if (value === "true") return true
	if (value === "false") return false
	return value
}

function filtersOf(url) {
	const filters = []
	for (const [column, expression] of url.searchParams) {
		if (["select", "order", "limit", "offset", "on_conflict", "columns"].includes(column)) continue
		const negate = expression.startsWith("not.")
		const rest = negate ? expression.slice(4) : expression
		const dot = rest.indexOf(".")
		filters.push({ column, op: rest.slice(0, dot), value: rest.slice(dot + 1), negate })
	}
	return filters
}

function matches(row, { column, op, value, negate }) {
	const cell = row[column]
	let result
	switch (op) {
		case "eq":
			result = String(cell) === value
			break
		case "neq":
			result = String(cell) !== value
			break
		case "gt":
		case "gte":
		case "lt":
		case "lte": {
			const a = Date.parse(cell) || Number(cell)
			const b = Date.parse(value) || Number(value)
			result = { gt: a > b, gte: a >= b, lt: a < b, lte: a <= b }[op]
			break
		}
		case "in":
			result = value
				.replace(/^\(|\)$/g, "")
				.split(",")
				.map((v) => v.replace(/^"|"$/g, ""))
				.includes(String(cell))
			break
		case "is":
			result = cell === parseValue(value)
			break
		case "like":
		case "ilike": {
			const pattern = new RegExp(`^${value.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/[*%]/g, ".*")}$`, op === "ilike" ? "i" : "")
			result = pattern.test(String(cell ?? ""))
			break
		}
		default:
			throw Object.assign(new Error(`opérateur non simulé : ${op}`), { unsupported: true })
	}
	return negate ? !result : result
}

function project(rows, select) {
	if (!select || select === "*") return rows
	const columns = select.split(",").map((c) => c.trim()).filter(Boolean)
	return rows.map((row) => Object.fromEntries(columns.map((c) => [c, row[c] ?? null])))
}

function sortRows(rows, order) {
	if (!order) return rows
	const rules = order.split(",").map((part) => {
		const [column, direction] = part.split(".")
		return { column, desc: direction === "desc" }
	})
	return [...rows].sort((a, b) => {
		for (const { column, desc } of rules) {
			if (a[column] === b[column]) continue
			return (a[column] > b[column] ? 1 : -1) * (desc ? -1 : 1)
		}
		return 0
	})
}

const rlsError = (table) => ({
	status: 403,
	body: { code: "42501", details: null, hint: null, message: `new row violates row-level security policy for table "${table}"` },
})

/** Row-level security, as in supabase/acces-par-personne.sql and supabase/palworld.sql. */
function policies(db, uid) {
	const isAdmin = Boolean(uid) && db.admins.some((a) => a.user_id === uid)
	const hasAccess = (course) => isAdmin || db.course_access.some((r) => r.user_id === uid && r.course === course)
	return {
		isAdmin,
		hasAccess,
		read: {
			followed_courses: (r) => r.user_id === uid && hasAccess(r.course),
			course_access: (r) => r.user_id === uid || isAdmin,
			people: (r) => r.id === uid || isAdmin,
			course_proposals: (r) => r.user_id === uid,
			progress: (r) => r.user_id === uid,
			palworld_items: () => true,
			admins: () => false,
		},
		insert: {
			followed_courses: (r) => Boolean(uid) && r.user_id === uid && hasAccess(r.course),
			course_access: () => isAdmin,
			course_proposals: (r) => Boolean(uid) && r.user_id === uid,
			progress: (r) => Boolean(uid) && r.user_id === uid,
		},
		remove: {
			followed_courses: (r) => r.user_id === uid,
			course_access: () => isAdmin,
		},
		update: {
			progress: (r) => r.user_id === uid,
		},
	}
}

function defaults(table, row, uid) {
	if (["followed_courses", "progress", "course_proposals"].includes(table)) row.user_id ??= uid
	if (table === "course_proposals") {
		row.status ??= "pending"
		row.course_id ??= null
		row.created_at ??= new Date().toISOString()
	}
	if (table === "progress") row.updated_at = new Date().toISOString()
	return row
}

function handleRest(db, method, url, request, uid) {
	const path = url.pathname.replace(/^\/rest\/v1\//, "")
	const rules = policies(db, uid)

	if (path.startsWith("rpc/")) {
		const name = path.slice(4)
		const args = request.postDataJSON?.() ?? {}
		if (name === "is_admin") return { status: 200, body: rules.isAdmin }
		if (name === "has_access") return { status: 200, body: rules.hasAccess(args.course_id) }
		if (name === "palworld_set") {
			const changes = args.changes
			if (!Array.isArray(changes) || changes.length > 1000)
				return { status: 400, body: { code: "P0001", message: "palworld_set attend une liste de 1000 changements au plus" } }
			const now = new Date().toISOString()
			for (const change of changes) {
				if (!/^(statue|ruine|journal|donjon):-?[0-9]{1,9},-?[0-9]{1,9}$/.test(change?.id ?? "") || typeof change.checked !== "boolean")
					return { status: 400, body: { code: "P0001", message: `changement invalide : ${JSON.stringify(change).slice(0, 100)}` } }
				const existing = db.palworld_items.find((r) => r.id === change.id)
				if (existing) Object.assign(existing, { checked: change.checked, changed_at: now })
				else db.palworld_items.push({ id: change.id, checked: change.checked, changed_at: now })
			}
			return { status: 200, body: now }
		}
		return { status: 404, body: { code: "PGRST202", message: `fonction non simulée : ${name}` }, unsupported: true }
	}

	const table = path
	if (!(table in db) || table === "storage")
		return { status: 404, body: { code: "42P01", message: `relation "public.${table}" does not exist` }, unsupported: !(table in db) }
	const canRead = rules.read[table] ?? (() => false)
	const filters = filtersOf(url)
	const selected = () => db[table].filter((row) => canRead(row) && filters.every((f) => matches(row, f)))
	const headers = request.headers()
	const prefer = headers["prefer"] ?? ""
	const wantsObject = (headers["accept"] ?? "").includes("vnd.pgrst.object")
	const answer = (rows, status = 200) => {
		let data = project(sortRows(rows, url.searchParams.get("order")), url.searchParams.get("select"))
		const limit = Number(url.searchParams.get("limit"))
		if (limit) data = data.slice(0, limit)
		if (wantsObject) {
			if (data.length !== 1)
				return { status: 406, body: { code: "PGRST116", details: `The result contains ${data.length} rows`, hint: null, message: "JSON object requested, multiple (or no) rows returned" } }
			return { status, body: data[0] }
		}
		return { status, body: data }
	}

	if (method === "GET" || method === "HEAD") return answer(selected())

	if (method === "POST") {
		const body = request.postDataJSON()
		const rows = (Array.isArray(body) ? body : [body]).map((row) => defaults(table, { ...row }, uid))
		const allowed = rules.insert[table] ?? (() => false)
		if (!rows.every(allowed)) return rlsError(table)
		const upsert = prefer.includes("resolution=merge-duplicates")
		const keys = KEYS[table] ?? ["id"]
		const written = []
		for (const row of rows) {
			const existing = db[table].find((r) => keys.every((k) => r[k] === row[k]))
			if (existing && !upsert)
				return { status: 409, body: { code: "23505", message: `duplicate key value violates unique constraint "${table}_pkey"` } }
			if (existing) Object.assign(existing, row)
			else db[table].push(row)
			written.push(existing ?? row)
		}
		return prefer.includes("return=representation") ? answer(written, 201) : { status: 201, body: null }
	}

	if (method === "DELETE") {
		const allowed = rules.remove[table] ?? (() => false)
		const gone = selected().filter(allowed)
		db[table] = db[table].filter((row) => !gone.includes(row))
		return prefer.includes("return=representation") ? answer(gone) : { status: 204, body: null }
	}

	if (method === "PATCH") {
		const allowed = rules.update[table] ?? (() => false)
		const changes = request.postDataJSON()
		const touched = selected().filter(allowed)
		for (const row of touched) Object.assign(row, changes)
		return prefer.includes("return=representation") ? answer(touched) : { status: 204, body: null }
	}

	return { status: 405, body: { message: `méthode non simulée : ${method}` }, unsupported: true }
}

/* Auth and storage */

function handleAuth(state, method, url, request, uid) {
	const path = url.pathname.replace(/^\/auth\/v1\//, "")
	if (path === "authorize") {
		// Google is skipped: back to the site at once, with a code that the token call below accepts.
		const back = new URL(url.searchParams.get("redirect_to"))
		back.searchParams.set("code", "simulation")
		return { status: 302, headers: { location: back.toString() }, body: null }
	}
	if (path === "token") {
		const grant = url.searchParams.get("grant_type")
		const who = grant === "refresh_token" ? request.postDataJSON()?.refresh_token?.replace(/^simulation-/, "") : PROFILES[state.signInAs]?.user
		if (!who) return { status: 400, body: { error: "invalid_grant", error_description: "Simulation : aucun compte" } }
		return { status: 200, body: sessionFor(who) }
	}
	if (path === "user") {
		if (!uid) return { status: 401, body: { code: 401, msg: "Simulation : pas de session" } }
		return { status: 200, body: sessionFor(uid).user }
	}
	if (path === "logout") return { status: 204, body: null }
	if (path === "settings") return { status: 200, body: { external: { google: true }, disable_signup: false } }
	return { status: 404, body: { message: `auth non simulée : ${path}` }, unsupported: true }
}

function handleStorage(db, method, url, request, uid) {
	const match = url.pathname.match(/^\/storage\/v1\/object\/([^/]+)\/(.+)$/)
	if (!match || !["POST", "PUT"].includes(method))
		return { status: 404, body: { statusCode: "404", error: "not_found", message: "stockage non simulé" }, unsupported: true }
	const [, bucket, rawPath] = match
	const path = decodeURIComponent(rawPath)
	if (!uid || bucket !== "proposals" || !path.startsWith(`${uid}/`))
		return { status: 403, body: { statusCode: "403", error: "Unauthorized", message: "new row violates row-level security policy" } }
	if (db.storage.some((f) => f.bucket === bucket && f.path === path))
		return { status: 409, body: { statusCode: "409", error: "Duplicate", message: "The resource already exists" } }
	db.storage.push({ bucket, path, size: request.postDataBuffer()?.length ?? 0 })
	return { status: 200, body: { Key: `${bucket}/${path}`, Id: randomUUID() } }
}

/**
 * Answers one intercepted Supabase request.
 * `state` holds the database, the profile a visitor signs in as, and the faults to inject:
 * `faults` maps "followed_courses", "rpc/is_admin", "storage", "auth" or "*" to an HTTP status
 * or to "reseau" (connection lost), and `latency` delays every answer, in milliseconds.
 */
export async function answerSupabase(route, state) {
	const request = route.request()
	const url = new URL(request.url())
	const method = request.method()
	const uid = userOf(request)
	const area = url.pathname.split("/")[1]
	const name = url.pathname.replace(/^\/(rest|auth|storage)\/v1\/(object\/)?/, "")
	const entry = { at: new Date().toISOString(), method, path: `${url.pathname}${url.search}`, user: uid }

	if (state.latency) await new Promise((resolve) => setTimeout(resolve, state.latency))
	const fault = state.faults?.[name] ?? state.faults?.[area] ?? state.faults?.["*"]
	if (fault) {
		entry.status = fault
		state.log.push(entry)
		if (fault === "reseau") return route.abort("internetdisconnected")
		return route.fulfill({ status: fault, contentType: "application/json", body: JSON.stringify({ message: "Panne simulée" }) })
	}

	if (method === "OPTIONS")
		return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" } })

	let result
	try {
		if (area === "rest") result = handleRest(state.db, method, url, request, uid)
		else if (area === "auth") result = handleAuth(state, method, url, request, uid)
		else if (area === "storage") result = handleStorage(state.db, method, url, request, uid)
		else result = { status: 404, body: { message: "service non simulé" }, unsupported: true }
	} catch (error) {
		result = { status: 500, body: { message: String(error.message) }, unsupported: Boolean(error.unsupported) }
	}
	entry.status = result.status
	if (result.unsupported) entry.unsupported = true
	state.log.push(entry)
	return route.fulfill({
		status: result.status,
		headers: { "access-control-allow-origin": "*", "access-control-expose-headers": "*", ...(result.headers ?? {}) },
		contentType: "application/json",
		body: result.body === null ? "" : JSON.stringify(result.body),
	})
}
