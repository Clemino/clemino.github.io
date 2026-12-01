// Main basse, network: transports, the room (host runs the game, everyone mirrors its state)
// and the matchmaking queue. Online play needs no table: Supabase Realtime broadcast + presence.
"use strict"

const EMOTES = ["👍", "😂", "😮", "😡", "😭", "😎", "🔥", "💰"]
const PHRASES = ["Bien joué !", "Oups…", "Je t'ai vu venir", "Pas ma bourse !", "Pas cool !", "Bien essayé", "Merci !", "GG"]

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
					auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "main-basse" },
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
const cleanPresence = (p) => ({ id: p.id, name: str(p.name).trim(), t: +p.t || 0, elo: num(p.elo ?? 1000, 0, 4000), look: cleanLook(p.look) })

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
		this.picks = {}
		this.my = { pick: null, ready: null }
		this.present = [{ id: ME.id, name: ME.name, t: Date.now(), elo: Profile.d.elo, look: Profile.look() }]
		this.presenceSeen = false
		this.status = mode === "solo" ? "ok" : "connecting"
		this.tm = {}
		this.deadlineAt = 0
		this.localDeadline = null
		this.closed = false
		this.bubbles = {}
		this.chat = []
		this.lastSocial = {}
		this.seen = new Set()
		this.stats = {}
		this.statsGid = ""
		this.revealAt = 0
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
		const meta = { name: ME.name, t: Date.now(), elo: Profile.d.elo, look: Profile.look() }
		this.net = makeNet("main-basse:" + this.code, meta, {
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
		this.observe()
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
	// Bookkeeping when a new round's results arrive: my stats for the quests, the time for the animations.
	observe() {
		const s = this.s
		if (s.gid && s.gid !== this.statsGid) {
			this.statsGid = s.gid
			this.stats = { takes: 0, steals: 0, guarded: 0, blocks: 0, big: 0 }
		}
		if (s.phase !== "reveal" || !s.last) return
		const key = s.gid + ":" + s.round
		if (this.seen.has(key)) return
		this.seen.add(key)
		this.revealAt = performance.now()
		if (!this.me()) return
		const st = this.stats
		for (const e of s.last.ev) {
			if (e.t === "take" && e.id === ME.id) {
				st.takes += 1
				if (e.n >= 5) st.big = 1
			}
			if (e.t === "steal" && e.id === ME.id) st.steals += 1
			if (e.t === "guard" && e.id === ME.id) st.guarded += e.n
			if (e.t === "blocked" && e.victim === ME.id) st.blocks += 1
		}
		onRevealSeen()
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
	botReactions() {
		const ev = this.s.last.ev
		for (const p of this.s.players) {
			if (!p.bot) continue
			let pool = null
			let chance = 0
			if (ev.some((e) => e.t === "steal" && e.id === p.id)) [pool, chance] = [["😎", "Je t'ai vu venir", "💰"], 0.35]
			else if (ev.some((e) => e.t === "steal" && e.victim === p.id)) [pool, chance] = [["😡", "😭", "Pas cool !"], 0.4]
			else if (ev.some((e) => e.t === "blocked" && e.victim === p.id)) [pool, chance] = [["😎", "Bien essayé"], 0.4]
			else if (ev.some((e) => e.t === "clash" && e.ids.includes(p.id))) [pool, chance] = [["😮", "Oups…", "Pas ma bourse !"], 0.2]
			if (pool && Math.random() < chance) this.later("e:" + p.id, 900 + Math.random() * 1600, () => this.botSay(p.id, pickOne(pool)))
		}
	}

	/* --- host --- */
	becomeHost(fresh) {
		this.clear("elect")
		this.clear("orphan")
		if (fresh || !this.s) {
			const p = this.preset
			const cfg = p
				? { bots: p.bots.length, rounds: 6, timer: this.solo ? 0 : 20, reveal: this.solo ? 0 : 12000 }
				: this.solo
					? { bots: ui.bots, rounds: ui.rounds, timer: 0, reveal: 0 }
					: { bots: 0, rounds: 8, timer: 30, reveal: 30000 }
			this.s = {
				code: this.code || "", host: ME.id, epoch: 1, seq: 0, mode: p ? p.mode : this.solo ? "bots" : "private", gid: "",
				phase: "lobby", cfg, order: [ME.id], names: { [ME.id]: ME.name }, looks: { [ME.id]: Profile.look() }, elos: { [ME.id]: Profile.d.elo },
				preset: p, players: [], round: 0, sacs: [], locked: {}, ready: {}, last: null, left: null,
			}
			// Against bots there is no lobby; a matched table starts once everyone is seated.
			if (this.solo) return this.hostStart()
			if (p) this.later("p:start", 6000, () => this.hostStart())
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
		if (this.seatedAll()) return this.hostStart()
		this.hostCheck()
	}
	publish() {
		const s = this.s
		s.seq += 1
		s.left = this.deadlineAt ? Math.max(0, Math.round(this.deadlineAt - performance.now())) : null
		this.localDeadline = this.deadlineAt || null
		if (this.net) this.send({ k: "state", s })
		this.save()
		this.observe()
		render()
	}
	// Folds presence into the state; true when something visible changed.
	hostSync() {
		const s = this.s
		const snap = () => JSON.stringify([s.order, s.names, s.looks, s.players.map((p) => p.away), s.cfg.bots])
		const before = snap()
		const here = new Map(this.present.map((p) => [p.id, p]))
		here.set(ME.id, { id: ME.id, name: ME.name, t: 0, elo: Profile.d.elo, look: Profile.look() })
		for (const [id, p] of here) {
			if (p.name) s.names[id] = p.name
			s.looks[id] = cleanLook(p.look)
			s.elos[id] = p.elo
		}
		s.order = s.order.filter((id) => here.has(id))
		for (const p of this.present) if (!s.order.includes(p.id)) s.order.push(p.id)
		if (!s.order.includes(ME.id)) s.order.unshift(ME.id)
		if (s.phase === "lobby" && !s.preset) s.cfg.bots = clamp(s.cfg.bots, 0, MAX_PLAYERS - Math.min(s.order.length, MAX_PLAYERS))
		else for (const p of s.players) if (!p.bot) {
			p.away = !here.has(p.id)
			if (s.names[p.id]) p.name = s.names[p.id]
			if (s.looks[p.id]) p.look = s.looks[p.id]
		}
		return before !== snap()
	}
	// A matched table starts as soon as every matched player is seated.
	seatedAll() {
		const s = this.s
		return s.phase === "lobby" && s.preset && s.preset.humans.every((h) => h.id === ME.id || this.present.some((p) => p.id === h.id))
	}
	hostPresence() {
		if (this.seatedAll()) return this.hostStart()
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
			const hidden = HIDDEN_BOTS(s.mode)
			for (const p of s.players) {
				if (!p.bot || p.rest || s.locked[p.id]) continue
				const ms = hidden ? 900 + Math.random() * (this.solo ? 3000 : 6000) : this.solo ? 300 + Math.random() * 900 : 700 + Math.random() * 2300
				this.later("h:bot:" + p.id, ms, () => this.botPick(p.id))
			}
			if (s.cfg.timer) {
				this.deadlineAt = performance.now() + s.cfg.timer * 1000
				this.later("h:deadline", s.cfg.timer * 1000, () => this.hostTimeout())
			}
		} else if (s.phase === "reveal" && s.cfg.reveal) {
			this.deadlineAt = performance.now() + s.cfg.reveal
			this.later("h:reveal", s.cfg.reveal, () => this.hostAdvance())
		}
	}
	hostConfig(patch) {
		const s = this.s
		if (!this.isHost || s.phase !== "lobby" || s.preset) return
		Object.assign(s.cfg, patch)
		s.cfg.bots = clamp(s.cfg.bots, 0, MAX_PLAYERS - Math.min(s.order.length, MAX_PLAYERS))
		this.publish()
	}
	hostStart() {
		const s = this.s
		if (!this.isHost || (s.phase !== "lobby" && s.phase !== "end")) return
		this.clear("p:")
		this.hostSync()
		const info = (id, h = {}) => ({ id, name: s.names[id] || h.name || "Joueur", elo: s.elos[id] ?? h.elo ?? 1000, look: s.looks[id] || h.look })
		let humans
		let bots
		if (s.preset) {
			humans = s.preset.humans.map((h) => info(h.id, h))
			bots = s.preset.bots
		} else {
			humans = s.order.slice(0, MAX_PLAYERS).map((id) => info(id))
			bots = practiceBots(clamp(s.cfg.bots, 0, MAX_PLAYERS - humans.length), humans.map((h) => h.name))
		}
		if (humans.length + bots.length < 2) return
		Engine.setup(s, humans, bots)
		this.hostSync()
		this.picks = {}
		this.my = { pick: null, ready: null }
		this.hostResume()
		this.publish()
	}
	hostRestart() {
		const s = this.s
		if (!this.isHost || s.phase !== "end" || s.preset) return
		if (this.solo) return this.hostStart()
		Object.assign(s, { phase: "lobby", players: [], round: 0, sacs: [], last: null, locked: {}, ready: {}, gid: "" })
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
		this.botReactions()
	}
	hostAdvance() {
		const s = this.s
		if (s.phase !== "reveal") return
		Engine.advance(s)
		this.hostResume()
		this.publish()
		if (s.phase === "end") {
			for (const p of s.players) if (p.bot && Math.random() < 0.3) this.later("e:" + p.id, 800 + Math.random() * 2000, () => this.botSay(p.id, pickOne(["GG", "👍", "Bien joué !"])))
		}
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
		return { id: ME.id, name: ME.name, t: this.t, elo: this.elo, look: Profile.look() }
	}
	start() {
		this.net = makeNet("main-basse:file:" + this.mode, this.mine, {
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
		const mates = list.filter((p) => p.id !== ME.id && Math.abs(p.elo - this.elo) <= span).slice(0, MAX_PLAYERS - 1)
		if (mates.length + 1 < MAX_PLAYERS && waited < this.wait) return
		this.launch([this.mine, ...mates])
	}
	launch(humans) {
		this.done = true
		const avg = humans.reduce((t, h) => t + h.elo, 0) / humans.length
		const size = Math.min(MAX_PLAYERS, Math.max(humans.length, 4 + Math.floor(Math.random() * 3)))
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
