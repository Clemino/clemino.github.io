// Main basse, profile: coins, level, rating, shop, daily bonus and quests.
// Kept in this browser (localStorage): no account needed.
"use strict"

const RANKS = [
	{ min: 0, name: "Bronze", color: "#b07642" },
	{ min: 1100, name: "Argent", color: "#9aa4ad" },
	{ min: 1250, name: "Or", color: "#e3b02e" },
	{ min: 1400, name: "Platine", color: "#3fb6a8" },
	{ min: 1550, name: "Diamant", color: "#5b8def" },
	{ min: 1700, name: "Maître", color: "#b55cf0" },
]
function rankOf(elo) {
	let i = 0
	while (i + 1 < RANKS.length && elo >= RANKS[i + 1].min) i++
	return { ...RANKS[i], index: i, next: RANKS[i + 1] || null }
}

const DAILY = [20, 30, 40, 50, 60, 80, 120]
const QUESTS = [
	{ id: "games", text: "Joue 3 parties", goal: 3, reward: 30, stat: "games" },
	{ id: "win", text: "Gagne une partie", goal: 1, reward: 40, stat: "wins" },
	{ id: "steals", text: "Réussis 3 vols", goal: 3, reward: 35, stat: "steals" },
	{ id: "takes", text: "Prends 6 bourses", goal: 6, reward: 30, stat: "takes" },
	{ id: "big", text: "Prends une bourse de 5 pièces ou plus", goal: 1, reward: 30, stat: "big" },
	{ id: "guard", text: "Mets 10 pièces à l'abri", goal: 10, reward: 30, stat: "guarded" },
	{ id: "block", text: "Protège ton coffre d'un voleur", goal: 1, reward: 40, stat: "blocks" },
	{ id: "ranked", text: "Joue une partie classée", goal: 1, reward: 35, stat: "ranked" },
	{ id: "rich", text: "Finis une partie avec 15 pièces ou plus", goal: 1, reward: 40, stat: "rich" },
]

const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
const yesterday = () => today(new Date(Date.now() - 864e5))
// Same draw for everyone on a given day.
function seeded(seed) {
	let h = 2166136261
	for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
	return () => {
		h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)
		return ((h ^= h >>> 16) >>> 0) / 4294967296
	}
}

const Profile = {
	d: null,
	lastReward: null,

	load() {
		let d = {}
		try { d = JSON.parse(store.get("mb-profile") || "{}") || {} } catch {}
		const owned = d.owned && typeof d.owned === "object" ? d.owned : {}
		const equip = d.equip && typeof d.equip === "object" ? d.equip : {}
		this.d = {
			coins: num(d.coins ?? 60, 0, 1e9), xp: num(d.xp, 0, 1e9), elo: num(d.elo ?? 1000, 0, 4000),
			games: num(d.games, 0, 1e9), wins: num(d.wins, 0, 1e9), bestElo: num(d.bestElo ?? 1000, 0, 4000),
			owned: Object.fromEntries(SHOP_TABS.map(([t]) => [t, { ...(owned[t] || {}), [SHOP[t][0].id]: 1 }])),
			equip: Object.fromEntries(SHOP_TABS.map(([t]) => [t, SHOP[t].some((i) => i.id === equip[t]) && owned[t]?.[equip[t]] ? equip[t] : SHOP[t][0].id])),
			daily: { last: str(d.daily?.last, 10), streak: num(d.daily?.streak, 0, 1e6) },
			quests: { day: str(d.quests?.day, 10), list: Array.isArray(d.quests?.list) ? d.quests.list : [] },
			firstWin: str(d.firstWin, 10), lastGid: str(d.lastGid, 24),
		}
		// The first piece of every category is free and already owned.
		for (const [t] of SHOP_TABS) this.d.owned[t][SHOP[t][0].id] = 1
	},
	save() {
		store.set("mb-profile", JSON.stringify(this.d))
	},
	look() {
		return { char: this.d.equip.char, fx: this.d.equip.fx }
	},

	level(xp = this.d.xp) {
		let level = 1
		let need = 100
		let rest = xp
		while (rest >= need) {
			rest -= need
			level += 1
			need = 60 + 40 * level
		}
		return { level, cur: rest, need }
	},

	/* --- daily bonus: a streak of days, reset after a missed day --- */
	daily() {
		const d = this.d.daily
		const can = d.last !== today()
		const streak = !can ? d.streak : d.last === yesterday() ? d.streak + 1 : 1
		return { can, streak, reward: DAILY[(streak - 1) % DAILY.length], days: DAILY }
	},
	claimDaily() {
		const st = this.daily()
		if (!st.can) return 0
		this.d.daily = { last: today(), streak: st.streak }
		this.d.coins += st.reward
		this.save()
		return st.reward
	},

	/* --- three quests a day --- */
	quests() {
		const q = this.d.quests
		if (q.day !== today()) {
			const rnd = seeded("quests" + today())
			const pool = [...QUESTS].sort(() => rnd() - 0.5).slice(0, 3)
			this.d.quests = { day: today(), list: pool.map((x) => ({ id: x.id, p: 0, done: false })) }
			this.save()
		}
		return this.d.quests.list.map((x) => ({ ...QUESTS.find((q) => q.id === x.id), p: x.p, done: x.done })).filter((x) => x.id)
	},
	progress(stats) {
		const done = []
		this.quests()
		for (const x of this.d.quests.list) {
			const q = QUESTS.find((q) => q.id === x.id)
			if (!q || x.done) continue
			x.p = Math.min(q.goal, x.p + (stats[q.stat] || 0))
			if (x.p >= q.goal) {
				x.done = true
				this.d.coins += q.reward
				done.push(q)
			}
		}
		return done
	},

	/* --- shop: three items a day at -30 % --- */
	offers() {
		const rnd = seeded("offers" + today())
		const all = SHOP_TABS.flatMap(([t]) => SHOP[t].filter((i) => i.price).map((i) => ({ ...i, type: t })))
		return all.sort(() => rnd() - 0.5).slice(0, 3).map((i) => ({ ...i, deal: Math.round(i.price * 0.7) }))
	},
	priceOf(type, id) {
		const item = SHOP[type].find((i) => i.id === id)
		const offer = this.offers().find((o) => o.type === type && o.id === id)
		return offer ? offer.deal : item?.price ?? Infinity
	},
	owns(type, id) {
		return !!this.d.owned[type]?.[id]
	},
	buy(type, id) {
		if (this.owns(type, id)) return this.equip(type, id)
		const price = this.priceOf(type, id)
		if (this.d.coins < price) return false
		this.d.coins -= price
		this.d.owned[type][id] = 1
		this.d.equip[type] = id
		this.save()
		return true
	},
	equip(type, id) {
		if (!this.owns(type, id)) return false
		this.d.equip[type] = id
		this.save()
		return true
	},

	/* --- end of a game: everything earned, given once per game --- */
	finish(s, stats) {
		if (!s.gid) return null
		if (this.d.lastGid === s.gid) return this.lastReward
		const rows = Engine.ranking(s)
		const me = rows.find((r) => r.id === ME.id)
		if (!me) return null
		const d = this.d
		const lines = [["Pièces ramassées", me.total]]
		let coins = me.total
		const place = rows.length >= 3 ? [15, 8, 4][me.rank - 1] : me.rank === 1 ? 10 : 0
		if (place) {
			lines.push([me.rank === 1 ? "Victoire" : `${me.rank}e place`, place])
			coins += place
		}
		if (s.mode === "ranked") {
			const b = Math.ceil(coins / 2)
			lines.push(["Bonus partie classée", b])
			coins += b
		}
		const win = me.rank === 1
		if (win && d.firstWin !== today()) {
			lines.push(["Première victoire du jour", 25])
			coins += 25
			d.firstWin = today()
		}
		const quests = this.progress({ ...stats, games: 1, wins: win ? 1 : 0, ranked: s.mode === "ranked" ? 1 : 0, rich: me.total >= 15 ? 1 : 0 })
		for (const q of quests) lines.push([`Quête : ${q.text}`, q.reward])
		const xp = 25 + me.total + (win ? 15 : 0)
		const before = this.level()
		d.xp += xp
		const after = this.level()
		for (let l = before.level + 1; l <= after.level; l++) {
			lines.push([`Niveau ${l} atteint`, 30])
			coins += 30
		}
		let elo = null
		if (s.mode === "ranked") {
			const delta = Engine.eloDelta(s, ME.id)
			elo = { before: d.elo, after: Math.max(0, d.elo + delta), delta }
			d.elo = elo.after
			d.bestElo = Math.max(d.bestElo, d.elo)
		}
		d.coins += coins
		d.games += 1
		if (win) d.wins += 1
		d.lastGid = s.gid
		this.save()
		const questCoins = quests.reduce((t, q) => t + q.reward, 0)
		this.lastReward = { gid: s.gid, coins: coins + questCoins, lines, xp, before, after, elo, rank: me.rank, win }
		return this.lastReward
	},
}
Profile.load()
