// Main basse, core: constants, storage, shop catalogue, rules and bots.
// Loaded first; the other scripts (looks, profile, net, ui) share these globals.
"use strict"

const MAX_PLAYERS = 6
const LETTERS = "ABCDE"
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
const HUES = [25, 145, 255, 60, 300, 195]

// Both values are public by design, as in the library page.
const SUPABASE_URL = "https://fcxrvoloiuicbgbqjoco.supabase.co"
const SUPABASE_KEY = "sb_publishable_c9upHMOOf7Zi_m1xpy_seQ_t3uLZVTG"

const params = new URLSearchParams(location.search)
// ?reseau=local plays "online" between tabs of the same browser, without Supabase (for tests).
const NET = params.get("reseau") === "local" ? "local" : "supabase"

const store = {
	get(k, session) {
		try { return (session ? sessionStorage : localStorage).getItem(k) } catch { return null }
	},
	set(k, v, session) {
		try { (session ? sessionStorage : localStorage).setItem(k, v) } catch {}
	},
	del(k, session) {
		try { (session ? sessionStorage : localStorage).removeItem(k) } catch {}
	},
}

const randomId = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6)
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n))
const shuffle = (a) => {
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1))
		;[a[i], a[j]] = [a[j], a[i]]
	}
	return a
}
const pickOne = (a) => a[Math.floor(Math.random() * a.length)]
function weighted(options) {
	const total = options.reduce((t, [, w]) => t + w, 0)
	let r = Math.random() * total
	for (const [a, w] of options) if ((r -= w) <= 0) return a
	return options[options.length - 1][0]
}
const newCode = () => Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join("")

// One id per tab: a reload keeps your seat, a second tab is a second player.
// The name is kept per tab too, so that two tabs of one browser can be two players.
const ME = {
	id: store.get("mb-id", true) || randomId(),
	name: (store.get("mb-name", true) || store.get("mb-name") || "Joueur" + Math.floor(100 + Math.random() * 900)).slice(0, 16),
}
store.set("mb-id", ME.id, true)
store.set("mb-name", ME.name)

/* ------------------------------------------------------------------ */
/* Shop catalogue                                                      */
/* ------------------------------------------------------------------ */

const RARITY = { commun: "Commun", rare: "Rare", epique: "Épique", legendaire: "Légendaire" }
const SHOP_TABS = [
	["char", "Personnages"],
	["table", "Tables"],
	["bg", "Fonds"],
	["fx", "Effets"],
]
const SHOP = {
	char: [
		{ id: "pepite", name: "Pépite", price: 0, r: "commun" },
		{ id: "mousse", name: "Mousse", price: 90, r: "commun" },
		{ id: "minou", name: "Minou", price: 140, r: "rare" },
		{ id: "givre", name: "Givre", price: 160, r: "rare" },
		{ id: "prof", name: "Prof", price: 220, r: "rare" },
		{ id: "diablotin", name: "Diablotin", price: 320, r: "epique" },
		{ id: "pirate", name: "Pirate", price: 420, r: "epique" },
		{ id: "fantome", name: "Fantôme", price: 520, r: "epique" },
		{ id: "astro", name: "Astro", price: 680, r: "legendaire" },
		{ id: "roi", name: "Le Roi", price: 1000, r: "legendaire" },
	],
	table: [
		{ id: "classique", name: "Feutre vert", price: 0, r: "commun" },
		{ id: "nuit", name: "Bleu nuit", price: 120, r: "rare" },
		{ id: "bordeaux", name: "Bordeaux", price: 120, r: "rare" },
		{ id: "bois", name: "Vieux chêne", price: 260, r: "epique" },
		{ id: "marbre", name: "Marbre", price: 420, r: "epique" },
		{ id: "neon", name: "Néon", price: 700, r: "legendaire" },
		{ id: "or", name: "Table d'or", price: 1200, r: "legendaire" },
	],
	bg: [
		{ id: "aucun", name: "Sobre", price: 0, r: "commun" },
		{ id: "crepuscule", name: "Crépuscule", price: 100, r: "commun" },
		{ id: "ocean", name: "Océan", price: 150, r: "rare" },
		{ id: "foret", name: "Forêt", price: 150, r: "rare" },
		{ id: "casino", name: "Casino", price: 300, r: "epique" },
		{ id: "etoiles", name: "Nuit étoilée", price: 450, r: "epique" },
		{ id: "aurore", name: "Aurore boréale", price: 800, r: "legendaire" },
	],
	fx: [
		{ id: "simple", name: "Pièces", price: 0, r: "commun" },
		{ id: "etincelles", name: "Étincelles", price: 150, r: "rare" },
		{ id: "confettis", name: "Confettis", price: 250, r: "rare" },
		{ id: "coeurs", name: "Cœurs", price: 300, r: "epique" },
		{ id: "pluie", name: "Pluie d'or", price: 480, r: "epique" },
		{ id: "feu", name: "Feu d'artifice", price: 850, r: "legendaire" },
	],
}
const CHAR_IDS = new Set([...SHOP.char.map((i) => i.id), "robot"])
const FX_IDS = new Set(SHOP.fx.map((i) => i.id))
const cleanLook = (l) => ({ char: CHAR_IDS.has(l?.char) ? l.char : "pepite", fx: FX_IDS.has(l?.fx) ? l.fx : "simple" })

/* ------------------------------------------------------------------ */
/* Bots                                                                */
/* ------------------------------------------------------------------ */

// Practice bots say they are bots. Bots that fill an online game look like players.
const PRACTICE_NAMES = ["Ada", "Basile", "Cerise", "Dédé", "Elsa", "Firmin", "Gaïa", "Hector", "Iris", "Jules"]
const PLAYER_NAMES = [
	"lea.b", "Hugo", "inès", "Natha", "Chlo", "lucas77", "Jadou", "Louis", "manon_", "Théo", "Camcam", "Noah",
	"sarah.k", "Jules", "zozo", "Adam", "Lina", "Gab", "Emma", "Rayan", "Mila", "Tomtom", "Nina", "Yanis",
	"Maëlys", "Enzo", "Lou", "Sacha", "kenzo", "Romane", "Mathis", "Clem", "Pauline", "Max", "Elio", "Anaé",
]
function freeNames(pool, taken) {
	const used = new Set(taken.map((n) => String(n).toLowerCase()))
	return shuffle(pool.filter((n) => !used.has(n.toLowerCase())))
}
function practiceBots(n, taken) {
	const names = freeNames(PRACTICE_NAMES, taken)
	return Array.from({ length: n }, (_, i) => ({ name: names[i] || "Bot " + (i + 1), elo: 1000, look: { char: "robot", fx: "simple" } }))
}
// Online fillers: a name, a look and a rating close to the table's.
function fillerBots(n, elo, taken) {
	const names = freeNames(PLAYER_NAMES, taken)
	const chars = SHOP.char.map((c) => [c.id, c.price ? 300 / c.price : 3])
	const fxs = SHOP.fx.map((f) => [f.id, f.price ? 200 / f.price : 4])
	return Array.from({ length: n }, (_, i) => ({
		name: names[i] || "Joueur" + Math.floor(100 + Math.random() * 900),
		elo: Math.max(0, Math.round(elo + (Math.random() - 0.5) * 160)),
		look: { char: weighted(chars), fx: weighted(fxs) },
	}))
}

/* ------------------------------------------------------------------ */
/* Messages from other browsers: rebuilt from known fields only        */
/* ------------------------------------------------------------------ */

const ID = /^[A-Za-z0-9]{1,24}$/
const isId = (v) => typeof v === "string" && ID.test(v)
const num = (v, lo = 0, hi = 1e6) => clamp(Math.round(+v) || 0, lo, hi)
const str = (v, n = 16) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, "").slice(0, n)
const MODES = ["bots", "private", "normal", "ranked"]
const HIDDEN_BOTS = (mode) => mode === "normal" || mode === "ranked"

function cleanAction(a) {
	if (a === "g" || a === "r") return a
	if (typeof a === "string" && (/^s[0-4]$/.test(a) || (a.startsWith("v:") && isId(a.slice(2))))) return a
	return null
}
function cleanPreset(p) {
	if (!p || typeof p !== "object") return null
	const list = (l) => (Array.isArray(l) ? l.slice(0, MAX_PLAYERS) : [])
	return {
		mode: MODES.includes(p.mode) ? p.mode : "normal",
		humans: list(p.humans).filter((h) => h && isId(h.id)).map((h) => ({ id: h.id, name: str(h.name), elo: num(h.elo, 0, 4000), look: cleanLook(h.look) })),
		bots: list(p.bots).filter(Boolean).map((b) => ({ name: str(b.name), elo: num(b.elo, 0, 4000), look: cleanLook(b.look) })),
		host: isId(p.host) ? p.host : "",
	}
}
function cleanState(s) {
	if (!s || typeof s !== "object" || !isId(s.host)) return null
	const ids = (l) => (Array.isArray(l) ? l.filter(isId) : [])
	const flags = (o) => Object.fromEntries(Object.keys(o && typeof o === "object" ? o : {}).filter(isId).map((id) => [id, 1]))
	const list = (l, n) => (Array.isArray(l) ? l.slice(0, n) : [])
	const map = (o, f) => Object.fromEntries(Object.entries(o && typeof o === "object" ? o : {}).filter(([id]) => isId(id)).map(([id, v]) => [id, f(v)]))
	const players = list(s.players, MAX_PLAYERS)
		.filter((p) => p && isId(p.id))
		.map((p) => ({
			id: p.id, name: str(p.name), bot: !!p.bot, elo: num(p.elo, 0, 4000), look: cleanLook(p.look),
			butin: num(p.butin), abri: num(p.abri), rest: !!p.rest, away: !!p.away,
		}))
	const out = {
		code: str(s.code, 4), host: s.host, epoch: num(s.epoch, 0, 1e9), seq: num(s.seq, 0, 1e12),
		mode: MODES.includes(s.mode) ? s.mode : "private",
		gid: isId(s.gid) ? s.gid : "",
		phase: ["lobby", "choose", "reveal", "end"].includes(s.phase) ? s.phase : "lobby",
		cfg: {
			bots: num(s.cfg?.bots, 0, MAX_PLAYERS - 1), rounds: num(s.cfg?.rounds, 1, 30),
			timer: num(s.cfg?.timer, 0, 600), reveal: num(s.cfg?.reveal, 0, 120000),
		},
		order: ids(s.order),
		names: map(s.names, (n) => str(n)),
		looks: map(s.looks, cleanLook),
		elos: map(s.elos, (n) => num(n, 0, 4000)),
		preset: cleanPreset(s.preset),
		players, round: num(s.round, 0, 99), sacs: list(s.sacs, LETTERS.length).map((n) => num(n)),
		locked: flags(s.locked), ready: flags(s.ready), left: s.left == null ? null : num(s.left, 0, 600000), last: null,
	}
	const L = s.last
	if (L && typeof L === "object") {
		const each = (o, f) => Object.fromEntries(players.map((p) => [p.id, f(o?.[p.id])]))
		out.last = {
			act: each(L.act, cleanAction), gain: each(L.gain, (v) => num(v)), butin: each(L.butin, (v) => num(v)),
			sacs: list(L.sacs, LETTERS.length).map((n) => num(n)),
			ev: list(L.ev, 40)
				.filter((e) => e && ["take", "steal", "blocked", "guard", "idle", "clash"].includes(e.t))
				.map((e) => ({ t: e.t, id: isId(e.id) ? e.id : "", ids: ids(e.ids), victim: isId(e.victim) ? e.victim : undefined, sac: e.sac == null ? undefined : num(e.sac, 0, 4), n: num(e.n) })),
		}
	}
	if ((out.phase === "choose" || out.phase === "reveal") && !out.sacs.length) return null
	if (out.phase === "reveal" && !out.last) return null
	return out
}

/* ------------------------------------------------------------------ */
/* Rules                                                               */
/* ------------------------------------------------------------------ */

// Actions: "s<i>" a purse, "v:<id>" another player's chest, "g" hand on your own chest,
// "r" resting (forced after "g"), null nothing chosen in time.
const Engine = {
	fresh() {
		return [1, 1, 2, 2, 2, 3, 3, 4, 5][Math.floor(Math.random() * 9)]
	},

	// humans: [{id, name, elo, look}], bots: [{name, elo, look}]
	setup(s, humans, bots) {
		const seat = (p, bot, id) => ({ id, name: str(p.name) || "Joueur", bot, elo: num(p.elo, 0, 4000) || 1000, look: cleanLook(p.look), butin: 0, abri: 0, rest: false, away: false })
		const players = humans.map((h) => seat(h, false, h.id))
		bots.forEach((b, i) => players.push(seat(b, true, "bot" + i)))
		s.players = players.slice(0, MAX_PLAYERS)
		// One purse fewer than players, but never a single one: two players would always collide.
		s.sacs = Array.from({ length: Math.max(2, s.players.length - 1) }, () => Engine.fresh())
		s.round = 1
		s.phase = "choose"
		s.locked = {}
		s.ready = {}
		s.last = null
		s.gid = randomId().slice(0, 12)
	},

	legal(s, id) {
		const me = s.players.find((p) => p.id === id)
		if (!me || me.rest) return []
		const out = s.sacs.map((_, i) => "s" + i)
		for (const p of s.players) if (p.id !== id && p.butin > 0) out.push("v:" + p.id)
		if (me.butin > 0) out.push("g")
		return out
	},

	resolve(s, picks) {
		const P = s.players
		const act = {}
		for (const p of P) act[p.id] = p.rest ? "r" : picks[p.id] ?? null
		const butin0 = Object.fromEntries(P.map((p) => [p.id, p.butin]))
		const sacs0 = s.sacs.slice()
		const claims = {}
		for (const [id, a] of Object.entries(act)) if (a && (a[0] === "s" || a.startsWith("v:"))) (claims[a] ||= []).push(id)
		const guard = new Set(Object.keys(act).filter((id) => act[id] === "g"))
		const gain = Object.fromEntries(P.map((p) => [p.id, 0]))
		const robbed = new Set()
		const taken = new Set()
		const ev = []
		sacs0.forEach((n, i) => {
			const ids = claims["s" + i]
			if (!ids) return
			if (ids.length > 1) ev.push({ t: "clash", ids, sac: i, n })
			else {
				gain[ids[0]] += n
				taken.add(i)
				ev.push({ t: "take", id: ids[0], sac: i, n })
			}
		})
		for (const v of P) {
			const ids = claims["v:" + v.id]
			if (!ids) continue
			if (ids.length > 1) ev.push({ t: "clash", ids, victim: v.id, n: butin0[v.id] })
			else if (guard.has(v.id)) ev.push({ t: "blocked", id: ids[0], victim: v.id })
			else if (butin0[v.id] > 0) {
				gain[ids[0]] += butin0[v.id]
				robbed.add(v.id)
				ev.push({ t: "steal", id: ids[0], victim: v.id, n: butin0[v.id] })
			}
		}
		for (const id of guard) ev.push({ t: "guard", id, n: butin0[id] })
		for (const p of P) if (act[p.id] === null) ev.push({ t: "idle", id: p.id })
		for (const p of P) {
			if (guard.has(p.id)) {
				p.abri += p.butin
				p.butin = 0
			} else if (robbed.has(p.id)) p.butin = 0
			p.butin += gain[p.id]
		}
		s.sacs = s.sacs.map((n, i) => (taken.has(i) ? 0 : n))
		s.last = { act, ev, gain, sacs: sacs0, butin: butin0 }
		s.phase = "reveal"
		s.ready = {}
	},

	advance(s) {
		if (s.round >= s.cfg.rounds) {
			s.phase = "end"
			return
		}
		for (const p of s.players) p.rest = s.last.act[p.id] === "g"
		// An empty purse is refilled; one nobody took grows by a coin.
		s.sacs = s.sacs.map((n) => (n === 0 ? Engine.fresh() : n + 1))
		s.round += 1
		s.phase = "choose"
		s.locked = {}
		s.ready = {}
	},

	// A bot weighs every option, avoids the obvious best purse a little, then draws at random.
	// The higher its rating, the more it sticks to its best options.
	bot(s, id) {
		const me = s.players.find((p) => p.id === id)
		if (!me || me.rest) return "r"
		const others = s.players.filter((p) => p.id !== id)
		const sorted = [...s.sacs].sort((a, b) => b - a)
		const opts = s.sacs.map((n, i) => {
			const rank = sorted.indexOf(n)
			return ["s" + i, n * (rank === 0 ? 0.6 : rank === 1 ? 0.8 : 1)]
		})
		for (const p of others) {
			if (p.butin <= 0) continue
			const risk = p.rest ? 0 : Math.min(0.55, p.butin / 14)
			opts.push(["v:" + p.id, p.butin * (1 - risk) * 0.85])
		}
		if (me.butin > 0) {
			const thieves = others.filter((p) => !p.rest).length
			const last = s.round >= s.cfg.rounds
			const avg = s.sacs.reduce((a, b) => a + b, 0) / s.sacs.length
			let w = me.butin * Math.min(0.9, 0.2 + 0.12 * thieves)
			w += last ? me.butin * 0.25 : -avg * 0.5
			opts.push(["g", w])
		}
		const sharp = clamp(1.3 + ((me.elo || 1000) - 900) / 300, 1, 3.5)
		return weighted(opts.map(([a, w]) => [a, Math.max(0.05, w) ** sharp]))
	},

	ranking(s) {
		const rows = s.players
			.map((p, i) => ({ ...p, i, total: p.butin + p.abri }))
			.sort((a, b) => b.total - a.total || b.abri - a.abri)
		rows.forEach((r, k) => {
			const prev = rows[k - 1]
			r.rank = prev && prev.total === r.total && prev.abri === r.abri ? prev.rank : k + 1
		})
		return rows
	},

	// Rating change for one player: Elo against each other player, averaged over the table.
	eloDelta(s, id) {
		const rows = Engine.ranking(s)
		const me = rows.find((r) => r.id === id)
		if (!me || rows.length < 2) return 0
		let d = 0
		for (const o of rows) {
			if (o.id === id) continue
			const score = me.rank < o.rank ? 1 : me.rank === o.rank ? 0.5 : 0
			const expected = 1 / (1 + 10 ** (((o.elo || 1000) - (me.elo || 1000)) / 400))
			d += score - expected
		}
		return Math.round((40 * d) / (rows.length - 1))
	},
}
