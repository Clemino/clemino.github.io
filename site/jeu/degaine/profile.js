// Dégaine, profile: coins, level and its road of rewards, rating, heroes, shop, daily bonus and quests.
// Kept in this browser (localStorage): no account needed.
"use strict"

const RANKS = [
	{ min: 0, name: "Pied-tendre", color: "#b07642" },
	{ min: 1100, name: "Cow-boy", color: "#9aa4ad" },
	{ min: 1250, name: "Pistolero", color: "#e3b02e" },
	{ min: 1400, name: "Chasseur de primes", color: "#2ec4b6" },
	{ min: 1550, name: "Ranger", color: "#5b8def" },
	{ min: 1700, name: "Légende de l'Ouest", color: "#b55cf0" },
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
	{ id: "kills", text: "Élimine 2 joueurs", goal: 2, reward: 40, stat: "kills" },
	{ id: "dodges", text: "Esquive 5 Tirs", goal: 5, reward: 30, stat: "dodges" },
	{ id: "supers", text: "Déclenche 3 Supers", goal: 3, reward: 35, stat: "supers" },
	{ id: "damage", text: "Inflige 6 dégâts", goal: 6, reward: 35, stat: "damage" },
	{ id: "ranked", text: "Joue une partie classée", goal: 1, reward: 35, stat: "ranked" },
	{ id: "law", text: "Gagne en Marshal ou en Fidèle", goal: 1, reward: 50, stat: "law" },
	{ id: "bandit", text: "Gagne en Bandit", goal: 1, reward: 50, stat: "bandit" },
	{ id: "survive", text: "Sois encore debout à la fin d'une partie", goal: 1, reward: 30, stat: "survive" },
	{ id: "peeks", text: "Découvre 2 rôles secrets", goal: 2, reward: 30, stat: "peeks" },
]

// What each level brings: a hero when one unlocks there, coins otherwise.
function roadReward(level) {
	const h = HEROES.find((x) => x.lvl === level)
	return h ? { hero: h.id, coins: 40 } : { coins: 30 + 10 * Math.min(level, 20) }
}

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
		try { d = JSON.parse(store.get("dg-profile") || "{}") || {} } catch {}
		const owned = d.owned && typeof d.owned === "object" ? d.owned : {}
		const equip = d.equip && typeof d.equip === "object" ? d.equip : {}
		this.d = {
			coins: num(d.coins ?? 100, 0, 1e9), xp: num(d.xp, 0, 1e9), elo: num(d.elo ?? 1000, 0, 4000),
			games: num(d.games, 0, 1e9), wins: num(d.wins, 0, 1e9), kills: num(d.kills, 0, 1e9), bestElo: num(d.bestElo ?? 1000, 0, 4000),
			owned: Object.fromEntries(SHOP_TABS.map(([t]) => [t, { ...(owned[t] || {}) }])),
			equip: {},
			fav: HERO_IDS.includes(d.fav) ? d.fav : "silex",
			daily: { last: str(d.daily?.last, 10), streak: num(d.daily?.streak, 0, 1e6) },
			quests: { day: str(d.quests?.day, 10), list: Array.isArray(d.quests?.list) ? d.quests.list : [] },
			firstWin: str(d.firstWin, 10), lastGid: str(d.lastGid, 24),
		}
		// The first piece of every category is free and already owned.
		for (const [t] of SHOP_TABS) this.d.owned[t][SHOP[t][0].id] = 1
		for (const t of ["back", "bg", "fx"]) this.d.equip[t] = SHOP[t].some((i) => i.id === equip[t]) && this.d.owned[t][equip[t]] ? equip[t] : SHOP[t][0].id
		if (!this.hasHero(this.d.fav)) this.d.fav = "silex"
	},
	save() {
		store.set("dg-profile", JSON.stringify(this.d))
	},
	look() {
		return { back: this.d.equip.back, fx: this.d.equip.fx }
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
	// A hero is yours from the start, from its level on, or once bought.
	hasHero(id) {
		const h = HERO[id]
		return !!h && (h.lvl <= this.level().level || !!this.d.owned.hero[id])
	},
	heroes() {
		return HERO_IDS.filter((id) => this.hasHero(id))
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
			const rnd = seeded("dg-quests" + today())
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
		const rnd = seeded("dg-offers" + today())
		const all = SHOP_TABS.flatMap(([t]) => SHOP[t].filter((i) => i.price).map((i) => ({ ...i, type: t })))
		return all.sort(() => rnd() - 0.5).slice(0, 3).map((i) => ({ ...i, deal: Math.round(i.price * 0.7) }))
	},
	priceOf(type, id) {
		const item = SHOP[type].find((i) => i.id === id)
		const offer = this.offers().find((o) => o.type === type && o.id === id)
		return offer ? offer.deal : item?.price ?? Infinity
	},
	owns(type, id) {
		return type === "hero" ? this.hasHero(id) : !!this.d.owned[type]?.[id]
	},
	buy(type, id) {
		if (this.owns(type, id)) return this.equip(type, id)
		const price = this.priceOf(type, id)
		if (this.d.coins < price) return false
		this.d.coins -= price
		this.d.owned[type][id] = 1
		this.equip(type, id)
		this.save()
		return true
	},
	equip(type, id) {
		if (!this.owns(type, id)) return false
		if (type === "hero") this.d.fav = id
		else this.d.equip[type] = id
		this.save()
		return true
	},
	equipped(type, id) {
		return type === "hero" ? this.d.fav === id : this.d.equip[type] === id
	},

	/* --- end of a game: everything earned, given once per game --- */
	finish(s, stats) {
		if (!s.gid) return null
		if (this.d.lastGid === s.gid) return this.lastReward
		const me = s.players.find((p) => p.id === ME.id)
		if (!me) return null
		const d = this.d
		const win = Engine.winners(s).has(ME.id)
		const lines = [[win ? "Victoire" : "Défaite", win ? 40 : 15]]
		let coins = lines[0][1]
		if (me.kills) {
			lines.push([`Joueurs éliminés (${me.kills})`, 8 * me.kills])
			coins += 8 * me.kills
		}
		if (!me.dead) {
			lines.push(["Encore debout", 5])
			coins += 5
		}
		if (s.mode === "ranked") {
			const b = Math.ceil(coins / 2)
			lines.push(["Bonus partie classée", b])
			coins += b
		}
		if (win && d.firstWin !== today()) {
			lines.push(["Première victoire du jour", 25])
			coins += 25
			d.firstWin = today()
		}
		const team = ROLES[me.role].team
		const quests = this.progress({
			...stats, games: 1, wins: win ? 1 : 0, ranked: s.mode === "ranked" ? 1 : 0,
			law: win && team === "law" ? 1 : 0, bandit: win && team === "bandits" ? 1 : 0, survive: me.dead ? 0 : 1,
		})
		for (const q of quests) lines.push([`Quête : ${q.text}`, q.reward])
		const xp = 30 + (win ? 20 : 0) + 5 * me.kills
		const before = this.level()
		d.xp += xp
		const after = this.level()
		const unlocked = []
		for (let l = before.level + 1; l <= after.level; l++) {
			const r = roadReward(l)
			lines.push([r.hero ? `Niveau ${l} : ${HERO[r.hero].name} rejoint ta bande` : `Niveau ${l} atteint`, r.coins])
			coins += r.coins
			if (r.hero) unlocked.push(r.hero)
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
		d.kills += me.kills
		if (win) d.wins += 1
		d.lastGid = s.gid
		this.save()
		const questCoins = quests.reduce((t, q) => t + q.reward, 0)
		this.lastReward = { gid: s.gid, coins: coins + questCoins, lines, xp, before, after, elo, win, unlocked }
		return this.lastReward
	},
}
Profile.load()
