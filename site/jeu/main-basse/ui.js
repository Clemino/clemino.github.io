// Main basse, interface: menu, shop, queue, the round table, rewards, chat and emotes.
"use strict"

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
	soundOn: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
	soundOff: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>',
	gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
	shop: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
	trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
	flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
	target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
	bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
	locker: '<path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M8 10h8"/><path d="M8 18h8"/><path d="M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6"/><path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>',
	x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
	chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
}
const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`
const COIN = '<svg class="coin" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.6"/><circle cx="10" cy="10" r="5.2"/></svg>'
const POUCH = '<svg class="pouch" viewBox="0 0 80 80" aria-hidden="true"><path class="pb" d="M30 12c4 3 16 3 20 0l-4 12c14 6 22 17 22 30 0 13-11 20-28 20S12 67 12 54c0-13 8-24 22-30z"/><path class="tie" d="M33 24c5 3 9 3 14 0"/></svg>'

const RULES = `<div class="rules-body">
<ol>
<li><b>Au centre</b>, des bourses de pièces : une de moins que de joueurs (deux à deux joueurs).</li>
<li><b>À chaque manche</b>, tout le monde choisit en même temps, en secret :
<ul>
<li><b>une bourse</b> : si tu es seul à la viser, tu prends toutes ses pièces ;</li>
<li><b>le coffre d'un autre joueur</b> : si tu es seul à le viser, tu lui voles son butin ;</li>
<li><b>ton propre coffre</b> : tu poses la main dessus, ton butin passe à l'abri pour de bon, mais tu passes la manche suivante.</li>
</ul></li>
<li><b>Collision</b> : si plusieurs joueurs visent la même chose, personne ne la prend. Une bourse que personne n'a prise gagne une pièce.</li>
<li><b>Fin de partie</b> : on compte le butin et les pièces à l'abri. Le plus riche gagne ; en cas d'égalité, celui qui a le plus à l'abri.</li>
</ol>
<p class="muted">Toutes les pièces que tu gagnes vont dans ta bourse personnelle : dépense-les à la boutique pour changer de personnage, de table, de fond ou d'effets.</p>
</div>`

const MODE_LABEL = { bots: "Entraînement", private: "Salle privée", normal: "Partie rapide", ranked: "Classée" }
const TIPS = [
	"Une bourse que personne ne prend gagne une pièce à chaque manche : la plus grosse attire souvent tout le monde.",
	"Un gros butin sur la table attire les voleurs : pose la main dessus au bon moment.",
	"Poser la main te fait passer la manche suivante : ne le fais pas trop tôt.",
	"Viser le coffre de celui qui vient de protéger le sien ne rapporte rien : il est vide.",
	"La première victoire de la journée rapporte 25 pièces de plus.",
	"Les parties classées rapportent 50 % de pièces en plus.",
]

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c])
const coins = (n) => `${n} pièce${n > 1 ? "s" : ""}`
const colorOf = (i) => `oklch(0.62 0.15 ${HUES[i % HUES.length]})`
// "de" before a name, elided before a vowel or a mute h: "le coffre d'Iris".
const de = (name) => (/^[aeiouyhàâäéèêëîïôöùûüœ]/i.test(String(name).trim()) ? "d'" : "de ")
const joinNames = (list) => (list.length < 2 ? list.join("") : list.slice(0, -1).join(", ") + " et " + list[list.length - 1])
const nameOf = (id) => room.nameOf(id)
const fmt = (n) => n.toLocaleString("fr-FR")

function rankBadge(elo, title = true) {
	const r = rankOf(elo)
	return `<svg class="rank-b" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="${r.color}" stroke="rgb(0 0 0/.3)"/><text x="12" y="15.5" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${r.name[0]}</text></svg>${title ? `<span class="sr">${r.name}</span>` : ""}`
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
const ROUNDS = [[5, "5"], [8, "8"], [12, "12"]]
const TIMERS = [[0, "Libre"], [15, "15 s"], [30, "30 s"], [60, "60 s"]]
const coinPill = () => `<span class="coin-pill" title="Tes pièces">${COIN}<b data-wallet>${fmt(Profile.d.coins)}</b></span>`
const soundBtn = () => `<button class="icon-btn" type="button" data-do="sound" data-k="sound" aria-label="${Sound.on ? "Couper le son" : "Activer le son"}" aria-pressed="${Sound.on}">${icon(Sound.on ? "soundOn" : "soundOff")}</button>`

// What the play button launches, with what it shows.
const MODES_ORDER = ["ranked", "normal", "bots", "private"]
function modeInfo(m) {
	const d = Profile.d
	const rk = rankOf(d.elo)
	return {
		ranked: { name: "Classée", sub: `${rk.name} · ${d.elo} points`, ic: rankBadge(d.elo, false), text: "Gagne ou perds des points de classement. Pièces ×1,5." },
		normal: { name: "Partie rapide", sub: "Contre des joueurs en ligne", ic: icon("bolt"), text: "Une table complète en quelques secondes, sans enjeu de classement." },
		bots: { name: "Entraînement", sub: `${ui.bots} bot${ui.bots > 1 ? "s" : ""} · ${ui.rounds} manches`, ic: icon("bot"), text: "Contre des bots, à ton rythme." },
		private: { name: "Salle privée", sub: "Entre collègues, avec un lien", ic: icon("users"), text: "Crée une salle et envoie le lien, ou rejoins celle d'un collègue." },
	}[m]
}

/* ------------------------------------------------------------------ */
/* Home: your character in the middle, the rest one tap away            */
/* ------------------------------------------------------------------ */

function homeView() {
	const d = Profile.d
	const lv = Profile.level()
	const daily = Profile.daily()
	const quests = Profile.quests()
	const done = quests.filter((q) => q.done).length
	const m = modeInfo(ui.mode)
	const side = [
		["shop", "shop", "Boutique", `<span class="tag">−30 %</span>`],
		["locker", "locker", "Casier", ""],
		["quests", "target", "Quêtes", `<span class="tag ${done === quests.length ? "ok" : ""}">${done}/${quests.length}</span>`],
		["daily-open", "gift", "Bonus", daily.can ? `<span class="dot" aria-label="disponible"></span>` : ""],
		["rules", "book", "Règles", ""],
	]
	return `
<header class="home-top">
	<a class="icon-btn" href="../" aria-label="Tous les jeux">${icon("back")}</a>
	<button class="profile-chip" type="button" data-do="profile" data-k="profile" aria-label="Ton profil">
		<span class="pc-c">${charSVG(d.equip.char)}</span>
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
		<p class="stage-t">Main basse</p>
		<div class="pedestal"><span class="felt t-${d.equip.table}"></span><span class="big-char">${charSVG(d.equip.char, { mood: "happy" })}</span></div>
		<div class="xp-mini"><span>Niveau ${lv.level}</span><div class="bar"><i style="width:${Math.round((100 * lv.cur) / lv.need)}%"></i></div></div>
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
/* Windows over the home screen                                        */
/* ------------------------------------------------------------------ */

function modalView() {
	const m = ui.modal
	if (!m) return ""
	const d = Profile.d
	let body = ""
	if (m === "modes") {
		body = `<h2 id="modal-t">Choisis ton mode</h2>
<div class="mode-list">${MODES_ORDER.map((k) => {
			const x = modeInfo(k)
			const sel = ui.mode === k
			const extra = k === "bots"
				? `<div class="mc-opts"><div class="opt"><span>Bots</span>${stepper("ui-step", "bots", ui.bots, 1, MAX_PLAYERS - 1)}</div><div class="opt"><span>Manches</span>${seg("ui-set", "rounds", ROUNDS, ui.rounds, "Nombre de manches")}</div></div>`
				: k === "private"
					? `<form class="join mc-opts" data-form="join"><input type="text" id="code" data-k="code" maxlength="4" placeholder="Code" value="${esc(ui.code)}" aria-label="Code de la salle" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn" type="submit" data-k="join">Rejoindre</button></form>`
					: ""
			return `<div class="mode-card m-${k} ${sel ? "sel" : ""}">
	<button class="mc-main" type="button" data-do="set-mode" data-v="${k}" data-k="mode-${k}" aria-pressed="${sel}">
		<span class="mp-ic">${x.ic}</span><span class="mc-t"><b>${x.name}</b><small>${x.text}</small></span>${sel ? `<span class="mc-check">${icon("check")}</span>` : ""}
	</button>${extra}
</div>`
		}).join("")}</div>
${ui.error ? `<p class="err" role="alert">${esc(ui.error)}</p>` : ""}
<button class="play wide" type="button" data-do="play" data-k="play-modal">Jouer en ${esc(modeInfo(ui.mode).name.toLowerCase())}</button>`
	} else if (m === "quests") {
		const quests = Profile.quests()
		body = `<h2 id="modal-t">${icon("target")} Quêtes du jour</h2>
<ul class="qlist">${quests.map((q) => `<li class="${q.done ? "done" : ""}"><div><span>${esc(q.text)}</span><div class="bar"><i style="width:${Math.round((100 * q.p) / q.goal)}%"></i></div><small>${q.p} / ${q.goal}</small></div><span class="q-r">${q.done ? icon("check") : `${COIN}${q.reward}`}</span></li>`).join("")}</ul>
<p class="muted">Les pièces d'une quête arrivent à la fin de la partie qui la termine. Trois nouvelles quêtes chaque jour.</p>`
	} else if (m === "daily") {
		const st = Profile.daily()
		const cur = ((st.streak - 1) % 7) + 1
		body = `<h2 id="modal-t">${icon("gift")} Bonus du jour</h2>
<p class="muted">${st.can ? `Jour ${st.streak} de ta série : reviens chaque jour, le bonus grandit.` : "Déjà récupéré aujourd'hui : reviens demain pour la suite de ta série."}</p>
<ol class="days">${st.days.map((r, i) => `<li class="${i + 1 < cur || (!st.can && i + 1 === cur) ? "past" : st.can && i + 1 === cur ? "now" : ""}"><small>J${i + 1}</small>${r}</li>`).join("")}</ol>
${st.can ? `<button class="play wide" type="button" data-do="daily" data-k="daily">${COIN} Récupérer ${st.reward}</button>` : `<button class="btn big" type="button" data-do="close-modal">Fermer</button>`}`
	} else if (m === "profile") {
		const lv = Profile.level()
		const rk = rankOf(d.elo)
		body = `<h2 id="modal-t">Ton profil</h2>
<div class="pf-head"><span class="pf-c">${charSVG(d.equip.char, { mood: "happy" })}</span>
	<div class="field"><label for="name">Pseudo</label><input type="text" id="name" data-k="name" maxlength="16" value="${esc(ME.name)}" autocomplete="nickname" spellcheck="false"></div></div>
<div class="pf-stats">
	<div class="pf-box"><span class="eyebrow">Niveau ${lv.level}</span><div class="bar"><i style="width:${Math.round((100 * lv.cur) / lv.need)}%"></i></div><small>${lv.cur} / ${lv.need} XP</small></div>
	<div class="pf-box"><span class="eyebrow">Classement</span><span class="rank-line">${rankBadge(d.elo)}<b>${rk.name}</b><small>${d.elo}</small></span><small>Meilleur : ${d.bestElo}${rk.next ? ` · ${rk.next.name} à ${rk.next.min}` : ""}</small></div>
	<div class="pf-box"><span class="eyebrow">Parties</span><b class="big-n">${d.games}</b><small>${d.wins} victoire${d.wins > 1 ? "s" : ""}${d.games ? ` · ${Math.round((100 * d.wins) / d.games)} %` : ""}</small></div>
</div>
<p class="muted">Ton profil est gardé dans ce navigateur.</p>`
	} else if (m === "invite") {
		body = `<h2 id="modal-t">${icon("users")} On t'attend !</h2>
<p>Un collègue t'invite dans la salle <b class="mono">${esc(ui.code)}</b>.</p>
<div class="field"><label for="name">Ton pseudo</label><input type="text" id="name" data-k="name" maxlength="16" value="${esc(ME.name)}" autocomplete="nickname" spellcheck="false"></div>
${ui.error ? `<p class="err" role="alert">${esc(ui.error)}</p>` : ""}
<button class="play wide" type="button" data-do="join-invite" data-k="join-invite">Rejoindre la salle</button>`
	}
	return `<div class="modal-back" data-do="close-modal" aria-hidden="true"></div>
<div class="modal m-${m}" role="dialog" aria-modal="true" aria-labelledby="modal-t">
	<button class="icon-btn modal-x" type="button" data-do="close-modal" data-k="close-modal" aria-label="Fermer">${icon("x")}</button>
	${body}
</div>`
}

/* ------------------------------------------------------------------ */
/* Shop and locker                                                     */
/* ------------------------------------------------------------------ */

function previewOf(type, id) {
	if (type === "char") return `<span class="pv-char">${charSVG(id, { mood: "happy" })}</span>`
	if (type === "table") return `<span class="pv-table felt t-${id}"></span>`
	if (type === "bg") return `<span class="pv-bg" data-bgprev="${id}"></span>`
	const sym = { simple: "🪙", etincelles: "✨", confettis: "🎉", coeurs: "💖", pluie: "💰", feu: "🎆" }[id] || "✨"
	return `<span class="pv-fx">${sym}</span>`
}
function itemCard(type, item, deal) {
	const owned = Profile.owns(type, item.id)
	const equipped = Profile.d.equip[type] === item.id
	const price = deal ?? item.price
	const btn = equipped
		? `<button class="btn" type="button" disabled>${icon("check")} Équipé</button>`
		: owned
			? `<button class="btn" type="button" data-do="buy" data-type="${type}" data-id="${item.id}" data-k="buy-${type}-${item.id}">Équiper</button>`
			: `<button class="btn ${Profile.d.coins >= price ? "gold" : ""}" type="button" data-do="buy" data-type="${type}" data-id="${item.id}" data-k="buy-${type}-${item.id}">${COIN}${deal != null ? `<s>${item.price}</s> ` : ""}${price}</button>`
	return `<article class="item r-${item.r} ${equipped ? "eq" : ""}">
	<div class="prev" ${type === "fx" ? `data-do="fxprev" data-id="${item.id}" role="button" tabindex="0" aria-label="Essayer l'effet ${esc(item.name)}"` : ""}>${previewOf(type, item.id)}</div>
	<div class="it-name">${esc(item.name)}</div>
	<div class="it-r">${RARITY[item.r]}${type === "fx" ? " · touche pour essayer" : ""}</div>
	${btn}
</article>`
}
const tabsView = (counts) => `<div class="tabs" role="tablist" aria-label="Catégories">${SHOP_TABS.map(([t, label]) => `<button type="button" role="tab" aria-selected="${ui.shopTab === t}" data-do="tab" data-v="${t}" data-k="tab-${t}">${label}${counts ? ` <small>${counts[t]}</small>` : ""}</button>`).join("")}</div>`

function shopView() {
	const offers = Profile.offers()
	return `
<nav class="topnav"><button class="back" type="button" data-do="menu" data-k="menu">${icon("back")} Menu</button><div class="row">${coinPill()}${soundBtn()}</div></nav>
<h1 class="h-page">Boutique</h1>
<p class="muted">Chaque pièce gagnée en partie se garde : dépense-les ici, puis équipe tes objets dans ton casier.</p>
<section class="card offers"><h2>${icon("gift")} Offres du jour <small>−30 %, renouvelées à minuit</small></h2>
	<div class="items">${offers.map((o) => itemCard(o.type, o, Profile.owns(o.type, o.id) ? null : o.deal)).join("")}</div>
</section>
${tabsView()}
<div class="items">${SHOP[ui.shopTab].map((i) => itemCard(ui.shopTab, i)).join("")}</div>`
}

function lockerView() {
	const d = Profile.d
	const counts = Object.fromEntries(SHOP_TABS.map(([t]) => [t, `${SHOP[t].filter((i) => Profile.owns(t, i.id)).length}/${SHOP[t].length}`]))
	const owned = SHOP[ui.shopTab].filter((i) => Profile.owns(ui.shopTab, i.id))
	const missing = SHOP[ui.shopTab].length - owned.length
	return `
<nav class="topnav"><button class="back" type="button" data-do="menu" data-k="menu">${icon("back")} Menu</button><div class="row">${coinPill()}${soundBtn()}</div></nav>
<h1 class="h-page">Casier</h1>
<section class="locker-stage">
	<div class="pedestal"><span class="felt t-${d.equip.table}"></span><span class="big-char">${charSVG(d.equip.char, { mood: "happy" })}</span></div>
	<button class="btn" type="button" data-do="fxprev" data-id="${d.equip.fx}" data-k="fx-try">${previewOf("fx", d.equip.fx)} Tester ton effet</button>
</section>
${tabsView(counts)}
<div class="items">${owned.map((i) => itemCard(ui.shopTab, i)).join("")}</div>
${missing ? `<button class="btn big" type="button" data-do="shop" data-k="to-shop">${icon("shop")} ${missing} autre${missing > 1 ? "s" : ""} à la boutique</button>` : `<p class="muted">Tu as toute la collection !</p>`}`
}

/* ------------------------------------------------------------------ */
/* Queue, connection, lobby                                            */
/* ------------------------------------------------------------------ */

function queueView() {
	const rk = rankOf(Profile.d.elo)
	return `
<nav class="topnav"><span></span><div class="row">${coinPill()}${soundBtn()}</div></nav>
<section class="card queue">
	<div class="q-char">${charSVG(Profile.d.equip.char)}</div>
	<h2>${queue.mode === "ranked" ? `${rankBadge(Profile.d.elo, false)} Partie classée` : `${icon("bolt")} Partie rapide`}</h2>
	<p class="muted">Recherche de joueurs${queue.mode === "ranked" ? ` de ton niveau (${rk.name}, ${Profile.d.elo})` : ""}…</p>
	<div class="dots3"><i></i><i></i><i></i></div>
	<p class="q-time"><span data-qtime>0 s</span></p>
	<button class="btn" type="button" data-do="cancel" data-k="cancel">Annuler</button>
</section>
<section class="card tip"><b>Astuce</b><p>${TIPS[ui.tip % TIPS.length]}</p></section>`
}

function topBar(meta = "") {
	const s = room.s
	const mode = s?.mode
	const chat = s && s.phase !== "choose" && s.phase !== "reveal" && mode !== "bots"
	return `<header class="top">
	<div class="brand">${COIN}<span class="bt">Main basse</span>${mode ? `<span class="mode-tag m-${mode}">${MODE_LABEL[mode]}</span>` : ""}</div>
	<div class="meta">${meta}</div>
	<div class="row">${chat ? `<button class="icon-btn" type="button" data-do="chat" data-k="chat-top" aria-label="Messages" aria-expanded="${ui.chatOpen}">${icon("chat")}${ui.unread ? `<span class="unread">${ui.unread}</span>` : ""}</button>` : ""}${soundBtn()}
		<button class="icon-btn" type="button" data-do="rules" data-k="rules" aria-label="Règles">${icon("book")}</button>
		<button class="icon-btn" type="button" data-do="leave" data-k="leave" aria-label="Quitter">${icon("out")}</button>
	</div>
</header>${room.status === "lost" ? `<p class="lost" role="status">Connexion perdue, nouvelle tentative…</p>` : ""}`
}

function connectingView() {
	const failed = room.status === "error"
	const matched = !!room.preset
	return `${topBar(room.code ? `<span>Salle <b class="mono">${esc(room.code)}</b></span>` : "")}
<section class="card queue">
	<div class="q-char">${charSVG(Profile.d.equip.char, { mood: failed ? "sad" : "" })}</div>
	<h2>${failed ? "La salle ne répond pas" : matched ? "Partie trouvée !" : "Connexion à la salle…"}</h2>
	<p class="muted">${failed
		? "Le jeu en ligne n'arrive pas à se connecter. Vérifie ta connexion : une nouvelle tentative est en cours."
		: matched ? "Installation à la table…" : "Un instant, on rejoint la table."}</p>
	${failed ? `<button class="btn" type="button" data-do="leave">Retour au menu</button>` : `<div class="dots3"><i></i><i></i><i></i></div>`}
</section>`
}

function lobbyView() {
	const s = room.s
	if (s.preset) {
		const all = [...s.preset.humans, ...s.preset.bots]
		return `${topBar()}
<section class="card queue">
	<h2>Partie trouvée !</h2>
	<p class="muted">Les joueurs s'installent à la table…</p>
	<ul class="found">${all.map((p) => `<li><span class="found-c">${charSVG(p.look.char)}</span><span>${esc(p.name)}</span>${s.mode === "ranked" ? rankBadge(p.elo) : ""}</li>`).join("")}</ul>
	<div class="dots3"><i></i><i></i><i></i></div>
</section>`
	}
	const host = room.isHost
	const url = shareUrl()
	const humans = s.order.slice(0, MAX_PLAYERS)
	const watchers = s.order.slice(MAX_PLAYERS)
	const maxBots = MAX_PLAYERS - humans.length
	const nBots = Math.min(s.cfg.bots, maxBots)
	const total = humans.length + nBots
	const list = humans
		.map((id) => `<li><span class="av-c">${charSVG(s.looks[id]?.char || "pepite")}</span><span class="nm">${esc(s.names[id] || "?")}${id === ME.id ? ' <small class="muted">(toi)</small>' : ""}</span>${id === s.host ? '<span class="badge host">Hôte</span>' : ""}</li>`)
		.concat(Array.from({ length: nBots }, (_, k) => `<li><span class="av-c">${charSVG("robot")}</span><span class="nm muted">Bot ${k + 1}</span><span class="badge">Bot</span></li>`))
		.join("")
	return `${topBar(`<span>Salle <b class="mono">${esc(s.code)}</b></span>`)}
<section class="card code-card">
	<p class="eyebrow">Code de la salle</p>
	<div class="code">${esc(s.code)}</div>
	<p class="muted">Envoie ce lien à tes collègues pour qu'ils te rejoignent :</p>
	<div class="row"><span class="link">${esc(url.replace(/^https?:\/\//, ""))}</span><button class="btn" type="button" data-do="copy" data-k="copy">${icon("copy")} <span>Copier le lien</span></button></div>
</section>
<div class="modes">
	<section class="card">
		<h2>Joueurs <small>${total} / ${MAX_PLAYERS}</small></h2>
		<ul class="who">${list}</ul>
		${watchers.length ? `<p class="muted">Table pleine : ${esc(joinNames(watchers.map((id) => s.names[id] || "?")))} ${watchers.length > 1 ? "regardent" : "regarde"} la partie.</p>` : ""}
	</section>
	<section class="card">
		<h2>Réglages</h2>
		<div class="opt"><span>Bots</span>${stepper("cfg-step", "bots", nBots, 0, maxBots, host)}</div>
		<div class="opt"><span>Manches</span>${seg("cfg-set", "rounds", ROUNDS, s.cfg.rounds, "Nombre de manches", host)}</div>
		<div class="opt"><span>Temps pour choisir</span>${seg("cfg-set", "timer", TIMERS, s.cfg.timer, "Temps pour choisir", host)}</div>
		${host
			? `<button class="btn primary big" type="button" data-do="start" data-k="start" ${total >= 2 ? "" : "disabled"}>Lancer la partie</button>
			   ${total < 2 ? `<p class="muted">Il faut au moins 2 joueurs : attends un collègue ou ajoute un bot.</p>` : ""}`
			: `<p class="muted">${esc(s.names[s.host] || "L'hôte")} règle la partie et la lance.</p>`}
	</section>
</div>`
}

/* ------------------------------------------------------------------ */
/* The round table                                                     */
/* ------------------------------------------------------------------ */

const SEAT_R = 40
// Seats around the table, mine at the bottom, then clockwise in seating order.
function seatLayout(s) {
	const n = s.players.length
	const mine = s.players.findIndex((p) => p.id === ME.id)
	const start = mine < 0 ? 0 : mine
	return s.players.map((p, i) => {
		const k = (i - start + n) % n
		const a = ((90 + (k * 360) / n) * Math.PI) / 180
		return { p, i, k, x: 50 + SEAT_R * Math.cos(a), y: 50 + SEAT_R * Math.sin(a) }
	})
}
function purseLayout(m) {
	const r = m <= 2 ? 11.5 : m === 3 ? 13.5 : m === 4 ? 15.5 : 17.5
	return Array.from({ length: m }, (_, i) => {
		const a = m === 2 ? (i ? 0 : Math.PI) : ((-90 + (i * 360) / m) * Math.PI) / 180
		return { x: 50 + r * Math.cos(a), y: 50 + r * Math.sin(a) }
	})
}
const fix = (n) => Math.round(n * 100) / 100

// A seat seen from its anchor (the chest's centre), in table units: the character above, the name below.
const SEAT_BOX = { half: 8.5, top: 16, bottom: 9.8 }
// How far an arrow leaving (or reaching) a seat in direction (ox, oy) travels before it is clear of it.
function seatEdge(ox, oy) {
	const across = Math.abs(ox) > 1e-3 ? SEAT_BOX.half / Math.abs(ox) : Infinity
	const along = oy < -1e-3 ? SEAT_BOX.top / -oy : oy > 1e-3 ? SEAT_BOX.bottom / oy : Infinity
	return Math.min(across, along) + 1
}

// A slightly bent arrow from a seat to its target, with its head drawn by hand.
function arrow(x1, y1, x2, y2, toSeat) {
	const dx = x2 - x1
	const dy = y2 - y1
	const L = Math.hypot(dx, dy) || 1
	const [ux, uy] = [dx / L, dy / L]
	let startPad = seatEdge(ux, uy)
	let endPad = toSeat ? seatEdge(-ux, -uy) : 7
	// Short trips (a seat next to a purse) keep at least a visible stub.
	const room_ = L - 6
	if (startPad + endPad > room_) {
		const k = Math.max(0.2, room_ / (startPad + endPad))
		startPad *= k
		endPad *= k
	}
	const [sx, sy] = [x1 + ux * startPad, y1 + uy * startPad]
	const [ex, ey] = [x2 - ux * endPad, y2 - uy * endPad]
	const bend = Math.min(5, L / 8)
	const [mx, my] = [(sx + ex) / 2 - uy * bend, (sy + ey) / 2 + ux * bend]
	const hl = Math.hypot(ex - mx, ey - my) || 1
	const [hx, hy] = [(ex - mx) / hl, (ey - my) / hl]
	const [vx, vy] = [-hy, hx]
	const [bx, by] = [ex - hx * 3.4, ey - hy * 3.4]
	return {
		shaft: `M${fix(sx)} ${fix(sy)}Q${fix(mx)} ${fix(my)} ${fix(ex - hx * 2.2)} ${fix(ey - hy * 2.2)}`,
		head: `M${fix(ex)} ${fix(ey)}L${fix(bx + vx * 2)} ${fix(by + vy * 2)}L${fix(bx - vx * 2)} ${fix(by - vy * 2)}Z`,
	}
}

function seatMood(s, id) {
	if (s.phase === "reveal") {
		const L = s.last
		const robbed = L.ev.some((e) => e.t === "steal" && e.victim === id)
		const bad = L.ev.some((e) => (e.t === "clash" && e.ids.includes(id)) || (e.t === "blocked" && e.id === id))
		if (L.gain[id] > 0 && !robbed) return "happy"
		if (robbed || bad) return "sad"
		return L.act[id] === "r" ? "sleep" : ""
	}
	const p = s.players.find((x) => x.id === id)
	return p?.rest ? "sleep" : ""
}

// The end-of-round window, in the middle of the table once the arrows have landed.
function roundPop(s) {
	const humans = s.players.filter((p) => !p.bot && !p.away)
	const nReady = humans.filter((p) => s.ready[p.id]).length
	const imReady = !!s.ready[ME.id] || room.my.ready === s.round
	const waitingFor = humans.filter((p) => !s.ready[p.id] && p.id !== ME.id)
	const lastRound = s.round >= s.cfg.rounds
	const label = imReady
		? waitingFor.length ? `On attend ${esc(joinNames(waitingFor.map((p) => p.name)))}…` : "C'est parti…"
		: lastRound ? "Voir le classement" : "Manche suivante"
	const foot = [humans.length > 1 ? `${nReady}/${humans.length} prêts` : "", room.localDeadline ? `suite dans <span data-left></span>` : ""].filter(Boolean).join(" · ")
	if (ui.peek === s.gid + ":" + s.round) {
		return `<div class="rp-mini">
	<button class="btn primary" type="button" data-do="ready" data-k="ready" ${imReady ? "disabled" : ""}>${label}</button>
	<button class="btn" type="button" data-do="unpeek" data-k="unpeek">Résultat</button>
</div>`
	}
	const o = myOutcome(s)
	return `<div class="round-pop ${o.mood}" role="dialog" aria-labelledby="rp-t">
	<p class="rp-t" id="rp-t">Manche ${s.round} / ${s.cfg.rounds}</p>
	<p class="rp-main">${o.text}</p>
	<button class="btn primary big" type="button" data-do="ready" data-k="ready" ${imReady ? "disabled" : ""}>${label}</button>
	<div class="rp-foot">${foot ? `<span>${foot}</span>` : ""}<button class="link" type="button" data-do="peek" data-k="peek">Voir la table</button></div>
</div>`
}

function tableView(anim, el) {
	const s = room.s
	const rev = s.phase === "reveal"
	const L = s.last
	const seats = seatLayout(s)
	const sacs = rev ? L.sacs : s.sacs
	const purses = purseLayout(sacs.length)
	const legal = room.legal
	const sel = room.selected
	const pos = Object.fromEntries(seats.map((x) => [x.p.id, x]))
	const idx = Object.fromEntries(s.players.map((p, i) => [p.id, i]))
	const now = performance.now()

	// Arrows: everyone's choices once revealed, only mine while choosing.
	const arrows = []
	const draw = (from, a, k, cls) => {
		let to
		if (a[0] === "s") to = purses[+a.slice(1)]
		else if (a.startsWith("v:")) to = pos[a.slice(2)]
		if (!to) return
		const { shaft, head } = arrow(from.x, from.y, to.x, to.y, a[0] !== "s")
		arrows.push(`<g class="arrow ${cls}" style="--pc:${colorOf(from.i)};--d:${(k * 0.16).toFixed(2)}s"><path class="shaft" d="${shaft}" pathLength="1"/><path class="head" d="${head}"/></g>`)
	}
	if (rev) seats.forEach((x, k) => L.act[x.p.id] && draw(x, L.act[x.p.id], k, ""))
	else if (sel && pos[ME.id]) draw(pos[ME.id], sel, 0, "mine")
	const outcomeAt = fix(seats.length * 0.16 + 0.45)

	const purseHtml = sacs
		.map((n, i) => {
			const a = "s" + i
			const { x, y } = purses[i]
			let cls = ""
			let out = ""
			if (rev) {
				const ids = Object.keys(L.act).filter((id) => L.act[id] === a)
				if (ids.length > 1) (cls = "clash"), (out = `<span class="out bad" title="Collision">${icon("zap")}</span>`)
				else if (ids.length) (cls = "win"), (out = `<span class="out ok" style="--wc:${colorOf(idx[ids[0]])}" title="${esc(nameOf(ids[0]))}">+${n}</span>`)
				else (cls = "none"), (out = `<span class="out dim" title="Personne : elle grossit">+1</span>`)
			}
			const can = !rev && legal.includes(a)
			return `<button class="purse ${cls} ${sel === a ? "sel" : ""}" type="button" style="left:${fix(x)}%;top:${fix(y)}%" data-do="pick" data-a="${a}" data-k="${a}" data-target="${a}" ${can ? "" : "disabled"} aria-pressed="${sel === a}" aria-label="Bourse ${LETTERS[i]} : ${coins(n)}">
	${POUCH}<b class="n">${n}</b><span class="pl">${LETTERS[i]}</span>${out}
</button>`
		})
		.join("")

	const seatHtml = seats
		.map(({ p, i, k, x, y }) => {
			const mine = p.id === ME.id
			const a = mine ? "g" : "v:" + p.id
			const can = !rev && legal.includes(a)
			const mood = seatMood(s, p.id)
			const len = Math.hypot(50 - x, 50 - y) || 1
			const gaze = [(50 - x) / len, (50 - y) / len]
			const bubble = room.bubbles[p.id]
			const showBubble = bubble && now - bubble.at < BUBBLE_MS
			// While choosing, a badge on the chest: ready, thinking, resting or offline.
			let status = ""
			if (!rev) {
				if (p.rest) status = `<span class="stb rest" title="Au repos">${icon("moon")}</span>`
				else if (p.away) status = `<span class="stb away" title="Hors ligne">!</span>`
				else if (s.locked[p.id]) status = `<span class="stb done" title="A choisi">${icon("check")}</span>`
				else status = `<span class="stb think" title="Réfléchit"><i></i><i></i><i></i></span>`
			}
			// Results: what this seat won or lost floats up once, then the chest shows the new count.
			let delta = ""
			let guard = ""
			if (rev) {
				const gain = L.gain[p.id]
				const stolen = L.ev.find((e) => e.t === "steal" && e.victim === p.id)
				const net = gain - (stolen?.n || 0)
				if (L.act[p.id] === "g") guard = `<span class="shield">${icon("hand")}</span>`
				if (L.ev.some((e) => e.t === "blocked" && e.victim === p.id)) guard = `<span class="shield">${icon("hand")}</span>`
				if (anim) {
					if (L.act[p.id] === "g") delta = `<span class="delta safe">${icon("lock")} +${L.butin[p.id]}</span>`
					else if (stolen || gain) delta = `<span class="delta ${net >= 0 ? "up" : "down"}">${net >= 0 ? "+" : "−"}${Math.abs(net)}</span>`
				}
			}
			const tag = s.mode === "ranked" ? rankBadge(p.elo) : ""
			const aria = mine ? `Ton coffre : ${coins(p.butin)}. Poser la main dessus pour le mettre à l'abri` : `Coffre ${de(p.name)}${esc(p.name)} : ${coins(p.butin)}. Le voler`
			return `<div class="seat ${mine ? "me" : ""} ${p.away ? "away" : ""} ${mood}" style="left:${fix(x)}%;top:${fix(y)}%;--pc:${colorOf(i)};--k:${k}">
	${showBubble ? `<div class="bubble ${now - bubble.at < 400 ? "pop" : ""} ${bubble.text.length > 2 ? "txt" : ""}">${esc(bubble.text)}</div>` : ""}
	<div class="char">${charSVG(p.look.char, { mood, gaze })}${mood === "sleep" ? '<span class="zz">z<i>z</i></span>' : ""}</div>
	<button class="chest ${mine ? "mine" : ""} ${can ? "can" : ""} ${sel === a ? "sel" : ""}" type="button" data-do="pick" data-a="${esc(a)}" data-k="${esc(a)}" data-chest="${p.id}" ${can ? "" : "disabled"} aria-pressed="${sel === a}" aria-label="${aria}">
		<span class="cn">${COIN}<b>${p.butin}</b></span>${guard}
		${can ? `<span class="cta">${mine ? "Protéger" : "Voler"}</span>` : ""}
	</button>
	${status}${delta}
	<div class="plate"><span class="nm">${esc(p.name)}</span>${tag}<span class="ab" title="À l'abri">${icon("lock")}${p.abri}</span></div>
</div>`
		})
		.join("")

	return `<section class="table-wrap ${anim ? "anim" : ""}" style="--el:${el}s;--out:${outcomeAt}s" aria-label="La table">
	<div class="ring">
		<div class="felt t-${Profile.d.equip.table}"></div>
		<svg class="arrows" viewBox="0 0 100 100" aria-hidden="true">${arrows.join("")}</svg>
		${purseHtml}
		${seatHtml}
		${rev && room.me() ? roundPop(s) : ""}
	</div>
</section>`
}

// Quick emotes on the right of the table: one tap, nothing to open.
function railView() {
	return `<aside class="rail" aria-label="Émotes">
	${EMOTES.slice(0, 6).map((e) => `<button class="rail-btn" type="button" data-do="emo" data-v="${e}" aria-label="Envoyer ${e}">${e}</button>`).join("")}
	<button class="rail-btn chat" type="button" data-do="chat" data-k="chat" aria-label="Messages" aria-expanded="${ui.chatOpen}">${icon("chat")}${ui.unread ? `<span class="unread">${ui.unread}</span>` : ""}</button>
</aside>`
}

/* ------------------------------------------------------------------ */
/* Round summary: one row per player                                   */
/* ------------------------------------------------------------------ */

const pill = (cls, ic, text) => `<span class="pill ${cls}">${icon(ic)}<span>${text}</span></span>`
function actionText(id, a) {
	const L = room.s.last
	if (a === "r") return `${icon("moon")}<span>Au repos</span>`
	if (a == null) return `${icon("clock")}<span>Rien choisi</span>`
	if (a === "g") return `${icon("hand")}<span>Main sur ${id === ME.id ? "ton" : "son"} coffre</span>`
	if (a[0] === "s") {
		const i = +a.slice(1)
		return `${icon("bag")}<span>Bourse ${LETTERS[i]} <small>${coins(L.sacs[i] ?? 0)}</small></span>`
	}
	const v = a.slice(2)
	return `${icon("grab")}<span>Coffre ${de(nameOf(v))}${esc(nameOf(v))} <small>${coins(L.butin[v] ?? 0)}</small></span>`
}
function resultPills(id) {
	const L = room.s.last
	const out = []
	const others = (ids) => esc(joinNames(ids.filter((x) => x !== id).map(nameOf)))
	for (const e of L.ev) {
		if (e.t === "take" && e.id === id) out.push(pill("ok", "check", `Prend ${coins(e.n)}`))
		else if (e.t === "steal" && e.id === id) out.push(pill("ok", "grab", `Vole ${coins(e.n)}`))
		else if (e.t === "clash" && e.ids.includes(id)) out.push(pill("bad", "zap", `Collision avec ${others(e.ids)}`))
		else if (e.t === "blocked" && e.id === id) out.push(pill("bad", "hand", `Raté : ${esc(nameOf(e.victim))} protégeait son coffre`))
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
function summaryList() {
	const s = room.s
	const rows = seatLayout(s)
		.sort((a, b) => a.k - b.k)
		.map(({ p, i }) => `<li class="rr ${p.id === ME.id ? "me" : ""}" style="--pc:${colorOf(i)}">
	<div class="rr-who"><span class="av-c">${charSVG(p.look.char)}</span><span class="nm">${esc(p.name)}${p.id === ME.id ? " <small>(toi)</small>" : ""}</span></div>
	<div class="rr-act">${actionText(p.id, s.last.act[p.id])}</div>
	<div class="rr-res">${resultPills(p.id)}</div>
	<div class="rr-tot"><b>${COIN}${p.butin + p.abri}</b><small>${p.butin} en jeu · ${p.abri} à l'abri</small></div>
</li>`)
	return `<div class="sum-body"><ol class="rows">${rows.join("")}</ol></div>`
}

/* ------------------------------------------------------------------ */
/* Game screen                                                         */
/* ------------------------------------------------------------------ */

function myOutcome(s) {
	const out = []
	let mood = ""
	const L = (i) => LETTERS[i]
	for (const e of s.last.ev) {
		const mine = e.id === ME.id
		if (e.t === "take" && mine) (out.push(`Tu prends la bourse ${L(e.sac)} : +${coins(e.n)} !`), (mood = "you-win"))
		else if (e.t === "steal" && mine) (out.push(`Tu voles ${coins(e.n)} à ${esc(nameOf(e.victim))} !`), (mood = "you-win"))
		else if (e.t === "blocked" && mine) out.push(`Raté : ${esc(nameOf(e.victim))} protégeait son coffre.`)
		else if (e.t === "guard" && mine) out.push(`Tes ${coins(e.n)} sont à l'abri. Tu passes la prochaine manche.`)
		else if (e.t === "idle" && mine) out.push("Trop tard : tu n'as rien choisi.")
		else if (e.t === "clash" && e.ids.includes(ME.id)) out.push(e.sac != null ? `Collision sur la bourse ${L(e.sac)} !` : `Collision sur le coffre ${de(nameOf(e.victim))}${esc(nameOf(e.victim))} !`)
		if (e.t === "steal" && e.victim === ME.id) (out.push(`${esc(nameOf(e.id))} te vole ${coins(e.n)} !`), (mood = "you-lose"))
		if (e.t === "blocked" && e.victim === ME.id) out.push(`${esc(nameOf(e.id))} visait ton coffre : ta main l'a protégé.`)
	}
	if (s.last.act[ME.id] === "r") out.unshift("Tu te reposais.")
	return { text: out.join(" ") || "Rien pour toi cette manche.", mood }
}
function targetText(a) {
	if (a === "g") return "ton coffre, pour le protéger"
	if (a[0] === "s") return `la bourse ${LETTERS[+a.slice(1)]}`
	return `le coffre ${de(nameOf(a.slice(2)))}${esc(nameOf(a.slice(2)))}`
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
	if (!me) main = `Partie en cours : tu regardes.<span class="sub">${waitText}</span>`
	else if (me.rest) main = `Ta main est sur ton coffre : tu passes cette manche.<span class="sub">${waitText}</span>`
	else if (room.my.pick?.r === s.round) main = `Tu vises ${targetText(room.my.pick.a)}.<span class="sub">Tu peux changer d'avis jusqu'à la fin. ${waitText}</span>`
	else main = `À toi : touche une bourse, le coffre d'un joueur pour le voler, ou le tien pour le protéger.<span class="sub">${waitText}</span>`
	return `<div class="banner"><p>${main}</p>${clock}</div>`
}

function gameView() {
	const s = room.s
	const me = room.me()
	const rev = s.phase === "reveal"
	room.legal = !rev && me ? Engine.legal(s, ME.id) : []
	room.selected = !rev && room.my.pick?.r === s.round ? room.my.pick.a : null
	// Results animate for a few seconds; a refresh in the middle resumes them where they were.
	const el = rev && room.revealAt ? (performance.now() - room.revealAt) / 1000 : 99
	const anim = rev && el < 5
	const meta = `<span>Manche <b>${s.round}</b> / ${s.cfg.rounds}</span>${s.code && s.mode === "private" ? `<span class="code-meta">Salle <b class="mono">${esc(s.code)}</b></span>` : ""}`
	const sum = rev
		? `<details class="card sum" open data-sum="cur"><summary><h2>Manche ${s.round} : qui a fait quoi</h2></summary>${summaryList()}</details>`
		: s.last && s.round > 1
			? `<details class="card sum" ${ui.prevOpen ? "open" : ""} data-sum="prev"><summary><h2>Manche ${s.round - 1} : qui a fait quoi</h2></summary>${summaryList()}</details>`
			: ""
	return `${topBar(meta)}
${rev && me ? "" : banner()}
<div class="timer" data-timer hidden><i></i></div>
<div class="arena">${tableView(anim, -el.toFixed(2))}${railView()}</div>
${sum}`
}

/* ------------------------------------------------------------------ */
/* End of game: ranking and rewards                                    */
/* ------------------------------------------------------------------ */

function endView() {
	const s = room.s
	const rows = Engine.ranking(s)
	const best = rows.filter((r) => r.rank === 1)
	const iWin = best.some((r) => r.id === ME.id)
	const hidden = HIDDEN_BOTS(s.mode)
	const title = iWin && best.length === 1
		? `Tu gagnes avec ${coins(best[0].total)} !`
		: `${esc(joinNames(best.map((r) => r.name)))} ${best.length > 1 ? "gagnent" : "gagne"} avec ${coins(best[0].total)}.`
	const rw = room.me() ? Profile.finish(s, room.stats) : null
	if (rw && ui.rewardFx !== rw.gid) {
		ui.rewardFx = rw.gid
		Sound.play(rw.win ? "win" : "coin")
		setTimeout(() => {
			const box = app.querySelector(".rw-total")
			if (box) burst(Profile.d.equip.fx, ...centerOf(box))
		}, 250)
	}
	const list = rows
		.map((r) => `<li class="${r.rank === 1 ? "first" : ""} ${r.id === ME.id ? "me" : ""}">
	<span class="pos">${r.rank === 1 ? icon("crown") : r.rank}</span>
	<span class="av-c">${charSVG(r.look.char, { mood: r.rank === 1 ? "happy" : "" })}</span>
	<span class="nm">${esc(r.name)}${r.id === ME.id ? " (toi)" : ""}${!hidden && r.bot ? ` <span class="bot-tag">${icon("bot")}</span>` : ""}<small>${r.abri} à l'abri · ${r.butin} en jeu${r.away ? " · hors ligne" : ""}</small></span>
	${s.mode === "ranked" ? rankBadge(r.elo) : ""}
	<span class="sc">${COIN}${r.total}</span>
</li>`)
		.join("")
	let rewards = ""
	if (rw) {
		const lv = rw.after
		const rk = rw.elo ? rankOf(rw.elo.after) : null
		rewards = `<section class="card rewards">
	<div class="rw-total">${COIN}<b data-count="${rw.coins}">${ui.counted === rw.gid ? rw.coins : 0}</b><span>pièces gagnées</span></div>
	<ul class="rw-lines">${rw.lines.map(([t, n]) => `<li><span>${esc(t)}</span><b>+${n}</b></li>`).join("")}</ul>
	<div class="rw-xp"><span class="eyebrow">Niveau ${lv.level}${lv.level > rw.before.level ? " · niveau supérieur !" : ""}</span><div class="bar"><i style="width:${Math.round((100 * lv.cur) / lv.need)}%"></i></div><small>+${rw.xp} XP · ${lv.cur} / ${lv.need}</small></div>
	${rw.elo ? `<div class="rw-elo">${rankBadge(rw.elo.after)}<b>${rk.name}</b><span>${rw.elo.after} points</span><span class="delta ${rw.elo.delta >= 0 ? "up" : "down"}">${rw.elo.delta >= 0 ? "+" : "−"}${Math.abs(rw.elo.delta)}</span></div>` : ""}
	<p class="muted">Tu as ${COIN}<b>${fmt(Profile.d.coins)}</b> pièces pour la boutique.</p>
</section>`
	}
	const again = s.preset || room.solo
		? `<button class="btn primary big" type="button" data-do="again" data-k="again">Rejouer</button>`
		: room.isHost
			? `<button class="btn primary big" type="button" data-do="restart" data-k="restart">Nouvelle partie</button>`
			: `<p class="muted">${esc(s.names[s.host] || "L'hôte")} peut lancer une nouvelle partie.</p>`
	return `${topBar()}
<section class="card end">
	<p class="eyebrow">Partie terminée · ${MODE_LABEL[s.mode]}</p>
	<p class="win-t">${title}</p>
	<ol class="rank">${list}</ol>
</section>
${rewards}
<div class="row end-actions">${again}<button class="btn big" type="button" data-do="leave" data-k="menu-end">Menu</button><button class="btn big" type="button" data-do="shop-end" data-k="shop-end">${icon("shop")} Boutique</button></div>`
}

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */

// Everything the page needs besides #app is made here, so a page and scripts of different versions
// (one of them still in the browser cache) never disagree. Leftovers of older pages go first.
for (const id of ["live", "toasts", "fx", "chat-pop", "social", "rules-dlg"]) document.getElementById(id)?.remove()
document.body.insertAdjacentHTML("beforeend", `<div class="sr" id="live" aria-live="polite"></div>
<div id="toasts" aria-live="polite"></div>
<div id="fx" aria-hidden="true"></div>
<div id="chat-pop" class="pop" hidden role="dialog" aria-labelledby="chat-t">
	<div class="pop-h"><h2 id="chat-t">Messages</h2><button class="icon-btn" type="button" data-close-chat aria-label="Fermer">${icon("x")}</button></div>
	<div class="phr" id="chat-phr"></div>
	<ol id="chat-log"></ol>
	<form id="chat-form" autocomplete="off">
		<input type="text" id="chat-in" maxlength="80" placeholder="Message à la table…" aria-label="Message">
		<button class="btn primary" type="submit">Envoyer</button>
	</form>
</div>
<dialog id="rules-dlg" aria-labelledby="rules-dlg-t">
	<div class="row"><h2 id="rules-dlg-t">Règles</h2><button class="btn" type="button" data-close>Fermer</button></div>
	<div id="rules-dlg-body"></div>
</dialog>`)
const app = document.getElementById("app")
const live = document.getElementById("live")
let room = null
let queue = null
let screen = "menu"
const ui = {
	bots: clamp(+store.get("mb-bots") || 3, 1, MAX_PLAYERS - 1),
	rounds: [5, 8, 12].includes(+store.get("mb-rounds")) ? +store.get("mb-rounds") : 8,
	code: (params.get("salle") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4),
	error: "",
	rulesOpen: !store.get("mb-seen"),
	prevOpen: false,
	shopTab: "char",
	tip: Math.floor(Math.random() * 100),
	mode: MODES_ORDER.includes(store.get("mb-mode")) ? store.get("mb-mode") : "normal",
	modal: null,
	peek: "",
	chatOpen: false,
	unread: 0,
	rewardFx: "",
	counted: "",
}
store.set("mb-seen", "1")
let lastAnnounce = ""

function applyTheme() {
	const bg = Profile.d.equip.bg
	document.body.dataset.bg = bg
	if (bg === "aucun") document.documentElement.removeAttribute("data-theme")
	else document.documentElement.dataset.theme = "dark"
}

function render() {
	applyTheme()
	const k = document.activeElement?.dataset?.k
	let html
	const inGame = room?.s && (room.s.phase === "choose" || room.s.phase === "reveal")
	if (room) html = !room.s ? connectingView() : room.s.phase === "lobby" ? lobbyView() : room.s.phase === "end" ? endView() : gameView()
	else if (queue) html = queueView()
	else if (screen === "shop") html = shopView()
	else if (screen === "locker") html = lockerView()
	else html = homeView()
	app.className = "wrap" + (inGame ? " in-game" : !room && !queue && screen === "menu" ? " is-home" : "")
	document.body.classList.toggle("modal-open", !room && !queue && !!ui.modal)
	app.style.setProperty("--phase", `-${((performance.now() % 4000) / 1000).toFixed(2)}s`)
	app.innerHTML = html
	if (k) {
		const el = app.querySelector(`[data-k="${CSS.escape(k)}"]`)
		if (el && !el.disabled) el.focus({ preventScroll: true })
	}
	renderDock()
	announce()
	tick()
	countUp()
}

function countUp() {
	const el = app.querySelector("[data-count]")
	const rw = Profile.lastReward
	if (!el || !rw || ui.counted === rw.gid) return
	ui.counted = rw.gid
	const target = +el.dataset.count
	const t0 = performance.now()
	const step = () => {
		const cur = app.querySelector("[data-count]")
		if (!cur) return
		const p = Math.min(1, (performance.now() - t0) / 1100)
		cur.textContent = Math.round(target * (1 - (1 - p) ** 3))
		if (p < 1) requestAnimationFrame(step)
	}
	requestAnimationFrame(step)
}

// Screen readers hear the start of each round and its outcome, not every refresh.
function announce() {
	const s = room?.s
	let text = ""
	if (s?.phase === "choose") text = `Manche ${s.round} sur ${s.cfg.rounds}.`
	else if (s?.phase === "reveal") text = room.me() ? myOutcome(s).text : `Résultats de la manche ${s.round}.`
	else if (s?.phase === "end") text = "Partie terminée."
	const key = `${s?.gid}:${s?.phase}:${s?.round}:${text}`
	if (key !== lastAnnounce) {
		lastAnnounce = key
		live.textContent = text.replace(/<[^>]+>/g, "")
	}
}

function tick() {
	const qt = app.querySelector("[data-qtime]")
	if (qt && queue) qt.textContent = Math.floor((Date.now() - queue.t) / 1000) + " s"
	if (!room?.s) return
	const left = room.localDeadline ? Math.max(0, room.localDeadline - performance.now()) : null
	for (const el of app.querySelectorAll("[data-left]")) el.textContent = left == null ? "" : Math.ceil(left / 1000) + " s"
	const bar = app.querySelector("[data-timer]")
	if (!bar) return
	if (left == null) return void (bar.hidden = true)
	bar.hidden = false
	const total = room.s.phase === "choose" ? room.s.cfg.timer * 1000 : room.s.cfg.reveal
	bar.firstElementChild.style.transform = `scaleX(${Math.min(1, left / (total || 1))})`
}
setInterval(tick, 250)

// Once a round's results are in: coins fly, effects burst, sounds play, when the arrows have landed.
function onRevealSeen() {
	const s = room.s
	const r = room
	const wait = (s.players.length * 0.16 + 0.5) * 1000
	setTimeout(() => {
		if (room !== r || room.s?.phase !== "reveal") return
		const chest = (id) => app.querySelector(`[data-chest="${id}"]`)
		let mine = ""
		for (const e of s.last.ev) {
			if (e.t === "take") {
				flyCoins(app.querySelector(`[data-target="s${e.sac}"]`), chest(e.id), e.n)
				const p = s.players.find((x) => x.id === e.id)
				setTimeout(() => chest(e.id) && burst(p?.look.fx, ...centerOf(chest(e.id))), 550)
				if (e.id === ME.id) mine ||= "coin"
			} else if (e.t === "steal") {
				flyCoins(chest(e.victim), chest(e.id), e.n)
				const p = s.players.find((x) => x.id === e.id)
				setTimeout(() => chest(e.id) && burst(p?.look.fx, ...centerOf(chest(e.id))), 550)
				if (e.id === ME.id) mine ||= "steal"
				if (e.victim === ME.id) mine = "lose"
			} else if (e.t === "clash" && e.ids.includes(ME.id)) mine ||= "clash"
			else if (e.t === "guard" && e.id === ME.id) mine ||= "guard"
			else if (e.t === "blocked" && (e.id === ME.id || e.victim === ME.id)) mine ||= e.id === ME.id ? "clash" : "guard"
		}
		Sound.play(mine || "tap")
	}, wait)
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
dock.phr.innerHTML = [...PHRASES, ...EMOTES.slice(6)].map((p) => `<button type="button" data-emo="${esc(p)}">${esc(p)}</button>`).join("")

function renderDock() {
	dock.chatPop.hidden = !(room?.s && ui.chatOpen)
}
function renderChatLog() {
	if (!room) return
	dock.log.innerHTML = room.chat.length
		? room.chat.map((m) => `<li class="${m.who === ME.id ? "me" : ""}"><b>${esc(m.name)}</b> ${esc(m.text)}</li>`).join("")
		: `<li class="muted">Pas encore de message. Sois sympa, c'est entre collègues 😉</li>`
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

function shareUrl() {
	const u = new URL(location.pathname, location.origin)
	u.searchParams.set("salle", room.code)
	if (NET === "local") u.searchParams.set("reseau", "local")
	return u.href
}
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
	dock.toasts.innerHTML = ""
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
	store.set("mb-mode", m)
}
function startSolo() {
	ui.error = ""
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
	if (store.get("mb-room", true) !== code) store.del("mb-save", true)
	store.set("mb-room", code, true)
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
	Sound.play("round")
	if (!code) {
		room = new Room("solo", null, preset)
		room.becomeHost(true)
	} else {
		store.del("mb-save", true)
		store.set("mb-room", code, true)
		setUrl(code)
		room = new Room("online", code, preset)
		room.connect(preset.host === ME.id)
		render()
	}
	scrollTo(0, 0)
}
function leave(ask = true) {
	if (ask && room && !room.solo && room.s && (room.s.phase === "choose" || room.s.phase === "reveal") && room.me()) {
		if (!confirm("Quitter la partie en cours ? Un bot jouera à ta place.")) return
	}
	room?.close()
	room = null
	resetSocial()
	store.del("mb-room", true)
	store.del("mb-save", true)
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

app.addEventListener("click", (e) => {
	const b = e.target.closest("[data-do]")
	if (!b || b.disabled) return
	const d = b.dataset
	const v = d.v
	switch (d.do) {
		case "solo": return Sound.play("tap"), startSolo()
		case "create": return Sound.play("tap"), startOnline(newCode(), true)
		case "queue": return Sound.play("tap"), startQueue(v)
		case "cancel":
			queue?.close()
			queue = null
			return render()
		case "ui-step":
			ui.bots = clamp(ui.bots + +v, 1, MAX_PLAYERS - 1)
			store.set("mb-bots", ui.bots)
			setMode("bots")
			return render()
		case "ui-set":
			ui.rounds = +v
			store.set("mb-rounds", v)
			setMode("bots")
			return render()
		case "play": return play()
		case "set-mode":
			Sound.play("tap")
			setMode(v)
			ui.modal = null
			ui.error = ""
			return render()
		case "modes":
		case "quests":
		case "profile":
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
			return render()
		case "join-invite":
			ui.modal = null
			return startOnline(ui.code, false)
		case "locker":
			screen = "locker"
			ui.modal = null
			scrollTo(0, 0)
			return render()
		case "emo": return room?.say("emo", v)
		case "chat": return toggleChat()
		case "peek":
			ui.peek = room.s.gid + ":" + room.s.round
			return render()
		case "unpeek":
			ui.peek = ""
			return render()
		case "cfg-step": return room.hostConfig({ [d.key]: room.s.cfg[d.key] + +v })
		case "cfg-set": return room.hostConfig({ [d.key]: +v })
		case "start": return room.hostStart()
		case "pick":
			Sound.play("pick")
			return room.pick(d.a)
		case "ready": return room.ready()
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
			const [x, y] = centerOf(b)
			Sound.play("buy")
			burst(Profile.d.equip.fx === "simple" ? "pluie" : Profile.d.equip.fx, x, y)
			toast(`${COIN} <b>+${n} pièces</b> : à demain pour la suite de ta série !`)
			ui.modal = null
			return render()
		}
		case "fxprev": return burst(d.id, ...centerOf(b))
		case "buy": {
			const type = d.type
			const id = d.id
			const owned = Profile.owns(type, id)
			const price = Profile.priceOf(type, id)
			if (!owned && Profile.d.coins < price) {
				b.classList.remove("nope")
				void b.offsetWidth
				b.classList.add("nope")
				return toast(`Il te manque ${COIN}<b>${price - Profile.d.coins}</b> pièces. Joue encore un peu !`)
			}
			const [x, y] = centerOf(b)
			Profile.buy(type, id)
			Sound.play(owned ? "tap" : "buy")
			if (!owned) burst(type === "fx" ? id : Profile.d.equip.fx, x, y)
			return render()
		}
	}
})
document.addEventListener("keydown", (e) => {
	if (e.key !== "Escape") return
	if (ui.chatOpen) return toggleChat(false)
	if (ui.modal && !room && !queue) {
		ui.modal = null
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
		store.set("mb-name", ME.name)
		store.set("mb-name", ME.name, true)
	} else if (e.target.id === "code") {
		ui.code = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4)
	}
})
app.addEventListener("toggle", (e) => {
	if (e.target.matches?.("details.rules")) ui.rulesOpen = e.target.open
	if (e.target.matches?.('details[data-sum="prev"]')) ui.prevOpen = e.target.open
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

// A reload inside a room you had joined takes you straight back to it. An invitation link asks to join;
// otherwise the daily bonus, if any, greets you once per visit.
if (ui.code && store.get("mb-room", true) === ui.code) startOnline(ui.code, false)
else {
	if (ui.code) ui.modal = "invite"
	else if (Profile.daily().can && !store.get("mb-daily-shown", true)) {
		ui.modal = "daily"
		store.set("mb-daily-shown", "1", true)
	}
	render()
}
