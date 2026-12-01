// Dégaine, network: transports, the room (the host runs the game, everyone mirrors its state)
// and the matchmaking queue. Online play needs no table: Supabase Realtime broadcast + presence.
"use strict"

const EMOTES = ["👍", "😂", "😮", "😡", "😭", "😎", "🔥", "🤠"]
const PHRASES = ["Bien joué !", "Je suis Fidèle, promis", "Menteur !", "Pas moi !", "Raté !", "On fait équipe ?", "Visez-le !", "GG"]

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

let supabaseClient
class SupaNet {
	constructor(channel, meta, h) {
		this.closed = false
		loadSupabase()
			.then((sb) => {
				if (this.closed) return
				// No session: the game never touches the account used on /cours/.
				supabaseClient ||= sb.createClient(SUPABASE_URL, SUPABASE_KEY, {
					auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "degaine" },
				})
				const ch = (this.ch = supabaseClient.channel(channel, { config: { broadcast: { self: false }, presence: { key: ME.id } } }))
				ch.on("broadcast", { event: "m" }, ({ payload }) => this.closed || h.message(payload))
				ch.on("presence", { event: "sync" }, () => {
					if (this.closed) return
					h.presence(Object.entries(ch.presenceState()).map(([id, metas]) => ({ ...metas[0], id })))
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
		if (this.ch) supabaseClient.removeChannel(this.ch)
	}
}

// Same interface over BroadcastChannel, with a heartbeat standing in for presence.
class LocalNet {
	constructor(channel, meta, h) {
		this.h = h
		this.meta = meta
		this.peers = new Map()
		this.closed = false
		this.bc = new BroadcastChannel(channel)
		this.bc.onmessage = (e) => {
			const m = e.data
			if (this.closed || !m) return
			if (!m.__p) return h.message(m)
			if (m.leave) {
				if (this.peers.delete(m.id)) this.emit()
				return
			}
			const known = this.peers.get(m.id)
			this.peers.set(m.id, { ...m.meta, id: m.id, seen: Date.now() })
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
		this.h.presence([{ ...this.meta, id: ME.id }, ...[...this.peers.values()].map(({ seen, ...p }) => p)])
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
const makeNet = (channel, meta, h) => (NET === "local" ? new LocalNet(channel, meta, h) : new SupaNet(channel, meta, h))
const cleanPresence = (p) => ({ id: p.id, name: str(p.name).trim(), t: +p.t || 0, elo: num(p.elo ?? 1000, 0, 4000), look: cleanLook(p.look), heroes: cleanHeroes(p.heroes) })
const myMeta = () => ({ name: ME.name, t: Date.now(), elo: Profile.d.elo, look: Profile.look(), heroes: Profile.heroes() })

/* ------------------------------------------------------------------ */
/* Room                                                                */
/* ------------------------------------------------------------------ */

class Room {
	// mode: "solo" (no network) or "online". preset: a table made by matchmaking.
	constructor(mode, code, preset = null) {
		this.mode = mode
		this.code = code
		this.preset = preset
		this.s = null
		this.present = [{ id: ME.id, ...myMeta() }]
		this.presenceSeen = false
		this.status = mode === "solo" ? "ok" : "connecting"
		this.tm = {}
		this.deadlineAt = 0
		this.dkey = ""
		this.localDeadline = null
		this.closed = false
		this.bubbles = {}
		this.chat = []
		this.lastSocial = {}
		this.lastEv = 0
		this.evGid = ""
		this.stats = {}
		this.created = Date.now()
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
	nameOf(id) {
		return this.s?.players?.find((p) => p.id === id)?.name || this.s?.names?.[id] || "?"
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
		this.net = makeNet("degaine:" + this.code, myMeta(), {
			message: (m) => this.onMessage(m),
			presence: (list) => this.onPresence(list),
			status: (st) => this.onStatus(st, creator, saved),
		})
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
		store.set("dg-save", JSON.stringify({ code: this.code, s: this.s }), true)
	}
	restore() {
		try {
			const saved = JSON.parse(store.get("dg-save", true) || "null")
			const s = cleanState(saved?.s)
			if (!s || s.code !== this.code) return false
			this.s = s
			this.lastEv = s.evn
			this.evGid = s.gid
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
					this.later("orphan", this.preset ? 3000 : 4000, () => this.orphanCheck())
				}
			} else if (this.isHost) this.publish()
			else this.send({ k: "hi" })
		} else if (st === "error" || st === "closed") {
			this.status = this.s ? "lost" : st === "error" ? "error" : this.status
		}
		render()
	}
	// Nobody answered: an empty room is yours, otherwise the first one in starts it.
	// A matched table waits for the player who made it, then for the first matched player here.
	orphanCheck() {
		if (this.s) return
		const here = new Set(this.present.map((p) => p.id))
		let mine
		if (this.preset) {
			const waited = Date.now() - this.created
			mine = !here.has(this.preset.host) && waited > 6000 && this.preset.humans.find((h) => here.has(h.id))?.id === ME.id
		} else mine = this.present.length < 2 || this.present[0].id === ME.id
		if (mine) return this.becomeHost(true)
		this.send({ k: "hi" })
		this.later("orphan", 3000, () => this.orphanCheck())
	}
	onMessage(m) {
		if (this.closed || !m || typeof m !== "object") return
		if (m.k === "state") return this.onState(m.s)
		if (!isId(m.from)) return
		if (m.k === "chat" || m.k === "emo") return this.onSocial(m)
		if (!this.isHost) {
			// The host itself asks for the state: it lost it (reload without storage). Someone else takes over.
			if (m.k === "hi" && this.s && m.from === this.s.host) this.elect(m.from)
			return
		}
		if (m.k === "hi") this.publish()
		else if (m.k === "act") this.hostAct(m.from, num(m.tid, 0, 1e9), num(m.pid, 0, 1e9), cleanAction(m.a))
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
		this.save()
		this.checkHost()
		render()
		this.observe()
	}
	onPresence(list) {
		if (this.closed) return
		this.presenceSeen = true
		this.present = list.filter((p) => p && isId(p.id)).map(cleanPresence).sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1))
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
		const order = [...s.players.filter((p) => !p.bot).map((p) => p.id), ...(s.preset?.humans.map((h) => h.id) || []), ...s.order]
		const next = order.find((id) => here.has(id)) ?? this.present.find((p) => p.id !== gone)?.id
		if (next === ME.id) this.becomeHost(false)
	}
	// New events since the last state: animations, sounds, and my numbers for the quests.
	observe() {
		const s = this.s
		if (s.gid !== this.evGid) {
			// Arriving in the middle of a game: only the latest events are played.
			this.evGid = s.gid
			this.lastEv = s.phase === "draft" ? 0 : Math.max(0, s.evn - 2)
			this.stats = { dodges: 0, kills: 0, damage: 0, supers: 0, peeks: 0 }
		}
		const fresh = s.log.filter((e) => e.i > this.lastEv)
		if (!fresh.length) return
		this.lastEv = s.evn
		const st = this.stats
		for (const e of fresh) {
			if (e.t === "parry" && e.id === ME.id && e.c === "esquive") st.dodges += 1
			if (e.t === "vest" && e.id === ME.id) st.dodges += 1
			if (e.t === "death" && e.by === ME.id) st.kills += 1
			if (e.t === "hit" && e.by === ME.id) st.damage += e.n
			if (e.t === "super" && e.id === ME.id) st.supers += 1
			if (e.t === "peek" && e.id === ME.id) st.peeks += 1
		}
		onEvents(fresh)
	}

	/* --- chat and emotes: not part of the game state --- */
	onSocial(m) {
		let who = m.from
		if (m.as !== undefined) {
			const bot = this.s?.players.find((p) => p.id === m.as && p.bot)
			if (m.from !== this.s?.host || !bot) return
			who = m.as
		}
		const kind = m.k === "emo" ? "emo" : "chat"
		const text = kind === "emo" ? (EMOTES.includes(m.x) || PHRASES.includes(m.x) ? m.x : "") : str(m.x, 80).trim()
		if (text) this.addSocial(who, kind, text)
	}
	addSocial(who, kind, text) {
		const now = performance.now()
		if (now - (this.lastSocial[who] || -1e9) < 600) return false
		this.lastSocial[who] = now
		this.bubbles[who] = { text, at: now }
		this.chat.push({ who, name: this.nameOf(who), text, kind })
		if (this.chat.length > 60) this.chat.shift()
		onSocialAdded(who, kind, text)
		return true
	}
	say(kind, text) {
		text = kind === "chat" ? str(text, 80).trim() : text
		if (!text || !this.addSocial(ME.id, kind, text)) return
		this.send({ k: kind, x: text })
	}
	botSay(id, text) {
		if (!this.s || this.closed) return
		if (this.addSocial(id, "emo", text)) this.send({ k: "emo", x: text, as: id })
	}
	// Bots react now and then to what happens to them.
	botReactions(fresh) {
		for (const e of fresh) {
			let pool = null
			let who = null
			let chance = 0
			if (e.t === "death" && e.by) [who, pool, chance] = [e.by, ["😎", "🔥", "🤠"], 0.4]
			else if (e.t === "parry" && e.c === "esquive") [who, pool, chance] = [e.id, ["Raté !", "😎"], 0.25]
			else if (e.t === "hit" && e.by && e.by !== e.id) [who, pool, chance] = [e.id, ["😡", "Menteur !", "😭"], 0.18]
			else if (e.t === "shot" && byId(this.s, e.to)?.role !== "marshal") [who, pool, chance] = [e.to, ["Pas moi !", "Je suis Fidèle, promis", "😮"], 0.1]
			const p = who && byId(this.s, who)
			if (p?.bot && !p.dead && Math.random() < chance) this.later("e:" + who, 700 + Math.random() * 1500, () => this.botSay(who, pickOne(pool)))
		}
	}

	/* --- host --- */
	becomeHost(fresh) {
		this.clear("elect")
		this.clear("orphan")
		if (fresh || !this.s) {
			const p = this.preset
			const cfg = p
				? { bots: p.bots.length, timer: this.solo ? 0 : 40, react: this.solo ? 0 : 10 }
				: this.solo
					? { bots: ui.bots, timer: 0, react: 0 }
					: { bots: 3, timer: 45, react: 12 }
			this.s = {
				code: this.code || "", host: ME.id, epoch: 1, seq: 0, mode: p ? p.mode : this.solo ? "bots" : "private", gid: "",
				phase: "lobby", cfg, order: [ME.id], names: { [ME.id]: ME.name }, looks: { [ME.id]: Profile.look() }, elos: { [ME.id]: Profile.d.elo },
				heroes: { [ME.id]: Profile.heroes() }, preset: p, players: [], deck: [], discard: [], turn: 0, round: 0, tid: 0, step: "", chk: [],
				shots: 0, rapid: false, sup: false, pend: null, pn: 0, rep: {}, log: [], evn: 0, win: null, left: null,
			}
			// Against bots there is no lobby; a matched table starts once everyone is seated.
			if (this.solo) return this.hostStart()
			if (p) this.later("p:start", 6000, () => this.hostStart())
		} else {
			this.s.host = ME.id
			this.s.epoch += 1
			this.dkey = ""
		}
		this.hostSync()
		if (this.seatedAll()) return this.hostStart()
		this.drive()
	}
	publish() {
		const s = this.s
		s.seq += 1
		s.left = this.deadlineAt ? Math.max(0, Math.round(this.deadlineAt - performance.now())) : null
		this.localDeadline = this.deadlineAt || null
		if (this.net) this.send({ k: "state", s })
		this.save()
		render()
		const before = this.lastEv
		this.observe()
		if (this.lastEv > before) this.botReactions(s.log.filter((e) => e.i > before))
	}
	// Folds presence into the state; true when something visible changed.
	hostSync() {
		const s = this.s
		const snap = () => JSON.stringify([s.order, s.names, s.looks, s.players.map((p) => p.away), s.cfg.bots])
		const before = snap()
		const here = new Map(this.present.map((p) => [p.id, p]))
		here.set(ME.id, { id: ME.id, ...myMeta() })
		for (const [id, p] of here) {
			if (p.name) s.names[id] = p.name
			s.looks[id] = cleanLook(p.look)
			s.elos[id] = p.elo
			s.heroes[id] = cleanHeroes(p.heroes)
		}
		s.order = s.order.filter((id) => here.has(id))
		for (const p of this.present) if (!s.order.includes(p.id)) s.order.push(p.id)
		if (!s.order.includes(ME.id)) s.order.unshift(ME.id)
		if (s.phase === "lobby" && !s.preset) s.cfg.bots = this.botRange(s.cfg.bots)
		else for (const p of s.players) if (!p.bot) {
			p.away = !here.has(p.id)
			if (s.names[p.id]) p.name = s.names[p.id]
			if (s.looks[p.id]) p.look = s.looks[p.id]
		}
		return before !== snap()
	}
	// Enough bots for a table of four at least, never more than seven seats.
	botRange(n) {
		const humans = Math.min(this.s.order.length, MAX_PLAYERS)
		return clamp(n, Math.max(0, MIN_PLAYERS - humans), MAX_PLAYERS - humans)
	}
	seatedAll() {
		const s = this.s
		return s.phase === "lobby" && s.preset && s.preset.humans.every((h) => h.id === ME.id || this.present.some((p) => p.id === h.id))
	}
	hostPresence() {
		if (this.seatedAll()) return this.hostStart()
		if (this.hostSync()) this.drive()
		else render()
	}
	hostConfig(patch) {
		const s = this.s
		if (!this.isHost || s.phase !== "lobby" || s.preset) return
		Object.assign(s.cfg, patch)
		s.cfg.bots = this.botRange(s.cfg.bots)
		this.publish()
	}
	hostStart() {
		const s = this.s
		if (!this.isHost || (s.phase !== "lobby" && s.phase !== "end")) return
		this.clear("p:")
		this.hostSync()
		const info = (id, h = {}) => ({ id, name: s.names[id] || h.name || "Joueur", elo: s.elos[id] ?? h.elo ?? 1000, look: s.looks[id] || h.look, heroes: s.heroes[id] || h.heroes })
		let humans
		let bots
		if (s.preset) {
			humans = s.preset.humans.map((h) => info(h.id, h))
			bots = s.preset.bots
		} else {
			humans = s.order.slice(0, MAX_PLAYERS).map((id) => info(id))
			bots = practiceBots(this.botRange(s.cfg.bots), humans.map((h) => h.name))
		}
		if (humans.length + bots.length < MIN_PLAYERS) return
		Engine.setup(s, humans, bots)
		this.hostSync()
		this.dkey = ""
		this.drive()
	}
	hostRestart() {
		const s = this.s
		if (!this.isHost || s.phase !== "end" || s.preset) return
		if (this.solo) return this.hostStart()
		Object.assign(s, { phase: "lobby", players: [], deck: [], discard: [], pend: null, log: [], win: null, gid: "", step: "" })
		this.clear("h:")
		this.deadlineAt = 0
		this.hostSync()
		this.publish()
	}

	// The host's loop: run what happens by itself, then wait for whoever must decide.
	drive() {
		if (!this.isHost || this.closed) return
		const s = this.s
		this.clear("h:")
		let d = -1
		for (let guard = 0; guard < 60; guard++) {
			d = Engine.auto(s)
			if (d !== 0) break
		}
		if (d > 0) {
			this.deadlineAt = 0
			this.publish()
			this.later("h:auto", d, () => this.drive())
			return
		}
		if (s.phase === "lobby" || s.phase === "end") {
			this.deadlineAt = 0
			if (s.phase === "end") {
				for (const p of s.players) if (p.bot && Math.random() < 0.3) this.later("e:" + p.id, 800 + Math.random() * 2000, () => this.botSay(p.id, pickOne(["GG", "👍", "Bien joué !"])))
			}
			return this.publish()
		}
		const wait = Engine.waiting(s)
		const hidden = HIDDEN_BOTS(s.mode)
		const humans = []
		for (const id of wait) {
			const p = byId(s, id)
			if (!p.bot && !p.away) {
				humans.push(id)
				continue
			}
			let ms
			if (s.phase === "draft") ms = 400 + Math.random() * 900
			else if (s.pend) ms = (hidden ? 700 : 450) + Math.random() * (hidden ? 1600 : 700)
			else ms = (this.solo ? 650 : 900) + Math.random() * (hidden ? 1400 : 600)
			if (p.away) ms += 1200
			this.later("h:bot:" + id, ms, () => this.botAct(id))
		}
		const limit = s.phase === "draft" ? (s.cfg.timer ? 20 : 0) : s.pend ? s.cfg.react : s.cfg.timer
		const key = s.phase + ":" + s.tid + ":" + (s.pend ? s.pend.id + ":" + Object.keys(s.pend.ask).join(",") + ":" + s.pend.cur : "")
		if (humans.length && limit) {
			if (this.dkey !== key) {
				this.dkey = key
				this.deadlineAt = performance.now() + limit * 1000
			}
			this.later("h:deadline", Math.max(0, this.deadlineAt - performance.now()), () => this.hostTimeout())
		} else {
			this.deadlineAt = 0
			this.dkey = ""
		}
		this.publish()
	}
	botAct(id) {
		const s = this.s
		if (!Engine.waiting(s).includes(id)) return
		const a = Engine.bot(s, id)
		if (!Engine.apply(s, id, a)) Engine.apply(s, id, s.pend ? { t: "resp", r: "take" } : s.phase === "draft" ? { t: "hero", h: byId(s, id).offer[0] } : { t: "end" })
		this.drive()
	}
	// Time is up: a hero is picked, the attack is parried if possible, the turn ends.
	hostTimeout() {
		const s = this.s
		for (const id of Engine.waiting(s)) {
			const p = byId(s, id)
			if (p.bot) continue
			if (s.phase === "draft") Engine.apply(s, id, { t: "hero", h: p.offer[0] })
			else if (s.pend) Engine.apply(s, id, Engine.bot(s, id))
			else Engine.apply(s, id, { t: "end" })
		}
		this.drive()
	}
	hostAct(from, tid, pid, a) {
		const s = this.s
		if (!a || (s.phase !== "draft" && s.phase !== "play")) return
		if (s.phase === "play" && tid !== s.tid) return
		if ((s.pend?.id || 0) !== pid) return
		const p = byId(s, from)
		if (!p || p.bot) return
		if (Engine.apply(s, from, a)) this.drive()
	}

	/* --- this player --- */
	act(a) {
		const s = this.s
		if (!s || !this.me()) return
		if (this.isHost) this.hostAct(ME.id, s.tid, s.pend?.id || 0, cleanAction(a))
		else this.send({ k: "act", tid: s.tid, pid: s.pend?.id || 0, a })
	}
}

/* ------------------------------------------------------------------ */
/* Matchmaking: the oldest player in the queue makes the tables         */
/* ------------------------------------------------------------------ */

class Queue {
	constructor(mode) {
		this.mode = mode
		this.t = Date.now()
		this.present = []
		this.done = false
		this.status = "connecting"
		// After this wait, the table is completed with players of your level.
		this.wait = 6000 + Math.random() * 5000
		this.elo = Profile.d.elo
	}
	get mine() {
		return { id: ME.id, ...myMeta(), t: this.t, elo: this.elo }
	}
	start() {
		this.net = makeNet("degaine:file:" + this.mode, this.mine, {
			message: (m) => this.onMessage(m),
			presence: (list) => {
				this.present = list.filter((p) => p && isId(p.id)).map(cleanPresence).sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1))
			},
			status: (st) => {
				this.status = st === "ok" ? "ok" : st
			},
		})
		this.timer = setInterval(() => this.tick(), 500)
	}
	tick() {
		if (this.done) return
		const waited = Date.now() - this.t
		// No network: play right away with a table of your level rather than wait forever.
		if (this.status !== "ok") {
			if (waited > this.wait + 3000) this.launch([this.mine])
			return
		}
		const list = this.present.length ? this.present : [this.mine]
		if (list[0].id !== ME.id) return
		const span = this.mode === "ranked" ? 150 + (25 * waited) / 1000 : Infinity
		const mates = list.filter((p) => p.id !== ME.id && Math.abs(p.elo - this.elo) <= span).slice(0, 5)
		if (mates.length + 1 < 6 && waited < this.wait) return
		this.launch([this.mine, ...mates])
	}
	launch(humans) {
		this.done = true
		const avg = humans.reduce((t, h) => t + h.elo, 0) / humans.length
		const size = Math.max(humans.length, 5 + Math.floor(Math.random() * 2))
		const preset = cleanPreset({ mode: this.mode, humans, bots: fillerBots(size - humans.length, avg, humans.map((h) => h.name)), host: ME.id })
		// Alone: the table needs no network at all.
		const code = humans.length > 1 ? newCode() : null
		if (code) this.net.send({ k: "match", code, preset, from: ME.id })
		setTimeout(() => this.close(), 400)
		enterMatch(code, preset)
	}
	onMessage(m) {
		if (this.done || !m || m.k !== "match" || !isId(m.from) || !/^[A-Z0-9]{4}$/.test(m.code || "")) return
		const preset = cleanPreset({ ...m.preset, host: m.from })
		if (!preset || !preset.humans.some((h) => h.id === ME.id)) return
		this.done = true
		this.close()
		enterMatch(m.code, preset)
	}
	close() {
		clearInterval(this.timer)
		this.net?.close()
		this.net = null
	}
}
