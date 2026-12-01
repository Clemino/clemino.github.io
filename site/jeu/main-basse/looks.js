// Main basse, looks: the little characters, special effects and sounds.
"use strict"

/* ------------------------------------------------------------------ */
/* Characters: one round body, eyes that blink and look at the table   */
/* ------------------------------------------------------------------ */

const CHARS = {
	pepite: { body: "#f2c14e", dark: "#b8860b" },
	mousse: { body: "#7cc96b", dark: "#3f8a3a" },
	minou: { body: "#f39a4b", dark: "#b8642a" },
	givre: { body: "#a6dcf5", dark: "#5aa7cf" },
	prof: { body: "#a98be0", dark: "#6c4fb0" },
	diablotin: { body: "#e8574f", dark: "#9c2a24" },
	pirate: { body: "#4fb3a9", dark: "#2b7770" },
	fantome: { body: "#f4f1ea", dark: "#b9b2a4" },
	astro: { body: "#c3ccd6", dark: "#7a8794" },
	roi: { body: "#5b7be0", dark: "#34489c" },
	robot: { body: "#9fb2c4", dark: "#5f7386" },
}
const BLOB = "M32 10c12.5 0 21 9.5 21 23 0 13.5-8.5 22-21 22S11 46.5 11 33c0-13.5 8.5-23 21-23z"
const GHOST = "M12 33c0-13.5 8.5-23 20-23s20 9.5 20 23v21l-5-4-5 4-5-4-5 4-5-4-5 4-5-4z"

// mood: "" | "happy" | "sad" | "sleep"; gaze: [dx, dy] in -1..1
function charSVG(id, { mood = "", gaze = [0, 0.3] } = {}) {
	const c = CHARS[id] || CHARS.pepite
	const [gx, gy] = [gaze[0] * 1.8, gaze[1] * 1.6]
	const back = {
		minou: `<path d="M14 24 17 6l11 9z M50 24 47 6l-11 9z" fill="${c.body}" stroke="${c.dark}" stroke-width="2" stroke-linejoin="round"/><path d="M18 18l1.5-7 5 4z M46 18l-1.5-7-5 4z" fill="#ffb3a7"/>`,
		diablotin: `<path d="M19 17q-7-6-4-14 4 7 11 8z M45 17q7-6 4-14-4 7-11 8z" fill="#6e1712"/>`,
		robot: `<path d="M32 12V4" stroke="${c.dark}" stroke-width="2.5"/><circle cx="32" cy="4" r="3" fill="#ff6b5b"/>`,
		astro: `<path d="M32 11V3" stroke="${c.dark}" stroke-width="2.5"/><circle cx="32" cy="3" r="2.8" fill="#ff6b5b"/>`,
	}[id] || ""
	const body = id === "fantome"
		? `<path d="${GHOST}" fill="${c.body}" stroke="${c.dark}" stroke-width="2" opacity=".95"/>`
		: id === "robot"
			? `<rect x="12" y="12" width="40" height="42" rx="10" fill="${c.body}" stroke="${c.dark}" stroke-width="2"/>`
			: `<path d="${BLOB}" fill="${c.body}" stroke="${c.dark}" stroke-width="2"/>`
	const eyes = mood === "sleep"
		? `<path d="M20 31q5 3 10 0 M34 31q5 3 10 0" stroke="#2a1f14" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
		: `<g class="eyes"><ellipse cx="25" cy="30" rx="5.4" ry="6.2" fill="#fff"/><ellipse cx="39" cy="30" rx="5.4" ry="6.2" fill="#fff"/>
<circle cx="${25 + gx}" cy="${31 + gy}" r="2.9" fill="#2a1f14"/><circle cx="${39 + gx}" cy="${31 + gy}" r="2.9" fill="#2a1f14"/>
<circle cx="${26 + gx}" cy="${30 + gy}" r=".9" fill="#fff"/><circle cx="${40 + gx}" cy="${30 + gy}" r=".9" fill="#fff"/></g>`
	const mouth = mood === "happy"
		? `<path d="M25 40q7 9 14 0z" fill="#6b2418"/>`
		: mood === "sad"
			? `<path d="M27 45q5-5 10 0" stroke="#2a1f14" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
			: mood === "sleep"
				? `<circle cx="32" cy="43" r="2.4" fill="#6b2418"/>`
				: `<path d="M27 41q5 4.5 10 0" stroke="#2a1f14" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
	const front = {
		pepite: `<path d="M50 12l1.5 3.5L55 17l-3.5 1.5L50 22l-1.5-3.5L45 17l3.5-1.5z" fill="#fff6c9"/>`,
		mousse: `<path d="M32 12c-3-7 2-11 9-10-1 7-5 10-9 10z" fill="#3f9a4a"/><path d="M32 12V8" stroke="#3f9a4a" stroke-width="2"/>`,
		minou: `<path d="M8 38h8 M8 42l8-2 M56 38h-8 M56 42l-8-2" stroke="${c.dark}" stroke-width="1.3" stroke-linecap="round"/>`,
		givre: `<path d="M20 15l3-8 4 6 5-9 5 9 4-6 3 8z" fill="#effaff" stroke="#6fb6dd" stroke-width="1.5" stroke-linejoin="round"/>`,
		prof: `<circle cx="25" cy="30" r="7.5" fill="none" stroke="#3a2b55" stroke-width="2"/><circle cx="39" cy="30" r="7.5" fill="none" stroke="#3a2b55" stroke-width="2"/><path d="M32.5 30h-1" stroke="#3a2b55" stroke-width="2"/>`,
		diablotin: `<path d="M50 48q8 2 6-6l3 1-2-4" stroke="#6e1712" stroke-width="2" fill="none" stroke-linecap="round"/>`,
		pirate: `<path d="M11 27q21-24 42 0-21-9-42 0z" fill="#d23b3b"/><circle cx="51" cy="22" r="2" fill="#fff"/><ellipse cx="39" cy="30" rx="6.3" ry="6.8" fill="#1d1d1d"/><path d="M14 22l40 12" stroke="#1d1d1d" stroke-width="1.6"/>`,
		astro: `<circle cx="32" cy="33" r="25" fill="#cfeaff" opacity=".22" stroke="#eef8ff" stroke-width="2"/><path d="M17 20q6-8 14-9" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>`,
		roi: `<path d="M19 16l2-11 6 6 5-8 5 8 6-6 2 11z" fill="#f4c430" stroke="#a87a06" stroke-width="1.5" stroke-linejoin="round"/><circle cx="32" cy="11" r="1.8" fill="#e8574f"/>`,
	}[id] || ""
	const cheeks = id === "robot" ? "" : `<circle cx="18.5" cy="38" r="3.2" fill="#ff7a7a" opacity=".35"/><circle cx="45.5" cy="38" r="3.2" fill="#ff7a7a" opacity=".35"/>`
	const belly = id === "robot" ? "" : `<ellipse cx="32" cy="44" rx="11" ry="7" fill="#fff" opacity=".2"/>`
	return `<svg class="char-svg" viewBox="0 0 64 64" aria-hidden="true">${back}${body}${belly}${cheeks}${eyes}${mouth}${front}</svg>`
}

/* ------------------------------------------------------------------ */
/* Effects: a fixed layer above the page, so a re-render never cuts one */
/* ------------------------------------------------------------------ */

const fxLayer = () => document.getElementById("fx")
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches

function centerOf(el) {
	const r = el.getBoundingClientRect()
	return [r.left + r.width / 2, r.top + r.height / 2]
}

function particle(cls, x, y, vars, text = "") {
	const el = document.createElement("span")
	el.className = "pt " + cls
	el.textContent = text
	el.style.left = x + "px"
	el.style.top = y + "px"
	for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v)
	fxLayer().append(el)
	setTimeout(() => el.remove(), 1700)
}

const FX_COLORS = ["#f2c14e", "#e8574f", "#5b7be0", "#7cc96b", "#a98be0", "#4fb3a9", "#f39a4b"]
function burst(fx, x, y) {
	if (reduceMotion() || !fxLayer()) return
	const R = (a, b) => a + Math.random() * (b - a)
	if (fx === "etincelles") {
		for (let i = 0; i < 16; i++) {
			const a = (i / 16) * Math.PI * 2
			particle("spark", x, y, { "--dx": Math.cos(a) * R(30, 70) + "px", "--dy": Math.sin(a) * R(30, 70) + "px", "--s": R(0.6, 1.3) }, "✦")
		}
	} else if (fx === "confettis") {
		for (let i = 0; i < 26; i++) particle("conf", x, y, { "--dx": R(-90, 90) + "px", "--dy": R(-110, -30) + "px", "--r": R(-540, 540) + "deg", "--c": pickOne(FX_COLORS) })
	} else if (fx === "coeurs") {
		for (let i = 0; i < 10; i++) particle("heart", x, y, { "--dx": R(-45, 45) + "px", "--dy": R(-110, -50) + "px", "--s": R(0.7, 1.3), "--d": R(0, 0.3) + "s" }, "♥")
	} else if (fx === "pluie") {
		for (let i = 0; i < 18; i++) particle("rain", x + R(-50, 50), y - R(70, 120), { "--dy": R(80, 130) + "px", "--d": R(0, 0.5) + "s" })
	} else if (fx === "feu") {
		for (let k = 0; k < 2; k++) {
			const cx = x + R(-30, 30)
			const cy = y - R(30, 70)
			const c = pickOne(FX_COLORS)
			for (let i = 0; i < 18; i++) {
				const a = (i / 18) * Math.PI * 2
				particle("fw", cx, cy, { "--dx": Math.cos(a) * R(40, 70) + "px", "--dy": Math.sin(a) * R(40, 70) + "px", "--c": c, "--d": k * 0.25 + "s" })
			}
		}
	} else {
		for (let i = 0; i < 7; i++) particle("rain pop", x, y, { "--dx": R(-40, 40) + "px", "--dy": R(-70, -30) + "px" })
	}
}

// Coins flying from a purse or a chest to the player who took them.
function flyCoins(from, to, n, delay = 0) {
	if (reduceMotion() || !fxLayer() || !from || !to) return
	const [x1, y1] = centerOf(from)
	const [x2, y2] = centerOf(to)
	for (let i = 0; i < Math.min(n, 7); i++) {
		const el = document.createElement("span")
		el.className = "pt flycoin"
		el.style.left = x1 + "px"
		el.style.top = y1 + "px"
		el.style.setProperty("--dx", x2 - x1 + (Math.random() - 0.5) * 16 + "px")
		el.style.setProperty("--dy", y2 - y1 + (Math.random() - 0.5) * 10 + "px")
		el.style.animationDelay = delay + i * 0.07 + "s"
		fxLayer().append(el)
		setTimeout(() => el.remove(), 1600 + delay * 1000 + i * 70)
	}
}

/* ------------------------------------------------------------------ */
/* Sounds, made on the fly: no file to download                         */
/* ------------------------------------------------------------------ */

const Sound = {
	on: store.get("mb-sound") !== "0",
	ctx: null,
	toggle() {
		this.on = !this.on
		store.set("mb-sound", this.on ? "1" : "0")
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
	noise(start, dur, vol = 0.2) {
		const ctx = this.ctx
		const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate)
		const data = buf.getChannelData(0)
		for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
		const src = ctx.createBufferSource()
		const f = ctx.createBiquadFilter()
		const g = ctx.createGain()
		f.type = "lowpass"
		f.frequency.value = 700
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
			switch (kind) {
				case "tap": return t(660, 0, 0.06, "triangle", 0.06)
				case "pick": return t(520, 0, 0.08, "triangle", 0.08), t(780, 0.05, 0.08, "triangle", 0.06)
				case "coin": return t(988, 0, 0.09, "square", 0.05), t(1319, 0.08, 0.22, "square", 0.05)
				case "steal": return t(900, 0, 0.25, "sawtooth", 0.05, 300), t(1319, 0.22, 0.15, "square", 0.04)
				case "lose": return t(400, 0, 0.3, "sawtooth", 0.05, 160)
				case "clash": return this.noise(0, 0.25, 0.25), t(140, 0, 0.2, "square", 0.06, 70)
				case "guard": return t(330, 0, 0.1, "square", 0.06), t(440, 0.08, 0.14, "square", 0.05)
				case "round": return t(784, 0, 0.18, "sine", 0.07), t(1046, 0.1, 0.25, "sine", 0.05)
				case "win": return [523, 659, 784, 1046].forEach((f, i) => t(f, i * 0.11, 0.3, "triangle", 0.08))
				case "buy": return [784, 988, 1319].forEach((f, i) => t(f, i * 0.07, 0.2, "square", 0.04))
				case "chat": return t(1200, 0, 0.05, "sine", 0.04)
			}
		} catch {}
	},
}
