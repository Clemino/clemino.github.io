// Main basse: a simultaneous-choice coin game for 2 to 10 players, against bots or online.
// Online play needs no table: one player (the host) runs the game and shares its state
// through a Supabase Realtime channel (broadcast + presence). If the host leaves, the next
// player takes over with the last state everyone received.
"use strict"

const MAX_PLAYERS = 10
const REVEAL_MS = 30000
const LETTERS = "ABCDEFGHI"
const BOT_NAMES = ["Ada", "Basile", "Cerise", "Dédé", "Elsa", "Firmin", "Gaïa", "Hector", "Iris", "Jules"]
const HUES = [25, 145, 255, 60, 300, 195, 340, 100, 225, 165]
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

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
// One id per tab: a reload keeps your seat, a second tab is a second player.
// The name is kept per tab too, so that two tabs of one browser can be two players.
const ME = { id: store.get("mb-id", true) || randomId(), name: (store.get("mb-name", true) || store.get("mb-name") || "").slice(0, 16) }
store.set("mb-id", ME.id, true)

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n))
const shuffle = (a) => {
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1))
		;[a[i], a[j]] = [a[j], a[i]]
	}
	return a
}
function weighted(options) {
	const total = options.reduce((t, [, w]) => t + w, 0)
	let r = Math.random() * total
	for (const [a, w] of options) if ((r -= w) <= 0) return a
	return options[options.length - 1][0]
}

// Anyone who knows a room code can send messages to it: a state is rebuilt from known fields only.
const ID = /^[A-Za-z0-9]{1,24}$/
const isId = (v) => typeof v === "string" && ID.test(v)
const num = (v, lo = 0, hi = 1e6) => clamp(Math.round(+v) || 0, lo, hi)
const str = (v, n = 16) => String(v ?? "").slice(0, n)
function cleanAction(a) {
	if (a === "g" || a === "r") return a
	if (typeof a === "string" && (/^s[0-8]$/.test(a) || (a.startsWith("v:") && isId(a.slice(2))))) return a
	return null
}
function cleanState(s) {
	if (!s || typeof s !== "object" || !isId(s.host)) return null
	const ids = (l) => (Array.isArray(l) ? l.filter(isId) : [])
	const flags = (o) => Object.fromEntries(Object.keys(o && typeof o === "object" ? o : {}).filter(isId).map((id) => [id, 1]))
	const list = (l, n) => (Array.isArray(l) ? l.slice(0, n) : [])
	const players = list(s.players, MAX_PLAYERS)
		.filter((p) => p && isId(p.id))
		.map((p) => ({ id: p.id, name: str(p.name), bot: !!p.bot, butin: num(p.butin), abri: num(p.abri), rest: !!p.rest, away: !!p.away }))
	const out = {
		code: str(s.code, 4), host: s.host, epoch: num(s.epoch, 0, 1e9), seq: num(s.seq, 0, 1e12),
		phase: ["lobby", "choose", "reveal", "end"].includes(s.phase) ? s.phase : "lobby",
		cfg: { bots: num(s.cfg?.bots, 0, MAX_PLAYERS - 1), rounds: num(s.cfg?.rounds, 1, 30), timer: num(s.cfg?.timer, 0, 600) },
		order: ids(s.order),
		names: Object.fromEntries(Object.entries(s.names && typeof s.names === "object" ? s.names : {}).filter(([id]) => isId(id)).map(([id, n]) => [id, str(n)])),
		players, round: num(s.round, 0, 99), sacs: list(s.sacs, 9).map((n) => num(n)),
		locked: flags(s.locked), ready: flags(s.ready), left: s.left == null ? null : num(s.left, 0, 600000), last: null,
	}
	const L = s.last
	if (L && typeof L === "object") {
		const each = (o, f) => Object.fromEntries(players.map((p) => [p.id, f(o?.[p.id])]))
		out.last = {
			act: each(L.act, cleanAction), gain: each(L.gain, num), butin: each(L.butin, num),
			sacs: list(L.sacs, 9).map((n) => num(n)),
			ev: list(L.ev, 40)
				.filter((e) => e && ["take", "steal", "blocked", "guard", "idle", "clash"].includes(e.t))
				.map((e) => ({ t: e.t, id: isId(e.id) ? e.id : "", ids: ids(e.ids), victim: isId(e.victim) ? e.victim : undefined, sac: e.sac == null ? undefined : num(e.sac, 0, 8), n: num(e.n) })),
		}
	}
	if ((out.phase === "choose" || out.phase === "reveal") && !out.sacs.length) return null
	if (out.phase === "reveal" && !out.last) return null
	return out
}

/* ------------------------------------------------------------------ */
/* Rules                                                               */
/* ------------------------------------------------------------------ */

// Actions: "s<i>" a purse, "v:<id>" another player's loot, "g" hand on your own loot,
// "r" resting (forced after "g"), null nothing chosen in time.
const Engine = {
	fresh() {
		return [1, 1, 2, 2, 2, 3, 3, 4, 5][Math.floor(Math.random() * 9)]
	},

	setup(s, humans, nBots) {
		const players = humans.map((h) => ({ id: h.id, name: h.name, bot: false, butin: 0, abri: 0, rest: false, away: false }))
		const taken = new Set(players.map((p) => p.name.toLowerCase()))
		const names = shuffle(BOT_NAMES.filter((n) => !taken.has(n.toLowerCase())))
		for (let i = 0; i < nBots; i++) {
			players.push({ id: "bot" + i, name: names[i] || "Bot " + (i + 1), bot: true, butin: 0, abri: 0, rest: false, away: false })
		}
		s.players = players
		// One purse fewer than players, but never a single one: two players would always collide.
		s.sacs = Array.from({ length: Math.max(2, players.length - 1) }, () => Engine.fresh())
		s.round = 1
		s.phase = "choose"
		s.locked = {}
		s.ready = {}
		s.last = null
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
		return weighted(opts.map(([a, w]) => [a, Math.max(0.05, w) ** 2]))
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
}

/* ------------------------------------------------------------------ */
/* Networks                                                            */
/* ------------------------------------------------------------------ */

let supabasePromise
function loadSupabase() {
	return (supabasePromise ||= new Promise((resolve, reject) => {
		if (window.supabase) return resolve(window.supabase)
		const s = document.createElement("script")
		s.src = "../../cours/vendor/supabase.js"
		s.onload = () => (window.supabase ? resolve(window.supabase) : reject(new Error("supabase")))
		s.onerror = () => {
			supabasePromise = null
			reject(new Error("supabase"))
		}
		document.head.append(s)
	}))
}

class SupaNet {
	constructor(code, meta, h) {
		this.h = h
		this.closed = false
		loadSupabase()
			.then((sb) => {
				if (this.closed) return
				// No session: the game never touches the account used on /cours/.
				this.client = sb.createClient(SUPABASE_URL, SUPABASE_KEY, {
					auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "main-basse" },
				})
				const ch = (this.ch = this.client.channel("main-basse:" + code, {
					config: { broadcast: { self: false }, presence: { key: ME.id } },
				}))
				ch.on("broadcast", { event: "m" }, ({ payload }) => this.closed || h.message(payload))
				ch.on("presence", { event: "sync" }, () => {
					if (this.closed) return
					const list = Object.entries(ch.presenceState()).map(([id, metas]) => ({ id, name: metas[0]?.name, t: metas[0]?.t }))
					h.presence(list)
				})
				ch.subscribe(async (status) => {
					if (this.closed) return
					if (status === "SUBSCRIBED") {
						h.status("ok")
						try { await ch.track(meta) } catch {}
					} else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") h.status("error")
					else if (status === "CLOSED") h.status("closed")
				})
			})
			.catch(() => this.closed || h.status("error"))
	}
	send(m) {
		if (this.ch && !this.closed) this.ch.send({ type: "broadcast", event: "m", payload: m }).catch(() => {})
	}
	close() {
		this.closed = true
		if (this.ch) this.client.removeChannel(this.ch)
	}
}

// Same interface over BroadcastChannel, with a heartbeat standing in for presence.
class LocalNet {
	constructor(code, meta, h) {
		this.h = h
		this.meta = meta
		this.peers = new Map()
		this.closed = false
		this.bc = new BroadcastChannel("main-basse-" + code)
		this.bc.onmessage = (e) => {
			const m = e.data
			if (this.closed || !m) return
			if (!m.__p) return h.message(m)
			if (m.leave) {
				if (this.peers.delete(m.id)) this.emit()
				return
			}
			const known = this.peers.get(m.id)
			this.peers.set(m.id, { id: m.id, name: m.meta.name, t: m.meta.t, seen: Date.now() })
			if (!known || known.name !== m.meta.name) this.emit()
		}
		this.timer = setInterval(() => this.beat(), 1000)
		this.onHide = () => this.close()
		addEventListener("pagehide", this.onHide)
		setTimeout(() => {
			if (this.closed) return
			this.beat()
			h.status("ok")
			this.emit()
		}, 60)
	}
	beat() {
		this.bc.postMessage({ __p: 1, id: ME.id, meta: this.meta })
		const now = Date.now()
		let gone = false
		for (const [id, p] of this.peers) if (now - p.seen > 3500) gone = this.peers.delete(id) || gone
		if (gone) this.emit()
	}
	emit() {
		this.h.presence([{ id: ME.id, name: this.meta.name, t: this.meta.t }, ...[...this.peers.values()].map(({ seen, ...p }) => p)])
	}
	send(m) {
		if (!this.closed) this.bc.postMessage(m)
	}
	close() {
		if (this.closed) return
		this.closed = true
		clearInterval(this.timer)
		removeEventListener("pagehide", this.onHide)
		try { this.bc.postMessage({ __p: 1, id: ME.id, leave: 1 }) } catch {}
		this.bc.close()
	}
}

/* ------------------------------------------------------------------ */
/* Room: the host runs the game, everyone else mirrors its state       */
/* ------------------------------------------------------------------ */

class Room {
	constructor(mode, code) {
		this.mode = mode
		this.code = code
		this.s = null
		this.picks = {}
		this.my = { pick: null, ready: null }
		this.present = [{ id: ME.id, name: ME.name, t: Date.now() }]
		this.presenceSeen = false
		this.status = mode === "solo" ? "ok" : "connecting"
		this.tm = {}
		this.deadlineAt = 0
		this.localDeadline = null
		this.closed = false
	}
	get solo() {
		return this.mode === "solo"
	}
	get isHost() {
		return !!this.s && this.s.host === ME.id
	}
	me() {
		return this.s?.players?.find((p) => p.id === ME.id) || null
	}
	later(key, ms, fn) {
		clearTimeout(this.tm[key])
		this.tm[key] = setTimeout(() => {
			delete this.tm[key]
			if (!this.closed) fn()
		}, ms)
	}
	clear(prefix = "") {
		for (const k in this.tm) {
			if (!k.startsWith(prefix)) continue
			clearTimeout(this.tm[k])
			delete this.tm[k]
		}
	}

	/* --- network --- */
	connect(creator) {
		const saved = this.restore()
		const meta = { name: ME.name, t: Date.now() }
		const h = {
			message: (m) => this.onMessage(m),
			presence: (list) => this.onPresence(list),
			status: (st) => this.onStatus(st, creator, saved),
		}
		this.net = NET === "local" ? new LocalNet(this.code, meta, h) : new SupaNet(this.code, meta, h)
	}
	close() {
		this.closed = true
		this.clear()
		this.net?.close()
		this.net = null
	}
	send(m) {
		m.from = ME.id
		this.net?.send(m)
	}
	// After a reload, pick up where this tab was (and take the game back if it was the host).
	save() {
		if (this.solo || !this.s) return
		store.set("mb-save", JSON.stringify({ code: this.code, s: this.s, my: this.my }), true)
	}
	restore() {
		try {
			const saved = JSON.parse(store.get("mb-save", true) || "null")
			const s = cleanState(saved?.s)
			if (!s || s.code !== this.code) return false
			this.s = s
			const my = saved.my || {}
			this.my = { pick: my.pick && cleanAction(my.pick.a) ? { r: num(my.pick.r), a: my.pick.a } : null, ready: my.ready == null ? null : num(my.ready) }
			return true
		} catch {
			return false
		}
	}
	onStatus(st, creator, saved) {
		if (this.closed) return
		if (st === "ok") {
			const first = this.status !== "ok" && this.status !== "lost"
			this.status = "ok"
			if (first && saved && this.isHost) this.becomeHost(false)
			else if (!this.s) {
				if (creator) this.becomeHost(true)
				else {
					this.send({ k: "hi" })
					this.later("orphan", 4000, () => this.orphanCheck())
				}
			} else if (this.isHost) this.publish()
			else this.send({ k: "hi" })
		} else if (st === "error" || st === "closed") {
			this.status = this.s ? "lost" : st === "error" ? "error" : this.status
		}
		render()
	}
	// Nobody answered: an empty room is yours, otherwise the first one in starts it.
	orphanCheck() {
		if (this.s) return
		const others = this.present.filter((p) => p.id !== ME.id)
		if (!others.length || this.present[0].id === ME.id) this.becomeHost(true)
		else {
			this.send({ k: "hi" })
			this.later("orphan", 4000, () => this.orphanCheck())
		}
	}
	onMessage(m) {
		if (this.closed || !m || typeof m !== "object") return
		if (m.k === "state") return this.onState(m.s)
		if (!isId(m.from)) return
		if (!this.isHost) {
			// The host itself asks for the state: it lost it (reload without storage). Someone else takes over.
			if (m.k === "hi" && this.s && m.from === this.s.host) this.elect(m.from)
			return
		}
		if (m.k === "hi") this.publish()
		else if (m.k === "pick") this.hostPick(m.from, m.r, m.a)
		else if (m.k === "ready") this.hostReady(m.from, m.r)
	}
	onState(raw) {
		const s = cleanState(raw)
		if (!s || s.code !== this.code) return
		const cur = this.s
		if (cur) {
			const newer = s.epoch > cur.epoch || (s.epoch === cur.epoch && (s.host === cur.host ? s.seq > cur.seq : s.host < cur.host))
			if (!newer) return
		}
		if (this.isHost && s.host !== ME.id) this.clear("h:")
		this.s = s
		this.clear("orphan")
		this.localDeadline = s.left == null ? null : performance.now() + s.left
		this.resend()
		this.save()
		this.checkHost()
		render()
	}
	// A pick or a "ready" the host has not acknowledged (it changed, or missed it) goes again.
	resend() {
		const s = this.s
		if (this.isHost || !this.me()) return
		if (s.phase === "choose" && this.my.pick?.r === s.round && !s.locked[ME.id]) this.send({ k: "pick", r: s.round, a: this.my.pick.a })
		if (s.phase === "reveal" && this.my.ready === s.round && !s.ready[ME.id]) this.send({ k: "ready", r: s.round })
	}
	onPresence(list) {
		if (this.closed) return
		this.presenceSeen = true
		this.present = list
			.filter((p) => p && isId(p.id))
			.map((p) => ({ id: p.id, name: str(p.name).trim(), t: +p.t || 0 }))
			.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1))
		if (this.isHost) this.hostPresence()
		else {
			this.checkHost()
			render()
		}
	}
	checkHost() {
		const s = this.s
		if (!s || this.isHost || !this.presenceSeen) return
		if (this.present.some((p) => p.id === s.host)) return this.clear("elect")
		if (this.tm.elect) return
		this.later("elect", 2500, () => {
			if (this.s && !this.isHost && !this.present.some((p) => p.id === this.s.host)) this.elect(this.s.host)
		})
	}
	// Next host: the first player still here, in seating order, then the first spectator.
	elect(gone) {
		const s = this.s
		const here = new Set(this.present.map((p) => p.id))
		here.delete(gone)
		const order = [...s.players.filter((p) => !p.bot).map((p) => p.id), ...s.order]
		const next = order.find((id) => here.has(id)) ?? this.present.find((p) => p.id !== gone)?.id
		if (next === ME.id) this.becomeHost(false)
	}

	/* --- host --- */
	becomeHost(fresh) {
		this.clear("elect")
		this.clear("orphan")
		if (fresh || !this.s) {
			this.s = {
				code: this.code, host: ME.id, epoch: 1, seq: 0, phase: "lobby",
				cfg: this.solo ? { bots: ui.bots, rounds: ui.rounds, timer: 0 } : { bots: 0, rounds: 8, timer: 30 },
				order: [ME.id], names: { [ME.id]: ME.name }, players: [], round: 0, sacs: [],
				locked: {}, ready: {}, last: null, left: null,
			}
			// Against bots there is no lobby: the game starts right away.
			if (this.solo) return this.hostStart()
		} else {
			const s = this.s
			s.host = ME.id
			s.epoch += 1
			this.picks = {}
			if (s.phase === "choose") {
				// Picks stayed with the old host: everyone sends theirs again.
				s.locked = {}
				const me = this.me()
				if (me && !me.rest && this.my.pick?.r === s.round && Engine.legal(s, ME.id).includes(this.my.pick.a)) {
					this.picks[ME.id] = this.my.pick.a
					s.locked[ME.id] = 1
				}
			}
		}
		this.hostSync()
		this.hostResume()
		this.publish()
		this.hostCheck()
	}
	publish() {
		const s = this.s
		s.seq += 1
		s.left = this.deadlineAt ? Math.max(0, Math.round(this.deadlineAt - performance.now())) : null
		this.localDeadline = this.deadlineAt || null
		if (this.net) this.send({ k: "state", s })
		this.save()
		render()
	}
	// Folds presence into the state; true when something visible changed.
	hostSync() {
		const s = this.s
		const before = JSON.stringify([s.order, s.names, s.players.map((p) => p.away), s.cfg.bots])
		const here = new Map(this.present.map((p) => [p.id, p]))
		here.set(ME.id, { id: ME.id, name: ME.name, t: 0 })
		for (const [id, p] of here) if (p.name) s.names[id] = p.name
		s.order = s.order.filter((id) => here.has(id))
		for (const p of this.present) if (!s.order.includes(p.id)) s.order.push(p.id)
		if (!s.order.includes(ME.id)) s.order.unshift(ME.id)
		if (s.phase === "lobby") s.cfg.bots = clamp(s.cfg.bots, 0, MAX_PLAYERS - Math.min(s.order.length, MAX_PLAYERS))
		else for (const p of s.players) if (!p.bot) {
			p.away = !here.has(p.id)
			if (s.names[p.id]) p.name = s.names[p.id]
		}
		return before !== JSON.stringify([s.order, s.names, s.players.map((p) => p.away), s.cfg.bots])
	}
	hostPresence() {
		if (this.hostSync()) this.publish()
		else render()
		this.hostCheck()
	}
	// (Re)arms the timers of the current phase: bots thinking, round clock, results clock.
	hostResume() {
		this.clear("h:")
		const s = this.s
		this.deadlineAt = 0
		if (s.phase === "choose") {
			for (const p of s.players) {
				if (!p.bot || p.rest || s.locked[p.id]) continue
				const ms = this.solo ? 300 + Math.random() * 900 : 700 + Math.random() * 2300
				this.later("h:bot:" + p.id, ms, () => this.botPick(p.id))
			}
			if (s.cfg.timer) {
				this.deadlineAt = performance.now() + s.cfg.timer * 1000
				this.later("h:deadline", s.cfg.timer * 1000, () => this.hostTimeout())
			}
		} else if (s.phase === "reveal" && !this.solo) {
			this.deadlineAt = performance.now() + REVEAL_MS
			this.later("h:reveal", REVEAL_MS, () => this.hostAdvance())
		}
	}
	hostConfig(patch) {
		const s = this.s
		if (!this.isHost || s.phase !== "lobby") return
		Object.assign(s.cfg, patch)
		s.cfg.bots = clamp(s.cfg.bots, 0, MAX_PLAYERS - Math.min(s.order.length, MAX_PLAYERS))
		this.publish()
	}
	hostStart() {
		const s = this.s
		if (!this.isHost || (s.phase !== "lobby" && s.phase !== "end")) return
		this.hostSync()
		const humans = s.order.slice(0, MAX_PLAYERS).map((id) => ({ id, name: s.names[id] || "Joueur" }))
		const nBots = clamp(s.cfg.bots, 0, MAX_PLAYERS - humans.length)
		if (humans.length + nBots < 2) return
		Engine.setup(s, humans, nBots)
		this.picks = {}
		this.my = { pick: null, ready: null }
		this.hostResume()
		this.publish()
	}
	hostRestart() {
		const s = this.s
		if (!this.isHost || s.phase !== "end") return
		if (this.solo) return this.hostStart()
		Object.assign(s, { phase: "lobby", players: [], round: 0, sacs: [], last: null, locked: {}, ready: {} })
		this.clear("h:")
		this.deadlineAt = 0
		this.hostSync()
		this.publish()
	}
	botPick(id) {
		const s = this.s
		const p = s.players.find((x) => x.id === id)
		if (s.phase !== "choose" || !p || p.rest || s.locked[id]) return
		this.picks[id] = Engine.bot(s, id)
		s.locked[id] = 1
		this.publish()
		this.hostCheck()
	}
	hostPick(id, r, a) {
		const s = this.s
		if (s.phase !== "choose" || r !== s.round) return
		const p = s.players.find((x) => x.id === id)
		if (!p || p.bot || p.rest || !Engine.legal(s, id).includes(a)) return
		this.picks[id] = a
		if (!s.locked[id]) {
			s.locked[id] = 1
			this.publish()
		}
		this.hostCheck()
	}
	hostReady(id, r) {
		const s = this.s
		if (s.phase !== "reveal" || r !== s.round) return
		const p = s.players.find((x) => x.id === id)
		if (!p || p.bot || s.ready[id]) return
		s.ready[id] = 1
		this.publish()
		this.hostCheck()
	}
	// Moves the game on once nobody is left to wait for.
	hostCheck() {
		const s = this.s
		if (!this.isHost) return
		if (s.phase === "choose") {
			const need = s.players.filter((p) => !p.rest)
			const waiting = need.filter((p) => !s.locked[p.id])
			// Absent players do not hold the table up: a bot plays for them.
			if (waiting.length && waiting.every((p) => p.bot || p.away)) {
				let changed = false
				for (const p of waiting) {
					if (p.bot) continue
					this.picks[p.id] = Engine.bot(s, p.id)
					s.locked[p.id] = 1
					changed = true
				}
				if (changed) this.publish()
			}
			if (need.every((p) => s.locked[p.id])) this.later("h:resolve", 700, () => this.hostResolve())
			else this.clear("h:resolve")
		} else if (s.phase === "reveal") {
			const humans = s.players.filter((p) => !p.bot && !p.away)
			if (humans.length && humans.every((p) => s.ready[p.id])) this.hostAdvance()
		}
	}
	hostTimeout() {
		const s = this.s
		if (s.phase !== "choose") return
		for (const p of s.players) {
			if (p.rest || s.locked[p.id]) continue
			this.picks[p.id] = p.bot || p.away ? Engine.bot(s, p.id) : null
			s.locked[p.id] = 1
		}
		this.hostResolve()
	}
	hostResolve() {
		const s = this.s
		if (s.phase !== "choose") return
		Engine.resolve(s, this.picks)
		this.picks = {}
		this.hostResume()
		this.publish()
	}
	hostAdvance() {
		const s = this.s
		if (s.phase !== "reveal") return
		Engine.advance(s)
		this.hostResume()
		this.publish()
	}

	/* --- this player --- */
	pick(a) {
		const s = this.s
		const me = this.me()
		if (!s || s.phase !== "choose" || !me || me.rest || !Engine.legal(s, ME.id).includes(a)) return
		this.my.pick = { r: s.round, a }
		if (this.isHost) this.hostPick(ME.id, s.round, a)
		else this.send({ k: "pick", r: s.round, a })
		this.save()
		render()
	}
	ready() {
		const s = this.s
		if (!s || s.phase !== "reveal" || !this.me()) return
		this.my.ready = s.round
		if (this.isHost) this.hostReady(ME.id, s.round)
		else this.send({ k: "ready", r: s.round })
		this.save()
		render()
	}
}

/* ------------------------------------------------------------------ */
/* Views                                                               */
/* ------------------------------------------------------------------ */

const ICONS = {
	bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
	users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
	lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
	hand: '<path d="M18 11V6a2 2 0 0 0-4 0"/><path d="M14 10V4a2 2 0 0 0-4 0v2"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-6-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
	grab: '<path d="M18 11.5V9a2 2 0 0 0-4 0v1.4"/><path d="M14 10V8a2 2 0 0 0-4 0v2"/><path d="M10 9.9V9a2 2 0 0 0-4 0v5"/><path d="M6 14a2 2 0 0 0-4 0"/><path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8 2 2 0 1 1 4 0"/>',
	zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
	check: '<path d="M20 6 9 17l-5-5"/>',
	moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
	clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
	copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
	out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
	book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
	crown: '<path d="M11.56 3.27a.5.5 0 0 1 .88 0l2.95 5.6a1 1 0 0 0 1.52.3l4.27-3.67a.5.5 0 0 1 .8.52l-2.83 10.25a1 1 0 0 1-.96.73H5.81a1 1 0 0 1-.96-.73L2.02 6.02a.5.5 0 0 1 .8-.52l4.27 3.67a1 1 0 0 0 1.52-.3z"/><path d="M5 21h14"/>',
	minus: '<path d="M5 12h14"/>',
	bag: '<path d="M9 3c1 .8 5 .8 6 0l-1.5 4c3.5 1.6 5.5 4.3 5.5 7.5 0 4-3.3 6.5-7 6.5s-7-2.5-7-6.5c0-3.2 2-5.9 5.5-7.5z"/><path d="M10.5 7h3"/>',
	back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
}
const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`
const COIN = '<svg class="coin" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.6"/><circle cx="10" cy="10" r="5.2"/></svg>'
const POUCH = '<svg class="pouch" viewBox="0 0 80 80" aria-hidden="true"><path class="pb" d="M30 12c4 3 16 3 20 0l-4 12c14 6 22 17 22 30 0 13-11 20-28 20S12 67 12 54c0-13 8-24 22-30z"/><path class="tie" d="M33 24c5 3 9 3 14 0"/></svg>'
const LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="40" cy="40" r="19" fill="var(--gold)" stroke="var(--gold-dk)" stroke-width="2.5"/><circle cx="40" cy="40" r="11.5" fill="none" stroke="var(--gold-hi)" stroke-width="3"/><circle cx="24" cy="26" r="19" fill="var(--gold)" stroke="var(--gold-dk)" stroke-width="2.5"/><circle cx="24" cy="26" r="11.5" fill="none" stroke="var(--gold-hi)" stroke-width="3"/></svg>'

const RULES = `<div class="rules-body">
<ol>
<li><b>Au centre</b>, des bourses de pièces : une de moins que de joueurs (deux à deux joueurs).</li>
<li><b>À chaque manche</b>, tout le monde choisit en même temps, en secret :
<ul>
<li><b>une bourse</b> : si tu es seul à la viser, tu prends toutes ses pièces ;</li>
<li><b>le butin d'un autre joueur</b> : si tu es seul à le viser, tu le lui voles ;</li>
<li><b>poser la main sur ton butin</b> : il passe à l'abri pour de bon, personne ne peut plus te le voler, mais tu passes la manche suivante.</li>
</ul></li>
<li><b>Collision</b> : si plusieurs joueurs visent la même bourse ou le même butin, personne ne le prend. Une bourse que personne n'a prise gagne une pièce.</li>
<li><b>Fin de partie</b> : après la dernière manche, chacun compte son butin et ses pièces à l'abri. Le plus riche gagne ; en cas d'égalité, celui qui a le plus à l'abri.</li>
</ol>
<p class="muted">Tant que tout le monde n'a pas choisi, tu peux changer d'avis.</p>
</div>`

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c])
const coins = (n) => `${n} pièce${n > 1 ? "s" : ""}`
const initial = (name) => esc(([...String(name || "?").trim()][0] || "?").toUpperCase())
const colorOf = (i) => `oklch(0.58 0.14 ${HUES[i % HUES.length]})`
// "de" before a name, elided before a vowel or a mute h: "le butin d'Iris".
const de = (name) => (/^[aeiouyhàâäéèêëîïôöùûüœ]/i.test(String(name).trim()) ? "d'" : "de ")
const joinNames = (list) => (list.length < 2 ? list.join("") : list.slice(0, -1).join(", ") + " et " + list[list.length - 1])

function nameOf(id) {
	const s = room.s
	return s.players.find((p) => p.id === id)?.name || s.names?.[id] || "?"
}
function stepper(act, key, val, min, max, enabled = true) {
	return `<span class="stepper">
<button type="button" data-do="${act}" data-key="${key}" data-v="-1" data-k="${act}-${key}-m" aria-label="Un de moins" ${enabled && val > min ? "" : "disabled"}>−</button>
<output aria-live="polite">${val}</output>
<button type="button" data-do="${act}" data-key="${key}" data-v="1" data-k="${act}-${key}-p" aria-label="Un de plus" ${enabled && val < max ? "" : "disabled"}>+</button>
</span>`
}
function seg(act, key, values, current, label, enabled = true) {
	return `<span class="seg" role="group" aria-label="${label}">${values
		.map(([v, text]) => `<button type="button" data-do="${act}" data-key="${key}" data-v="${v}" data-k="${act}-${key}-${v}" aria-pressed="${v === current}" ${enabled ? "" : "disabled"}>${text}</button>`)
		.join("")}</span>`
}
const ROUNDS = [[5, "5"], [8, "8"], [12, "12"]]
const TIMERS = [[0, "Libre"], [15, "15 s"], [30, "30 s"], [60, "60 s"]]

function homeView() {
	const invited = ui.code.length === 4
	return `
<a class="back" href="../">${icon("back")} Tous les jeux</a>
<header class="hero">
	<div class="logo">${LOGO}</div>
	<h1>Main basse</h1>
	<p class="muted">Un jeu de pièces et de nerfs</p>
	<p class="lede">Des bourses de pièces au centre, une de moins que de joueurs. Tout le monde choisit en même temps : seul sur une cible, tu ramasses ; à plusieurs, personne ne prend rien.</p>
	<p class="tags"><span>2 à 10 joueurs</span><span>5 à 10 minutes</span><span>En ligne ou contre des bots</span></p>
</header>
<form class="card" data-form="name" autocomplete="off">
	<div class="field">
		<label for="name">Ton prénom</label>
		<input type="text" id="name" data-k="name" maxlength="16" placeholder="Camille" value="${esc(ME.name)}" autocomplete="given-name">
	</div>
	${ui.error ? `<p class="err" role="alert">${esc(ui.error)}</p>` : ""}
</form>
<div class="modes">
	<section class="card mode">
		<h2>${icon("bot")} Contre des bots</h2>
		<p class="muted">Une partie tout de suite, face à 1 à 9 bots.</p>
		<div class="opt"><span>Bots</span>${stepper("ui-step", "bots", ui.bots, 1, MAX_PLAYERS - 1)}</div>
		<div class="opt"><span>Manches</span>${seg("ui-set", "rounds", ROUNDS, ui.rounds, "Nombre de manches")}</div>
		<button class="btn primary big" type="button" data-do="solo" data-k="solo">Jouer contre ${ui.bots} bot${ui.bots > 1 ? "s" : ""}</button>
	</section>
	<section class="card mode ${invited ? "hl" : ""}">
		<h2>${icon("users")} En ligne avec des collègues</h2>
		${invited
			? `<p>On t'attend dans la salle <b class="mono">${esc(ui.code)}</b> : indique ton prénom, puis rejoins-la.</p>`
			: `<p class="muted">Crée une salle, envoie le lien, et complète la table avec des bots si vous êtes peu.</p>`}
		<form class="join" data-form="join">
			<input type="text" id="code" data-k="code" maxlength="4" placeholder="Code" value="${esc(ui.code)}" aria-label="Code de la salle" autocomplete="off" autocapitalize="characters" spellcheck="false">
			<button class="btn ${invited ? "primary" : ""}" type="submit" data-k="join">Rejoindre</button>
		</form>
		<div class="or">ou</div>
		<button class="btn ${invited ? "" : "primary"} big" type="button" data-do="create" data-k="create">Créer une salle</button>
	</section>
</div>
<details class="card rules" ${ui.rulesOpen ? "open" : ""}>
	<summary><h2>${icon("book")} Règles</h2></summary>
	${RULES}
</details>`
}

function topBar(extra = "") {
	return `<header class="top">
	<div class="brand">${COIN} Main basse</div>
	<div class="meta">${extra}</div>
	<div class="row">
		<button class="btn ghost" type="button" data-do="rules" data-k="rules">${icon("book")} Règles</button>
		<button class="btn ghost" type="button" data-do="leave" data-k="leave">${icon("out")} Quitter</button>
	</div>
</header>${room.status === "lost" ? `<p class="lost" role="status">Connexion perdue, nouvelle tentative…</p>` : ""}`
}

function connectingView() {
	const failed = room.status === "error"
	return `${topBar(`<span>Salle <b class="mono">${esc(room.code)}</b></span>`)}
<section class="card">
	<h2>${failed ? "La salle ne répond pas" : "Connexion à la salle…"}</h2>
	<p class="muted">${failed
		? "Le jeu en ligne n'arrive pas à se connecter. Vérifie ta connexion : une nouvelle tentative est en cours. Tu peux aussi jouer contre des bots."
		: "Un instant, on rejoint la table."}</p>
	${failed ? `<div class="row"><button class="btn" type="button" data-do="leave">Retour à l'accueil</button></div>` : ""}
</section>`
}

function lobbyView() {
	const s = room.s
	const host = room.isHost
	const url = shareUrl()
	const humans = s.order.slice(0, MAX_PLAYERS)
	const watchers = s.order.slice(MAX_PLAYERS)
	const maxBots = MAX_PLAYERS - humans.length
	const total = humans.length + Math.min(s.cfg.bots, maxBots)
	const list = humans
		.map((id, i) => `<li><span class="av" style="--pc:${colorOf(i)}">${initial(s.names[id])}</span><span class="nm">${esc(s.names[id] || "?")}${id === ME.id ? " <small class=\"muted\">(toi)</small>" : ""}</span>${id === s.host ? '<span class="badge host">Hôte</span>' : ""}</li>`)
		.concat(Array.from({ length: Math.min(s.cfg.bots, maxBots) }, (_, k) => `<li><span class="av" style="--pc:${colorOf(humans.length + k)}">${icon("bot")}</span><span class="nm muted">Bot ${k + 1}</span><span class="badge">Bot</span></li>`))
		.join("")
	return `${topBar(`<span>Salle <b class="mono">${esc(s.code)}</b></span>`)}
<section class="card code-card">
	<p class="eyebrow">Code de la salle</p>
	<div class="code" aria-label="Code ${esc(s.code.split("").join(" "))}">${esc(s.code)}</div>
	<p class="muted">Envoie ce lien à tes collègues pour qu'ils te rejoignent :</p>
	<div class="row"><span class="link">${esc(url.replace(/^https?:\/\//, ""))}</span><button class="btn" type="button" data-do="copy" data-k="copy">${icon("copy")} <span>Copier le lien</span></button></div>
</section>
<div class="lobby">
	<section class="card">
		<h2>Joueurs <small>${total} / ${MAX_PLAYERS}</small></h2>
		<ul class="who">${list}</ul>
		${watchers.length ? `<p class="muted">Table pleine : ${esc(joinNames(watchers.map((id) => s.names[id] || "?")))} ${watchers.length > 1 ? "regardent" : "regarde"} la partie.</p>` : ""}
	</section>
	<section class="card">
		<h2>Réglages</h2>
		<div class="opt"><span>Bots</span>${stepper("cfg-step", "bots", Math.min(s.cfg.bots, maxBots), 0, maxBots, host)}</div>
		<div class="opt"><span>Manches</span>${seg("cfg-set", "rounds", ROUNDS, s.cfg.rounds, "Nombre de manches", host)}</div>
		<div class="opt"><span>Temps pour choisir</span>${seg("cfg-set", "timer", TIMERS, s.cfg.timer, "Temps pour choisir", host)}</div>
		${host
			? `<button class="btn primary big" type="button" data-do="start" data-k="start" ${total >= 2 ? "" : "disabled"}>Lancer la partie</button>
			   ${total < 2 ? `<p class="muted">Il faut au moins 2 joueurs : attends un collègue ou ajoute un bot.</p>` : ""}`
			: `<p class="muted">${esc(s.names[s.host] || "L'hôte")} règle la partie et la lance.</p>`}
	</section>
</div>`
}

function targetText(a) {
	if (a === "g") return "ton propre butin, pour le mettre à l'abri"
	if (a[0] === "s") return `la bourse ${LETTERS[+a.slice(1)]}`
	return `le butin ${de(nameOf(a.slice(2)))}${esc(nameOf(a.slice(2)))}`
}

// What happened to me this round, in one or two sentences.
function myOutcome(s) {
	const out = []
	let mood = ""
	const L = (i) => LETTERS[i]
	for (const e of s.last.ev) {
		const mine = e.id === ME.id
		if (e.t === "take" && mine) {
			out.push(`Tu prends la bourse ${L(e.sac)} : +${coins(e.n)}.`)
			mood = "you-win"
		} else if (e.t === "steal" && mine) {
			out.push(`Tu voles ${coins(e.n)} à ${esc(nameOf(e.victim))}.`)
			mood = "you-win"
		} else if (e.t === "blocked" && mine) out.push(`Raté : ${esc(nameOf(e.victim))} avait posé la main sur son butin.`)
		else if (e.t === "guard" && mine) out.push(`Tes ${coins(e.n)} sont à l'abri. Tu passes la prochaine manche.`)
		else if (e.t === "idle" && mine) out.push("Trop tard : tu n'as rien choisi.")
		else if (e.t === "clash" && e.ids.includes(ME.id))
			out.push(e.sac != null ? `Collision sur la bourse ${L(e.sac)} : personne ne la prend.` : `Collision sur le butin ${de(nameOf(e.victim))}${esc(nameOf(e.victim))}.`)
		if (e.t === "steal" && e.victim === ME.id) {
			out.push(`${esc(nameOf(e.id))} te vole ${coins(e.n)} !`)
			mood = "you-lose"
		}
		if (e.t === "blocked" && e.victim === ME.id) out.push(`${esc(nameOf(e.id))} visait ton butin : ta main l'a protégé.`)
	}
	if (s.last.act[ME.id] === "r") out.unshift("Tu te reposais cette manche.")
	return { text: out.join(" ") || "Rien pour toi cette manche.", mood }
}

function banner() {
	const s = room.s
	const me = room.me()
	const clock = room.localDeadline ? `<span class="clock">${icon("clock")} <span data-left></span></span>` : ""
	if (s.phase === "reveal") {
		if (!me) return `<div class="banner"><p>Résultats de la manche ${s.round}.</p>${clock}</div>`
		const o = myOutcome(s)
		return `<div class="banner big ${o.mood}"><p>${o.text}</p></div>`
	}
	const waiting = s.players.filter((p) => !p.rest && !s.locked[p.id] && p.id !== ME.id)
	const waitText = waiting.length ? `En attente ${de(waiting[0].name)}${esc(joinNames(waiting.map((p) => p.name)))}.` : "Tout le monde a choisi."
	let main
	if (!me) main = `Partie en cours : tu regardes. Tu joueras à la prochaine.<span class="sub">${waitText}</span>`
	else if (me.rest) main = `Ta main est posée sur ton trésor : tu passes cette manche.<span class="sub">${waitText}</span>`
	else if (room.my.pick?.r === s.round) main = `Tu vises ${targetText(room.my.pick.a)}.<span class="sub">Tu peux changer d'avis tant que tout le monde n'a pas choisi. ${waitText}</span>`
	else main = `À toi : vise une bourse, le butin d'un joueur, ou pose la main sur le tien.<span class="sub">${waitText}</span>`
	return `<div class="banner"><p>${main}</p>${clock}</div>`
}

function bagView(n, i) {
	const s = room.s
	const a = "s" + i
	const rev = s.phase === "reveal"
	const can = !rev && room.legal.includes(a)
	const sel = !rev && room.selected === a
	let cls = ""
	let foot = ""
	if (rev) {
		const ids = Object.keys(s.last.act).filter((id) => s.last.act[id] === a)
		cls = ids.length > 1 ? "clash" : ids.length === 1 ? "win" : ""
		foot = ids.length > 1
			? `<span class="out">${icon("zap")} Collision</span><span class="names">${esc(joinNames(ids.map(nameOf)))}</span>`
			: ids.length
				? `<span class="out">${icon("check")} +${n}</span><span class="names">pour ${esc(nameOf(ids[0]))}</span>`
				: `<span class="out mute">Personne</span><span class="names">+1 au prochain tour</span>`
	}
	return `<button class="bag ${cls} ${sel ? "sel" : ""}" type="button" data-do="pick" data-a="${a}" data-k="${a}" ${can ? "" : "disabled"} aria-pressed="${sel}" aria-label="Bourse ${LETTERS[i]} : ${coins(n)}">
	<span class="pouch-w">${POUCH}<b class="n">${n}</b></span>
	<span class="bn">Bourse ${LETTERS[i]}</span>
	${rev ? `<span class="foot">${foot}</span>` : ""}
</button>`
}

const avatar = (p) => (p.bot ? icon("bot") : initial(p.name))
// Seat order, with my own seat first.
function seats(s) {
	return s.players.map((p, i) => ({ p, i })).sort((a, b) => (b.p.id === ME.id) - (a.p.id === ME.id))
}

function cardView({ p, i }) {
	const s = room.s
	const mine = p.id === ME.id
	const a = mine ? "g" : "v:" + p.id
	const can = room.legal.includes(a)
	const sel = room.selected === a
	const [status, stCls] = p.rest
		? [`${icon("moon")} Main posée : passe son tour`, "rest"]
		: p.away
			? ["Hors ligne : un bot joue à sa place", ""]
			: s.locked[p.id]
				? [`${icon("check")} A choisi`, "done"]
				: ['Réfléchit<span class="dots"><i>.</i><i>.</i><i>.</i></span>', "think"]
	const cta = can ? `<span class="cta">${mine ? "Poser la main" : "Voler"}</span>` : ""
	const aria = mine ? `Poser la main sur ton butin : ${coins(p.butin)}` : `Voler le butin ${de(p.name)}${esc(p.name)} : ${coins(p.butin)}`
	return `<article class="pl ${mine ? "me" : ""} ${p.away ? "away" : ""}" style="--pc:${colorOf(i)}">
	<header><span class="av">${avatar(p)}</span><span class="nm">${esc(p.name)}${mine ? " <small>(toi)</small>" : ""}</span></header>
	<div class="st ${stCls}">${status}</div>
	<button class="tgt ${mine ? "mine" : ""} ${sel ? "sel" : ""}" type="button" data-do="pick" data-a="${esc(a)}" data-k="${esc(a)}" ${can ? "" : "disabled"} aria-pressed="${sel}" aria-label="${aria}">
		<span class="lbl">${mine ? "Ton butin" : "Butin"}</span>${cta}
		<span class="val">${COIN}${p.butin}</span>
	</button>
	<div class="safe"><span class="lbl">${icon("lock")} À l'abri</span><span class="val">${p.abri}</span></div>
	<div class="tot"><span>Total</span><b>${p.butin + p.abri}</b></div>
</article>`
}

const pill = (cls, ic, text) => `<span class="pill ${cls}">${icon(ic)}<span>${text}</span></span>`

// What a player aimed at, with what was in it.
function actionText(id, a) {
	const L = room.s.last
	if (a === "r") return `${icon("moon")}<span>Au repos</span>`
	if (a == null) return `${icon("clock")}<span>Rien choisi</span>`
	if (a === "g") return `${icon("hand")}<span>Main posée sur ${id === ME.id ? "ton" : "son"} butin</span>`
	if (a[0] === "s") {
		const i = +a.slice(1)
		return `${icon("bag")}<span>Bourse ${LETTERS[i]} <small>${coins(L.sacs[i] ?? 0)}</small></span>`
	}
	const v = a.slice(2)
	return `${icon("grab")}<span>Butin ${de(nameOf(v))}${esc(nameOf(v))} <small>${coins(L.butin[v] ?? 0)}</small></span>`
}

// What came of it, then what the others did to this player.
function resultPills(id) {
	const L = room.s.last
	const out = []
	const with_ = (ids) => esc(joinNames(ids.filter((x) => x !== id).map(nameOf)))
	for (const e of L.ev) {
		if (e.t === "take" && e.id === id) out.push(pill("ok", "check", `Prend ${coins(e.n)}`))
		else if (e.t === "steal" && e.id === id) out.push(pill("ok", "grab", `Vole ${coins(e.n)}`))
		else if (e.t === "clash" && e.ids.includes(id)) out.push(pill("bad", "zap", `Collision avec ${with_(e.ids)}`))
		else if (e.t === "blocked" && e.id === id) out.push(pill("bad", "hand", `Raté : ${esc(nameOf(e.victim))} avait posé la main`))
		else if (e.t === "guard" && e.id === id) out.push(pill("safe", "lock", `Met ${coins(e.n)} à l'abri`))
		else if (e.t === "idle" && e.id === id) out.push(pill("mute", "clock", "Trop tard"))
	}
	if (L.act[id] === "r") out.push(pill("mute", "moon", "Passe son tour"))
	for (const e of L.ev) {
		if (e.t === "steal" && e.victim === id) out.push(pill("bad", "grab", `Volé par ${esc(nameOf(e.id))} : −${e.n}`))
		else if (e.t === "blocked" && e.victim === id) out.push(pill("safe", "hand", `A bloqué ${esc(nameOf(e.id))}`))
		else if (e.t === "clash" && e.victim === id) out.push(pill("mute", "zap", `Visé par ${esc(joinNames(e.ids.map(nameOf)))} (collision)`))
	}
	return out.join("")
}

// One row per player: who, what they aimed at, what came of it, where they stand.
function summaryList() {
	const s = room.s
	const rows = seats(s).map(({ p, i }, k) => `<li class="rr ${p.id === ME.id ? "me" : ""}" style="--pc:${colorOf(i)};--n:${k}">
	<div class="rr-who"><span class="av">${avatar(p)}</span><span class="nm">${esc(p.name)}${p.id === ME.id ? " <small>(toi)</small>" : ""}</span></div>
	<div class="rr-act">${actionText(p.id, s.last.act[p.id])}</div>
	<div class="rr-res">${resultPills(p.id)}</div>
	<div class="rr-tot"><b>${COIN}${p.butin + p.abri}</b><small>${p.butin} en butin · ${p.abri} à l'abri</small></div>
</li>`)
	return `<div class="sum-body">
	<div class="sum-head" aria-hidden="true"><span>Joueur</span><span>A visé</span><span>Résultat</span><span>Total</span></div>
	<ol class="rows">${rows.join("")}</ol>
</div>`
}

function resultsView(fresh) {
	const s = room.s
	const me = room.me()
	const humans = s.players.filter((p) => !p.bot && !p.away)
	const nReady = humans.filter((p) => s.ready[p.id]).length
	const imReady = !!s.ready[ME.id] || room.my.ready === s.round
	const lastRound = s.round >= s.cfg.rounds
	const label = imReady ? "Prêt, on attend les autres" : lastRound ? "Voir le classement" : "Manche suivante"
	const info = room.solo
		? ""
		: `<span class="muted">${nReady} / ${humans.length} prêt${nReady > 1 ? "s" : ""}${room.localDeadline ? ` · suite dans <span data-left></span>` : ""}</span>`
	return `<section class="card sum ${fresh ? "anim" : ""}" aria-labelledby="res-t">
	<h2 id="res-t">Manche ${s.round} : qui a fait quoi</h2>
	${summaryList()}
	<div class="row">${me ? `<button class="btn primary big" type="button" data-do="ready" data-k="ready" ${imReady ? "disabled" : ""}>${label}</button>` : ""}${info}</div>
</section>`
}

function gameView() {
	const s = room.s
	const me = room.me()
	const rev = s.phase === "reveal"
	room.legal = !rev && me ? Engine.legal(s, ME.id) : []
	room.selected = room.my.pick?.r === s.round ? room.my.pick.a : null
	const fresh = rev && room.animRound !== s.round
	if (fresh) room.animRound = s.round
	const meta = `<span>Manche <b>${s.round}</b> / ${s.cfg.rounds}</span>${room.solo ? "" : `<span>Salle <b class="mono">${esc(s.code)}</b></span>`}`
	const felt = (title, note, values) => `<section class="felt ${room.legal.length || rev ? "" : "off"} ${fresh ? "anim" : ""}" aria-label="Bourses au centre">
	<div class="felt-h"><h2>${title}</h2><p>${note}</p></div>
	<div class="bags">${values.map(bagView).join("")}</div>
</section>`
	if (rev) {
		return `${topBar(meta)}
${banner()}
<div class="timer" data-timer hidden><i></i></div>
${resultsView(fresh)}
${felt("Au centre, cette manche", "Ce que contenait chaque bourse, et qui l'a visée.", s.last.sacs)}`
	}
	const prev = s.last && s.round > 1
		? `<details class="card prev" ${ui.prevOpen ? "open" : ""}><summary><h2>Manche ${s.round - 1} : qui a fait quoi</h2></summary>${summaryList()}</details>`
		: ""
	return `${topBar(meta)}
${banner()}
<div class="timer" data-timer hidden><i></i></div>
${felt("Au centre", "Une bourse que personne ne prend gagne une pièce.", s.sacs)}
<section class="players-sec" aria-labelledby="pl-t">
	<div class="sec-h"><h2 id="pl-t">Les joueurs</h2><p class="muted">Touche le butin d'un joueur pour le voler, ou le tien pour poser la main dessus.</p></div>
	<div class="players">${seats(s).map(cardView).join("")}</div>
</section>
${prev}`
}

function endView() {
	const s = room.s
	const rows = Engine.ranking(s)
	const best = rows.filter((r) => r.rank === 1)
	const iWin = best.some((r) => r.id === ME.id)
	const title = iWin && best.length === 1
		? `Tu gagnes avec ${coins(best[0].total)} !`
		: `${esc(joinNames(best.map((r) => r.name)))} ${best.length > 1 ? "gagnent" : "gagne"} avec ${coins(best[0].total)}.`
	const list = rows
		.map((r) => `<li class="${r.rank === 1 ? "first" : ""}">
	<span class="pos">${r.rank === 1 ? icon("crown") : r.rank}</span>
	<span class="av" style="--pc:${colorOf(r.i)}">${r.bot ? icon("bot") : initial(r.name)}</span>
	<span class="nm">${esc(r.name)}${r.id === ME.id ? " (toi)" : ""}<small>${r.abri} à l'abri · ${r.butin} en butin${r.away ? " · hors ligne" : ""}</small></span>
	<span class="sc">${COIN}${r.total}</span>
</li>`)
		.join("")
	const again = room.isHost
		? `<button class="btn primary big" type="button" data-do="restart" data-k="restart">${room.solo ? "Rejouer" : "Nouvelle partie"}</button>`
		: `<p class="muted">${esc(s.names[s.host] || "L'hôte")} peut lancer une nouvelle partie.</p>`
	return `${topBar(room.solo ? "" : `<span>Salle <b class="mono">${esc(s.code)}</b></span>`)}
<section class="card">
	<p class="eyebrow">Partie terminée · ${s.cfg.rounds} manches</p>
	<p class="win-t">${title}</p>
	<ol class="rank">${list}</ol>
	<div class="row">${again}<button class="btn" type="button" data-do="leave">Retour à l'accueil</button></div>
</section>`
}

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */

const app = document.getElementById("app")
const live = document.getElementById("live")
let room = null
const ui = {
	bots: clamp(+store.get("mb-bots") || 3, 1, MAX_PLAYERS - 1),
	rounds: [5, 8, 12].includes(+store.get("mb-rounds")) ? +store.get("mb-rounds") : 8,
	code: (params.get("salle") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4),
	error: "",
	rulesOpen: !store.get("mb-seen"),
	prevOpen: false,
}
store.set("mb-seen", "1")
let lastAnnounce = ""

function render() {
	const k = document.activeElement?.dataset?.k
	let html
	if (!room) html = homeView()
	else if (!room.s) html = connectingView()
	else if (room.s.phase === "lobby") html = lobbyView()
	else if (room.s.phase === "end") html = endView()
	else html = gameView()
	app.innerHTML = html
	if (k) {
		const el = app.querySelector(`[data-k="${CSS.escape(k)}"]`)
		if (el && !el.disabled) el.focus({ preventScroll: true })
	}
	announce()
	tick()
}

// Screen readers hear the start of each round and its outcome, not every refresh.
function announce() {
	const s = room?.s
	let text = ""
	if (s?.phase === "choose") text = `Manche ${s.round} sur ${s.cfg.rounds}.`
	else if (s?.phase === "reveal") text = room.me() ? myOutcome(s).text : `Résultats de la manche ${s.round}.`
	else if (s?.phase === "end") text = "Partie terminée."
	const key = `${s?.phase}:${s?.round}:${text}`
	if (key !== lastAnnounce) {
		lastAnnounce = key
		live.textContent = text
	}
}

function tick() {
	if (!room?.s) return
	const left = room.localDeadline ? Math.max(0, room.localDeadline - performance.now()) : null
	for (const el of app.querySelectorAll("[data-left]")) el.textContent = left == null ? "" : Math.ceil(left / 1000) + " s"
	const bar = app.querySelector("[data-timer]")
	if (!bar) return
	if (left == null) return void (bar.hidden = true)
	bar.hidden = false
	const total = room.s.phase === "choose" ? room.s.cfg.timer * 1000 : REVEAL_MS
	bar.firstElementChild.style.transform = `scaleX(${Math.min(1, left / total)})`
}
setInterval(tick, 250)

function shareUrl() {
	const u = new URL(location.pathname, location.origin)
	u.searchParams.set("salle", room.code)
	if (NET === "local") u.searchParams.set("reseau", "local")
	return u.href
}
function newCode() {
	return Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join("")
}

function startSolo() {
	ME.name = ME.name || "Toi"
	ui.error = ""
	room = new Room("solo", null)
	room.becomeHost(true)
	scrollTo(0, 0)
}

function startOnline(code, creator) {
	if (!ME.name) {
		ui.error = "Indique ton prénom pour jouer en ligne."
		render()
		document.getElementById("name")?.focus()
		return
	}
	if (!/^[A-Z0-9]{4}$/.test(code)) {
		ui.error = "Le code d'une salle a 4 caractères."
		render()
		document.getElementById("code")?.focus()
		return
	}
	ui.error = ""
	if (store.get("mb-room", true) !== code) store.del("mb-save", true)
	store.set("mb-room", code, true)
	const u = new URL(location.href)
	u.search = ""
	u.searchParams.set("salle", code)
	if (NET === "local") u.searchParams.set("reseau", "local")
	history.replaceState(null, "", u)
	room = new Room("online", code)
	room.connect(creator)
	render()
	scrollTo(0, 0)
}

function leave() {
	if (room && !room.solo && room.s && room.s.phase !== "lobby" && room.s.phase !== "end" && room.me()) {
		if (!confirm("Quitter la partie en cours ? Un bot jouera à ta place.")) return
	}
	room?.close()
	room = null
	store.del("mb-room", true)
	store.del("mb-save", true)
	ui.code = ""
	const u = new URL(location.href)
	u.search = NET === "local" ? "?reseau=local" : ""
	history.replaceState(null, "", u)
	render()
}

async function copyLink(btn) {
	const url = shareUrl()
	let ok = false
	try {
		await navigator.clipboard.writeText(url)
		ok = true
	} catch {}
	const span = btn.querySelector("span")
	if (span) span.textContent = ok ? "Lien copié" : "Copie impossible : sélectionne le lien"
	setTimeout(() => span && (span.textContent = "Copier le lien"), 2000)
}

app.addEventListener("click", (e) => {
	const b = e.target.closest("[data-do]")
	if (!b || b.disabled) return
	const d = b.dataset
	const v = +d.v
	switch (d.do) {
		case "solo": return startSolo()
		case "create": return startOnline(newCode(), true)
		case "ui-step":
			ui.bots = clamp(ui.bots + v, 1, MAX_PLAYERS - 1)
			store.set("mb-bots", ui.bots)
			return render()
		case "ui-set":
			ui.rounds = v
			store.set("mb-rounds", v)
			return render()
		case "cfg-step": return room.hostConfig({ [d.key]: room.s.cfg[d.key] + v })
		case "cfg-set": return room.hostConfig({ [d.key]: v })
		case "start": return room.hostStart()
		case "pick": return room.pick(d.a)
		case "ready": return room.ready()
		case "restart": return room.hostRestart()
		case "leave": return leave()
		case "copy": return copyLink(b)
		case "rules": return openRules()
	}
})
app.addEventListener("input", (e) => {
	if (e.target.id === "name") {
		ME.name = e.target.value.trim().slice(0, 16)
		store.set("mb-name", ME.name)
		store.set("mb-name", ME.name, true)
	} else if (e.target.id === "code") {
		ui.code = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4)
	}
})
app.addEventListener("toggle", (e) => {
	if (e.target.matches?.("details.rules")) ui.rulesOpen = e.target.open
	if (e.target.matches?.("details.prev")) ui.prevOpen = e.target.open
}, true)
app.addEventListener("submit", (e) => {
	e.preventDefault()
	if (e.target.dataset.form === "join") startOnline(ui.code, false)
})

const dlg = document.getElementById("rules-dlg")
document.getElementById("rules-dlg-body").innerHTML = RULES
dlg.addEventListener("click", (e) => {
	if (e.target === dlg || e.target.closest("[data-close]")) dlg.close()
})
function openRules() {
	if (typeof dlg.showModal === "function") dlg.showModal()
	else dlg.setAttribute("open", "")
}

// A reload inside a room you had joined takes you straight back to it.
if (ui.code && ME.name && store.get("mb-room", true) === ui.code) startOnline(ui.code, false)
else render()
