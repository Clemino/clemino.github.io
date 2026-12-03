// Checks run inside a page of the site, for the site review (relecteur-site agent).
// `pageChecks` is sent to the browser as is: it must not use anything from this module.

/** Words that should not reach a French-speaking student, with why. */
export const WORDS = [
	{ pattern: "\\b(toggle|press|close|open|submit|cancel|loading|search|settings|previous|next|skip|reset|retry|dashboard|sign in|sign out|log ?in|log ?out|streak|overdue|mastery|review|done|gate|theme)\\b", why: "anglais" },
	{ pattern: "spaced repetition|SM-2|\\bease \\d|\\bint \\d+j\\b|#[0-9a-f]{8}\\b", why: "jargon technique" },
	{ pattern: "\\b1 (exos|exercices|questions|sections|chapitres|modules|notions|tentatives|propositions|matières|cours validés)\\b", why: "accord du pluriel" },
	{ pattern: "\\b(imposee|reponse|reponses|resultat|etape|deja|verifier|systeme|precedent|selectionner|modele|reussi|termine|evaluation|seance|a saisir|a faire|interet)\\b", why: "accent manquant" },
	{ pattern: "\\b(undefined|null|NaN|\\[object Object\\]|Invalid Date)\\b", why: "valeur technique affichée" },
	{ pattern: "\\*\\*\\S|\\S\\*\\*|\\]\\(|\\$\\$|</?(b|i|em|strong|br|p|div|span)>|(^|\\n)#{1,4} ", why: "balisage visible (Markdown ou HTML non rendu)" },
	{ pattern: " {2,}\\S|\\S ,|\\.\\.\\.(?!\\.)", why: "typographie" },
]

/**
 * Looks at the page as it is on screen and returns what goes wrong: content wider than the
 * screen, text cut off, targets too small for a finger, controls hidden under another element,
 * broken images, controls without a name, tiny text, and words from WORDS.
 */
export function pageChecks({ touch, words }) {
	const width = window.innerWidth
	const height = window.innerHeight
	const out = {
		overflow: [],
		clipped: [],
		smallTargets: [],
		covered: [],
		brokenImages: [],
		unnamed: [],
		tinyText: [],
		smallInputs: [],
		words: [],
		meta: {},
	}

	const text = (el) => (el.innerText ?? el.textContent ?? "").replace(/\s+/g, " ").trim()
	const describe = (el) => {
		const parts = []
		for (let node = el, depth = 0; node && node.nodeType === 1 && depth < 3; node = node.parentElement, depth++) {
			let part = node.tagName.toLowerCase()
			if (node.id) part += `#${node.id}`
			const classes = [...node.classList].filter((c) => !/^(\[|_|-)/.test(c) && c.length < 30).slice(0, 2)
			if (classes.length) part += `.${classes.join(".")}`
			parts.unshift(part)
			if (node.id) break
		}
		const label = (el.getAttribute("aria-label") || text(el)).slice(0, 60)
		return label ? `${parts.join(" > ")} « ${label} »` : parts.join(" > ")
	}
	const visible = (el) => {
		if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false
		const r = el.getBoundingClientRect()
		return r.width > 1 && r.height > 1
	}
	const style = (el) => getComputedStyle(el)
	const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
	const modal = document.querySelector("dialog[open]:modal, [role=dialog][aria-modal=true]")
	const all = [...document.body.querySelectorAll("*")]

	// Wider than the screen: the page scrolls sideways.
	const pageWidth = document.documentElement.scrollWidth
	if (pageWidth > width + 1) {
		const clippedByAncestor = (el) => {
			for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
				const s = style(p)
				if (s.overflowX !== "visible" && p.getBoundingClientRect().right <= width + 1) return true
			}
			return false
		}
		const wide = all
			.filter((el) => visible(el) && el.getBoundingClientRect().right > width + 1 && !clippedByAncestor(el))
			.filter((el) => ![...el.children].some((c) => visible(c) && c.getBoundingClientRect().right > width + 1))
			.map((el) => ({ element: describe(el), right: Math.round(el.getBoundingClientRect().right) }))
		out.overflow.push({ pageWidth, screenWidth: width, elements: wide.slice(0, 6) })
	}

	for (const el of all) {
		if (!visible(el)) continue
		const s = style(el)
		const r = el.getBoundingClientRect()

		// Text cut off by its box: ellipsis, line clamp or hidden overflow.
		if (ownText(el) || el.children.length === 0) {
			const clips = ["hidden", "clip"].includes(s.overflowX) || ["hidden", "clip"].includes(s.overflowY) || s.textOverflow === "ellipsis" || (s.webkitLineClamp && s.webkitLineClamp !== "none")
			const tooWide = el.scrollWidth > el.clientWidth + 1
			const tooTall = el.scrollHeight > el.clientHeight + 2
			if (clips && (tooWide || tooTall) && text(el) && r.width > 4 && r.height > 4)
				out.clipped.push({ element: describe(el), full: text(el).slice(0, 160), box: `${Math.round(r.width)}×${Math.round(r.height)}` })
		}

		// Tiny text.
		if (ownText(el)) {
			const size = parseFloat(s.fontSize)
			if (size < 12) out.tinyText.push({ element: describe(el), fontSize: size })
		}
	}

	// Controls.
	const controls = document.body.querySelectorAll(
		"a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=tab], [role=checkbox], [role=switch], [role=menuitem], [role=radio]"
	)
	for (const el of controls) {
		if (!visible(el)) continue
		if (modal && !modal.contains(el)) continue
		const s = style(el)
		// An inline link inside a sentence is exempt from target size rules.
		if (el.tagName === "A" && s.display === "inline" && el.parentElement && text(el.parentElement).length > text(el).length + 20) continue
		const target = el.matches("input") ? el.closest("label") ?? el : el
		const r = target.getBoundingClientRect()
		const size = `${Math.round(r.width)}×${Math.round(r.height)}`
		// A link stretched over its card by an absolute ::before or ::after is as big as the card.
		const stretched = ["::before", "::after"].some((pseudo) => {
			const p = getComputedStyle(el, pseudo)
			return p.content !== "none" && p.position === "absolute"
		})
		if (stretched) {
			// Checked below for being covered, like any other control.
		} else if (r.width < 24 || r.height < 24) out.smallTargets.push({ element: describe(el), size, rule: "moins de 24 px (minimum WCAG 2.2)" })
		else if (touch && (r.width < 44 || r.height < 44)) out.smallTargets.push({ element: describe(el), size, rule: "moins de 44 px (taille conseillée au doigt)" })

		// Hidden under another element (sticky header, toast, floating button…).
		const cx = r.left + r.width / 2
		const cy = r.top + r.height / 2
		if (cx > 0 && cx < width && cy > 0 && cy < height) {
			const hit = document.elementFromPoint(cx, cy)
			if (hit && hit !== el && !el.contains(hit) && !hit.contains(el) && !target.contains(hit))
				out.covered.push({ element: describe(el), coveredBy: describe(hit) })
		}

		// No accessible name.
		if (el.matches("a[href], button, [role=button], [role=link]")) {
			const labelledby = el.getAttribute("aria-labelledby")
			const name =
				el.getAttribute("aria-label") ||
				(labelledby && labelledby.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ")) ||
				text(el) ||
				el.getAttribute("title") ||
				el.querySelector("img[alt]")?.getAttribute("alt") ||
				el.querySelector("svg title")?.textContent
			if (!name || !name.trim()) out.unnamed.push({ element: describe(el), html: el.outerHTML.slice(0, 160) })
		}

		// iPhone zooms into a field whose text is under 16 px.
		if (touch && el.matches("input:not([type=checkbox]):not([type=radio]):not([type=file]), select, textarea") && parseFloat(s.fontSize) < 16)
			out.smallInputs.push({ element: describe(el), fontSize: parseFloat(s.fontSize) })
	}

	for (const img of document.images) if (visible(img) && img.complete && img.naturalWidth === 0) out.brokenImages.push({ element: describe(img), src: img.currentSrc || img.src })

	const bodyText = document.body.innerText
	for (const { pattern, why } of words) {
		const re = new RegExp(pattern, "gi")
		for (const match of bodyText.matchAll(re)) {
			const at = match.index
			out.words.push({ why, match: match[0], context: bodyText.slice(Math.max(0, at - 40), at + match[0].length + 40).replace(/\s+/g, " ") })
			if (out.words.length > 60) break
		}
	}

	out.meta = {
		title: document.title,
		lang: document.documentElement.lang,
		description: document.querySelector('meta[name="description"]')?.content ?? null,
		icon: document.querySelector('link[rel~="icon"]')?.href ?? null,
		h1: [...document.querySelectorAll("h1")].filter(visible).map(text),
		screens: Math.round((document.documentElement.scrollHeight / height) * 10) / 10,
		controls: [...controls].filter(visible).length,
		domNodes: all.length,
	}
	return out
}
