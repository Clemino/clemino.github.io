// Dégaine, looks: hero portraits, card illustrations, role badges, dice, effects and sounds.
// Everything is drawn in SVG: thick ink outline, flat colours, one shadow per shape.
"use strict"

const INK = "#2a1710"
const ln = (w = 2) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`
function shade(hex, k) {
	const n = parseInt(hex.slice(1), 16)
	const f = (v) => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255))
	return "#" + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("")
}

/* ------------------------------------------------------------------ */
/* Heroes: one bust each, built from shared parts                      */
/* ------------------------------------------------------------------ */

const HEAD = "M50 22C63 22 72 32 72 46C72 60 62 70 50 70C38 70 28 60 28 46C28 32 37 22 50 22Z"
const FACE_SHADE = "M59 24C68 29 72 38 72 46C72 60 62 70 50 70C57 66 64 58 65 47C66 38 63 30 59 24Z"
const BODY = "M6 100C8 85 21 77 36 74H64C79 77 92 85 94 100Z"

const LOOK = {
	pepite: { skin: "#eab48c", cloth: "#b5432a", bg: "#f0b546" },
	lou: { skin: "#f3c9a4", cloth: "#3b6fb6", bg: "#f07c5a" },
	doc: { skin: "#c68b5f", cloth: "#f4efe4", bg: "#6cc3a0" },
	silex: { skin: "#dda07a", cloth: "#7a4a2a", bg: "#d9a441" },
	fortune: { skin: "#9b6650", cloth: "#8e2f6e", bg: "#a77de0" },
	vipere: { skin: "#d49a74", cloth: "#8a1f2c", bg: "#4fb39a" },
	nina: { skin: "#f2c39d", cloth: "#e2772e", bg: "#5aa9e6" },
	agathe: { skin: "#f3d2b8", cloth: "#262236", bg: "#9fc7e8" },
	luna: { skin: "#7d4c34", cloth: "#c22d4a", bg: "#f2a1b9" },
	tonnerre: { skin: "#8a573a", cloth: "#8a8f96", bg: "#e8804a" },
	corbeau: { skin: "#ddd2c6", cloth: "#1e1b24", bg: "#8b8fa6" },
	rouage: { skin: "#efc6a4", cloth: "#6e4a2e", bg: "#7fd0c9" },
}

// mood: "" | "happy" | "hurt" | "dead"
function eyesOf(id, mood) {
	if (mood === "dead") return `<path d="M37.5 44l6 6M43.5 44l-6 6M56.5 44l6 6M62.5 44l-6 6" ${ln(2.4)} fill="none"/>`
	if (mood === "hurt") return `<path d="M37.5 44.5l5.5 2.8-5.5 2.8M62.5 44.5l-5.5 2.8 5.5 2.8" ${ln(2.2)} fill="none"/>`
	if (mood === "happy") return `<path d="M37.5 48.5q3.2-4.5 6.4 0M56.1 48.5q3.2-4.5 6.4 0" ${ln(2.4)} fill="none"/>`
	const lid = { silex: 1, corbeau: 1, vipere: 0.5 }[id] || 0
	const lash = { fortune: 1, luna: 1, vipere: 1, lou: 0.5, nina: 0.5 }[id] || 0
	let out = `<ellipse cx="40.7" cy="47.2" rx="2.8" ry="3.5" fill="${INK}"/><ellipse cx="59.3" cy="47.2" rx="2.8" ry="3.5" fill="${INK}"/>
<circle cx="41.7" cy="46" r="1" fill="#fff"/><circle cx="60.3" cy="46" r="1" fill="#fff"/>`
	if (lid) out += `<path d="M37.2 ${46 - lid}q3.5-${1 + lid} 7 0M55.8 ${46 - lid}q3.5-${1 + lid} 7 0" fill="${LOOK[id].skin}" ${ln(1.8)}/>`
	if (lash) out += `<path d="M37.4 44.5l-2-1.6M44 44.5l1.6-1.8M56 44.5l-1.6-1.8M62.6 44.5l2-1.6" ${ln(1.5)} fill="none"/>`
	return out
}
function mouthOf(id, mood) {
	const lips = { luna: "#b3203a", vipere: "#b3203a", fortune: "#7a2d3e" }[id]
	if (mood === "dead") return `<path d="M43 62q2.3-2 4.5 0t4.5 0 4.5 0" ${ln(2)} fill="none"/>`
	if (mood === "hurt") return `<path d="M43 60.5h14v4.5H43z" fill="#fff" ${ln(1.8)}/><path d="M45.5 60.5v4.5M50 60.5v4.5M54.5 60.5v4.5" ${ln(1.2)}/>`
	if (mood === "happy") return `<path d="M42.5 59h15q-1 8-7.5 8t-7.5-8z" fill="#6b2418" ${ln(1.8)}/><path d="M44.5 64.6q5.5 2.6 11 0" fill="#e8796a"/>`
	const style = { pepite: "grin", silex: "flat", corbeau: "flat", vipere: "smirk", fortune: "smirk", tonnerre: "flat", lou: "smile", nina: "grin", luna: "smirk" }[id] || "smile"
	const stroke = lips ? `stroke="${lips}" stroke-width="2.6" stroke-linecap="round"` : ln(2)
	if (style === "flat") return `<path d="M44.5 61.5h11" ${stroke} fill="none"/>`
	if (style === "smirk") return `<path d="M44 61q6 3 12-2" ${stroke} fill="none"/>`
	if (style === "grin") return `<path d="M43.5 59.5h13q-1.5 5.5-6.5 5.5t-6.5-5.5z" fill="#fff" ${ln(1.8)}/>`
	return `<path d="M44 60.5q6 4.5 12 0" ${stroke} fill="none"/>`
}
const browsOf = (id, c = INK) => {
	const st = { silex: "angry", vipere: "arch", tonnerre: "thick", pepite: "bushy", corbeau: "sad", rouage: "bushy", luna: "arch", fortune: "arch", doc: "flat" }[id] || "soft"
	const w = st === "thick" || st === "bushy" ? 3.6 : 2.2
	const p = {
		angry: "M36 40.5l8 2.5M64 40.5l-8 2.5",
		arch: "M36 41.5q4-4 8-1M56 40.5q4-3 8 1",
		sad: "M36 42l8-2M64 42l-8-2",
		flat: "M36.5 41.5h7.5M56 41.5h7.5",
		thick: "M35.5 41l9 1M64.5 41l-9 1",
		bushy: "M35.5 41q4.5-3 9 0M55.5 41q4.5-3 9 0",
		soft: "M36.5 41.5q3.5-2 7 0M56 41.5q3.5-2 7 0",
	}[st]
	return `<path d="${p}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`
}

// The parts drawn behind the head, on the body, and over the head, for each hero.
const PARTS = {
	pepite: {
		body: `<path d="${BODY}" fill="#b5432a" ${ln()}/><path d="M22 82v18M78 82v18" stroke="#4a2c17" stroke-width="5"/><path d="M22 82v18M78 82v18" stroke="#6b4426" stroke-width="2.4"/><path d="M30 78l-4 22M44 75l-2 25M58 75l2 25M70 78l4 22" stroke="#8d2e1b" stroke-width="1.4" opacity=".7"/>`,
		front: `<path d="M29 50C29 63 35 81 50 89C65 81 71 63 71 50C67 58 61 60 57 58C53 56 47 56 43 58C39 60 33 58 29 50Z" fill="#f2f0ea" ${ln()}/>
<path d="M37.5 59C42 54.5 47 55.5 50 58C53 55.5 58 54.5 62.5 59C58 62.5 54 61.5 50 60.5C46 61.5 42 62.5 37.5 59Z" fill="#fbfaf6" ${ln(1.8)}/>
<ellipse cx="50" cy="53" rx="4.6" ry="3.8" fill="#e58b70" ${ln(1.8)}/>
<path d="M14 33C20 25 34 26 50 26C66 26 80 25 86 33C79 37 70 31 50 31C30 31 21 37 14 33Z" fill="#8a5a2b" ${ln()}/>
<path d="M33 28C32 15 40 10 50 10C60 10 68 15 67 28Z" fill="#9c6a35" ${ln()}/><path d="M33 25H67" stroke="#5e3a17" stroke-width="4"/>
<path d="M56 14l7 1-1 7-7-1z" fill="#c9a26a" ${ln(1.4)}/><path d="M57.5 16.5l3.5 3" ${ln(1)}/>`,
		brows: "#e8e6df",
	},
	lou: {
		back: `<path d="M31 46C25 58 26 72 31 86M69 46C75 58 74 72 69 86" stroke="${INK}" stroke-width="10.5" stroke-linecap="round" fill="none"/>
<path d="M31 46C25 58 26 72 31 86M69 46C75 58 74 72 69 86" stroke="#d4672a" stroke-width="7" stroke-linecap="round" stroke-dasharray="5 2" fill="none"/>`,
		body: `<path d="${BODY}" fill="#3b6fb6" ${ln()}/><path d="M37 74L50 92 63 74Z" fill="#f2b632" ${ln()}/><path d="M50 92l-4 6M50 92l4 6" ${ln(1.6)}/><circle cx="50" cy="81" r="3" fill="#f2b632" ${ln(1.4)}/>
<path d="M18 86h12M70 86h12" stroke="#2c5390" stroke-width="2"/>`,
		front: `<path d="M30 37C34 30 42 28 50 31C58 28 66 30 70 37C66 34 61 34 57 36C53 33 47 33 43 36C39 34 34 34 30 37Z" fill="#d4672a" ${ln(1.6)}/>
<g fill="#c75a2a" opacity=".55"><circle cx="37" cy="54" r=".9"/><circle cx="40" cy="56" r=".9"/><circle cx="35" cy="57" r=".9"/><circle cx="63" cy="54" r=".9"/><circle cx="60" cy="56" r=".9"/><circle cx="65" cy="57" r=".9"/></g>
<path d="M8 30C8 24 18 23 26 27C34 30 66 30 74 27C82 23 92 24 92 30C88 35 74 36 50 36C26 36 12 35 8 30Z" fill="#c8323a" ${ln()}/>
<path d="M30 29C29 17 33 8 42 7C46 6 47 10 50 10C53 10 54 6 58 7C67 8 71 17 70 29Z" fill="#d9434b" ${ln()}/><path d="M30.5 25H69.5" stroke="#f4efe4" stroke-width="3.5"/><path d="M30.5 25H69.5" stroke="#9c7a4a" stroke-width="1" stroke-dasharray="2 2"/>`,
	},
	doc: {
		back: `<path d="M29 40C29 30 36 25 41 25M71 40C71 30 64 25 59 25" stroke="${INK}" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M29 40C29 30 36 25 41 25M71 40C71 30 64 25 59 25" stroke="#9aa0a6" stroke-width="4" stroke-linecap="round" fill="none"/>`,
		body: `<path d="${BODY}" fill="#f4efe4" ${ln()}/><path d="M6 100C8 85 21 77 36 74L44 100ZM94 100C92 85 79 77 64 74L56 100Z" fill="#2b2a30" ${ln()}/>
<path d="M50 77l-8-4v8zM50 77l8-4v8z" fill="#2f7d5b" ${ln(1.6)}/><circle cx="50" cy="77" r="2" fill="#2f7d5b" ${ln(1.4)}/><circle cx="50" cy="88" r="1.4" fill="${INK}"/><circle cx="50" cy="95" r="1.4" fill="${INK}"/>`,
		front: `<circle cx="40.7" cy="47.5" r="6" fill="#cfeaf5" fill-opacity=".35" ${ln(1.8)}/><circle cx="59.3" cy="47.5" r="6" fill="#cfeaf5" fill-opacity=".35" ${ln(1.8)}/><path d="M46.7 47.5h6.6M34.7 46.5l-5.5-1.5M65.3 46.5l5.5-1.5" ${ln(1.6)}/>
<path d="M50 56.5C46 55 40 55 37 59C35 61.5 33 60 33.5 57.5M50 56.5C54 55 60 55 63 59C65 61.5 67 60 66.5 57.5" fill="none" stroke="#3a2516" stroke-width="3.2" stroke-linecap="round"/>
<path d="M24 31C30 27 70 27 76 31C70 35 30 35 24 31Z" fill="#26242b" ${ln()}/><path d="M31 30C31 15 40 10 50 10C60 10 69 15 69 30Z" fill="#33313a" ${ln()}/><path d="M31.5 26H68.5" stroke="#17161b" stroke-width="3"/><path d="M40 14q4-2 8-2" stroke="#fff" stroke-opacity=".25" stroke-width="2" fill="none"/>`,
	},
	silex: {
		body: `<path d="${BODY}" fill="#7a4a2a" ${ln()}/><path d="M30 76L38 100M70 76L62 100" stroke="#5a3519" stroke-width="2"/><path d="M36 74L50 86 64 74Z" fill="#b92f2f" ${ln()}/><path d="M33 74l-7-8 11 3zM67 74l7-8-11 3z" fill="#8a5631" ${ln(1.6)}/>`,
		front: `<g fill="#6b4a36" opacity=".45">${[[38, 63], [42, 65], [46, 66], [54, 66], [58, 65], [62, 63], [40, 67], [60, 67], [50, 67]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8"/>`).join("")}</g>
<path d="M63 52l4 6" stroke="#b86a52" stroke-width="1.8" stroke-linecap="round"/><path d="M55 61.5l9 1.5" stroke="#e6c48a" stroke-width="1.6" stroke-linecap="round"/>
<path d="M6 31C14 27 26 30 32 30H68C74 30 86 27 94 31C88 37 70 37 50 37C30 37 12 37 6 31Z" fill="#1f1c22" ${ln()}/>
<path d="M31 31C30 19 33 8 42 7C46 6 47 10 50 10C53 10 54 6 58 7C67 8 70 19 69 31Z" fill="#2b2830" ${ln()}/><path d="M31.5 27H68.5" stroke="#4a4652" stroke-width="3.5"/><circle cx="50" cy="27" r="2.6" fill="#d8dde3" ${ln(1.2)}/>`,
	},
	fortune: {
		back: `<path d="M27 40C20 50 21 66 26 76C30 72 32 62 31 52ZM73 40C80 50 79 66 74 76C70 72 68 62 69 52Z" fill="#1a1220" ${ln()}/>`,
		body: `<path d="${BODY}" fill="#8e2f6e" ${ln()}/><path d="M14 86C26 80 38 84 50 92C62 84 74 80 86 86" stroke="#e5b53a" stroke-width="3" fill="none"/><path d="M36 74L50 92 64 74" fill="#6a1f52" ${ln(1.6)}/><circle cx="50" cy="83" r="3.4" fill="#7fd6e8" ${ln(1.4)}/>`,
		front: `<path d="M26 42C24 22 37 13 50 13C63 13 76 22 74 42C67 33 59 30 50 30C41 30 33 33 26 42Z" fill="#6b3fa0" ${ln()}/>
<path d="M28 36C35 30 42 28 50 28C58 28 65 30 72 36" stroke="#e5b53a" stroke-width="2" fill="none"/>
<g fill="#f2c94c" ${ln(1)}>${[30, 36, 43, 50, 57, 64, 70].map((x, i) => `<circle cx="${x}" cy="${[37, 33, 31, 30.5, 31, 33, 37][i]}" r="2.1"/>`).join("")}</g>
<path d="M70 22c6-2 10 2 8 7-3-3-6-3-8-1z" fill="#57308a" ${ln(1.6)}/>
<circle cx="27" cy="58" r="4.2" fill="none" stroke="#e5b53a" stroke-width="2.4"/><circle cx="73" cy="58" r="4.2" fill="none" stroke="#e5b53a" stroke-width="2.4"/>`,
	},
	vipere: {
		back: `<path d="M28 38C22 52 20 70 22 84C30 82 33 70 32 56ZM72 38C78 52 80 70 78 84C70 82 67 70 68 56Z" fill="#141014" ${ln()}/>`,
		body: `<path d="${BODY}" fill="#f4efe4" ${ln()}/><path d="M6 100C8 85 21 77 36 74L42 100ZM94 100C92 85 79 77 64 74L58 100Z" fill="#8a1f2c" ${ln()}/>
<path d="M46 82c4-3 8 0 6 3s-6 2-4 5 6 1 6 1" stroke="#c9ced6" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="56" cy="91" r="1.2" fill="#c9ced6"/>`,
		front: `<path d="M30 36C34 30 42 28 46 30L40 40C36 38 32 38 30 36Z" fill="#141014" ${ln(1.4)}/><circle cx="62" cy="56" r="1.1" fill="${INK}"/>
<path d="M8 31H92C90 35 70 36 50 36C30 36 10 35 8 31Z" fill="#17141a" ${ln()}/><path d="M33 31L35 15H65L67 31Z" fill="#221e26" ${ln()}/><path d="M34 27H66" stroke="#c9ced6" stroke-width="2.6"/><path d="M34 27H66" stroke="#8b929c" stroke-width="2.6" stroke-dasharray="1.5 3"/>`,
	},
	nina: {
		back: `<path d="M64 30C78 26 88 34 86 48C84 42 80 40 76 41C80 46 80 54 76 58C74 50 70 44 66 42Z" fill="#f0c24a" ${ln()}/>`,
		body: `<path d="${BODY}" fill="#e2772e" ${ln()}/><path d="M36 74C40 80 60 80 64 74L70 76C64 86 36 86 30 76Z" fill="#f6d55c" ${ln(1.6)}/><path d="M66 80C76 82 84 90 86 98L78 96C78 90 72 86 66 84Z" fill="#f6d55c" ${ln(1.6)}/><path d="M24 88h10M66 92h8" stroke="#b9561c" stroke-width="2"/>`,
		front: `<path d="M29 40C28 27 38 20 50 20C62 20 72 27 71 40C66 34 60 31 50 31C40 31 34 34 29 40Z" fill="#f0c24a" ${ln(1.8)}/><path d="M40 30q6-4 12-2M54 29q5-2 9 1" stroke="#c9952a" stroke-width="1.4" fill="none"/>
<path d="M27 33C36 27 64 27 73 33" stroke="#5a3a22" stroke-width="5" fill="none"/>
<circle cx="40" cy="30" r="6.2" fill="#46b3a8" ${ln(2)}/><circle cx="60" cy="30" r="6.2" fill="#46b3a8" ${ln(2)}/><circle cx="40" cy="30" r="3.6" fill="#8ce0d6"/><circle cx="60" cy="30" r="3.6" fill="#8ce0d6"/><path d="M38 28l2.5-1.5M58 28l2.5-1.5" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`,
	},
	agathe: {
		back: `<path d="M21 40C21 18 34 10 50 10C66 10 79 18 79 40L86 96H14Z" fill="#262236" ${ln()}/>`,
		body: `<path d="${BODY}" fill="#262236" ${ln()}/><path d="M34 70C38 80 62 80 66 70L68 78C62 88 38 88 32 78Z" fill="#f6f3ec" ${ln(1.6)}/><path d="M50 84v11M45.5 88.5h9" stroke="#e5b53a" stroke-width="2.6" stroke-linecap="round"/>`,
		front: `<path d="M28 40C28 24 38 17 50 17C62 17 72 24 72 40C67 31 60 28 50 28C40 28 33 31 28 40Z" fill="#f6f3ec" ${ln(1.8)}/><path d="M24 40C24 22 35 13 50 13C65 13 76 22 76 40" stroke="${INK}" stroke-width="2" fill="none"/>
<circle cx="35.5" cy="55" r="3.6" fill="#f08a8a" opacity=".45"/><circle cx="64.5" cy="55" r="3.6" fill="#f08a8a" opacity=".45"/>`,
	},
	luna: {
		back: `<path d="M30 34C24 20 34 8 50 9C66 8 76 20 70 34C66 26 58 24 50 24C42 24 34 26 30 34Z" fill="#23140e" ${ln()}/><circle cx="50" cy="12" r="9" fill="#23140e" ${ln()}/>
<path d="M60 12C66 2 78 0 84 4C78 6 72 10 66 18Z" fill="#e2384d" ${ln(1.6)}/><path d="M62 13l15-8" stroke="#a51f33" stroke-width="1.2"/>`,
		body: `<path d="M6 100C8 85 21 77 36 74H64C79 77 92 85 94 100Z" fill="#7d4c34" ${ln()}/><path d="M10 100C12 92 22 86 34 86C42 90 58 90 66 86C78 86 88 92 90 100Z" fill="#c22d4a" ${ln()}/>
<path d="M14 92C24 88 34 90 40 92M60 92C66 90 76 88 86 92" stroke="#1a1014" stroke-width="2.4" stroke-dasharray="2 2" fill="none"/><circle cx="50" cy="80" r="2.6" fill="#f6efe2" ${ln(1.2)}/>`,
		front: `<path d="M30 40C32 30 40 26 50 26C42 30 36 34 33 42Z" fill="#23140e" ${ln(1.4)}/><circle cx="62.5" cy="55.5" r="1.1" fill="${INK}"/>
<circle cx="28" cy="57" r="2.6" fill="#f6efe2" ${ln(1.2)}/><circle cx="72" cy="57" r="2.6" fill="#f6efe2" ${ln(1.2)}/>`,
	},
	tonnerre: {
		body: `<path d="M2 100C4 82 18 74 34 72H66C82 74 96 82 98 100Z" fill="#8a8f96" ${ln()}/><path d="M26 100V84C26 80 32 78 36 80L50 86 64 80C68 78 74 80 74 84V100Z" fill="#6b4428" ${ln()}/><path d="M36 80L30 72M64 80L70 72" stroke="#4a2c17" stroke-width="3.5"/>`,
		front: `<path d="M40 27q6-3 12-2" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round" fill="none"/>
<path d="M29 48C28 66 37 84 50 86C63 84 72 66 71 48C66 56 60 58 56 57C52 59 48 59 44 57C40 58 34 56 29 48Z" fill="#1f1510" ${ln()}/><path d="M43 61q7 4 14 0" stroke="#f4efe4" stroke-width="0" fill="none"/>
<path d="M44 60.5h12" stroke="#7a2a1a" stroke-width="2.4" stroke-linecap="round"/><circle cx="71.5" cy="55" r="2.6" fill="none" stroke="#e5b53a" stroke-width="2"/>`,
		brows: "#1f1510",
	},
	corbeau: {
		body: `<path d="${BODY}" fill="#1e1b24" ${ln()}/><path d="M38 74L50 96 62 74Z" fill="#f4efe4" ${ln(1.6)}/><path d="M50 78v16" stroke="${INK}" stroke-width="2"/><path d="M50 78l-4 4M50 78l4 4" ${ln(1.4)}/>`,
		front: `<path d="M36 58C36 64 40 66 40 66M64 58C64 64 60 66 60 66" stroke="#b5a796" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M44 58.5q-4 0-6 2.5M56 58.5q4 0 6 2.5" ${ln(1.6)} fill="none"/>
<path d="M22 30C32 27 68 27 78 30C70 34 30 34 22 30Z" fill="#141218" ${ln()}/><path d="M33 29L35 0H65L67 29Z" fill="#1d1a22" ${ln()}/><path d="M34 23H66" stroke="#55505e" stroke-width="3.5"/>
<path d="M66 6C72 2 80 4 82 10C78 9 76 10 74 12L80 16C74 17 69 14 67 10Z" fill="#141218" ${ln(1.6)}/><circle cx="74" cy="7.5" r="1" fill="#f2c94c"/><path d="M82 9l5 1-5 2z" fill="#e5b53a" ${ln(1)}/>`,
	},
	rouage: {
		back: `<path d="M30 30C20 26 16 34 20 40C14 42 16 52 24 50C20 56 26 62 30 56ZM70 30C80 26 84 34 80 40C86 42 84 52 76 50C80 56 74 62 70 56Z" fill="#eceae4" ${ln()}/>`,
		body: `<path d="${BODY}" fill="#e9e1cf" ${ln()}/><path d="M6 100C8 85 21 77 36 74L44 100ZM94 100C92 85 79 77 64 74L56 100Z" fill="#6e4a2e" ${ln()}/>
<g transform="translate(70 88)"><circle r="6" fill="#d39b3a" ${ln(1.4)}/><circle r="2.2" fill="#6e4a2e"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="-1.4" y="-8.6" width="2.8" height="3" fill="#d39b3a" transform="rotate(${a})"/>`).join("")}</g>`,
		front: `<path d="M32 30C36 22 44 20 50 22C56 20 64 22 68 30C60 26 56 30 50 27C44 30 40 26 32 30Z" fill="#eceae4" ${ln(1.6)}/>
<path d="M27 46H73" stroke="#5a3a22" stroke-width="4"/>
<circle cx="40.5" cy="47" r="8" fill="#c9952a" ${ln(2)}/><circle cx="59.5" cy="47" r="8" fill="#c9952a" ${ln(2)}/><circle cx="40.5" cy="47" r="5.4" fill="#2c4b55"/><circle cx="59.5" cy="47" r="5.4" fill="#2c4b55"/>
<path d="M37.5 45l3-2.5M56.5 45l3-2.5" stroke="#9ee7f0" stroke-width="2" stroke-linecap="round"/>
<path d="M50 57C46 54 40 55 38 59C37 62 40 63 41 61M50 57C54 54 60 55 62 59C63 62 60 63 59 61" fill="none" stroke="#dcd8cf" stroke-width="3.2" stroke-linecap="round"/>`,
		eyes: false,
	},
}

function heroSVG(id, mood = "") {
	const L = LOOK[id] || LOOK.pepite
	const P = PARTS[id] || PARTS.pepite
	const dk = shade(L.skin, -0.22)
	return `<svg class="hero-svg" viewBox="0 0 100 100" aria-hidden="true">
${P.back || ""}${P.body}
<path d="M41 58V75Q50 80 59 75V58Z" fill="${L.skin}" ${ln()}/><path d="M41.5 63Q50 69 58.5 63V59H41.5Z" fill="${dk}" opacity=".6"/>
<ellipse cx="28.5" cy="49" rx="4" ry="5.5" fill="${L.skin}" ${ln()}/><ellipse cx="71.5" cy="49" rx="4" ry="5.5" fill="${L.skin}" ${ln()}/>
<path d="${HEAD}" fill="${L.skin}" ${ln()}/><path d="${FACE_SHADE}" fill="${dk}" opacity=".45"/>
${P.eyes === false ? (mood === "dead" || mood === "hurt" || mood === "happy" ? eyesOf(id, mood) : "") : eyesOf(id, mood)}${browsOf(id, P.brows)}
${id === "pepite" || id === "rouage" ? "" : `<path d="M50.5 49q-3 6 .5 7.5" stroke="${dk}" stroke-width="2" fill="none" stroke-linecap="round"/>`}
${mouthOf(id, mood)}${P.front || ""}
</svg>`
}
// A portrait in its round frame, with the hero's colour behind.
const heroBadge = (id, mood = "") => `<span class="portrait" style="--hb:${(LOOK[id] || LOOK.pepite).bg}">${heroSVG(id, mood)}</span>`

/* ------------------------------------------------------------------ */
/* Cards: one illustration per type                                    */
/* ------------------------------------------------------------------ */

const REVOLVER = (x, y, s = 1, r = 0, c = "#8f99a6") => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
<path d="M-26 -6H8L12 -10H16V2H-6L-8 4H-12L-14 -2H-26Z" fill="${c}" ${ln()}/><rect x="-12" y="-9" width="14" height="10" rx="3" fill="${shade(c, -0.2)}" ${ln()}/>
<path d="M-6 2L-4 18C-4 22 6 22 8 18L6 2Z" fill="#8a5631" ${ln()}/><path d="M-12 4C-12 9 -6 9 -6 4" fill="none" ${ln(1.8)}/><path d="M12 -10L16 -14" ${ln(2.4)}/></g>`
const RIFLE = (y, len = 1, c = "#8f99a6", scope = false) => `<g transform="translate(50 ${y})">
<path d="M${-44 * len} -3H22V3H${-44 * len}Z" fill="${c}" ${ln()}/><path d="M14 -4H28C34 -4 40 0 44 6L40 12C34 8 28 7 20 7H8Z" fill="#8a5631" ${ln()}/>
<path d="M0 3L-2 10H4L6 3Z" fill="${shade(c, -0.2)}" ${ln(1.6)}/><path d="M-10 3C-10 8 -4 8 -4 3" fill="none" ${ln(1.6)}/>
${scope ? `<rect x="-14" y="-12" width="26" height="6" rx="3" fill="#33313a" ${ln(1.6)}/><path d="M-8 -6v3M6 -6v3" ${ln(1.6)}/>` : ""}</g>`
const ART = {
	tir: `<circle cx="78" cy="34" r="16" fill="#ffd25a" opacity=".55"/><path d="M70 34l18-12-6 13 14 2-14 6 6 12-18-11z" fill="#ffe27a" ${ln(1.6)}/>${REVOLVER(46, 38, 1.2)}`,
	esquive: `<path d="M8 24h34M14 34h28M8 44h30" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><path d="M60 12c10 0 16 8 16 18 0 4-1 7-3 10H47c-2-3-3-6-3-10 0-10 6-18 16-18z" fill="#9c6a35" ${ln()}/>
<path d="M30 42c10-4 50-4 60 0-6 6-54 6-60 0z" fill="#8a5a2b" ${ln()}/><circle cx="62" cy="24" r="3.4" fill="#2a1710"/><path d="M40 22l18 2" stroke="#ffd25a" stroke-width="3" stroke-linecap="round"/>`,
	gourde: `<path d="M50 8v8" stroke="#6b4426" stroke-width="5"/><rect x="44" y="6" width="12" height="7" rx="2" fill="#4a2c17" ${ln(1.6)}/><circle cx="50" cy="38" r="22" fill="#7c8b5a" ${ln()}/><circle cx="50" cy="38" r="15" fill="none" stroke="#5b6a3e" stroke-width="3"/>
<path d="M28 34C20 30 18 20 24 10M72 34C80 30 82 20 76 10" stroke="#8a5631" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M41 30q4-6 10-6" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>`,
	oasis: `<ellipse cx="50" cy="56" rx="34" ry="8" fill="#4fb3d9" ${ln()}/><path d="M44 54c4-14 4-28 2-40" stroke="#8a5631" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M46 14c-10-4-22 0-26 8 10-4 18-2 26-8zM46 14c8-8 20-8 28-2-10 0-18 0-28 2zM46 14c-4 10-2 18 4 24 0-8-2-16-4-24zM46 14c10 2 18 10 18 18-6-8-12-12-18-18z" fill="#4c9a4c" ${ln(1.6)}/>`,
	sacoche: `<path d="M20 22h60v30c0 6-4 10-10 10H30c-6 0-10-4-10-10z" fill="#9c5f2f" ${ln()}/><path d="M18 22c0-8 8-12 32-12s32 4 32 12v10H18z" fill="#b8763e" ${ln()}/>
<rect x="44" y="28" width="12" height="10" rx="2" fill="#e5b53a" ${ln(1.6)}/><path d="M26 44h48" stroke="#7a4520" stroke-width="2" stroke-dasharray="3 3"/>`,
	filon: `<path d="M10 52c10 6 70 6 80 0l-8-10H18z" fill="#6b6f78" ${ln()}/>${[[32, 36, 10], [50, 30, 12], [68, 36, 9], [42, 42, 8], [60, 44, 8]]
		.map(([x, y, r]) => `<path d="M${x - r} ${y}l${r * 0.6} -${r * 0.9} ${r * 0.9} ${r * 0.1} ${r * 0.5} ${r * 0.8} -${r * 0.7} ${r * 0.7}H${x - r * 0.5}z" fill="#f2c94c" ${ln(1.6)}/>`)
		.join("")}<path d="M46 20l3-6 3 6-3 2z" fill="#fff6c9"/>`,
	lasso: `<ellipse cx="46" cy="34" rx="28" ry="16" fill="none" stroke="${INK}" stroke-width="7"/><ellipse cx="46" cy="34" rx="28" ry="16" fill="none" stroke="#d9a75e" stroke-width="4" stroke-dasharray="6 2"/>
<path d="M72 40c6 6 10 12 16 18" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M72 40c6 6 10 12 16 18" stroke="#d9a75e" stroke-width="4" stroke-linecap="round"/>`,
	desarmer: `${REVOLVER(58, 26, 0.9, -35)}<path d="M18 50c6-8 14-10 20-6l-4 10c-4-2-10 0-12 2z" fill="#eab48c" ${ln()}/><path d="M28 18l6 6M20 26l8 2M36 12l2 8" stroke="#ffd25a" stroke-width="3" stroke-linecap="round"/>`,
	mouchard: `<circle cx="42" cy="32" r="18" fill="#dff3f7" ${ln(2.4)}/><circle cx="42" cy="32" r="13" fill="none" stroke="#9cc3cc" stroke-width="2"/><path d="M55 45l18 16" stroke="#6b4426" stroke-width="8" stroke-linecap="round"/><path d="M55 45l18 16" stroke="${INK}" stroke-width="2"/>
<path d="M32 32q10-10 20 0-10 10-20 0z" fill="#fff" ${ln(1.6)}/><circle cx="42" cy="32" r="3.6" fill="${INK}"/>`,
	duel: `${REVOLVER(34, 34, 0.9, -28)}${REVOLVER(66, 34, 0.9, 208, "#c9a26a")}<circle cx="50" cy="20" r="6" fill="#ffd25a" ${ln(1.6)}/>`,
	rafale: `${[14, 30, 46].map((y, i) => `<g transform="translate(${18 + i * 6} ${y})"><path d="M0 0h30" stroke="#ffd25a" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M30 -4h12c5 0 8 2 8 4s-3 4-8 4H30z" fill="#d9a441" ${ln(1.6)}/></g>`).join("")}`,
	bisons: `<path d="M22 30c-8-8-6-18 2-22-2 8 2 12 8 14zM78 30c8-8 6-18-2-22 2 8-2 12-8 14z" fill="#efe6d4" ${ln(1.6)}/><path d="M24 26c0-14 12-20 26-20s26 6 26 20c0 8-4 12-6 18-2 10-10 16-20 16S32 54 30 44c-2-6-6-10-6-18z" fill="#6b4426" ${ln()}/>
<path d="M24 22c6-10 16-14 26-14s20 4 26 14c-8-4-14-4-26-4s-18 0-26 4z" fill="#4a2c17"/><ellipse cx="50" cy="48" rx="11" ry="8" fill="#8a5a3c" ${ln(1.6)}/><circle cx="46" cy="48" r="1.6" fill="${INK}"/><circle cx="54" cy="48" r="1.6" fill="${INK}"/>
<circle cx="38" cy="32" r="2.6" fill="${INK}"/><circle cx="62" cy="32" r="2.6" fill="${INK}"/><path d="M6 60l8-4M90 60l-8-4" stroke="#d9b98a" stroke-width="3" stroke-linecap="round"/>`,
	cheval: `<path d="M30 60c-2-14 2-26 10-34l-4-12 10 8c14-2 26 6 30 18 2 6 0 10-6 10-4 0-6-4-10-4-4 6-6 12-4 14z" fill="#9c5f2f" ${ln()}/>
<path d="M40 26c-6 4-10 14-10 22M44 22c-6 2-12 8-14 14" stroke="#3a2412" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="58" cy="32" r="2.4" fill="${INK}"/><circle cx="74" cy="42" r="1.4" fill="${INK}"/>`,
	lunette: `<g transform="rotate(-18 50 34)"><rect x="12" y="28" width="30" height="12" rx="2" fill="#c9952a" ${ln()}/><rect x="40" y="26" width="24" height="16" rx="2" fill="#8a5631" ${ln()}/><rect x="62" y="23" width="22" height="22" rx="3" fill="#c9952a" ${ln()}/>
<ellipse cx="84" cy="34" rx="3" ry="10" fill="#9ee7f0" ${ln(1.6)}/><path d="M20 28v12M50 26v16" stroke="#6b4426" stroke-width="1.6"/></g>`,
	gilet: `<path d="M26 8h14c2 6 6 10 10 10s8-4 10-10h14l10 12-6 8v30c0 4-4 6-8 6H54V30h-8v34H30c-4 0-8-2-8-6V28l-6-8z" fill="#9c5f2f" ${ln()}/>
<path d="M50 18v46" stroke="${INK}" stroke-width="2"/><circle cx="56" cy="36" r="1.8" fill="#e5b53a" ${ln(1)}/><circle cx="56" cy="46" r="1.8" fill="#e5b53a" ${ln(1)}/><path d="M30 44h12M60 44h12" stroke="#7a4520" stroke-width="2" stroke-dasharray="2 2"/>`,
	menottes: `<circle cx="32" cy="38" r="14" fill="none" stroke="${INK}" stroke-width="8"/><circle cx="32" cy="38" r="14" fill="none" stroke="#aab3bf" stroke-width="5"/><circle cx="68" cy="38" r="14" fill="none" stroke="${INK}" stroke-width="8"/><circle cx="68" cy="38" r="14" fill="none" stroke="#aab3bf" stroke-width="5"/>
<path d="M44 30q6-6 12 0" stroke="${INK}" stroke-width="6" fill="none"/><path d="M44 30q6-6 12 0" stroke="#aab3bf" stroke-width="3" fill="none"/>`,
	dynamite: `${[34, 50, 66].map((x) => `<rect x="${x - 7}" y="22" width="14" height="40" rx="3" fill="#d6423a" ${ln()}/><path d="M${x - 7} 30h14M${x - 7} 54h14" stroke="#9c2a24" stroke-width="2"/>`).join("")}<rect x="24" y="38" width="52" height="7" fill="#e9d6a8" ${ln(1.6)}/>
<path d="M50 22c0-8 6-12 14-12" stroke="${INK}" stroke-width="2.4" fill="none"/><path d="M64 10l4-6 2 6 6-2-4 6 6 2-6 2" fill="#ffd25a" ${ln(1.4)}/>`,
	jumeaux: `${REVOLVER(34, 30, 0.85, 20)}${REVOLVER(66, 30, 0.85, 160, "#c9a26a")}`,
	carabine: RIFLE(34, 0.7),
	fusil: RIFLE(34, 0.9, "#7d8794"),
	long: RIFLE(34, 1, "#6f7986", true),
}
const cardArt = (t) => `<svg class="art" viewBox="0 0 100 70" aria-hidden="true">${ART[t] || ""}</svg>`

/* ------------------------------------------------------------------ */
/* Roles, icons, dice                                                  */
/* ------------------------------------------------------------------ */

const STAR = (cx, cy, r, ri) => {
	const pts = []
	for (let i = 0; i < 10; i++) {
		const a = (Math.PI / 5) * i - Math.PI / 2
		const rr = i % 2 ? ri : r
		pts.push((cx + Math.cos(a) * rr).toFixed(1) + " " + (cy + Math.sin(a) * rr).toFixed(1))
	}
	return "M" + pts.join("L") + "Z"
}
const ROLE_ART = {
	marshal: `<circle cx="20" cy="20" r="17" fill="#f2c94c" ${ln(2)}/><circle cx="20" cy="20" r="12.5" fill="none" stroke="#b8860b" stroke-width="1.6"/><path d="${STAR(20, 20.6, 10, 4.2)}" fill="#fff1b8" ${ln(1.6)}/>`,
	fidele: `<path d="M20 3l14 5v10c0 9-6 15-14 19C12 33 6 27 6 18V8z" fill="#2ec4b6" ${ln(2)}/><path d="${STAR(20, 18.5, 7.5, 3.2)}" fill="#e9fffb" ${ln(1.4)}/>`,
	bandit: `<path d="M5 13c8-5 22-5 30 0l-2 9C27 30 13 30 7 22z" fill="#d6423a" ${ln(2)}/><path d="M7 22l13 15 13-15" fill="#d6423a" ${ln(2)}/><ellipse cx="14" cy="16" rx="3.4" ry="2.4" fill="${INK}"/><ellipse cx="26" cy="16" rx="3.4" ry="2.4" fill="${INK}"/><circle cx="14" cy="27" r="1.4" fill="#fff" opacity=".7"/><circle cx="24" cy="30" r="1.4" fill="#fff" opacity=".7"/>`,
	etranger: `<circle cx="20" cy="20" r="17" fill="#3b2a63" ${ln(2)}/><path d="M24 7a13 13 0 1 0 9 20A11 11 0 1 1 24 7z" fill="#e8dcff" ${ln(1.4)}/><path d="${STAR(11, 12, 3.4, 1.4)}" fill="#f2c94c"/>`,
	unknown: `<circle cx="20" cy="20" r="17" fill="#4a3a2c" ${ln(2)}/><text x="20" y="27" text-anchor="middle" font-family="Lilita One,system-ui" font-size="20" fill="#f4e4c2">?</text>`,
}
const roleBadge = (r, cls = "") => `<svg class="role-b ${cls}" viewBox="0 0 40 40" aria-hidden="true">${ROLE_ART[r] || ROLE_ART.unknown}</svg>`

const PIPS = { 1: [[50, 50]], 2: [[30, 30], [70, 70]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[30, 26], [70, 26], [30, 50], [70, 50], [30, 74], [70, 74]] }
const diceSVG = (v) => `<svg class="die" viewBox="0 0 100 100" aria-hidden="true"><rect x="6" y="6" width="88" height="88" rx="20" fill="#fbf4e4" ${ln(4)}/><rect x="6" y="6" width="88" height="88" rx="20" fill="none" stroke="#fff" stroke-width="3" transform="translate(-2 -3)" opacity=".6"/>
${(PIPS[v] || PIPS[1]).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${v === 1 ? "#d6423a" : INK}"/>`).join("")}</svg>`

const HEART = (full = true) => `<svg class="hp-i ${full ? "" : "lost"}" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20.5C5 15.5 1.5 11.6 1.5 7.4 1.5 4.2 4 1.7 7 1.7c2 0 3.8 1.1 5 2.8 1.2-1.7 3-2.8 5-2.8 3 0 5.5 2.5 5.5 5.7 0 4.2-3.5 8.1-10.5 13.1z"/></svg>`

// The back of a card, in the owner's design.
function backSVG(id) {
	const B = {
		bordeaux: ["#7d1f2c", "#5a1420", "#e5b53a"],
		turquoise: ["#1f8f87", "#13625c", "#f4e4c2"],
		cuir: ["#9c5f2f", "#6b3d1b", "#f2c94c"],
		cactus: ["#3f8a4c", "#2b6236", "#f6d55c"],
		nuit: ["#24204a", "#141233", "#e8dcff"],
		flammes: ["#d6423a", "#7a1a12", "#ffd25a"],
		or: ["#e5b53a", "#a87a06", "#fff6c9"],
	}[id] || ["#7d1f2c", "#5a1420", "#e5b53a"]
	const motif = {
		cactus: `<path d="M30 70V40c0-6 8-6 8 0v30M38 52h6c4 0 4-8 0-8M30 56h-6c-4 0-4-8 0-8" stroke="${B[2]}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
		nuit: `<path d="M38 34a14 14 0 1 0 10 22A12 12 0 1 1 38 34z" fill="${B[2]}"/><circle cx="22" cy="28" r="1.6" fill="${B[2]}"/><circle cx="48" cy="80" r="1.4" fill="${B[2]}"/><circle cx="18" cy="74" r="1.2" fill="${B[2]}"/>`,
		flammes: `<path d="M32 76c-12 0-16-14-8-24 0 8 6 8 6 2 0-10 6-16 14-20-4 10 6 14 6 26 0 10-8 16-18 16z" fill="${B[2]}" opacity=".9"/>`,
	}[id] || `<path d="${STAR(32, 52, 15, 6.5)}" fill="${B[2]}" ${ln(1.4)}/><circle cx="32" cy="52" r="21" fill="none" stroke="${B[2]}" stroke-width="2" stroke-dasharray="3 3"/>`
	return `<svg class="back-svg" viewBox="0 0 64 100" preserveAspectRatio="none" aria-hidden="true"><rect width="64" height="100" rx="8" fill="${B[0]}"/><path d="M0 0h64v100H0z" fill="url(#none)"/>
<rect x="4" y="4" width="56" height="92" rx="6" fill="none" stroke="${B[2]}" stroke-width="1.6"/><path d="M8 12h48M8 88h48" stroke="${B[1]}" stroke-width="5"/>${motif}</svg>`
}

/* ------------------------------------------------------------------ */
/* Effects on a layer over the page                                    */
/* ------------------------------------------------------------------ */

const reduceMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches
const fxLayer = () => document.getElementById("fx")
function centerOf(el) {
	const r = el.getBoundingClientRect()
	return [r.left + r.width / 2, r.top + r.height / 2]
}
function fxEl(cls, x, y, vars = {}, html = "", ms = 1400) {
	const layer = fxLayer()
	if (!layer) return null
	const el = document.createElement("div")
	el.className = "fx " + cls
	el.style.left = x + "px"
	el.style.top = y + "px"
	for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v)
	el.innerHTML = html
	layer.append(el)
	setTimeout(() => el.remove(), ms)
	return el
}
const TRAILS = {
	poudre: ["#fff3b0", "#ffb13b"],
	braise: ["#ffd0a0", "#ff4b2b"],
	givre: ["#e6fbff", "#38c6f4"],
	foudre: ["#f2e6ff", "#a35cff"],
	or: ["#fff6c9", "#e5b53a"],
	arc: ["#ffffff", "#ff5fa2"],
}
// A bullet from one seat to another: muzzle flash, tracer, impact.
function shotFx(from, to, fx = "poudre", miss = false) {
	if (!from || !to) return
	const [x1, y1] = centerOf(from)
	let [x2, y2] = centerOf(to)
	if (miss) [x2, y2] = [x2 + (x2 > x1 ? 40 : -40), y2 - 30]
	const [c1, c2] = TRAILS[fx] || TRAILS.poudre
	const len = Math.hypot(x2 - x1, y2 - y1)
	const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
	fxEl("flash", x1, y1, { "--c": c2 }, "", 500)
	if (reduceMotion()) return
	fxEl(`tracer ${fx === "arc" ? "rainbow" : ""} ${fx === "foudre" ? "zap" : ""}`, x1, y1, { "--len": len + "px", "--ang": ang + "deg", "--c1": c1, "--c2": c2 }, "", 700)
	if (!miss) setTimeout(() => fxEl("impact", x2, y2, { "--c": c2 }, "", 600), 160)
}
function floatText(el, text, cls) {
	if (!el) return
	const [x, y] = centerOf(el)
	fxEl("float " + cls, x, y - 10, {}, text, 1500)
}
function shake(el, strong = false) {
	if (!el || reduceMotion()) return
	el.classList.remove("shake", "shake-hard")
	void el.offsetWidth
	el.classList.add(strong ? "shake-hard" : "shake")
	setTimeout(() => el.classList.remove("shake", "shake-hard"), 600)
}
function burst(x, y, colors = ["#ffd25a", "#ff7a1a", "#fff3b0"], n = 14, spread = 70) {
	if (reduceMotion()) return
	for (let i = 0; i < n; i++) {
		const a = Math.random() * Math.PI * 2
		const d = spread * (0.5 + Math.random() * 0.6)
		fxEl("spark", x, y, { "--dx": Math.cos(a) * d + "px", "--dy": Math.sin(a) * d + "px", "--c": pickOne(colors), "--s": 0.6 + Math.random() * 0.8 }, "", 900)
	}
}
function confetti() {
	if (reduceMotion()) return
	const w = innerWidth
	for (let i = 0; i < 70; i++) {
		fxEl("confetti", Math.random() * w, -20, { "--dx": (Math.random() - 0.5) * 160 + "px", "--dy": innerHeight * (0.7 + Math.random() * 0.4) + "px", "--r": (Math.random() - 0.5) * 1080 + "deg", "--c": pickOne(["#ffd25a", "#ff7a1a", "#2ec4b6", "#d6423a", "#a77de0", "#fff3b0"]), "--d": Math.random() * 0.6 + "s" }, "", 3200)
	}
}

/* ------------------------------------------------------------------ */
/* Sounds, made on the fly: no file to download                         */
/* ------------------------------------------------------------------ */

const Sound = {
	on: store.get("dg-sound") !== "0",
	ctx: null,
	toggle() {
		this.on = !this.on
		store.set("dg-sound", this.on ? "1" : "0")
		if (this.on) this.play("tap")
	},
	tone(freq, start, dur, type = "sine", vol = 0.12, to = null) {
		const ctx = this.ctx
		const o = ctx.createOscillator()
		const g = ctx.createGain()
		o.type = type
		o.frequency.setValueAtTime(freq, ctx.currentTime + start)
		if (to) o.frequency.exponentialRampToValueAtTime(to, ctx.currentTime + start + dur)
		g.gain.setValueAtTime(0.0001, ctx.currentTime + start)
		g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + start + 0.01)
		g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur)
		o.connect(g).connect(ctx.destination)
		o.start(ctx.currentTime + start)
		o.stop(ctx.currentTime + start + dur + 0.05)
	},
	noise(start, dur, vol = 0.2, freq = 700, to = null, type = "lowpass") {
		const ctx = this.ctx
		const buf = ctx.createBuffer(1, Math.max(1, ctx.sampleRate * dur), ctx.sampleRate)
		const data = buf.getChannelData(0)
		for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2
		const src = ctx.createBufferSource()
		const f = ctx.createBiquadFilter()
		const g = ctx.createGain()
		f.type = type
		f.frequency.setValueAtTime(freq, ctx.currentTime + start)
		if (to) f.frequency.exponentialRampToValueAtTime(to, ctx.currentTime + start + dur)
		g.gain.value = vol
		src.buffer = buf
		src.connect(f).connect(g).connect(ctx.destination)
		src.start(ctx.currentTime + start)
	},
	play(kind) {
		if (!this.on) return
		try {
			this.ctx ||= new (window.AudioContext || window.webkitAudioContext)()
			if (this.ctx.state === "suspended") this.ctx.resume()
			const t = (...a) => this.tone(...a)
			const n = (...a) => this.noise(...a)
			switch (kind) {
				case "tap": return t(660, 0, 0.05, "triangle", 0.05)
				case "card": return n(0, 0.12, 0.25, 2400, 900, "bandpass")
				case "shot": return n(0, 0.35, 0.9, 3000, 300), t(120, 0, 0.18, "square", 0.12, 50)
				case "ricochet": return t(2600, 0, 0.35, "sine", 0.06, 700), n(0, 0.08, 0.3, 4000)
				case "hit": return t(160, 0, 0.2, "square", 0.1, 60), n(0, 0.15, 0.4, 900)
				case "heal": return [660, 880, 1175].forEach((f, i) => t(f, i * 0.07, 0.25, "sine", 0.07))
				case "dice": return [0, 0.08, 0.15, 0.24, 0.36].forEach((d) => n(d, 0.04, 0.35, 3000, null, "highpass"))
				case "boom": return n(0, 1.2, 1, 1200, 60), t(70, 0, 0.8, "sine", 0.25, 30)
				case "super": return t(300, 0, 0.45, "sawtooth", 0.06, 1200), [523, 659, 784].forEach((f) => t(f, 0.35, 0.5, "triangle", 0.06))
				case "turn": return t(784, 0, 0.12, "square", 0.05), t(1046, 0.1, 0.3, "square", 0.05)
				case "steal": return t(900, 0, 0.2, "triangle", 0.06, 1400), n(0.05, 0.1, 0.2, 2000)
				case "death": return [392, 330, 262, 196].forEach((f, i) => t(f, i * 0.16, 0.3, "triangle", 0.08))
				case "win": return [523, 659, 784, 1046, 784, 1046].forEach((f, i) => t(f, i * 0.12, 0.35, "square", 0.05))
				case "lose": return [392, 370, 349, 330].forEach((f, i) => t(f, i * 0.25, 0.4, "sawtooth", 0.05))
				case "coin": return t(988, 0, 0.09, "square", 0.05), t(1319, 0.08, 0.22, "square", 0.05)
				case "buy": return [784, 988, 1319].forEach((f, i) => t(f, i * 0.07, 0.2, "square", 0.04))
				case "chat": return t(1200, 0, 0.05, "sine", 0.04)
				case "nope": return t(220, 0, 0.12, "square", 0.05)
			}
		} catch {}
	},
}
