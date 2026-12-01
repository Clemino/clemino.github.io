// Dégaine, core: constants, storage, catalogue (cards, heroes, roles, shop), rules and bots.
// Loaded first; the other scripts (looks, profile, net, ui) share these globals.
"use strict"

const MAX_PLAYERS = 7
const MIN_PLAYERS = 4
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

// Both values are public by design, as in the library page.
const SUPABASE_URL = "https://fcxrvoloiuicbgbqjoco.supabase.co"
const SUPABASE_KEY = "sb_publishable_c9upHMOOf7Zi_m1xpy_seQ_t3uLZVTG"

const params = new URLSearchParams(typeof location === "undefined" ? "" : location.search)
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
const d6 = () => 1 + Math.floor(Math.random() * 6)

// One id per tab: a reload keeps your seat, a second tab is a second player.
// The name is kept per tab too; a first visit borrows the one chosen in Main basse.
const ME = {
	id: store.get("dg-id", true) || randomId(),
	name: (store.get("dg-name", true) || store.get("dg-name") || store.get("mb-name") || "Cowboy" + Math.floor(100 + Math.random() * 900)).slice(0, 16),
}
store.set("dg-id", ME.id, true)
store.set("dg-name", ME.name)

/* ------------------------------------------------------------------ */
/* Cards                                                               */
/* ------------------------------------------------------------------ */

// kind: the colour of the card. slot: where it lies once played (equipment).
const CARDS = {
	tir: { name: "Tir", kind: "attaque", n: 20, text: "Tire sur un joueur à ta portée : il esquive ou perd 1 PV. Un seul Tir par tour." },
	esquive: { name: "Esquive", kind: "defense", n: 12, text: "Se joue quand on te tire dessus : le Tir ou la Rafale te manque." },
	gourde: { name: "Gourde", kind: "soin", n: 6, text: "Récupère 1 PV. Si tu tombes à 0 PV, une Gourde en main te sauve toute seule." },
	oasis: { name: "Oasis", kind: "soin", n: 1, text: "Tout le monde récupère 1 PV." },
	sacoche: { name: "Sacoche", kind: "action", n: 3, text: "Pioche 2 cartes." },
	filon: { name: "Filon", kind: "action", n: 1, text: "Pioche 3 cartes." },
	lasso: { name: "Lasso", kind: "action", n: 4, text: "Prends une carte à un joueur à 1 de distance : au hasard dans sa main, ou un de ses équipements." },
	desarmer: { name: "Désarmer", kind: "action", n: 4, text: "Fais défausser une carte à un joueur, à n'importe quelle distance : au hasard dans sa main, ou un équipement." },
	mouchard: { name: "Mouchard", kind: "action", n: 2, text: "Regarde en secret le rôle d'un joueur." },
	duel: { name: "Face-à-face", kind: "attaque", n: 3, text: "Défie un joueur : chacun défausse un Tir à son tour, lui d'abord. Le premier qui n'en a plus perd 1 PV." },
	rafale: { name: "Rafale", kind: "attaque", n: 1, text: "Tous les autres joueurs esquivent ou perdent 1 PV." },
	bisons: { name: "Bisons", kind: "attaque", n: 2, text: "Un troupeau charge : tous les autres joueurs défaussent un Tir ou perdent 1 PV." },
	cheval: { name: "Cheval", kind: "equip", slot: "horse", n: 2, text: "Équipement. Les autres te voient à 1 de distance en plus." },
	lunette: { name: "Longue-vue", kind: "equip", slot: "scope", n: 1, text: "Équipement. Tu vois les autres à 1 de distance en moins." },
	gilet: { name: "Gilet", kind: "equip", slot: "vest", n: 2, text: "Équipement. Quand on te tire dessus, lance le dé : sur 5 ou 6, la balle s'écrase sur le cuir." },
	menottes: { name: "Menottes", kind: "piege", slot: "cuffs", n: 3, text: "Pose-les devant un autre joueur que le Marshal. À son tour, il lance le dé : sur 1, 2 ou 3, il passe son tour." },
	dynamite: { name: "Dynamite", kind: "piege", slot: "dyn", n: 1, text: "Pose-la devant toi. Au début de ton tour, lance le dé : sur 1 elle explose (3 dégâts), sinon elle passe au voisin." },
	jumeaux: { name: "Pistolets jumeaux", kind: "arme", slot: "weapon", range: 1, n: 2, text: "Arme. Portée 1, mais autant de Tirs que tu veux à chaque tour." },
	carabine: { name: "Carabine", kind: "arme", slot: "weapon", range: 2, n: 3, text: "Arme. Portée 2." },
	fusil: { name: "Fusil", kind: "arme", slot: "weapon", range: 3, n: 2, text: "Arme. Portée 3." },
	long: { name: "Fusil long", kind: "arme", slot: "weapon", range: 4, n: 1, text: "Arme. Portée 4." },
}
const KINDS = { attaque: "Attaque", defense: "Défense", soin: "Soin", action: "Action", equip: "Équipement", piege: "Piège", arme: "Arme" }
// DECK[card id] is the card's type: the state only moves numbers around.
const DECK = Object.keys(CARDS).flatMap((t) => Array(CARDS[t].n).fill(t))
const N_CARDS = DECK.length
const SLOTS = ["weapon", "horse", "scope", "vest", "cuffs", "dyn"]
const NEEDS_TARGET = new Set(["tir", "lasso", "desarmer", "mouchard", "duel", "menottes"])
// The sky follows the game. From DUSK on, two Tirs per turn; from NIGHT on, the cold
// takes PV from each player at the start of their turn (one more every 3 rounds), so that every game ends.
const DUSK = 5
const NIGHT = 9

/* ------------------------------------------------------------------ */
/* Roles and heroes                                                    */
/* ------------------------------------------------------------------ */

const ROLES = {
	marshal: { name: "Marshal", team: "law", goal: "Élimine les Bandits et l'Étranger. Tout le monde sait qui tu es." },
	fidele: { name: "Fidèle", team: "law", goal: "Protège le Marshal : élimine les Bandits et l'Étranger." },
	bandit: { name: "Bandit", team: "bandits", goal: "Élimine le Marshal. Les autres Bandits sont tes alliés, mais tu ne sais pas qui ils sont." },
	etranger: { name: "Étranger", team: "stranger", goal: "Sois le dernier debout : élimine tout le monde, le Marshal en dernier." },
}
const ROLE_SETS = {
	4: ["marshal", "bandit", "bandit", "etranger"],
	5: ["marshal", "fidele", "bandit", "bandit", "etranger"],
	6: ["marshal", "fidele", "bandit", "bandit", "bandit", "etranger"],
	7: ["marshal", "fidele", "fidele", "bandit", "bandit", "bandit", "etranger"],
}
const TEAMS = {
	law: { name: "La loi", win: "La loi triomphe", who: "le Marshal et ses Fidèles l'emportent" },
	bandits: { name: "Les Bandits", win: "Les Bandits gagnent", who: "le Marshal est tombé, tous les Bandits l'emportent" },
	stranger: { name: "L'Étranger", win: "L'Étranger reste seul", who: "il est le dernier debout et l'emporte seul" },
}

// Each hero has a Super: its gauge fills by one at the start of your turn,
// and by one for each PV you lose or make someone lose.
// t: "self" (no target), "other", "cards" (someone with cards), "hurt" (anyone hurt), "unknown" (unknown role).
const HEROES = [
	{ id: "pepite", name: "Papy Pépite", tag: "Vieux chercheur d'or", hp: 4, sup: "Filon d'or", cost: 4, t: "self", text: "Pioche 3 cartes.", lvl: 1, price: 0 },
	{ id: "lou", name: "Lou Lasso", tag: "Reine du rodéo", hp: 4, sup: "Grand lasso", cost: 4, t: "cards", text: "Prends 2 cartes à un joueur, à n'importe quelle distance.", lvl: 1, price: 0 },
	{ id: "doc", name: "Doc Pimprenelle", tag: "Médecin de campagne", hp: 3, sup: "Élixir", cost: 2, t: "hurt", text: "Rends 2 PV à un joueur de ton choix, toi compris, et pioche 1 carte.", lvl: 1, price: 0 },
	{ id: "silex", name: "Hank Silex", tag: "Le plus rapide du comté", hp: 4, sup: "Dégaine éclair", cost: 3, t: "self", text: "Pioche 2 cartes. Ce tour-ci : autant de Tirs que tu veux, et +1 de portée.", lvl: 1, price: 0 },
	{ id: "fortune", name: "Madame Fortune", tag: "Diseuse de bonne aventure", hp: 4, sup: "Boule de cristal", cost: 2, t: "unknown", text: "Regarde le rôle d'un joueur et pioche 2 cartes.", lvl: 2, price: 150 },
	{ id: "vipere", name: "Dolorès la Vipère", tag: "Tireuse d'élite", hp: 4, sup: "Morsure", cost: 3, t: "other", text: "1 dégât à n'importe quel joueur, impossible à esquiver.", lvl: 3, price: 200 },
	{ id: "nina", name: "Nina Comète", tag: "Cavalière du Pony Express", hp: 3, sup: "Galop", cost: 2, t: "self", text: "Pioche 2 cartes. Jusqu'à ton prochain tour, les autres te voient à 2 de distance en plus.", lvl: 5, price: 250 },
	{ id: "agathe", name: "Sœur Agathe", tag: "Nonne au grand cœur", hp: 4, sup: "Bénédiction", cost: 2, t: "self", text: "Jusqu'à ton prochain tour, tu ne perds aucun PV.", lvl: 6, price: 300 },
	{ id: "luna", name: "Luna Belle", tag: "Chanteuse de saloon", hp: 3, sup: "Sérénade", cost: 2, t: "other", text: "Un joueur de ton choix passe son prochain tour.", lvl: 8, price: 350 },
	{ id: "tonnerre", name: "Abe Tonnerre", tag: "Forgeron colosse", hp: 5, sup: "Coup de tonnerre", cost: 3, t: "self", text: "1 dégât à chaque joueur à ta portée, impossible à esquiver.", lvl: 10, price: 450 },
	{ id: "corbeau", name: "Ezra Corbeau", tag: "Croque-mort", hp: 4, sup: "Requiem", cost: 3, t: "self", text: "Chaque autre joueur défausse une carte au hasard, et tu en pioches 2.", lvl: 12, price: 500 },
	{ id: "rouage", name: "Gustave Rouage", tag: "Inventeur fou", hp: 4, sup: "Mitrailleuse", cost: 2, t: "self", text: "Tous les autres joueurs esquivent ou perdent 1 PV.", lvl: 15, price: 600 },
]
const HERO = Object.fromEntries(HEROES.map((h) => [h.id, h]))
const HERO_IDS = HEROES.map((h) => h.id)
const STARTERS = HEROES.filter((h) => h.lvl === 1).map((h) => h.id)

/* ------------------------------------------------------------------ */
/* Shop catalogue                                                      */
/* ------------------------------------------------------------------ */

const RARITY = { commun: "Commun", rare: "Rare", epique: "Épique", legendaire: "Légendaire" }
const SHOP_TABS = [
	["hero", "Héros"],
	["back", "Dos de cartes"],
	["bg", "Décors"],
	["fx", "Tirs"],
]
const SHOP = {
	hero: HEROES.map((h) => ({ id: h.id, name: h.name, price: h.price, lvl: h.lvl, r: h.lvl === 1 ? "commun" : h.lvl < 6 ? "rare" : h.lvl < 12 ? "epique" : "legendaire" })),
	back: [
		{ id: "bordeaux", name: "Bordeaux", price: 0, r: "commun" },
		{ id: "turquoise", name: "Turquoise", price: 120, r: "rare" },
		{ id: "cuir", name: "Cuir repoussé", price: 160, r: "rare" },
		{ id: "cactus", name: "Cactus", price: 200, r: "rare" },
		{ id: "nuit", name: "Nuit étoilée", price: 320, r: "epique" },
		{ id: "flammes", name: "Flammes", price: 450, r: "epique" },
		{ id: "or", name: "Or massif", price: 900, r: "legendaire" },
	],
	bg: [
		{ id: "mesa", name: "Mesa au couchant", price: 0, r: "commun" },
		{ id: "canyon", name: "Grand canyon", price: 150, r: "rare" },
		{ id: "ville", name: "Ville fantôme", price: 220, r: "rare" },
		{ id: "neige", name: "Col enneigé", price: 300, r: "epique" },
		{ id: "orage", name: "Orage", price: 420, r: "epique" },
		{ id: "aurore", name: "Aurore", price: 800, r: "legendaire" },
	],
	fx: [
		{ id: "poudre", name: "Poudre", price: 0, r: "commun" },
		{ id: "braise", name: "Braise", price: 140, r: "rare" },
		{ id: "givre", name: "Givre", price: 180, r: "rare" },
		{ id: "foudre", name: "Foudre", price: 350, r: "epique" },
		{ id: "or", name: "Balles d'or", price: 600, r: "legendaire" },
		{ id: "arc", name: "Arc-en-ciel", price: 850, r: "legendaire" },
	],
}
const BACK_IDS = new Set(SHOP.back.map((i) => i.id))
const FX_IDS = new Set(SHOP.fx.map((i) => i.id))
// What others see of you: the back of your cards and the trail of your shots.
const cleanLook = (l) => ({ back: BACK_IDS.has(l?.back) ? l.back : "bordeaux", fx: FX_IDS.has(l?.fx) ? l.fx : "poudre" })
const cleanHeroes = (l) => {
	const out = (Array.isArray(l) ? l : []).filter((h) => HERO_IDS.includes(h))
	return [...new Set([...STARTERS, ...out])]
}

/* ------------------------------------------------------------------ */
/* Bots                                                                */
/* ------------------------------------------------------------------ */

// Practice bots say they are bots. Bots that fill an online game look like players.
const PRACTICE_NAMES = ["Ada", "Basile", "Cerise", "Dédé", "Elsa", "Firmin", "Gaïa", "Hector", "Iris", "Jules", "Kiki", "Léon"]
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
	return Array.from({ length: n }, (_, i) => ({ name: names[i] || "Bot " + (i + 1), elo: 1000, look: cleanLook({}) }))
}
// Online fillers: a name, a look and a rating close to the table's.
function fillerBots(n, elo, taken) {
	const names = freeNames(PLAYER_NAMES, taken)
	const backs = SHOP.back.map((c) => [c.id, c.price ? 200 / c.price : 3])
	const fxs = SHOP.fx.map((f) => [f.id, f.price ? 200 / f.price : 3])
	return Array.from({ length: n }, (_, i) => ({
		name: names[i] || "Joueur" + Math.floor(100 + Math.random() * 900),
		elo: Math.max(0, Math.round(elo + (Math.random() - 0.5) * 160)),
		look: { back: weighted(backs), fx: weighted(fxs) },
	}))
}

/* ------------------------------------------------------------------ */
/* Rules                                                               */
/* ------------------------------------------------------------------ */

// The state holds everything, hands and roles included: the interface only shows
// what a player may see. Card ids index DECK; -1 is an empty equipment slot.
const byId = (s, id) => s.players.find((p) => p.id === id) || null
const living = (s) => s.players.filter((p) => !p.dead)
const findCard = (p, t) => p.hand.findIndex((c) => DECK[c] === t)
const countCard = (p, t) => p.hand.filter((c) => DECK[c] === t).length
const cardsOf = (p) => p.hand.length + SLOTS.filter((k) => p.eq[k] >= 0).length
const emptyEq = () => Object.fromEntries(SLOTS.map((k) => [k, -1]))
const CHECKS = ["reset", "cold", "dyn", "cuffs", "skip", "draw"]

function knownRole(s, viewer, o) {
	if (!o) return null
	if (s.phase === "end" || o === viewer || o.dead || o.role === "marshal") return o.role
	return viewer?.seen?.[o.id] || null
}

const Engine = {
	/* --- the table --- */
	seatDist(s, a, b) {
		const L = living(s)
		const i = L.indexOf(a)
		const j = L.indexOf(b)
		if (i < 0 || j < 0) return 99
		const d = Math.abs(i - j)
		return Math.min(d, L.length - d)
	},
	// How far a sees b: seats between them, a horse or a gallop pushes b away, a scope brings b closer.
	dist(s, a, b) {
		return Math.max(1, Engine.seatDist(s, a, b) + (b.eq.horse >= 0 ? 1 : 0) + (b.gallop ? 2 : 0) - (a.eq.scope >= 0 ? 1 : 0))
	},
	range(s, p) {
		const w = p.eq.weapon >= 0 ? CARDS[DECK[p.eq.weapon]].range : 1
		return w + (s.rapid && s.players[s.turn] === p ? 1 : 0)
	},
	shotCap(s, p) {
		if ((p.eq.weapon >= 0 && DECK[p.eq.weapon] === "jumeaux") || (s.rapid && s.players[s.turn] === p)) return 99
		return s.round >= DUSK ? 2 : 1
	},
	cold(s) {
		return s.round < NIGHT ? 0 : 1 + Math.floor((s.round - NIGHT) / 3)
	},
	active(s) {
		return s.phase === "play" ? s.players[s.turn] : null
	},

	ev(s, e) {
		e.i = ++s.evn
		s.log.push(e)
		if (s.log.length > 40) s.log.shift()
	},
	discard(s, c) {
		if (c >= 0) s.discard.push(c)
	},
	draw(s, p, n) {
		let got = 0
		for (let i = 0; i < n; i++) {
			if (!s.deck.length) {
				if (!s.discard.length) break
				s.deck = shuffle(s.discard)
				s.discard = []
				Engine.ev(s, { t: "shuffle" })
			}
			p.hand.push(s.deck.pop())
			got++
		}
		return got
	},
	charge(p, n) {
		const h = HERO[p.hero]
		if (h && !p.dead) p.charge = Math.min(h.cost, p.charge + n)
	},

	/* --- setup --- */
	// humans: [{id, name, elo, look, heroes}], bots: [{name, elo, look}]
	setup(s, humans, bots) {
		const seat = (p, bot, id) => ({
			id, name: str(p.name) || "Joueur", bot, elo: num(p.elo, 0, 4000) || 1000, look: cleanLook(p.look),
			role: "bandit", hero: "", offer: [], hp: 0, max: 0, hand: [], eq: emptyEq(), charge: 0,
			dead: false, away: false, shield: false, gallop: false, skip: false, seen: {}, kills: 0, dmg: 0,
		})
		const players = humans.map((h) => seat(h, false, h.id))
		bots.forEach((b, i) => players.push(seat(b, true, "bot" + i)))
		s.players = shuffle(players.slice(0, MAX_PLAYERS))
		const roles = shuffle(ROLE_SETS[s.players.length].slice())
		s.players.forEach((p, i) => (p.role = roles[i]))
		// Two heroes to choose from for each player, from the ones they own; bots get one.
		const taken = new Set()
		const take = (list, n) => {
			const out = shuffle(list.filter((h) => !taken.has(h))).slice(0, n)
			out.forEach((h) => taken.add(h))
			return out
		}
		for (const p of s.players) {
			if (p.bot) continue
			const own = cleanHeroes(humans.find((h) => h.id === p.id)?.heroes)
			p.offer = take(own, 2)
			if (p.offer.length < 2) p.offer.push(...take(HERO_IDS, 2 - p.offer.length))
			while (p.offer.length < 2) p.offer.push(pickOne(HERO_IDS.filter((h) => !p.offer.includes(h))))
		}
		for (const p of s.players) if (p.bot) p.hero = take(HERO_IDS, 1)[0] || pickOne(HERO_IDS)
		Object.assign(s, {
			phase: "draft", deck: shuffle([...Array(N_CARDS).keys()]), discard: [], turn: 0, round: 0, tid: 1,
			step: "", chk: [], shots: 0, rapid: false, sup: false, pend: null, pn: 0, rep: {}, log: [], evn: 0, win: null,
			gid: randomId().slice(0, 12),
		})
	},
	// The Marshal has one PV more; two at six players, where three Bandits hunt him with a single Fidèle.
	marshalBonus(s) {
		return s.players.length === 6 ? 2 : 1
	},
	startPlay(s) {
		for (const p of s.players) {
			if (!p.hero) p.hero = p.offer[0] || pickOne(HERO_IDS)
			p.max = HERO[p.hero].hp + (p.role === "marshal" ? Engine.marshalBonus(s) : 0)
			p.hp = p.max
			p.hand = []
			p.charge = 0
			Engine.draw(s, p, p.hp)
		}
		s.phase = "play"
		s.turn = Math.max(0, s.players.findIndex((p) => p.role === "marshal"))
		s.round = 1
		s.step = "begin"
		s.chk = CHECKS.slice()
		s.tid += 1
		Engine.ev(s, { t: "start" })
	},

	/* --- what can be played --- */
	// null: not playable. []: playable, no target. [ids]: playable on one of them.
	targets(s, p, c) {
		const t = DECK[c]
		if (!p || p.dead || !p.hand.includes(c)) return null
		const others = living(s).filter((o) => o !== p)
		const ids = (l) => (l.length ? l.map((o) => o.id) : null)
		switch (t) {
			case "tir":
				if (s.shots >= Engine.shotCap(s, p)) return null
				return ids(others.filter((o) => Engine.dist(s, p, o) <= Engine.range(s, p)))
			case "esquive": return null
			case "gourde": return p.hp < p.max ? [] : null
			case "oasis": return living(s).some((o) => o.hp < o.max) ? [] : null
			case "sacoche": case "filon": return []
			case "rafale": case "bisons": return others.length ? [] : null
			case "lasso": return ids(others.filter((o) => Engine.dist(s, p, o) <= 1 && cardsOf(o)))
			case "desarmer": return ids(others.filter((o) => cardsOf(o)))
			case "duel": return ids(others)
			case "mouchard": return ids(others.filter((o) => !knownRole(s, p, o)))
			case "menottes": return ids(others.filter((o) => o.role !== "marshal" && o.eq.cuffs < 0))
			case "dynamite": return []
		}
		const slot = CARDS[t].slot
		if (slot === "weapon") return []
		return p.eq[slot] < 0 ? [] : null
	},
	// What a Lasso or Désarmer can take from o: "h" a random card in hand, or an equipment slot.
	picks(o) {
		const out = o.hand.length ? ["h"] : []
		for (const k of SLOTS) if (o.eq[k] >= 0) out.push(k)
		return out
	},
	superTargets(s, p) {
		const h = HERO[p?.hero]
		if (!h || p.dead || s.phase !== "play" || s.step !== "main" || s.pend || s.sup || s.players[s.turn] !== p || p.charge < h.cost) return null
		const others = living(s).filter((o) => o !== p)
		const ids = (l) => (l.length ? l.map((o) => o.id) : null)
		switch (h.t) {
			case "cards": return ids(others.filter((o) => cardsOf(o)))
			case "hurt": return ids(living(s).filter((o) => o.hp < o.max))
			case "unknown": return ids(others.filter((o) => !knownRole(s, p, o)))
			case "other": return ids(p.hero === "luna" ? others.filter((o) => !o.skip) : others)
		}
		return []
	},
	// Who must decide now (the host waits for them, bots included).
	waiting(s) {
		if (s.phase === "draft") return s.players.filter((p) => !p.hero).map((p) => p.id)
		if (s.phase !== "play") return []
		if (s.pend) return Object.keys(s.pend.ask)
		if (s.step === "main" && !s.players[s.turn].dead) return [s.players[s.turn].id]
		return []
	},

	/* --- decisions --- */
	apply(s, id, a) {
		if (!a || typeof a !== "object") return false
		const p = byId(s, id)
		if (!p) return false
		if (s.phase === "draft") {
			if (a.t !== "hero" || p.hero || !p.offer.includes(a.h)) return false
			p.hero = a.h
			return true
		}
		if (s.phase !== "play") return false
		if (s.pend) return a.t === "resp" && Engine.respond(s, p, a.r)
		if (s.players[s.turn] !== p || s.step !== "main" || p.dead) return false
		if (a.t === "play") return Engine.play(s, p, a.c, a.to, a.pick)
		if (a.t === "super") return Engine.useSuper(s, p, a.to)
		if (a.t === "end") return Engine.endTurn(s, p, a.drop)
		return false
	},
	play(s, p, c, to, pick) {
		const tg = Engine.targets(s, p, c)
		if (!tg) return false
		const t = DECK[c]
		const info = CARDS[t]
		let o = null
		if (NEEDS_TARGET.has(t)) {
			if (!tg.includes(to)) return false
			o = byId(s, to)
		}
		if ((t === "lasso" || t === "desarmer") && !Engine.picks(o).includes(pick)) return false
		p.hand.splice(p.hand.indexOf(c), 1)
		Engine.ev(s, { t: "play", id: p.id, c: t, to: o?.id })
		if (info.slot) {
			if (t === "menottes") {
				o.eq.cuffs = c
				Engine.hostile(s, p, o)
			} else {
				if (p.eq[info.slot] >= 0) Engine.discard(s, p.eq[info.slot])
				p.eq[info.slot] = c
			}
			return true
		}
		Engine.discard(s, c)
		const others = Engine.around(s, p)
		switch (t) {
			case "tir":
				s.shots += 1
				Engine.hostile(s, p, o)
				Engine.ev(s, { t: "shot", id: p.id, to: o.id })
				s.pend = Engine.pend(s, "tir", p, [o.id])
				break
			case "gourde": Engine.heal(s, p, 1); break
			case "oasis": for (const x of living(s)) Engine.heal(s, x, 1); break
			case "sacoche": Engine.ev(s, { t: "draw", id: p.id, n: Engine.draw(s, p, 2) }); break
			case "filon": Engine.ev(s, { t: "draw", id: p.id, n: Engine.draw(s, p, 3) }); break
			case "lasso": Engine.take(s, p, o, pick, false); Engine.hostile(s, p, o); break
			case "desarmer": Engine.take(s, p, o, pick, true); Engine.hostile(s, p, o); break
			case "mouchard":
				p.seen[o.id] = o.role
				Engine.ev(s, { t: "peek", id: p.id, to: o.id })
				break
			case "duel":
				Engine.hostile(s, p, o)
				s.pend = { ...Engine.pend(s, "duel", p, []), a: p.id, b: o.id, cur: o.id }
				break
			case "rafale":
				Engine.aoe(s, p)
				Engine.ev(s, { t: "volley", id: p.id })
				s.pend = Engine.pend(s, "tir", p, others.map((x) => x.id))
				break
			case "bisons":
				Engine.aoe(s, p)
				s.pend = Engine.pend(s, "bisons", p, others.map((x) => x.id))
				break
		}
		return true
	},
	// The other living players, in seat order, starting with the next one.
	around(s, p) {
		const L = living(s)
		const i = L.indexOf(p)
		return [...L.slice(i + 1), ...L.slice(0, Math.max(0, i))]
	},
	pend(s, k, p, q) {
		return { id: ++s.pn, k, from: p.id, q, ask: {}, rolled: {}, a: "", b: "", cur: "" }
	},
	take(s, p, o, pick, toDiscard) {
		let c
		if (pick === "h") c = o.hand.splice(Math.floor(Math.random() * o.hand.length), 1)[0]
		else {
			c = o.eq[pick]
			o.eq[pick] = -1
		}
		if (toDiscard) Engine.discard(s, c)
		else p.hand.push(c)
		// A card taken from a hand stays secret; one thrown away or taken from the table is seen by all.
		Engine.ev(s, { t: toDiscard ? "strip" : "steal", id: p.id, from: o.id, c: toDiscard || pick !== "h" ? DECK[c] : "" })
	},
	heal(s, p, n) {
		const before = p.hp
		p.hp = Math.min(p.max, p.hp + n)
		if (p.hp > before) Engine.ev(s, { t: "heal", id: p.id, n: p.hp - before })
	},
	hurt(s, p, n, by) {
		if (s.phase !== "play" || p.dead || n <= 0) return
		if (p.shield) return Engine.ev(s, { t: "blessed", id: p.id })
		p.hp -= n
		Engine.ev(s, { t: "hit", id: p.id, n, by: by?.id || "" })
		Engine.charge(p, n)
		if (by && by !== p && !by.dead) {
			Engine.charge(by, n)
			by.dmg += n
		}
		// A Gourde in hand is drunk on the spot.
		while (p.hp <= 0) {
			const g = findCard(p, "gourde")
			if (g < 0) break
			Engine.discard(s, p.hand.splice(g, 1)[0])
			p.hp += 1
			Engine.ev(s, { t: "rescue", id: p.id })
		}
		if (p.hp <= 0) Engine.kill(s, p, by)
	},
	kill(s, p, by) {
		p.dead = true
		p.hp = 0
		p.shield = p.gallop = p.skip = false
		Engine.ev(s, { t: "death", id: p.id, role: p.role, by: by?.id || "" })
		const k = by && by !== p && !by.dead ? by : null
		if (k) k.kills += 1
		if (k && k.role === "marshal" && p.role === "fidele") {
			// Shooting your own deputy: the Marshal throws away his whole hand.
			for (const c of k.hand) Engine.discard(s, c)
			k.hand = []
			Engine.ev(s, { t: "blunder", id: k.id })
		}
		if (k && p.hand.length) {
			// The winner of the fight empties the loser's pockets.
			Engine.ev(s, { t: "loot", id: k.id, from: p.id, n: p.hand.length })
			k.hand.push(...p.hand)
		} else for (const c of p.hand) Engine.discard(s, c)
		p.hand = []
		for (const k2 of SLOTS) {
			Engine.discard(s, p.eq[k2])
			p.eq[k2] = -1
		}
		Engine.checkWin(s)
	},
	checkWin(s) {
		const alive = living(s)
		const m = s.players.find((p) => p.role === "marshal")
		let team = null
		if (!m || m.dead) team = alive.length === 1 && alive[0].role === "etranger" ? "stranger" : "bandits"
		else if (!alive.some((p) => p.role === "bandit" || p.role === "etranger")) team = "law"
		if (!team) return
		s.win = team
		s.phase = "end"
		s.pend = null
		s.step = ""
		Engine.ev(s, { t: "win", team })
	},
	winners(s) {
		const roles = { law: ["marshal", "fidele"], bandits: ["bandit"], stranger: ["etranger"] }[s.win] || []
		return new Set(s.players.filter((p) => roles.includes(p.role)).map((p) => p.id))
	},

	// What everyone remembers of a player: attacking the Marshal, or someone who protects him, looks bad.
	hostile(s, p, o) {
		Engine.repute(s, p, o, -1)
	},
	repute(s, p, o, sign) {
		if (!o || p === o || p.role === "marshal") return
		const r = s.rep[o.id] || 0
		const d = o.role === "marshal" ? 2 * sign : sign * Math.sign(r) * (Math.abs(r) >= 2 ? 1 : 0.5)
		s.rep[p.id] = clamp((s.rep[p.id] || 0) + d, -6, 6)
	},
	aoe(s, p) {
		if (p.role !== "marshal") s.rep[p.id] = clamp((s.rep[p.id] || 0) - 1, -6, 6)
	},

	respond(s, p, r) {
		const P = s.pend
		if (!P.ask[p.id]) return false
		if (P.k === "duel") {
			const other = byId(s, p.id === P.a ? P.b : P.a)
			const i = findCard(p, "tir")
			P.ask = {}
			if (r === "use" && i >= 0) {
				Engine.discard(s, p.hand.splice(i, 1)[0])
				Engine.ev(s, { t: "parry", id: p.id, c: "tir" })
				P.cur = other.id
			} else {
				s.pend = null
				Engine.ev(s, { t: "yield", id: p.id })
				Engine.hurt(s, p, 1, other)
			}
			return true
		}
		const need = P.k === "bisons" ? "tir" : "esquive"
		const i = findCard(p, need)
		delete P.ask[p.id]
		P.q = P.q.filter((x) => x !== p.id)
		if (r === "use" && i >= 0) {
			Engine.discard(s, p.hand.splice(i, 1)[0])
			Engine.ev(s, { t: "parry", id: p.id, c: need })
		} else Engine.hurt(s, p, 1, byId(s, P.from))
		if (s.pend && !s.pend.q.length) s.pend = null
		return true
	},
	endTurn(s, p, drop) {
		const extra = p.hand.length - Math.max(0, p.hp)
		if (extra > 0) {
			let d = Array.isArray(drop) ? [...new Set(drop)].filter((c) => p.hand.includes(c)) : []
			if (d.length !== extra) d = Engine.autoDrop(p, extra)
			for (const c of d) {
				p.hand.splice(p.hand.indexOf(c), 1)
				Engine.discard(s, c)
			}
			Engine.ev(s, { t: "toss", id: p.id, n: d.length })
		}
		s.step = "next"
		return true
	},
	useSuper(s, p, to) {
		const tg = Engine.superTargets(s, p)
		if (!tg) return false
		const h = HERO[p.hero]
		let o = null
		if (h.t !== "self") {
			if (!tg.includes(to)) return false
			o = byId(s, to)
		}
		p.charge = 0
		s.sup = true
		Engine.ev(s, { t: "super", id: p.id, h: p.hero, to: o?.id })
		switch (p.hero) {
			case "pepite": Engine.ev(s, { t: "draw", id: p.id, n: Engine.draw(s, p, 3) }); break
			case "lou":
				for (let k = 0; k < 2; k++) {
					const pk = Engine.picks(o)
					if (!pk.length) break
					Engine.take(s, p, o, o.hand.length ? "h" : pickOne(pk), false)
				}
				Engine.hostile(s, p, o)
				break
			case "doc":
				Engine.heal(s, o, 2)
				Engine.repute(s, p, o, 1)
				Engine.ev(s, { t: "draw", id: p.id, n: Engine.draw(s, p, 1) })
				break
			case "silex":
				s.rapid = true
				Engine.ev(s, { t: "draw", id: p.id, n: Engine.draw(s, p, 2) })
				break
			case "fortune":
				p.seen[o.id] = o.role
				Engine.ev(s, { t: "peek", id: p.id, to: o.id })
				Engine.ev(s, { t: "draw", id: p.id, n: Engine.draw(s, p, 2) })
				break
			case "vipere":
				Engine.hostile(s, p, o)
				Engine.hurt(s, o, 1, p)
				break
			case "nina":
				p.gallop = true
				Engine.ev(s, { t: "draw", id: p.id, n: Engine.draw(s, p, 2) })
				break
			case "agathe": p.shield = true; break
			case "luna":
				o.skip = true
				Engine.hostile(s, p, o)
				break
			case "tonnerre":
				Engine.aoe(s, p)
				for (const x of Engine.around(s, p).filter((x) => Engine.dist(s, p, x) <= Engine.range(s, p))) Engine.hurt(s, x, 1, p)
				break
			case "corbeau":
				Engine.aoe(s, p)
				for (const x of Engine.around(s, p)) {
					if (!x.hand.length) continue
					const c = x.hand.splice(Math.floor(Math.random() * x.hand.length), 1)[0]
					Engine.discard(s, c)
					Engine.ev(s, { t: "strip", id: p.id, from: x.id, c: DECK[c] })
				}
				Engine.ev(s, { t: "draw", id: p.id, n: Engine.draw(s, p, 2) })
				break
			case "rouage":
				Engine.aoe(s, p)
				Engine.ev(s, { t: "volley", id: p.id })
				s.pend = Engine.pend(s, "tir", p, Engine.around(s, p).map((x) => x.id))
				break
		}
		return true
	},

	/* --- what happens by itself --- */
	// One automatic step at a time. Returns how long to let it play out (ms), or -1 when waiting for someone.
	auto(s) {
		if (s.phase === "draft") {
			if (!s.players.every((p) => p.hero)) return -1
			Engine.startPlay(s)
			return 700
		}
		if (s.phase !== "play") return -1
		if (s.pend) return Engine.pendAuto(s)
		const p = s.players[s.turn]
		if (s.step === "next") {
			Engine.nextTurn(s)
			return 0
		}
		if (s.step === "begin") return Engine.begin(s, p)
		if (s.step === "main" && p.dead) {
			s.step = "next"
			return 600
		}
		return -1
	},
	begin(s, p) {
		if (p.dead) {
			s.step = "next"
			return 0
		}
		const c = s.chk.shift()
		const stop = () => {
			s.step = "next"
			s.chk = []
		}
		switch (c) {
			case "reset":
				s.shots = 0
				s.rapid = s.sup = false
				p.shield = p.gallop = false
				Engine.charge(p, 1)
				Engine.ev(s, { t: "turn", id: p.id, round: s.round })
				return 900
			case "cold":
				if (s.round < NIGHT) return 0
				Engine.ev(s, { t: "cold", id: p.id, n: Engine.cold(s) })
				Engine.hurt(s, p, Engine.cold(s), null)
				return 1100
			case "dyn": {
				if (p.eq.dyn < 0) return 0
				const v = d6()
				Engine.ev(s, { t: "dice", id: p.id, v, why: "dyn" })
				s.chk.unshift(v === 1 ? "boom" : "pass")
				return 1500
			}
			case "boom":
				Engine.discard(s, p.eq.dyn)
				p.eq.dyn = -1
				Engine.ev(s, { t: "boom", id: p.id })
				Engine.hurt(s, p, 3, null)
				return 1500
			case "pass": {
				const next = Engine.around(s, p).find((x) => x.eq.dyn < 0)
				if (next) {
					next.eq.dyn = p.eq.dyn
					p.eq.dyn = -1
					Engine.ev(s, { t: "fuse", id: p.id, to: next.id })
				}
				return 800
			}
			case "cuffs": {
				if (p.eq.cuffs < 0) return 0
				const v = d6()
				Engine.discard(s, p.eq.cuffs)
				p.eq.cuffs = -1
				Engine.ev(s, { t: "dice", id: p.id, v, why: "cuffs" })
				if (v <= 3) {
					p.skip = false
					Engine.ev(s, { t: "jailed", id: p.id })
					stop()
				} else Engine.ev(s, { t: "free", id: p.id })
				return 1600
			}
			case "skip":
				if (!p.skip) return 0
				p.skip = false
				Engine.ev(s, { t: "skip", id: p.id })
				stop()
				return 1300
			case "draw":
				Engine.ev(s, { t: "draw", id: p.id, n: Engine.draw(s, p, 2) })
				s.step = "main"
				return 600
		}
		s.step = "main"
		return 0
	},
	pendAuto(s) {
		const P = s.pend
		if (P.k === "duel") {
			const cur = byId(s, P.cur)
			const other = byId(s, cur?.id === P.a ? P.b : P.a)
			if (!cur || !other || cur.dead || other.dead) {
				s.pend = null
				return 300
			}
			if (P.ask[cur.id]) return -1
			if (findCard(cur, "tir") < 0) {
				s.pend = null
				Engine.ev(s, { t: "yield", id: cur.id })
				Engine.hurt(s, cur, 1, other)
				return 900
			}
			P.ask = { [cur.id]: 1 }
			return -1
		}
		const from = byId(s, P.from)
		for (const id of P.q) {
			if (P.ask[id]) continue
			const t = byId(s, id)
			const drop = () => (P.q = P.q.filter((x) => x !== id))
			if (!t || t.dead) {
				drop()
				return 0
			}
			if (t.shield) {
				drop()
				Engine.ev(s, { t: "blessed", id })
				return 700
			}
			if (P.k === "tir" && t.eq.vest >= 0 && !P.rolled[id]) {
				P.rolled[id] = 1
				const v = d6()
				Engine.ev(s, { t: "dice", id, v, why: "vest" })
				if (v >= 5) {
					drop()
					Engine.ev(s, { t: "vest", id })
				}
				return 1400
			}
			if (findCard(t, P.k === "bisons" ? "tir" : "esquive") >= 0) {
				P.ask[id] = 1
				continue
			}
			drop()
			Engine.hurt(s, t, 1, from)
			return 650
		}
		if (!P.q.length) {
			s.pend = null
			return 250
		}
		return -1
	},
	nextTurn(s) {
		if (s.phase !== "play") return
		const n = s.players.length
		let i = s.turn
		do i = (i + 1) % n
		while (s.players[i].dead && i !== s.turn)
		if (s.players[i].role === "marshal") s.round += 1
		s.turn = i
		s.step = "begin"
		s.chk = CHECKS.slice()
		s.pend = null
		s.tid += 1
	},

	/* --- bots --- */
	// How much bot b wants to hurt o: above HOSTILE it attacks, below 0 it spares.
	hostility(s, b, o) {
		if (!o || o === b || o.dead) return -99
		const r = knownRole(s, b, o)
		const rep = s.rep[o.id] || 0
		const alive = living(s)
		// Odds that an unknown player is an enemy, from the roles still unaccounted for.
		const pool = ROLE_SETS[s.players.length].slice()
		for (const x of s.players) {
			const k = knownRole(s, b, x)
			if (k) pool.splice(pool.indexOf(k), 1)
		}
		const enemy = (role) => (b.role === "bandit" ? role === "marshal" || role === "fidele" : b.role === "etranger" ? role !== "marshal" : role === "bandit" || role === "etranger")
		const prior = pool.length ? pool.filter(enemy).length / pool.length : 0
		// The law has more to fear from strangers: most of them are enemies.
		const unknown = (prior - 0.5) * (b.role === "marshal" || b.role === "fidele" ? 1.9 : 1.4)
		let h
		switch (b.role) {
			case "marshal":
			case "fidele":
				h = { marshal: -10, fidele: -5, bandit: 4, etranger: alive.length <= 3 ? 4 : 2.2 }[r] ?? unknown - rep * 0.7
				break
			case "bandit":
				h = { marshal: 5, fidele: 3, bandit: -5, etranger: 1 }[r] ?? unknown + rep * 0.7
				break
			default: {
				// The Stranger keeps the Marshal alive until everyone else is down.
				const rest = alive.filter((x) => x !== b && x.role !== "marshal").length
				h = r === "marshal" ? (rest ? (o.hp <= 2 ? -6 : -2) : 6) : { bandit: 3, fidele: 2 }[r] ?? 0.8 - rep * 0.5
			}
		}
		const noise = clamp(0.9 - ((b.elo || 1000) - 800) / 700, 0.1, 0.9)
		return h + (Math.random() - 0.5) * noise + (o.shield ? -3 : 0)
	},
	bot(s, id) {
		const p = byId(s, id)
		if (!p) return null
		if (s.phase === "draft") return { t: "hero", h: p.offer[0] }
		if (s.pend) {
			if (s.pend.k === "duel") return { t: "resp", r: findCard(p, "tir") >= 0 ? "use" : "take" }
			return { t: "resp", r: "use" }
		}
		return Engine.botMain(s, p)
	},
	botMain(s, p) {
		const HOSTILE = 0.45
		const hand = p.hand.slice()
		const play = (c, to, pick) => ({ t: "play", c, to, pick })
		const hostile = Object.fromEntries(living(s).map((o) => [o.id, Engine.hostility(s, p, o)]))
		const best = (ids, bonus = () => 0) => {
			let top = null
			let score = HOSTILE
			for (const id of ids || []) {
				const v = hostile[id] + bonus(byId(s, id))
				if (v > score) [top, score] = [id, v]
			}
			return top
		}
		const sum = (list) => list.reduce((t, o) => t + clamp(hostile[o.id], -4, 3), 0)
		const card = (t) => hand.find((c) => DECK[c] === t && Engine.targets(s, p, c))
		const grab = (o) => {
			const pk = Engine.picks(o)
			for (const k of ["vest", "weapon", "horse", "scope"]) if (pk.includes(k)) return k
			return pk.includes("h") ? "h" : null
		}

		// The Super, as soon as it is worth it.
		const st = Engine.superTargets(s, p)
		if (st) {
			const others = Engine.around(s, p)
			let to = null
			let go = false
			switch (p.hero) {
				case "pepite": case "nina": go = true; break
				case "silex": go = countCard(p, "tir") >= 1 && others.some((o) => hostile[o.id] > HOSTILE && Engine.dist(s, p, o) <= Engine.range(s, p) + 1); break
				case "agathe": go = p.hp < p.max || Math.random() < 0.3; break
				case "tonnerre": go = sum(others.filter((o) => Engine.dist(s, p, o) <= Engine.range(s, p))) > 0.5; break
				case "corbeau": go = sum(others) > -1; break
				case "rouage": go = sum(others) > 0.5; break
				case "doc": {
					const law = p.role === "marshal" || p.role === "fidele"
					const m = s.players.find((o) => o.role === "marshal")
					if (p.hp <= p.max - 2 || p.hp === 1) to = p.id
					else if (law && m && !m.dead && m.hp < m.max && st.includes(m.id)) to = m.id
					else if (p.hp < p.max) to = p.id
					break
				}
				case "fortune": to = st.length ? st.reduce((a, b) => (Math.abs(s.rep[a] || 0) <= Math.abs(s.rep[b] || 0) ? a : b)) : null; break
				default: to = best(st, (o) => (o.hp === 1 ? 1 : 0))
			}
			if (go || (to && st.includes(to))) return { t: "super", to: to || undefined }
		}
		// Cards first, then equipment, then attacks.
		for (const t of ["filon", "sacoche"]) {
			const c = card(t)
			if (c != null) return play(c)
		}
		const cur = Engine.range(s, p)
		for (const c of hand) {
			const t = DECK[c]
			if (CARDS[t].slot !== "weapon") continue
			const better = t === "jumeaux" ? p.eq.weapon < 0 && countCard(p, "tir") >= 2 : CARDS[t].range > cur
			if (better) return play(c)
		}
		for (const t of ["gilet", "cheval", "lunette"]) {
			const c = card(t)
			if (c != null) return play(c)
		}
		const dyn = card("dynamite")
		if (dyn != null && p.hp >= 3 && Math.random() < (p.role === "marshal" ? 0.2 : 0.7)) return play(dyn)
		const g = card("gourde")
		if (g != null) return play(g)
		const oasis = card("oasis")
		if (oasis != null && p.hp < p.max) return play(oasis)
		for (const t of ["desarmer", "lasso"]) {
			const c = card(t)
			if (c == null) continue
			const to = best(Engine.targets(s, p, c), (o) => (o.eq.vest >= 0 ? 0.5 : 0))
			const pick = to && grab(byId(s, to))
			if (pick) return play(c, to, pick)
		}
		const cuffs = card("menottes")
		if (cuffs != null) {
			const to = best(Engine.targets(s, p, cuffs))
			if (to) return play(cuffs, to)
		}
		const spy = card("mouchard")
		if (spy != null) {
			const ids = Engine.targets(s, p, spy)
			return play(spy, ids.reduce((a, b) => (Math.abs(s.rep[a] || 0) <= Math.abs(s.rep[b] || 0) ? a : b)))
		}
		for (const t of ["rafale", "bisons"]) {
			const c = card(t)
			if (c != null && sum(Engine.around(s, p)) > 0.5) return play(c)
		}
		const tir = card("tir")
		if (tir != null) {
			const to = best(Engine.targets(s, p, tir), (o) => (o.hp === 1 ? 1 : 0) + (o.eq.vest >= 0 ? -0.3 : 0))
			if (to) return play(tir, to)
		}
		const duel = card("duel")
		if (duel != null) {
			const mine = countCard(p, "tir")
			const to = best(Engine.targets(s, p, duel), (o) => (o.hand.length <= 1 ? 0.6 : 0))
			if (to && (mine >= 2 || (mine >= 1 && byId(s, to).hand.length <= 2))) return play(duel, to)
		}
		return { t: "end", drop: Engine.autoDrop(p, p.hand.length - Math.max(0, p.hp)) }
	},
	// The least useful cards, to throw at the end of a turn.
	autoDrop(p, n) {
		if (n <= 0) return []
		const VALUE = { esquive: 9, gourde: 10, tir: 7, filon: 8, sacoche: 7, rafale: 6, bisons: 6, duel: 5, lasso: 5, desarmer: 5, mouchard: 4, cheval: 5, lunette: 4, gilet: 6, menottes: 4, dynamite: 2, jumeaux: 4, carabine: 4, fusil: 5, long: 6 }
		let tirs = 0
		const scored = p.hand.map((c) => {
			const t = DECK[c]
			let v = VALUE[t] ?? 3
			if (t === "tir" && ++tirs > 2) v -= 3
			if (CARDS[t].slot && CARDS[t].slot !== "weapon" && p.eq[CARDS[t].slot] >= 0) v = 1
			return [c, v + Math.random() * 0.1]
		})
		return scored.sort((a, b) => a[1] - b[1]).slice(0, n).map(([c]) => c)
	},

	/* --- rating --- */
	// Elo against every other player: a win against the losing side, a draw against your own side.
	eloDelta(s, id) {
		const W = Engine.winners(s)
		const me = byId(s, id)
		if (!me || s.players.length < 2) return 0
		let d = 0
		for (const o of s.players) {
			if (o === me) continue
			const score = W.has(me.id) === W.has(o.id) ? 0.5 : W.has(me.id) ? 1 : 0
			d += score - 1 / (1 + 10 ** (((o.elo || 1000) - (me.elo || 1000)) / 400))
		}
		return Math.round((40 * d) / (s.players.length - 1))
	},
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
const PHASES = ["lobby", "draft", "play", "end"]
const EVENTS = ["start", "turn", "draw", "play", "shot", "volley", "parry", "hit", "heal", "rescue", "death", "loot", "blunder", "steal", "strip", "peek", "dice", "boom", "fuse", "jailed", "free", "skip", "cold", "vest", "blessed", "yield", "toss", "super", "shuffle", "win"]

const card = (c) => (Number.isInteger(c) && c >= 0 && c < N_CARDS ? c : -1)
const cards = (l, n = N_CARDS) => (Array.isArray(l) ? l.slice(0, n).map(card).filter((c) => c >= 0) : [])

function cleanAction(a) {
	if (!a || typeof a !== "object") return null
	switch (a.t) {
		case "hero": return HERO_IDS.includes(a.h) ? { t: "hero", h: a.h } : null
		case "play": return { t: "play", c: card(a.c), to: isId(a.to) ? a.to : undefined, pick: a.pick === "h" || SLOTS.includes(a.pick) ? a.pick : undefined }
		case "super": return { t: "super", to: isId(a.to) ? a.to : undefined }
		case "end": return { t: "end", drop: cards(a.drop, 40) }
		case "resp": return { t: "resp", r: a.r === "use" ? "use" : "take" }
	}
	return null
}
function cleanPreset(p) {
	if (!p || typeof p !== "object") return null
	const list = (l) => (Array.isArray(l) ? l.slice(0, MAX_PLAYERS) : [])
	return {
		mode: MODES.includes(p.mode) ? p.mode : "normal",
		humans: list(p.humans).filter((h) => h && isId(h.id)).map((h) => ({ id: h.id, name: str(h.name), elo: num(h.elo, 0, 4000), look: cleanLook(h.look), heroes: cleanHeroes(h.heroes) })),
		bots: list(p.bots).filter(Boolean).map((b) => ({ name: str(b.name), elo: num(b.elo, 0, 4000), look: cleanLook(b.look) })),
		host: isId(p.host) ? p.host : "",
	}
}
function cleanState(s) {
	if (!s || typeof s !== "object" || !isId(s.host)) return null
	const ids = (l) => (Array.isArray(l) ? l.filter(isId).slice(0, 40) : [])
	const flags = (o) => Object.fromEntries(Object.keys(o && typeof o === "object" ? o : {}).filter(isId).slice(0, 40).map((id) => [id, 1]))
	const map = (o, f) => Object.fromEntries(Object.entries(o && typeof o === "object" ? o : {}).filter(([id]) => isId(id)).slice(0, 40).map(([id, v]) => [id, f(v)]))
	const role = (r) => (ROLES[r] ? r : "bandit")
	const hero = (h) => (HERO_IDS.includes(h) ? h : "")
	const players = (Array.isArray(s.players) ? s.players.slice(0, MAX_PLAYERS) : [])
		.filter((p) => p && isId(p.id))
		.map((p) => ({
			id: p.id, name: str(p.name), bot: !!p.bot, elo: num(p.elo, 0, 4000), look: cleanLook(p.look),
			role: role(p.role), hero: hero(p.hero), offer: (Array.isArray(p.offer) ? p.offer : []).map(hero).filter(Boolean).slice(0, 3),
			hp: num(p.hp, -9, 9), max: num(p.max, 0, 9), hand: cards(p.hand, 60),
			eq: Object.fromEntries(SLOTS.map((k) => [k, card(p.eq?.[k])])), charge: num(p.charge, 0, 9),
			dead: !!p.dead, away: !!p.away, shield: !!p.shield, gallop: !!p.gallop, skip: !!p.skip,
			seen: map(p.seen, role), kills: num(p.kills, 0, 9), dmg: num(p.dmg, 0, 999),
		}))
	const pid = (v) => (isId(v) ? v : "")
	const P = s.pend
	const out = {
		code: str(s.code, 4), host: s.host, epoch: num(s.epoch, 0, 1e9), seq: num(s.seq, 0, 1e12),
		mode: MODES.includes(s.mode) ? s.mode : "private",
		gid: isId(s.gid) ? s.gid : "",
		phase: PHASES.includes(s.phase) ? s.phase : "lobby",
		cfg: { bots: num(s.cfg?.bots, 0, MAX_PLAYERS - 1), timer: num(s.cfg?.timer, 0, 600), react: num(s.cfg?.react, 0, 120) },
		order: ids(s.order),
		names: map(s.names, (n) => str(n)),
		looks: map(s.looks, cleanLook),
		elos: map(s.elos, (n) => num(n, 0, 4000)),
		heroes: map(s.heroes, cleanHeroes),
		preset: cleanPreset(s.preset),
		players, deck: cards(s.deck), discard: cards(s.discard),
		turn: num(s.turn, 0, Math.max(0, players.length - 1)), round: num(s.round, 0, 999), tid: num(s.tid, 0, 1e9),
		step: ["", "begin", "main", "next"].includes(s.step) ? s.step : "",
		chk: (Array.isArray(s.chk) ? s.chk : []).filter((c) => CHECKS.includes(c) || c === "boom" || c === "pass").slice(0, 8),
		shots: num(s.shots, 0, 99), rapid: !!s.rapid, sup: !!s.sup, pn: num(s.pn, 0, 1e9),
		pend: P && typeof P === "object" && ["tir", "bisons", "duel"].includes(P.k)
			? { id: num(P.id, 0, 1e9), k: P.k, from: pid(P.from), q: ids(P.q), ask: flags(P.ask), rolled: flags(P.rolled), a: pid(P.a), b: pid(P.b), cur: pid(P.cur) }
			: null,
		rep: map(s.rep, (v) => clamp(+v || 0, -6, 6)),
		evn: num(s.evn, 0, 1e9),
		log: (Array.isArray(s.log) ? s.log.slice(-40) : [])
			.filter((e) => e && EVENTS.includes(e.t))
			.map((e) => ({
				t: e.t, i: num(e.i, 0, 1e9), id: pid(e.id), to: pid(e.to), from: pid(e.from), by: pid(e.by),
				c: CARDS[e.c] ? e.c : "", h: hero(e.h), v: num(e.v, 0, 6), n: num(e.n, 0, 99), round: num(e.round, 0, 999),
				why: ["dyn", "cuffs", "vest"].includes(e.why) ? e.why : "", role: ROLES[e.role] ? e.role : "", team: TEAMS[e.team] ? e.team : "",
			})),
		win: TEAMS[s.win] ? s.win : null,
		left: s.left == null ? null : num(s.left, 0, 600000),
	}
	if (out.phase !== "lobby" && players.length < 2) return null
	if (out.phase === "play" && (!players[out.turn] || !out.step)) return null
	if (out.phase === "end" && !out.win) return null
	return out
}
