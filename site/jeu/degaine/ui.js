// Dégaine, interface: home, shop, queue, lobby, hero choice, the table, rewards, chat and emotes.
"use strict"

const ICONS = {
	bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
	users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
	check: '<path d="M20 6 9 17l-5-5"/>',
	clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
	copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
	book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
	back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
	soundOn: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
	soundOff: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>',
	gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
	shop: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
	target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
	bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
	x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
	chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
	scroll: '<path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M15 8h-5"/><path d="M15 12h-5"/>',
	star: '<path d="M11.5 2.3a.5.5 0 0 1 1 0l2.3 4.7 5.2.8a.5.5 0 0 1 .3.9l-3.8 3.7.9 5.2a.5.5 0 0 1-.7.5L12 15.6l-4.7 2.5a.5.5 0 0 1-.7-.5l.9-5.2-3.8-3.7a.5.5 0 0 1 .3-.9l5.2-.8z"/>',
	sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
	sunset: '<path d="M12 10V2"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m16 6-4 4-4-4"/><path d="M16 18a4 4 0 0 0-8 0"/>',
	moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
	road: '<path d="M4 19 8 5"/><path d="m16 5 4 14"/><path d="M12 6v2"/><path d="M12 11v2"/><path d="M12 16v2"/>',
	hat: '<path d="M2 16c3 2 17 2 20 0"/><path d="M5 16c0-6 1-10 4-10 1.5 0 2 1 3 1s1.5-1 3-1c3 0 4 4 4 10"/>',
	trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
	eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
	skull: '<circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 20v2h8v-2"/><path d="m12.5 17-.5-1-.5 1h1z"/><path d="M16 20a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20"/>',
	lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
	chevL: '<path d="m15 18-6-6 6-6"/>',
	chevR: '<path d="m9 18 6-6-6-6"/>',
	shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
	snow: '<path d="M2 12h20M12 2v20M20 16l-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4M8 20l4-4 4 4"/>',
}
const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`
const COIN = '<svg class="coin" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.6"/><circle cx="10" cy="10" r="5.2"/></svg>'

const RULES = `<div class="rules-body">
<p class="lede">Un duel au soleil couchant, de 4 à 7 joueurs. Chacun a un <b>rôle secret</b>, sauf le Marshal, que tout le monde connaît.</p>
<div class="roles-grid">
<div>${roleBadge("marshal")}<b>Marshal</b><span>Élimine les Bandits et l'Étranger.</span></div>
<div>${roleBadge("fidele")}<b>Fidèle</b><span>Protège le Marshal : même but que lui.</span></div>
<div>${roleBadge("bandit")}<b>Bandit</b><span>Élimine le Marshal.</span></div>
<div>${roleBadge("etranger")}<b>Étranger</b><span>Sois le dernier debout : le Marshal en dernier.</span></div>
</div>
<ol>
<li><b>Ton tour</b> : pioche 2 cartes, joue-en autant que tu veux, puis garde au plus autant de cartes que tes PV.</li>
<li><b>Tir</b> : un seul par tour, sur un joueur à ta <b>portée</b>. Il joue une Esquive ou perd 1 PV.</li>
<li><b>Distance</b> : le nombre de places entre vous deux, par le plus court côté. Ta portée vaut 1, plus avec une arme. Un Cheval t'éloigne des autres, une Longue-vue les rapproche.</li>
<li><b>Super</b> : la jauge autour de ton portrait se remplit au début de ton tour et à chaque PV perdu ou infligé. Pleine, ton héros peut lâcher son coup spécial.</li>
<li><b>Le ciel tourne</b> : dès le tour ${DUSK}, le soleil se couche et chacun peut tirer deux fois par tour. Dès le tour ${NIGHT}, le froid de la nuit fait perdre des PV au début de chaque tour.</li>
<li><b>À 0 PV</b>, une Gourde en main te sauve. Sinon tu es éliminé et ton rôle est dévoilé. Celui qui t'abat récupère tes cartes ; mais si le Marshal abat un Fidèle, il jette toute sa main.</li>
</ol>
<p class="muted">Les pièces gagnées servent à la boutique : héros, dos de cartes, décors et traînées de tir. Monte de niveau pour débloquer de nouveaux héros.</p>
</div>`

const MODE_LABEL = { bots: "Entraînement", private: "Salle privée", normal: "Partie rapide", ranked: "Classée" }
const TIPS = [
	"Le Marshal est le seul rôle connu : tirer sur lui, c'est avouer que tu es Bandit… ou l'Étranger.",
	"Un Mouchard révèle un rôle : de quoi démasquer un faux Fidèle.",
	"Garde une Gourde en main : à 0 PV, elle te sauve toute seule.",
	"Dès le tour 5, tout le monde tire deux fois par tour : garde des Esquives.",
	"La nuit, le froid fait perdre des PV à chacun : les parties finissent toujours.",
	"Celui qui abat un joueur récupère ses cartes.",
	"La première victoire du jour rapporte 25 pièces de plus.",
	"Les parties classées rapportent 50 % de pièces en plus.",
]

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c])
const fmt = (n) => n.toLocaleString("fr-FR")
const plural = (n, one, many = one + "s") => `${n} ${n > 1 ? many : one}`
// "de" before a name, elided before a vowel or a mute h.
const de = (name) => (/^[aeiouyhàâäéèêëîïôöùûüœ]/i.test(String(name).trim()) ? "d'" : "de ")
const nameOf = (id) => room?.nameOf(id) || "?"
const who = (id) => `<b class="${id === ME.id ? "me-n" : ""}">${esc(nameOf(id))}</b>`
// An entrance animation plays once, even when the page is redrawn meanwhile: it resumes where it was.
const animAt = new Map()
function enter(key, ms = 1200) {
	const now = performance.now()
	if (!animAt.has(key)) animAt.set(key, now)
	const dt = now - animAt.get(key)
	return dt < ms ? `data-enter style="--ad:-${Math.round(dt)}ms"` : ""
}
const fix = (n) => Math.round(n * 100) / 100

function rankBadge(elo, title = true) {
	const r = rankOf(elo)
	return `<svg class="rank-b" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="${r.color}" stroke="rgb(0 0 0/.35)"/><path d="M12 7.5l1.4 2.9 3.2.4-2.3 2.2.6 3.1L12 14.6l-2.9 1.5.6-3.1-2.3-2.2 3.2-.4z" fill="#fff"/></svg>${title ? `<span class="sr">${r.name}</span>` : ""}`
}
function stepper(act, key, val, min, max, enabled = true) {
	return `<span class="stepper">
<button type="button" data-do="${act}" data-key="${key}" data-v="-1" data-k="${act}-${key}-m" aria-label="Un de moins" ${enabled && val > min ? "" : "disabled"}>−</button>
<output>${val}</output>
<button type="button" data-do="${act}" data-key="${key}" data-v="1" data-k="${act}-${key}-p" aria-label="Un de plus" ${enabled && val < max ? "" : "disabled"}>+</button>
</span>`
}
function seg(act, key, values, current, label, enabled = true) {
	return `<span class="seg" role="group" aria-label="${label}">${values
		.map(([v, text]) => `<button type="button" data-do="${act}" data-key="${key}" data-v="${v}" data-k="${act}-${key}-${v}" aria-pressed="${v === current}" ${enabled ? "" : "disabled"}>${text}</button>`)
		.join("")}</span>`
}
const TIMERS = [[0, "Libre"], [30, "30 s"], [45, "45 s"], [90, "90 s"]]
const coinPill = () => `<span class="coin-pill" title="Tes pièces">${COIN}<b data-wallet>${fmt(Profile.d.coins)}</b></span>`
const soundBtn = () => `<button class="icon-btn" type="button" data-do="sound" data-k="sound" aria-label="${Sound.on ? "Couper le son" : "Activer le son"}" aria-pressed="${Sound.on}">${icon(Sound.on ? "soundOn" : "soundOff")}</button>`
const hearts = (hp, max) => `<span class="hearts" aria-label="${hp} PV sur ${max}">${Array.from({ length: max }, (_, i) => HEART(i < hp)).join("")}</span>`
const costPips = (n, filled = n) => `<span class="pips" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i < filled ? "on" : ""}"></i>`).join("")}</span>`

function heroCard(id, extra = "") {
	const h = HERO[id]
	return `<span class="hcard">
	${heroBadge(id)}
	<span class="hc-t"><b>${h.name}</b><small>${h.tag}</small>${hearts(h.hp, h.hp)}</span>
	<span class="hc-sup"><span class="hc-sl"><b>Super · ${h.sup}</b>${costPips(h.cost)}</span><span>${h.text}</span></span>${extra}
</span>`
}
// A card face. size: "" (hand), "sm" (chips and lists), "lg" (shown big).
function cardFace(t, cls = "") {
	const c = CARDS[t]
	return `<span class="cardf k-${c.kind} ${cls}"><span class="cf-n">${c.name}</span>${cardArt(t)}<span class="cf-k">${c.range ? `Portée ${c.range}` : KINDS[c.kind]}</span></span>`
}

// What the play button launches, with what it shows.
const MODES_ORDER = ["ranked", "normal", "bots", "private"]
function modeInfo(m) {
	const d = Profile.d
	const rk = rankOf(d.elo)
	return {
		ranked: { name: "Classée", sub: `${rk.name} · ${d.elo} points`, ic: rankBadge(d.elo, false), text: "Gagne ou perds des points de classement. Pièces ×1,5." },
		normal: { name: "Partie rapide", sub: "Contre des joueurs en ligne", ic: icon("bolt"), text: "Une table complète en quelques secondes, sans enjeu de classement." },
		bots: { name: "Entraînement", sub: `${ui.bots + 1} joueurs, contre des bots`, ic: icon("bot"), text: "Contre des bots, à ton rythme, sans minuteur." },
		private: { name: "Salle privée", sub: "Entre collègues, avec un lien", ic: icon("users"), text: "Crée une salle et envoie le lien, ou rejoins celle d'un collègue." },
	}[m]
}

/* ------------------------------------------------------------------ */
/* Home: your hero in the middle, the rest one tap away                 */
/* ------------------------------------------------------------------ */

const LOGO = `<h1 class="logo" aria-label="Dégaine !"><span>Dégaine</span><i>!</i></h1>`

function homeView() {
	const d = Profile.d
	const lv = Profile.level()
	const daily = Profile.daily()
	const quests = Profile.quests()
	const done = quests.filter((q) => q.done).length
	const m = modeInfo(ui.mode)
	const fav = HERO[d.fav]
	const mine = Profile.heroes()
	const next = HEROES.find((h) => h.lvl > lv.level && !Profile.hasHero(h.id))
	const side = [
		["shop", "shop", "Boutique", Profile.offers().length ? `<span class="tag">−30 %</span>` : ""],
		["heroes", "hat", "Héros", `<span class="tag ok">${mine.length}/${HEROES.length}</span>`],
		["quests", "target", "Quêtes", `<span class="tag ${done === quests.length ? "ok" : ""}">${done}/${quests.length}</span>`],
		["daily-open", "gift", "Bonus", daily.can ? `<span class="dot" aria-label="disponible"></span>` : ""],
		["rules", "book", "Règles", ""],
	]
	return `
<header class="home-top">
	<a class="icon-btn" href="../" aria-label="Tous les jeux">${icon("back")}</a>
	<button class="profile-chip" type="button" data-do="profile" data-k="profile" aria-label="Ton profil">
		<span class="pc-c">${heroBadge(d.fav)}</span>
		<span class="pc-t"><b>${esc(ME.name)}</b><small>Niveau ${lv.level}</small></span>
		<span class="pc-r">${rankBadge(d.elo)}</span>
	</button>
	<span class="spacer"></span>
	${coinPill()}${soundBtn()}
</header>
<div class="home-main">
	<nav class="side" aria-label="Menu">${side
		.map(([act, ic, label, extra]) => `<button class="side-btn" type="button" data-do="${act}" data-k="side-${act}">${icon(ic)}<span>${label}</span>${extra}</button>`)
		.join("")}</nav>
	<div class="stage">
		${LOGO}
		<div class="pedestal">
			<button class="nav-h l" type="button" data-do="fav" data-v="-1" aria-label="Héros précédent" ${mine.length > 1 ? "" : "disabled"}>${icon("chevL")}</button>
			<span class="big-hero">${heroBadge(d.fav, "happy")}</span>
			<button class="nav-h r" type="button" data-do="fav" data-v="1" aria-label="Héros suivant" ${mine.length > 1 ? "" : "disabled"}>${icon("chevR")}</button>
			<span class="rock" aria-hidden="true"></span>
		</div>
		<p class="fav-n"><b>${fav.name}</b><span>Super · ${fav.sup}</span></p>
		<button class="road-mini" type="button" data-do="road" data-k="road" aria-label="Niveau ${lv.level} : voir les récompenses">
			<span class="lv">${lv.level}</span><span class="bar"><i style="width:${Math.round((100 * lv.cur) / lv.need)}%"></i></span>
			${next ? `<span class="nx">${heroBadge(next.id)}<small>niv. ${next.lvl}</small></span>` : ""}
		</button>
	</div>
</div>
<div class="play-bar">
	<button class="mode-pick m-${ui.mode}" type="button" data-do="modes" data-k="modes" aria-label="Changer de mode : ${m.name}">
		<span class="mp-ic">${m.ic}</span>
		<span class="mp-t"><small>Mode</small><b>${m.name}</b><span>${m.sub}</span></span>
		<span class="chev" aria-hidden="true">›</span>
	</button>
	<button class="play" type="button" data-do="play" data-k="play">Jouer</button>
</div>
${modalView()}`
}

/* ------------------------------------------------------------------ */
/* Windows over the page                                               */
/* ------------------------------------------------------------------ */

const modal = (title, body, cls = "") => `<div class="modal-back" data-do="close-modal" ${enter("mb:" + ui.modalKey)}></div>
<section class="modal ${cls}" ${enter("m:" + ui.modalKey)} role="dialog" aria-modal="true" aria-label="${esc(title.replace(/<[^>]+>/g, ""))}">
	<h2>${title}</h2>
	<button class="icon-btn modal-x" type="button" data-do="close-modal" data-k="close-modal" aria-label="Fermer">${icon("x")}</button>
	${body}
</section>`

function modalView() {
	const m = ui.modal
	if (!m) return ""
	const d = Profile.d
	if (m === "modes") {
		return modal("Choisis ton mode", `<div class="mode-list">${MODES_ORDER.map((k) => {
			const x = modeInfo(k)
			const sel = ui.mode === k
			let opts = ""
			if (sel && k === "bots") opts = `<div class="mc-opts"><div class="opt"><span>Bots</span>${stepper("ui-step", "bots", ui.bots, MIN_PLAYERS - 1, MAX_PLAYERS - 1)}</div></div>`
			if (sel && k === "private") {
				opts = `<form class="join mc-opts" data-form="join"><input id="code" type="text" inputmode="text" autocomplete="off" maxlength="4" placeholder="Code" value="${esc(ui.code)}" aria-label="Code de la salle"><button class="btn" type="submit">Rejoindre</button></form>${ui.error ? `<p class="err mc-opts">${esc(ui.error)}</p>` : ""}`
			}
			return `<div class="mode-card m-${k} ${sel ? "sel" : ""}">
	<button class="mc-main" type="button" data-do="set-mode" data-v="${k}" data-k="mode-${k}" aria-pressed="${sel}">
		<span class="mp-ic">${x.ic}</span><span class="mc-t"><b>${x.name}</b><small>${x.text}</small></span>${sel ? `<span class="mc-check">${icon("check")}</span>` : ""}
	</button>${opts}
</div>`
		}).join("")}</div><button class="play wide" type="button" data-do="play" data-k="play-modal">Jouer</button>`)
	}
	if (m === "profile") {
		const lv = Profile.level()
		const rk = rankOf(d.elo)
		return modal("Ton profil", `
<div class="pf-head"><span class="pf-c">${heroBadge(d.fav, "happy")}</span>
	<div class="field"><label for="name">Ton nom à la table</label><input id="name" type="text" maxlength="16" autocomplete="nickname" value="${esc(ME.name)}"></div>
</div>
<div class="pf-stats">
	<div class="pf-box"><small>Niveau</small><b class="big-n">${lv.level}</b><div class="bar"><i style="width:${Math.round((100 * lv.cur) / lv.need)}%"></i></div><small>${lv.cur} / ${lv.need} XP</small></div>
	<div class="pf-box"><small>Classement</small><span class="rank-line">${rankBadge(d.elo)}<b>${rk.name}</b></span><small>${d.elo} points${rk.next ? ` · ${rk.next.name} à ${rk.next.min}` : ""}</small></div>
	<div class="pf-box"><small>Parties</small><b class="big-n">${fmt(d.games)}</b><small>${fmt(d.wins)} victoire${d.wins > 1 ? "s" : ""}${d.games ? ` (${Math.round((100 * d.wins) / d.games)} %)` : ""}</small></div>
	<div class="pf-box"><small>Joueurs éliminés</small><b class="big-n">${fmt(d.kills)}</b><small>Record : ${d.bestElo} points</small></div>
</div>
<button class="btn" type="button" data-do="road">${icon("road")} Route des récompenses</button>`)
	}
	if (m === "road") {
		const lv = Profile.level().level
		const rows = Array.from({ length: 20 }, (_, i) => i + 2)
			.map((l) => {
				const r = roadReward(l)
				const got = l <= lv
				return `<li class="${got ? "got" : ""} ${l === lv + 1 ? "next" : ""}"><span class="lv">${l}</span>
	${r.hero ? `<span class="rw-h">${heroBadge(r.hero)}<span><b>${HERO[r.hero].name}</b><small>Nouveau héros · ${HERO[r.hero].sup}</small></span></span>` : `<span class="rw-c">${COIN}<b>${r.coins}</b></span>`}
	${got ? `<span class="ok">${icon("check")}</span>` : ""}</li>`
			})
			.join("")
		return modal("Route des récompenses", `<p class="muted">Chaque partie rapporte de l'expérience. Chaque niveau rapporte des pièces, et certains un nouveau héros.</p><ol class="road">${rows}</ol>`)
	}
	if (m === "quests") {
		const qs = Profile.quests()
		return modal("Quêtes du jour", `<ul class="qlist">${qs
			.map((q) => `<li class="${q.done ? "done" : ""}"><div><span>${q.text}</span><div class="bar"><i style="width:${Math.round((100 * q.p) / q.goal)}%"></i></div><small class="muted">${q.p} / ${q.goal}</small></div><span class="q-r">${q.done ? icon("check") : COIN}${q.reward}</span></li>`)
			.join("")}</ul><p class="muted">De nouvelles quêtes chaque jour à minuit.</p>`)
	}
	if (m === "daily") {
		const st = Profile.daily()
		const k = (st.streak - 1) % st.days.length
		return modal("Bonus du jour", `<ol class="days">${st.days
			.map((n, i) => `<li class="${i < k || (!st.can && i === k) ? "past" : ""} ${st.can && i === k ? "now" : ""}"><small>J${i + 1}</small>${n}</li>`)
			.join("")}</ol>
${st.can ? `<button class="btn gold big" type="button" data-do="daily" data-k="daily">${COIN} Récupérer ${st.reward} pièces</button>` : `<p class="muted">Reviens demain pour le jour ${(k + 1) % st.days.length + 1} de ta série.</p>`}`)
	}
	if (m === "invite") {
		return modal("Invitation", `<p>On t'invite dans la salle <b class="mono">${esc(ui.code)}</b>.</p>
<div class="field"><label for="name">Ton nom à la table</label><input id="name" type="text" maxlength="16" value="${esc(ME.name)}"></div>
<button class="play wide" type="button" data-do="join-invite" data-k="join-invite">Rejoindre la salle</button>`)
	}
	return ""
}

/* ------------------------------------------------------------------ */
/* Shop: heroes and looks                                              */
/* ------------------------------------------------------------------ */

function previewOf(type, id) {
	if (type === "hero") return heroBadge(id)
	if (type === "back") return `<span class="pv-back">${backSVG(id)}</span>`
	if (type === "bg") return `<span class="pv-bg" data-bg="${id}"><i></i></span>`
	const [c1, c2] = TRAILS[id]
	return `<span class="pv-fx fx-${id}" style="--c1:${c1};--c2:${c2}"><i></i></span>`
}
function itemCard(type, item, deal) {
	const owned = Profile.owns(type, item.id)
	const eq = Profile.equipped(type, item.id)
	const price = deal ?? Profile.priceOf(type, item.id)
	const lvl = type === "hero" && !owned ? `<small class="muted">ou au niveau ${item.lvl}</small>` : ""
	const btn = eq
		? `<button class="btn" type="button" disabled>${icon("check")} ${type === "hero" ? "Favori" : "Équipé"}</button>`
		: owned
			? `<button class="btn" type="button" data-do="buy" data-type="${type}" data-id="${item.id}" data-k="buy-${type}-${item.id}">${type === "hero" ? "Mettre en avant" : "Équiper"}</button>`
			: `<button class="btn gold" type="button" data-do="buy" data-type="${type}" data-id="${item.id}" data-k="buy-${type}-${item.id}">${COIN} ${price < item.price ? `<s>${item.price}</s> ` : ""}${price}</button>`
	const info = type === "hero" ? `<small class="it-sup">Super · ${HERO[item.id].sup}</small>` : ""
	return `<div class="item r-${item.r} ${eq ? "eq" : ""} ${type === "fx" ? "fxprev" : ""}" ${type === "fx" ? `data-do="fxprev" data-id="${item.id}" tabindex="0" role="button" aria-label="Essayer ${esc(item.name)}"` : ""}>
	<span class="it-pv">${previewOf(type, item.id)}</span>
	<b>${item.name}</b>${info}<small class="rar">${RARITY[item.r]}</small>${lvl}
	${btn}
</div>`
}
// One hero of the collection: owned (put it forward) or to unlock.
function heroRow(item) {
	const owned = Profile.owns("hero", item.id)
	const fav = Profile.equipped("hero", item.id)
	const price = Profile.priceOf("hero", item.id)
	const act = fav
		? `<button class="btn" type="button" disabled>${icon("check")} Mis en avant</button>`
		: owned
			? `<button class="btn" type="button" data-do="buy" data-type="hero" data-id="${item.id}" data-k="buy-hero-${item.id}">Mettre en avant</button>`
			: `<button class="btn gold" type="button" data-do="buy" data-type="hero" data-id="${item.id}" data-k="buy-hero-${item.id}">${COIN} ${price < item.price ? `<s>${item.price}</s> ` : ""}${price}</button><small class="muted">ou gratuit au niveau ${item.lvl}</small>`
	return `<div class="hl-row r-${item.r} ${owned ? "" : "locked"} ${fav ? "eq" : ""}">${heroCard(item.id)}<div class="hl-act">${owned ? "" : `<span class="lock">${icon("lock")}</span>`}${act}</div></div>`
}
function shopView() {
	const offers = Profile.offers()
	const t = ui.shopTab
	const heroes = t === "hero"
	return `
<header class="topnav"><button class="back" type="button" data-do="menu" data-k="menu">${icon("back")} Accueil</button>${coinPill()}</header>
<h1 class="h-page">${heroes && screen === "heroes" ? "Tes héros" : "Boutique"}</h1>
${screen === "shop" ? `<section class="card offers"><h2>${icon("star")} Offres du jour <small>−30 %</small></h2><div class="items">${offers.map((o) => itemCard(o.type, o, o.deal)).join("")}</div></section>` : ""}
<div class="tabs" role="tablist" aria-label="Catégories">${SHOP_TABS.map(([k, label]) => `<button type="button" role="tab" aria-selected="${t === k}" data-do="tab" data-v="${k}" data-k="tab-${k}">${label}</button>`).join("")}</div>
${heroes ? `<div class="hero-list">${SHOP.hero.map(heroRow).join("")}</div>`
		: `<div class="items">${SHOP[t].map((item) => itemCard(t, item)).join("")}</div>`}
${t === "fx" ? `<p class="muted">Touche une traînée pour l'essayer.</p>` : ""}`
}

/* ------------------------------------------------------------------ */
/* Queue, connection, lobby                                            */
/* ------------------------------------------------------------------ */

function queueView() {
	const q = queue
	return `<section class="queue">
	<div class="cylinder" aria-hidden="true">${Array.from({ length: 6 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div>
	<h2>${q.mode === "ranked" ? "Partie classée" : "Partie rapide"}</h2>
	<p class="muted">On cherche des pistoleros${q.mode === "ranked" ? " de ton niveau" : ""}… <b data-qtime class="mono">0 s</b></p>
	<p class="tip">${TIPS[ui.tip % TIPS.length]}</p>
	<button class="btn" type="button" data-do="cancel" data-k="cancel">Annuler</button>
</section>`
}
function topBar(meta = "") {
	return `<header class="topnav"><button class="back" type="button" data-do="leave" data-k="leave">${icon("back")} Quitter</button>${meta}</header>`
}
function connectingView() {
	const err = room.status === "error"
	return `${topBar()}<section class="card center">
	<h2>${err ? "Connexion impossible" : "Connexion à la salle…"}</h2>
	<p class="muted">${err ? "Le serveur ne répond pas. Vérifie ta connexion, ou entraîne-toi contre des bots." : `Salle <b class="mono">${esc(room.code)}</b>`}</p>
	${err ? `<button class="btn primary" type="button" data-do="solo">Jouer contre des bots</button>` : `<div class="spinner" aria-hidden="true"></div>`}
</section>`
}
function shareUrl() {
	const u = new URL(location.pathname, location.origin)
	u.searchParams.set("salle", room.code)
	if (NET === "local") u.searchParams.set("reseau", "local")
	return u.href
}
function lobbyView() {
	const s = room.s
	const host = room.isHost
	const preset = !!s.preset
	const humans = s.order.slice(0, MAX_PLAYERS)
	const total = humans.length + s.cfg.bots
	return `${topBar(`<span class="badge">Salle <b class="mono">${esc(s.code)}</b></span>`)}
<section class="card">
	<h2>${preset ? "Les joueurs s'installent…" : "Salle d'attente"}</h2>
	${preset ? "" : `<div class="share"><input type="text" readonly value="${esc(shareUrl())}" aria-label="Lien de la salle"><button class="btn" type="button" data-do="copy" data-k="copy">${icon("copy")}<span>Copier le lien</span></button></div>`}
	<ul class="plist">${humans.map((id) => `<li><span class="av">${esc((s.names[id] || "?").slice(0, 1).toUpperCase())}</span><b>${esc(s.names[id] || "?")}</b>${id === s.host ? `<span class="badge host">Hôte</span>` : ""}${id === ME.id ? `<span class="badge">Toi</span>` : ""}</li>`).join("")}
	${Array.from({ length: s.cfg.bots }, () => `<li class="bot">${icon("bot")}<b>Bot</b></li>`).join("")}</ul>
	${s.order.length > MAX_PLAYERS ? `<p class="muted">La table est pleine : les suivants regardent la partie.</p>` : ""}
</section>
${preset ? "" : `<section class="card">
	<h2>Réglages ${host ? "" : "<small>choisis par l'hôte</small>"}</h2>
	<div class="opt"><span>Bots</span>${stepper("cfg-step", "bots", s.cfg.bots, Math.max(0, MIN_PLAYERS - humans.length), MAX_PLAYERS - humans.length, host)}</div>
	<div class="opt"><span>Temps par tour</span>${seg("cfg-set", "timer", TIMERS, s.cfg.timer, "Temps par tour", host)}</div>
	${host ? `<button class="play wide" type="button" data-do="start" data-k="start" ${total >= MIN_PLAYERS ? "" : "disabled"}>Lancer la partie (${total} joueurs)</button>` : `<p class="muted">L'hôte lance la partie quand tout le monde est là.</p>`}
</section>`}`
}

/* ------------------------------------------------------------------ */
/* Hero choice                                                         */
/* ------------------------------------------------------------------ */

function draftView() {
	const s = room.s
	const me = room.me()
	const m = s.players.find((p) => p.role === "marshal")
	const list = `<ul class="who">${s.players.map((p) => `<li class="${p.hero ? "ok" : ""}">${p.hero ? icon("check") : '<i class="dots"><i></i><i></i><i></i></i>'}<span>${esc(p.name)}</span></li>`).join("")}</ul>`
	if (!me) return `${gameTop()}<section class="card center"><h2>Les joueurs choisissent leur héros…</h2>${list}</section>`
	const r = ROLES[me.role]
	return `${gameTop()}
<section class="draft">
	<div class="role-card r-${me.role}" ${enter("rc:" + s.gid)}>
		<span class="rc-b">${roleBadge(me.role, "big")}</span>
		<span class="rc-t"><small>Ton rôle secret</small><b>${r.name}</b><span>${r.goal}</span></span>
	</div>
	${me.role === "marshal" ? "" : `<p class="marshal-is">${roleBadge("marshal")}<span>Le Marshal est <b>${esc(m.name)}</b>${m.hero ? `, alias ${HERO[m.hero].name}` : ""}</span></p>`}
	<h2 class="d-title">${me.hero ? "C'est noté !" : "Choisis ton héros"}</h2>
	<div class="hero-pick">${me.offer.map((h, i) => `<button class="pick ${me.hero === h ? "sel" : ""} ${me.hero && me.hero !== h ? "off" : ""}" ${enter("pk:" + s.gid + i)} type="button" data-do="hero" data-v="${h}" data-k="hero-${h}" ${me.hero ? "disabled" : ""}>${heroCard(h)}${Profile.hasHero(h) ? "" : `<span class="try">Essai gratuit</span>`}</button>`).join("")}</div>
	${list}
</section>`
}

/* ------------------------------------------------------------------ */
/* The table                                                           */
/* ------------------------------------------------------------------ */

function skyOf(round) {
	if (round >= NIGHT) return { id: "night", ic: "moon", name: "Nuit", text: `Le froid fait perdre ${Math.max(1, 1 + Math.floor((round - NIGHT) / 3))} PV par tour` }
	if (round >= DUSK) return { id: "dusk", ic: "sunset", name: "Crépuscule", text: "2 Tirs par tour" }
	return { id: "day", ic: "sun", name: "Jour", text: `Crépuscule au tour ${DUSK}` }
}
function gameTop() {
	const s = room.s
	const sky = skyOf(s.round)
	const left = room.localDeadline != null
	return `<header class="g-top">
	<button class="icon-btn" type="button" data-do="leave" data-k="leave" aria-label="Quitter la partie">${icon("x")}</button>
	${s.phase === "play" ? `<div class="g-round sky-${sky.id}">${icon(sky.ic)}<span><b>Tour ${s.round}</b><small>${sky.name} · ${sky.text}</small></span></div>` : `<div class="g-round"><span><b>${MODE_LABEL[s.mode]}</b><small>${plural(s.players.length, "joueur")}</small></span></div>`}
	<span class="g-time ${left ? "" : "off"}" aria-label="Temps restant">${icon("clock")}<b data-left></b></span>
	${s.phase === "play" ? `<button class="icon-btn" type="button" data-do="journal" data-k="journal" aria-label="Journal de la partie">${icon("scroll")}</button>` : ""}
	${room.solo ? "" : `<button class="icon-btn chat-btn" type="button" data-do="chat" data-k="chat-top" aria-label="Messages et émotes" aria-expanded="${ui.chatOpen}">${icon("chat")}${ui.unread ? `<span class="unread">${ui.unread}</span>` : ""}</button>`}
	${soundBtn()}
</header>`
}

function seatLayout(s) {
	const n = s.players.length
	const mi = Math.max(0, s.players.findIndex((p) => p.id === ME.id))
	return s.players.map((p, i) => {
		const k = (i - mi + n) % n
		const a = ((90 + (k * 360) / n) * Math.PI) / 180
		return { p, i, k, x: 50 + 44 * Math.cos(a), y: 50 + 44 * Math.sin(a) }
	})
}
const EQ_ORDER = ["weapon", "horse", "scope", "vest", "cuffs", "dyn"]
function eqChips(p) {
	return EQ_ORDER.filter((k) => p.eq[k] >= 0)
		.map((k) => {
			const t = DECK[p.eq[k]]
			return `<span class="chip k-${CARDS[t].kind}" title="${CARDS[t].name}">${cardArt(t)}${CARDS[t].range ? `<b>${CARDS[t].range}</b>` : ""}</span>`
		})
		.join("")
}
// The targets of what I am about to play: a card, or my Super.
function selTargets() {
	const s = room.s
	const me = room.me()
	if (!ui.sel || !me) return null
	if (ui.sel.k === "super") {
		const st = Engine.superTargets(s, me)
		return st && HERO[me.hero].t !== "self" ? st : null
	}
	const t = Engine.targets(s, me, ui.sel.c)
	return t && NEEDS_TARGET.has(DECK[ui.sel.c]) ? t : null
}
function seatView(x, targets) {
	const s = room.s
	const me = room.me()
	const { p } = x
	const h = HERO[p.hero]
	const mine = p.id === ME.id
	const active = s.phase === "play" && s.players[s.turn] === p
	const role = knownRole(s, me || {}, p)
	const isT = targets?.includes(p.id)
	const bubble = room.bubbles[p.id]
	const showBubble = bubble && performance.now() - bubble.at < BUBBLE_MS
	const mood = p.dead ? "dead" : p.hp === 1 ? "hurt" : ""
	const fill = h ? p.charge / h.cost : 0
	let dist = ""
	if (targets && me && !mine && !p.dead) dist = `<span class="dist ${isT ? "in" : ""}">${Engine.dist(s, me, p)}</span>`
	const status = [
		p.shield ? `<span class="st st-shield" title="Bénédiction">${icon("shield")}</span>` : "",
		p.skip ? `<span class="st st-skip" title="Passera son tour">z</span>` : "",
		s.pend?.ask?.[p.id] ? `<span class="st st-think" title="Réfléchit"><i></i><i></i><i></i></span>` : "",
		p.away ? `<span class="st st-away" title="Hors ligne">!</span>` : "",
	].join("")
	const label = `${esc(p.name)}${h ? `, ${h.name}` : ""}, ${p.hp} PV${role ? `, ${ROLES[role].name}` : ""}${isT ? ". Viser" : ""}`
	return `<button class="seat ${mine ? "me" : ""} ${active ? "active" : ""} ${p.dead ? "dead" : ""} ${targets ? (isT ? "target" : "nope") : ""} ${fill >= 1 ? "charged" : ""}" type="button"
	data-do="seat" data-id="${p.id}" data-seat="${p.id}" data-k="seat-${p.id}" style="left:${fix(x.x)}%;top:${fix(x.y)}%" aria-label="${label}">
	${showBubble ? `<span class="bubble ${bubble.text.length > 2 ? "txt" : ""}" ${enter("b:" + p.id + bubble.at)}>${esc(bubble.text)}</span>` : ""}
	<span class="gauge" style="--f:${fix(fill)}">${h ? heroBadge(p.hero, mood) : `<span class="portrait"></span>`}</span>
	<span class="s-role">${roleBadge(role || "unknown")}</span>
	${!mine && !p.dead ? `<span class="s-cards">${backSVG(p.look.back)}<b>${p.hand.length}</b></span>` : ""}
	${status}${dist}
	<span class="s-name">${p.bot && !HIDDEN_BOTS(s.mode) ? `<i class="bot-tag">${icon("bot")}</i>` : ""}${esc(mine ? "Toi" : p.name)}</span>
	${p.dead ? `<span class="s-dead">${ROLES[p.role].name}</span>` : `${hearts(p.hp, p.max)}<span class="s-eq">${eqChips(p)}</span>`}
</button>`
}
function centerView() {
	const s = room.s
	const top = s.discard[s.discard.length - 1]
	const feed = s.log.filter((e) => evText(e)).slice(-2)
	return `<div class="mid">
	<div class="piles">
		<span class="deck" data-deck>${backSVG(room.me()?.look.back || "bordeaux")}<b>${s.deck.length}</b></span>
		<span class="discard" data-discard>${top != null ? cardFace(DECK[top], "sm") : ""}</span>
	</div>
	<div class="feed" aria-hidden="true">${feed.map((e, i) => `<p class="${i === feed.length - 1 ? "last" : ""}" ${i === feed.length - 1 ? enter("f:" + e.i) : ""}>${evText(e)}</p>`).join("")}</div>
</div>`
}

// What I can do with the selected card, or why I cannot.
function whyNot(s, me, c) {
	const t = DECK[c]
	if (s.phase !== "play" || s.players[s.turn] !== me || s.step !== "main") return "Attends ton tour pour jouer."
	if (s.pend) return "Attends la fin de l'attaque en cours."
	switch (t) {
		case "esquive": return "L'Esquive se joue toute seule quand on te tire dessus."
		case "tir": return s.shots >= Engine.shotCap(s, me) ? (s.round >= DUSK ? "Deux Tirs par tour au crépuscule : c'est fait." : "Un seul Tir par tour.") : "Personne à ta portée : il te faut une arme plus longue, une Longue-vue, ou t'approcher."
		case "gourde": return "Tu as déjà tous tes PV."
		case "oasis": return "Personne n'est blessé."
		case "lasso": return "Personne à 1 de distance n'a de carte à prendre."
		case "desarmer": return "Personne n'a de carte à perdre."
		case "mouchard": return "Tu connais déjà tous les rôles."
		case "menottes": return "Personne à menotter (le Marshal ne peut pas l'être)."
	}
	return "Tu as déjà cet équipement devant toi."
}
function hudView() {
	const s = room.s
	const me = room.me()
	if (!me) return `<section class="hud spect"><p>Tu regardes la partie.</p></section>`
	const h = HERO[me.hero]
	const myTurn = s.phase === "play" && s.players[s.turn] === me && s.step === "main" && !me.dead
	const free = myTurn && !s.pend
	const asked = s.pend?.ask?.[ME.id]
	const order = ["attaque", "defense", "soin", "action", "arme", "equip", "piege"]
	const hand = me.hand.slice().sort((a, b) => order.indexOf(CARDS[DECK[a]].kind) - order.indexOf(CARDS[DECK[b]].kind) || DECK[a].localeCompare(DECK[b]) || a - b)
	const sel = ui.sel?.k === "card" ? ui.sel.c : null
	const extra = me.hand.length - Math.max(0, me.hp)
	const cards = hand
		.map((c) => {
			const t = DECK[c]
			const can = free && Engine.targets(s, me, c)
			const dropSel = ui.dropping && ui.drop.includes(c)
			return `<button class="card k-${CARDS[t].kind} ${sel === c ? "sel" : ""} ${can || ui.dropping ? "" : "dim"} ${dropSel ? "drop" : ""}" ${ui.handGid ? enter("c:" + s.gid + ":" + c, 700) : ""} type="button" data-do="card" data-c="${c}" data-k="card-${c}" aria-pressed="${sel === c || dropSel}" aria-label="${CARDS[t].name}${can ? "" : " (pas jouable maintenant)"}">
	<span class="cf-n">${CARDS[t].name}</span>${cardArt(t)}<span class="cf-k">${CARDS[t].range ? `Portée ${CARDS[t].range}` : KINDS[CARDS[t].kind]}</span>
</button>`
		})
		.join("")

	// The line above the hand: what to do now.
	let prompt = ""
	let actions = ""
	const stg = Engine.superTargets(s, me)
	if (me.dead) prompt = `${icon("skull")} Tu es hors jeu : regarde la fin du duel.`
	else if (ui.dropping) {
		const need = extra
		prompt = `Tu ne peux garder que ${plural(Math.max(0, me.hp), "carte")} : choisis-en <b>${need}</b> à défausser.`
		actions = `<button class="btn" type="button" data-do="cancel-drop">Annuler</button><button class="btn red" type="button" data-do="drop" data-k="drop" ${ui.drop.length === need ? "" : "disabled"}>Défausser et finir</button>`
	} else if (ui.sel?.k === "super") {
		prompt = `<b>${h.sup}</b> : ${h.text}${selTargets() ? " <em>Touche ta cible.</em>" : ""}`
		actions = `<button class="btn" type="button" data-do="unsel">Annuler</button>${selTargets() ? "" : `<button class="btn gold" type="button" data-do="playnow" data-k="playnow">Déclencher</button>`}`
	} else if (sel != null) {
		const t = DECK[sel]
		const tg = Engine.targets(s, me, sel)
		const can = free && tg
		prompt = `<b>${CARDS[t].name}</b> : ${CARDS[t].text}${can ? (NEEDS_TARGET.has(t) ? " <em>Touche ta cible.</em>" : "") : `<span class="why">${whyNot(s, me, sel)}</span>`}`
		actions = `<button class="btn" type="button" data-do="unsel">Annuler</button>${can && !NEEDS_TARGET.has(t) ? `<button class="btn primary" type="button" data-do="playnow" data-k="playnow">Jouer</button>` : ""}`
	} else if (free) {
		prompt = s.shots < Engine.shotCap(s, me) && me.hand.some((c) => DECK[c] === "tir" && Engine.targets(s, me, c)) ? "À toi ! Joue tes cartes, puis finis ton tour." : "À toi ! Joue tes cartes ou finis ton tour."
		actions = `<button class="btn red big" type="button" data-do="end" data-k="end">Fin du tour${extra > 0 ? ` <small>(−${extra})</small>` : ""}</button>`
	} else if (s.phase === "play") {
		const a = s.players[s.turn]
		prompt = s.pend ? pendText(s) : `Au tour ${de(a.name)}<b>${esc(a.name)}</b>…`
	}
	const superBtn = h
		? `<button class="super-btn ${stg ? "ready" : ""} ${ui.sel?.k === "super" ? "sel" : ""}" type="button" data-do="super" data-k="super" ${stg ? "" : "disabled"} style="--f:${fix(me.charge / h.cost)}" aria-label="Super : ${h.sup}, ${me.charge} sur ${h.cost}">
	<span class="sb-ring">${heroBadge(me.hero, "happy")}</span><span class="sb-t"><small>Super</small><b>${h.sup}</b></span>${costPips(h.cost, me.charge)}
</button>`
		: ""
	return `<section class="hud ${myTurn ? "my-turn" : ""}">
	<div class="hud-top">
		<button class="me-role r-${me.role}" type="button" data-do="seat" data-id="${ME.id}" aria-label="Ton rôle : ${ROLES[me.role].name}">${roleBadge(me.role)}<span><small>Ton rôle</small><b>${ROLES[me.role].name}</b></span></button>
		<p class="prompt" aria-live="polite">${prompt}</p>
		${superBtn}
	</div>
	<div class="hand ${hand.length > 6 ? "tight" : ""} ${hand.length > 9 ? "tighter" : ""}">${cards || `<p class="muted empty">Pas de carte en main.</p>`}</div>
	${actions ? `<div class="actions">${actions}</div>` : ""}
	${asked ? reactView(s, me) : ""}
</section>`
}
function pendText(s) {
	const P = s.pend
	const ask = Object.keys(P.ask)
	if (P.k === "duel") return `Face-à-face entre <b>${esc(nameOf(P.a))}</b> et <b>${esc(nameOf(P.b))}</b> : ${ask.length ? `à ${who(ask[0])} de défausser un Tir` : "…"}`
	if (P.k === "bisons") return `Les bisons chargent ! ${ask.length ? `${ask.map(who).join(", ")} ${ask.length > 1 ? "choisissent" : "choisit"}…` : ""}`
	return ask.length ? `${ask.map(who).join(", ")} ${ask.length > 1 ? "peuvent" : "peut"} esquiver…` : "Les balles sifflent…"
}
// When an attack waits for my answer: parry or take the hit.
function reactView(s, me) {
	const P = s.pend
	const from = byId(s, P.k === "duel" ? (P.cur === P.a ? P.b : P.a) : P.from)
	const use = P.k === "tir" ? "esquive" : "tir"
	const n = countCard(me, use)
	const title = P.k === "duel" ? `Face-à-face avec ${who(from.id)} !` : P.k === "bisons" ? `Les bisons de ${who(from.id)} chargent !` : `${who(from.id)} te tire dessus !`
	const useLabel = P.k === "tir" ? "Esquiver" : P.k === "duel" ? "Riposter (défausse un Tir)" : "Défausser un Tir"
	return `<div class="react" ${enter("r:" + s.gid + P.id + P.cur)} role="alertdialog" aria-label="${title.replace(/<[^>]+>/g, "")}">
	<p class="r-t">${title}</p>
	<div class="r-row">
		<button class="r-use" type="button" data-do="resp" data-v="use" data-k="resp-use">${cardFace(use, "sm")}<span><b>${useLabel}</b><small>Il t'en reste ${n}</small></span></button>
		<button class="r-take" type="button" data-do="resp" data-v="take" data-k="resp-take">${HEART(false)}<span><b>Encaisser</b><small>−1 PV</small></span></button>
	</div>
	<div class="r-bar" data-timer hidden><i></i></div>
</div>`
}
function gameView() {
	const s = room.s
	const seats = seatLayout(s)
	const targets = selTargets()
	const sky = skyOf(s.round)
	return `${gameTop()}
<section class="table sky-${sky.id} ${targets ? "aiming" : ""}" aria-label="La table">
	<div class="ring">
		<div class="felt" aria-hidden="true"></div>
		${centerView()}
		${seats.map((x) => seatView(x, targets)).join("")}
	</div>
	${railView()}
</section>
${hudView()}
${gameModal()}`
}
function railView() {
	return `<aside class="rail" aria-label="Émotes">
	${EMOTES.slice(0, 5).map((e) => `<button class="rail-btn" type="button" data-do="emo" data-v="${e}" aria-label="Envoyer ${e}">${e}</button>`).join("")}
	<button class="rail-btn chat" type="button" data-do="chat" data-k="chat" aria-label="Messages" aria-expanded="${ui.chatOpen}">${icon("chat")}${ui.unread ? `<span class="unread">${ui.unread}</span>` : ""}</button>
</aside>`
}

// Windows during a game: a player's sheet, the journal, what to take with a lasso.
function gameModal() {
	const m = ui.modal
	const s = room.s
	if (!m) return ""
	if (m === "journal") {
		const lines = s.log.map(evText).filter(Boolean).reverse()
		return modal("Journal", `<ol class="journal">${lines.map((l) => `<li>${l}</li>`).join("")}</ol>`)
	}
	if (m.startsWith("pick:")) {
		const o = byId(s, m.slice(5))
		if (!o) return ""
		const opts = Engine.picks(o)
		const t = ui.sel?.c != null ? DECK[ui.sel.c] : "lasso"
		return modal(`${t === "lasso" ? "Que prends-tu" : "Que fais-tu jeter"} à ${esc(o.name)} ?`, `<div class="pick-list">${opts
			.map((k) => k === "h"
				? `<button class="pk" type="button" data-do="pick" data-v="h" data-k="pick-h"><span class="pk-back">${backSVG(o.look.back)}</span><span><b>Une carte au hasard</b><small>dans sa main (${o.hand.length})</small></span></button>`
				: `<button class="pk" type="button" data-do="pick" data-v="${k}" data-k="pick-${k}">${cardFace(DECK[o.eq[k]], "sm")}<span><b>${CARDS[DECK[o.eq[k]]].name}</b><small>${CARDS[DECK[o.eq[k]]].text}</small></span></button>`)
			.join("")}</div>`)
	}
	if (m.startsWith("sheet:")) {
		const p = byId(s, m.slice(6))
		if (!p) return ""
		const me = room.me()
		const role = knownRole(s, me || {}, p)
		const eq = EQ_ORDER.filter((k) => p.eq[k] >= 0).map((k) => DECK[p.eq[k]])
		return modal(esc(p.id === ME.id ? "Toi" : p.name), `
${p.hero ? heroCard(p.hero) : ""}
<div class="sheet-facts">
	<span>${roleBadge(role || "unknown")}<b>${role ? ROLES[role].name : "Rôle inconnu"}</b>${role && !p.dead && p.id !== ME.id && role !== "marshal" ? "<small>découvert par ton espion</small>" : ""}</span>
	<span>${hearts(p.hp, p.max)}<b>${p.hp} / ${p.max} PV</b></span>
	${me && p !== me && !p.dead ? `<span>${icon("target")}<b>À ${Engine.dist(s, me, p)} de distance</b><small>ta portée : ${Engine.range(s, me)}</small></span>` : ""}
	${p !== me ? `<span>${icon("book")}<b>${plural(p.hand.length, "carte")} en main</b></span>` : ""}
</div>
${role && p.id === ME.id ? `<p class="muted">${ROLES[role].goal}</p>` : ""}
${eq.length ? `<h3>Devant ${p.id === ME.id ? "toi" : p.name}</h3><ul class="eq-list">${eq.map((t) => `<li>${cardFace(t, "sm")}<span><b>${CARDS[t].name}</b><small>${CARDS[t].text}</small></span></li>`).join("")}</ul>` : ""}`, "sheet")
	}
	return ""
}

/* ------------------------------------------------------------------ */
/* The journal: one sentence per event                                 */
/* ------------------------------------------------------------------ */

function evText(e) {
	const a = e.id ? who(e.id) : ""
	const b = e.to ? who(e.to) : ""
	const f = e.from ? who(e.from) : ""
	const C = (t) => CARDS[t]?.name || "une carte"
	switch (e.t) {
		case "start": return "Le duel commence : le Marshal ouvre le bal."
		case "turn": return e.id === ME.id ? `Tour ${e.round} : <b class="me-n">à toi de jouer</b> !` : `Tour ${e.round} : au tour ${de(nameOf(e.id))}${a}.`
		case "play": return ["tir", "rafale"].includes(e.c) ? "" : `${a} joue <i>${C(e.c)}</i>${e.to ? ` sur ${b}` : ""}.`
		case "shot": return `${a} tire sur ${b} !`
		case "volley": return `${a} arrose toute la table !`
		case "parry": return e.c === "esquive" ? `${a} esquive.` : `${a} défausse un Tir.`
		case "hit": return `${a} perd ${plural(e.n, "PV", "PV")}${e.by && e.by !== e.id ? ` (${who(e.by)})` : ""}.`
		case "heal": return `${a} récupère ${plural(e.n, "PV", "PV")}.`
		case "rescue": return `${a} boit sa Gourde et reste debout !`
		case "death": return `${a} tombe : c'était ${e.role === "etranger" ? "l'" : "un "}${ROLES[e.role]?.name || "?"}${e.role === "marshal" ? "" : ""}.`
		case "loot": return `${a} fait les poches ${de(nameOf(e.from))}${f} : ${plural(e.n, "carte")}.`
		case "blunder": return `Bavure ! ${a} a abattu un Fidèle et jette toute sa main.`
		case "steal": return `${a} prend ${e.c ? `<i>${C(e.c)}</i>` : "une carte"} à ${f}.`
		case "strip": return `${a} fait jeter <i>${C(e.c)}</i> à ${f}.`
		case "peek": return `${a} découvre en secret le rôle ${de(nameOf(e.to))}${b}.`
		case "dice": return `${a} lance le dé pour ${{ dyn: "la Dynamite", cuffs: "les Menottes", vest: "son Gilet" }[e.why]} : <b>${e.v}</b>.`
		case "boom": return `BOUM ! La Dynamite explose au nez ${de(nameOf(e.id))}${a}.`
		case "fuse": return `La Dynamite passe à ${b}.`
		case "jailed": return `${a} reste menotté et passe son tour.`
		case "free": return `${a} se libère des Menottes.`
		case "skip": return `${a}, sous le charme de la Sérénade, passe son tour.`
		case "cold": return `Le froid de la nuit mord ${a}.`
		case "vest": return `La balle s'écrase sur le Gilet ${de(nameOf(e.id))}${a}.`
		case "blessed": return `La Bénédiction protège ${a}.`
		case "yield": return `${a} n'a plus de Tir et perd le face-à-face.`
		case "toss": return `${a} défausse ${plural(e.n, "carte")}.`
		case "super": return `${a} lâche son Super : <b>${HERO[e.h]?.sup}</b>${e.to ? ` sur ${b}` : ""} !`
		case "shuffle": return "La défausse est remélangée."
		case "win": return TEAMS[e.team]?.win + " !"
	}
	return ""
}

/* ------------------------------------------------------------------ */
/* Animations of what just happened                                     */
/* ------------------------------------------------------------------ */

const seatEl = (id) => app.querySelector(`[data-seat="${id}"]`)
let fxAt = 0
function onEvents(list) {
	if (!room) return
	const now = performance.now()
	fxAt = Math.max(fxAt, now)
	for (const e of list) {
		const gap = { shot: 120, volley: 120, dice: 0, super: 0, play: 60 }[e.t] ?? 40
		const at = fxAt
		fxAt += gap
		setTimeout(() => playEvent(e), at - now)
	}
	announceEvents(list)
}
function playEvent(e) {
	if (!room?.s) return
	const s = room.s
	const el = e.id ? seatEl(e.id) : null
	const p = e.id ? byId(s, e.id) : null
	const mine = e.id === ME.id
	switch (e.t) {
		case "start": return Sound.play("turn")
		case "turn":
			if (mine) {
				Sound.play("turn")
				const [x, y] = centerOf(app.querySelector(".table") || app)
				fxEl("turn-banner", x, y, {}, `<b>À toi de dégainer !</b>`, 1500)
			}
			return
		case "draw": {
			const deck = app.querySelector("[data-deck]")
			if (!deck || mine) return mine && Sound.play("card")
			const [x1, y1] = centerOf(deck)
			if (!el) return
			const [x2, y2] = centerOf(el)
			for (let i = 0; i < Math.min(e.n, 3); i++) fxEl("fly-card", x1, y1, { "--dx": x2 - x1 + "px", "--dy": y2 - y1 + "px", "--d": i * 0.08 + "s" }, backSVG(p?.look.back), 900)
			return
		}
		case "play": {
			Sound.play("card")
			if (mine || e.c === "tir") return
			const tbl = app.querySelector(".ring")
			if (!tbl) return
			const [x, y] = centerOf(tbl)
			fxEl("card-show", x, y, {}, cardFace(e.c, "lg"), 1300)
			return
		}
		case "shot":
			Sound.play("shot")
			shake(app.querySelector(".table"))
			return shotFx(el, seatEl(e.to), p?.look.fx)
		case "volley":
			Sound.play("shot")
			setTimeout(() => Sound.play("shot"), 140)
			for (const o of s.players) if (o.id !== e.id && !o.dead) setTimeout(() => shotFx(el, seatEl(o.id), p?.look.fx), Math.random() * 300)
			return shake(app.querySelector(".table"), true)
		case "parry":
			if (e.c === "esquive") Sound.play("ricochet")
			else Sound.play("card")
			return floatText(el, e.c === "esquive" ? "Esquive !" : "Tir défaussé", "good")
		case "hit":
			Sound.play("hit")
			floatText(el, `−${e.n}`, "dmg")
			shake(el, true)
			el?.classList.add("hurt-flash")
			setTimeout(() => el?.classList.remove("hurt-flash"), 500)
			if (mine) {
				document.body.classList.remove("ouch")
				void document.body.offsetWidth
				document.body.classList.add("ouch")
			}
			return
		case "heal":
			Sound.play("heal")
			return floatText(el, `+${e.n}`, "heal")
		case "rescue":
			Sound.play("heal")
			return floatText(el, "Gourde !", "heal")
		case "death":
			Sound.play("death")
			if (el) burst(...centerOf(el), ["#2a1710", "#8a7a6a", "#d6423a"], 12, 50)
			return floatText(el, ROLES[e.role]?.name || "", "dead")
		case "loot":
		case "steal": {
			Sound.play("steal")
			const from = seatEl(e.from)
			if (from && el) {
				const [x1, y1] = centerOf(from)
				const [x2, y2] = centerOf(el)
				const n = e.t === "loot" ? Math.min(e.n, 4) : 1
				for (let i = 0; i < n; i++) fxEl("fly-card", x1, y1, { "--dx": x2 - x1 + "px", "--dy": y2 - y1 + "px", "--d": i * 0.08 + "s" }, backSVG(byId(s, e.from)?.look.back), 900)
			}
			return e.t === "loot" && floatText(el, "Butin !", "gold")
		}
		case "strip":
			Sound.play("card")
			return floatText(seatEl(e.from), CARDS[e.c]?.name || "", "bad")
		case "blunder": return floatText(el, "Bavure !", "bad")
		case "peek":
			if (mine) {
				const r = byId(s, e.to)?.role
				toast(`${roleBadge(r)} <span>${esc(nameOf(e.to))} est <b>${ROLES[r]?.name}</b>. Garde-le pour toi…</span>`)
			}
			return floatText(seatEl(e.to), "👁", "peek")
		case "dice": return diceFx(el, e.v, e.why)
		case "boom":
			Sound.play("boom")
			if (el) {
				const [x, y] = centerOf(el)
				fxEl("boom", x, y, {}, "", 1200)
				burst(x, y, ["#ffd25a", "#ff7a1a", "#d6423a", "#2a1710"], 26, 120)
			}
			return shake(app.querySelector(".table"), true)
		case "fuse": return floatText(seatEl(e.to), "Dynamite !", "bad")
		case "jailed": return floatText(el, "Menotté", "bad")
		case "free": return floatText(el, "Libéré !", "good")
		case "skip": return floatText(el, "Passe son tour", "bad")
		case "cold": return floatText(el, "❄ Froid", "cold")
		case "vest":
			Sound.play("ricochet")
			return floatText(el, "Gilet !", "good")
		case "blessed": return floatText(el, "Béni", "good")
		case "yield": return floatText(el, "Se rend", "bad")
		case "super": {
			Sound.play("super")
			const h = HERO[e.h]
			if (!h) return
			fxEl("super-banner", innerWidth / 2, innerHeight * 0.36, { "--hb": LOOK[e.h].bg }, `<span class="sbn-p">${heroSVG(e.h, "happy")}</span><span class="sbn-t"><small>Super</small><b>${h.sup}</b><span>${esc(nameOf(e.id))}</span></span>`, 1900)
			if (el) burst(...centerOf(el), ["#ffd25a", "#fff3b0", LOOK[e.h].bg], 18, 80)
			return
		}
		case "shuffle": return toast("La défausse est remélangée dans la pioche.")
	}
}
function diceFx(el, v, why) {
	if (!el) return
	Sound.play("dice")
	const [x, y] = centerOf(el)
	const box = fxEl("dice-roll", x, y - 6, {}, diceSVG(1), 1700)
	if (!box) return
	let k = 0
	const spin = setInterval(() => {
		k++
		box.innerHTML = diceSVG(1 + Math.floor(Math.random() * 6))
		if (k >= 7 || reduceMotion()) {
			clearInterval(spin)
			const good = why === "dyn" ? v !== 1 : why === "cuffs" ? v >= 4 : v >= 5
			box.innerHTML = diceSVG(v) + `<span class="dr-l ${good ? (why === "vest" ? "good" : "ok") : "bad"}">${{ dyn: v === 1 ? "BOUM !" : "Ouf…", cuffs: v >= 4 ? "Libre" : "Bloqué", vest: v >= 5 ? "Arrêtée !" : "Raté" }[why]}</span>`
			box.classList.add("landed")
		}
	}, 90)
}

/* ------------------------------------------------------------------ */
/* End of game: everyone's role, and rewards                           */
/* ------------------------------------------------------------------ */

function endView() {
	const s = room.s
	const me = room.me()
	const W = Engine.winners(s)
	const win = me && W.has(ME.id)
	const rw = me ? Profile.finish(s, room.stats) : null
	const t = TEAMS[s.win]
	const head = me ? (win ? "Victoire" : "Défaite") : t.win
	const rows = [...s.players].sort((a, b) => W.has(b.id) - W.has(a.id))
	let rewards = ""
	if (rw) {
		rewards = `<section class="card rewards">
	<div class="gain">${COIN}<b data-count="${rw.coins}">${rw.coins}</b><span>pièces</span></div>
	<ul class="r-lines">${rw.lines.map(([l, n]) => `<li><span>${esc(l)}</span><b>+${n}</b></li>`).join("")}</ul>
	<div class="xp-line"><span>Niveau ${rw.after.level}</span><div class="bar"><i style="width:${Math.round((100 * rw.after.cur) / rw.after.need)}%"></i></div><small>+${rw.xp} XP</small></div>
	${rw.unlocked.map((h) => `<div class="unlock" ${enter("u:" + s.gid + h, 2000)}>${heroBadge(h, "happy")}<span><small>Nouveau héros</small><b>${HERO[h].name}</b><span>${HERO[h].sup} : ${HERO[h].text}</span></span></div>`).join("")}
	${rw.elo ? `<div class="elo ${rw.elo.delta >= 0 ? "up" : "down"}">${rankBadge(rw.elo.after)}<span>${rankOf(rw.elo.after).name} · ${rw.elo.after} points</span><b>${rw.elo.delta >= 0 ? "+" : "−"}${Math.abs(rw.elo.delta)}</b></div>` : ""}
</section>`
	}
	const again = room.isHost || s.preset ? `<button class="play wide" type="button" data-do="again" data-k="again">${s.preset ? "Rejouer" : room.solo ? "Rejouer" : "Nouvelle partie"}</button>` : `<p class="end-wait">L'hôte peut relancer une partie.</p>`
	return `${gameTop()}
<section class="end ${me ? (win ? "won" : "lost") : ""}">
	<h1 class="banner" ${enter("e:" + s.gid)}>${head}</h1>
	<p class="team-line">${t.win} : ${t.who}.</p>
	<ul class="reveal">${rows.map((p, i) => `<li class="${W.has(p.id) ? "w" : ""} ${p.dead ? "d" : ""}" ${enter("e:" + s.gid + i, 1600)}>
		${heroBadge(p.hero, p.dead ? "dead" : W.has(p.id) ? "happy" : "")}
		<span class="rv-t"><b>${esc(p.id === ME.id ? "Toi" : p.name)}</b><small>${HERO[p.hero]?.name || ""}</small></span>
		<span class="rv-r">${roleBadge(p.role)}<small>${ROLES[p.role].name}</small></span>
		<span class="rv-k" title="Joueurs éliminés">${icon("skull")}${p.kills}</span>
	</li>`).join("")}</ul>
	${rewards}
	<div class="end-btns">${again}<div class="row"><button class="btn" type="button" data-do="shop-end">${icon("shop")} Boutique</button><button class="btn" type="button" data-do="leave" data-k="menu-end">Accueil</button></div></div>
</section>`
}

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */

const app = document.getElementById("app")
const live = document.getElementById("live")
let room = null
let queue = null
let screen = "menu"
const ui = {
	bots: clamp(+store.get("dg-bots") || 4, MIN_PLAYERS - 1, MAX_PLAYERS - 1),
	code: (params.get("salle") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4),
	error: "",
	shopTab: "hero",
	tip: Math.floor(Math.random() * 100),
	mode: MODES_ORDER.includes(store.get("dg-mode")) ? store.get("dg-mode") : "bots",
	modal: null,
	sel: null,
	dropping: false,
	drop: [],
	handGid: "",
	lastModal: null,
	modalKey: "",
	chatOpen: false,
	unread: 0,
	counted: "",
	celebrated: "",
}

function applyScene() {
	const s = room?.s
	document.body.dataset.bg = Profile.d.equip.bg
	document.body.dataset.sky = s?.phase === "play" || s?.phase === "end" ? skyOf(s.round).id : "dusk"
}

function render() {
	applyScene()
	const k = document.activeElement?.dataset?.k
	const s = room?.s
	// A new game: forget what was selected, and which cards were already dealt.
	if (s?.gid && ui.handGid !== s.gid) {
		ui.handGid = s.gid
		ui.sel = null
		ui.dropping = false
	}
	if (s?.phase === "play") checkSelection(s)
	if (ui.modal !== ui.lastModal) {
		ui.lastModal = ui.modal
		ui.modalKey = (ui.modal || "") + performance.now()
	}
	let html
	const inGame = s && (s.phase === "draft" || s.phase === "play")
	if (room) html = !s ? connectingView() : s.phase === "lobby" ? lobbyView() : s.phase === "end" ? endView() : s.phase === "draft" ? draftView() : gameView()
	else if (queue) html = queueView()
	else if (screen === "shop" || screen === "heroes") html = shopView()
	else html = homeView()
	app.className = "wrap" + (inGame ? " in-game" : s?.phase === "end" ? " at-end" : !room && !queue && screen === "menu" ? " is-home" : "")
	document.body.classList.toggle("modal-open", !!ui.modal)
	// Looping animations keep their pace across redraws.
	app.style.setProperty("--phase", `-${((performance.now() % 4000) / 1000).toFixed(2)}s`)
	app.innerHTML = html
	if (k) {
		const el = app.querySelector(`[data-k="${CSS.escape(k)}"]`)
		if (el && !el.disabled) el.focus({ preventScroll: true })
	}
	renderDock()
	tick()
	countUp()
	if (s?.phase === "end" && room.me() && ui.celebrated !== s.gid) {
		ui.celebrated = s.gid
		const won = Engine.winners(s).has(ME.id)
		Sound.play(won ? "win" : "lose")
		if (won) confetti()
	}
}
// Drops a selection that no longer makes sense (the turn passed, the card left the hand).
function checkSelection(s) {
	const me = room.me()
	const free = me && s.players[s.turn] === me && s.step === "main" && !s.pend && !me.dead
	if (ui.sel?.k === "card" && !me?.hand.includes(ui.sel.c)) ui.sel = null
	if (ui.sel?.k === "super" && !Engine.superTargets(s, me)) ui.sel = null
	if (!free) {
		if (ui.sel && ui.sel.k === "super") ui.sel = null
		ui.dropping = false
		if (ui.modal?.startsWith("pick:")) ui.modal = null
	}
	if (ui.dropping) ui.drop = ui.drop.filter((c) => me.hand.includes(c))
}

function countUp() {
	const el = app.querySelector("[data-count]")
	const rw = Profile.lastReward
	if (!el || !rw || ui.counted === rw.gid) return
	ui.counted = rw.gid
	const target = +el.dataset.count
	const t0 = performance.now()
	Sound.play("coin")
	const step = () => {
		const cur = app.querySelector("[data-count]")
		if (!cur) return
		const p = Math.min(1, (performance.now() - t0) / 1200)
		cur.textContent = Math.round(target * (1 - (1 - p) ** 3))
		if (p < 1) requestAnimationFrame(step)
	}
	requestAnimationFrame(step)
}

// Screen readers hear my turn and what happens to me, not every refresh.
function announceEvents(list) {
	const lines = list.filter((e) => e.id === ME.id || e.to === ME.id || e.t === "death" || e.t === "win" || e.t === "super").map(evText).filter(Boolean)
	if (lines.length) live.textContent = lines.join(" ").replace(/<[^>]+>/g, "")
}

function tick() {
	const qt = app.querySelector("[data-qtime]")
	if (qt && queue) qt.textContent = Math.floor((Date.now() - queue.t) / 1000) + " s"
	if (!room?.s) return
	const left = room.localDeadline ? Math.max(0, room.localDeadline - performance.now()) : null
	for (const el of app.querySelectorAll("[data-left]")) el.textContent = left == null ? "" : Math.ceil(left / 1000) + " s"
	app.querySelector(".g-time")?.classList.toggle("hurry", left != null && left < 6000)
	const bar = app.querySelector("[data-timer]")
	if (!bar) return
	if (left == null) return void (bar.hidden = true)
	bar.hidden = false
	bar.firstElementChild.style.transform = `scaleX(${Math.min(1, left / ((room.s.cfg.react || 10) * 1000))})`
}
setInterval(tick, 250)

/* ------------------------------------------------------------------ */
/* Playing                                                             */
/* ------------------------------------------------------------------ */

function tapCard(c) {
	const s = room.s
	const me = room.me()
	if (!me) return
	if (ui.dropping) {
		ui.drop = ui.drop.includes(c) ? ui.drop.filter((x) => x !== c) : [...ui.drop, c].slice(-Math.max(1, me.hand.length - me.hp))
		Sound.play("tap")
		return render()
	}
	if (ui.sel?.k === "card" && ui.sel.c === c) {
		// A second tap plays a card that needs no target.
		const t = DECK[c]
		if (!NEEDS_TARGET.has(t) && Engine.targets(s, me, c) && s.players[s.turn] === me && !s.pend) return playSel()
		ui.sel = null
	} else ui.sel = { k: "card", c }
	Sound.play("tap")
	render()
}
function playSel(to) {
	const s = room.s
	const me = room.me()
	const sel = ui.sel
	if (!sel || !me) return
	if (sel.k === "super") {
		room.act({ t: "super", to })
		ui.sel = null
		return render()
	}
	const t = DECK[sel.c]
	if ((t === "lasso" || t === "desarmer") && to) {
		const pk = Engine.picks(byId(s, to))
		if (pk.length > 1) {
			ui.modal = "pick:" + to
			return render()
		}
		room.act({ t: "play", c: sel.c, to, pick: pk[0] })
	} else room.act({ t: "play", c: sel.c, to })
	ui.sel = null
	render()
}
function tapSeat(id) {
	const targets = selTargets()
	if (targets) {
		if (!targets.includes(id)) {
			Sound.play("nope")
			return shake(seatEl(id))
		}
		Sound.play("tap")
		return playSel(id)
	}
	ui.modal = "sheet:" + id
	render()
}
function endTurn() {
	const me = room.me()
	const extra = me.hand.length - Math.max(0, me.hp)
	ui.sel = null
	if (extra > 0) {
		ui.dropping = true
		ui.drop = []
		return render()
	}
	room.act({ t: "end" })
	render()
}

/* ------------------------------------------------------------------ */
/* Chat: a panel outside the page, never re-rendered                   */
/* ------------------------------------------------------------------ */

const BUBBLE_MS = 2800
const dock = {
	chatPop: document.getElementById("chat-pop"),
	log: document.getElementById("chat-log"),
	form: document.getElementById("chat-form"),
	input: document.getElementById("chat-in"),
	phr: document.getElementById("chat-phr"),
	toasts: document.getElementById("toasts"),
}
dock.phr.innerHTML = [...EMOTES, ...PHRASES].map((p) => `<button type="button" data-emo="${esc(p)}">${esc(p)}</button>`).join("")

function renderDock() {
	dock.chatPop.hidden = !(room?.s && ui.chatOpen)
}
function renderChatLog() {
	if (!room) return
	dock.log.innerHTML = room.chat.length
		? room.chat.map((m) => `<li class="${m.who === ME.id ? "me" : ""}"><b>${esc(m.name)}</b> ${esc(m.text)}</li>`).join("")
		: `<li class="muted">Pas encore de message. Bluffe bien 😉</li>`
	dock.log.scrollTop = dock.log.scrollHeight
}
function toggleChat(open = !ui.chatOpen) {
	ui.chatOpen = open
	if (open) {
		ui.unread = 0
		renderChatLog()
		if (matchMedia("(pointer: fine)").matches) setTimeout(() => dock.input.focus(), 0)
	}
	render()
}
function toast(html) {
	const el = document.createElement("div")
	el.className = "toast"
	el.innerHTML = html
	dock.toasts.append(el)
	while (dock.toasts.children.length > 3) dock.toasts.firstElementChild.remove()
	setTimeout(() => el.classList.add("out"), 3600)
	setTimeout(() => el.remove(), 4200)
}
function onSocialAdded(who, kind, text) {
	if (who !== ME.id) Sound.play("chat")
	if (kind === "chat") {
		if (ui.chatOpen) renderChatLog()
		else if (who !== ME.id) {
			ui.unread += 1
			toast(`<b>${esc(room.nameOf(who))}</b> ${esc(text)}`)
		}
	} else if (ui.chatOpen) renderChatLog()
	render()
	setTimeout(() => room && render(), BUBBLE_MS + 100)
}
dock.chatPop.addEventListener("click", (e) => {
	if (e.target.closest("[data-close-chat]")) return toggleChat(false)
	const b = e.target.closest("[data-emo]")
	if (!b || !room) return
	room.say("emo", b.dataset.emo)
	renderChatLog()
})
dock.form.addEventListener("submit", (e) => {
	e.preventDefault()
	if (!room || !dock.input.value.trim()) return
	room.say("chat", dock.input.value)
	dock.input.value = ""
	renderChatLog()
})

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

function setUrl(code) {
	const u = new URL(location.href)
	u.search = ""
	if (code) u.searchParams.set("salle", code)
	if (NET === "local") u.searchParams.set("reseau", "local")
	history.replaceState(null, "", u)
}
function resetSocial() {
	ui.chatOpen = false
	ui.unread = 0
	ui.modal = null
	ui.sel = null
	dock.toasts.innerHTML = ""
	fxAt = 0
}
// The play button: the mode chosen last time, straight away.
function play() {
	Sound.play("tap")
	if (ui.mode === "ranked" || ui.mode === "normal") return startQueue(ui.mode)
	if (ui.mode === "bots") return startSolo()
	return startOnline(newCode(), true)
}
function setMode(m) {
	ui.mode = m
	store.set("dg-mode", m)
}
function startSolo() {
	ui.error = ""
	queue?.close()
	queue = null
	room?.close()
	resetSocial()
	room = new Room("solo", null)
	room.becomeHost(true)
	scrollTo(0, 0)
}
function startOnline(code, creator) {
	if (!/^[A-Z0-9]{4}$/.test(code)) {
		ui.error = "Le code d'une salle a 4 caractères."
		render()
		document.getElementById("code")?.focus()
		return
	}
	ui.error = ""
	resetSocial()
	if (store.get("dg-room", true) !== code) store.del("dg-save", true)
	store.set("dg-room", code, true)
	setUrl(code)
	room = new Room("online", code)
	room.connect(creator)
	render()
	scrollTo(0, 0)
}
function startQueue(mode) {
	ui.error = ""
	ui.tip += 1
	resetSocial()
	queue = new Queue(mode)
	queue.start()
	render()
	scrollTo(0, 0)
}
// From the queue: a table for me alone runs here, a shared one goes through a room.
function enterMatch(code, preset) {
	queue = null
	Sound.play("turn")
	if (!code) {
		room = new Room("solo", null, preset)
		room.becomeHost(true)
	} else {
		store.del("dg-save", true)
		store.set("dg-room", code, true)
		setUrl(code)
		room = new Room("online", code, preset)
		room.connect(preset.host === ME.id)
		render()
	}
	scrollTo(0, 0)
}
function leave(ask = true) {
	const s = room?.s
	if (ask && s && (s.phase === "draft" || s.phase === "play") && room.me() && !room.me().dead) {
		if (!confirm(room.solo ? "Quitter la partie en cours ?" : "Quitter la partie en cours ? Un bot jouera à ta place.")) return
	}
	room?.close()
	room = null
	resetSocial()
	store.del("dg-room", true)
	store.del("dg-save", true)
	ui.code = ""
	setUrl(null)
	screen = "menu"
	render()
}
async function copyLink(btn) {
	let ok = false
	try {
		await navigator.clipboard.writeText(shareUrl())
		ok = true
	} catch {}
	const span = btn.querySelector("span")
	if (span) span.textContent = ok ? "Lien copié" : "Copie impossible : sélectionne le lien"
	setTimeout(() => span && (span.textContent = "Copier le lien"), 2000)
}
function denied(b, html) {
	b.classList.remove("nope")
	void b.offsetWidth
	b.classList.add("nope")
	Sound.play("nope")
	toast(html)
}

app.addEventListener("click", (e) => {
	const b = e.target.closest("[data-do]")
	if (!b || b.disabled) return
	const d = b.dataset
	const v = d.v
	switch (d.do) {
		case "solo": return Sound.play("tap"), startSolo()
		case "cancel":
			queue?.close()
			queue = null
			return render()
		case "ui-step":
			ui.bots = clamp(ui.bots + +v, MIN_PLAYERS - 1, MAX_PLAYERS - 1)
			store.set("dg-bots", ui.bots)
			setMode("bots")
			return render()
		case "play": return play()
		case "set-mode":
			Sound.play("tap")
			setMode(v)
			ui.error = ""
			return render()
		case "modes":
		case "quests":
		case "profile":
		case "road":
			Sound.play("tap")
			ui.modal = d.do
			return render()
		case "daily-open":
			Sound.play("tap")
			ui.modal = "daily"
			return render()
		case "close-modal":
			ui.modal = null
			ui.error = ""
			if (room?.s?.phase === "play" && ui.sel?.k === "card" && ["lasso", "desarmer"].includes(DECK[ui.sel.c])) ui.sel = null
			return render()
		case "join-invite":
			ui.modal = null
			return startOnline(ui.code, false)
		case "fav": {
			const mine = Profile.heroes()
			const i = mine.indexOf(Profile.d.fav)
			Profile.equip("hero", mine[(i + +v + mine.length) % mine.length])
			Sound.play("tap")
			return render()
		}
		case "heroes":
			screen = "heroes"
			ui.shopTab = "hero"
			ui.modal = null
			scrollTo(0, 0)
			return render()
		case "emo": return room?.say("emo", v)
		case "chat": return toggleChat()
		case "cfg-step": return room.hostConfig({ [d.key]: room.s.cfg[d.key] + +v })
		case "cfg-set": return room.hostConfig({ [d.key]: +v })
		case "start": return room.hostStart()
		case "hero":
			Sound.play("card")
			return room.act({ t: "hero", h: v })
		case "card": return tapCard(+d.c)
		case "seat": return tapSeat(d.id)
		case "unsel":
			ui.sel = null
			return render()
		case "playnow":
			Sound.play("tap")
			return playSel()
		case "super": {
			Sound.play("tap")
			const me = room.me()
			if (ui.sel?.k === "super") ui.sel = null
			else ui.sel = { k: "super" }
			if (ui.sel && HERO[me.hero].t === "self") return render()
			return render()
		}
		case "pick": {
			const to = ui.modal.slice(5)
			ui.modal = null
			if (ui.sel?.k === "card") room.act({ t: "play", c: ui.sel.c, to, pick: v })
			ui.sel = null
			return render()
		}
		case "end": return endTurn()
		case "cancel-drop":
			ui.dropping = false
			ui.drop = []
			return render()
		case "drop":
			room.act({ t: "end", drop: ui.drop })
			ui.dropping = false
			ui.drop = []
			return render()
		case "resp":
			Sound.play("tap")
			return room.act({ t: "resp", r: v })
		case "journal":
			ui.modal = "journal"
			return render()
		case "restart": return room.hostRestart()
		case "again": {
			const s = room.s
			if (s.preset) {
				const mode = s.mode
				leave(false)
				return startQueue(mode)
			}
			return room.hostRestart()
		}
		case "leave": return leave()
		case "shop-end":
			leave(false)
			screen = "shop"
			return render()
		case "copy": return copyLink(b)
		case "rules": return openRules()
		case "sound":
			Sound.toggle()
			return render()
		case "shop":
			screen = "shop"
			ui.modal = null
			scrollTo(0, 0)
			return render()
		case "menu":
			screen = "menu"
			ui.modal = null
			scrollTo(0, 0)
			return render()
		case "tab":
			ui.shopTab = v
			return render()
		case "daily": {
			const n = Profile.claimDaily()
			if (!n) return
			Sound.play("buy")
			burst(...centerOf(b), ["#ffd25a", "#f2c94c", "#fff3b0"], 20, 90)
			toast(`${COIN} <b>+${n} pièces</b> : à demain pour la suite de ta série !`)
			ui.modal = null
			return render()
		}
		case "fxprev": {
			const [x, y] = centerOf(b)
			const fake1 = { getBoundingClientRect: () => ({ left: x - 70, top: y + 20, width: 0, height: 0 }) }
			const fake2 = { getBoundingClientRect: () => ({ left: x + 70, top: y - 30, width: 0, height: 0 }) }
			Sound.play("shot")
			return shotFx(fake1, fake2, d.id)
		}
		case "buy": {
			const type = d.type
			const id = d.id
			const owned = Profile.owns(type, id)
			const price = Profile.priceOf(type, id)
			if (!owned && Profile.d.coins < price) return denied(b, `Il te manque ${COIN}<b>${price - Profile.d.coins}</b> pièces. Encore quelques duels !`)
			Profile.buy(type, id)
			Sound.play(owned ? "tap" : "buy")
			if (!owned) burst(...centerOf(b), ["#ffd25a", "#2ec4b6", "#fff3b0"], 18, 80)
			return render()
		}
	}
})
document.addEventListener("keydown", (e) => {
	if (e.key !== "Escape") return
	if (ui.chatOpen) return toggleChat(false)
	if (ui.modal) {
		ui.modal = null
		return render()
	}
	if (ui.sel || ui.dropping) {
		ui.sel = null
		ui.dropping = false
		render()
	}
})
app.addEventListener("keydown", (e) => {
	if ((e.key === "Enter" || e.key === " ") && e.target.matches?.('[data-do="fxprev"]')) {
		e.preventDefault()
		e.target.click()
	}
})
app.addEventListener("input", (e) => {
	if (e.target.id === "name") {
		ME.name = str(e.target.value).trim() || ME.name
		store.set("dg-name", ME.name)
		store.set("dg-name", ME.name, true)
	} else if (e.target.id === "code") {
		ui.code = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4)
	}
})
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

// A reload inside a room you had joined takes you straight back to it. An invitation link asks to join;
// a first visit opens the rules; otherwise the daily bonus, if any, greets you once per visit.
if (ui.code && store.get("dg-room", true) === ui.code) startOnline(ui.code, false)
else {
	if (ui.code) ui.modal = "invite"
	else if (!store.get("dg-seen")) {
		store.set("dg-seen", "1")
		setTimeout(openRules, 300)
	} else if (Profile.daily().can && !store.get("dg-daily-shown", true)) {
		ui.modal = "daily"
		store.set("dg-daily-shown", "1", true)
	}
	render()
}
