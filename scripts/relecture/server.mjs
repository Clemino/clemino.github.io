// Serves site/ the way GitHub Pages does, for the site review (relecteur-site agent):
// a folder gives its index.html, "/a" redirects to "/a/" when a is a folder, "/a" also finds
// a.html, and an unknown address gives site/404.html, or GitHub's own page when there is none.
//
//   node scripts/relecture/server.mjs [port]     serves until stopped (default port 4173)

import { createReadStream, existsSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { dirname, extname, join, normalize, resolve } from "node:path"
import { fileURLToPath } from "node:url"

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..")
export const SITE = join(ROOT, "site")

const TYPES = {
	".html": "text/html; charset=utf-8",
	".txt": "text/plain; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".mjs": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".json": "application/json",
	".svg": "image/svg+xml",
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".webp": "image/webp",
	".gif": "image/gif",
	".ico": "image/x-icon",
	".woff2": "font/woff2",
	".woff": "font/woff",
	".pdf": "application/pdf",
	".webmanifest": "application/manifest+json",
}

// What github.io shows for an address that exists nowhere, when the site has no 404.html.
const GITHUB_404 = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Site not found · GitHub Pages</title></head>
<body><h1>404</h1><p><strong>File not found</strong></p><p>The site configured at this address does not contain the requested file.</p>
<p>If this is your site, make sure that the filename case matches the URL as well as any file permissions.</p></body></html>`

const isFile = (path) => existsSync(path) && statSync(path).isFile()
const isDir = (path) => existsSync(path) && statSync(path).isDirectory()

/** The file GitHub Pages would send for a path, or a redirect, or a 404. */
export function resolvePath(pathname, site = SITE) {
	let path
	try {
		path = decodeURIComponent(pathname)
	} catch {
		return { status: 400 }
	}
	const target = normalize(join(site, path))
	if (!target.startsWith(site)) return { status: 404 }
	if (path.endsWith("/")) {
		const index = join(target, "index.html")
		if (isFile(index)) return { status: 200, file: index }
	} else if (isFile(target)) return { status: 200, file: target }
	else if (isDir(target)) return { status: 301, location: `${path}/` }
	else if (isFile(`${target}.html`)) return { status: 200, file: `${target}.html` }
	const custom = join(site, "404.html")
	return isFile(custom) ? { status: 404, file: custom } : { status: 404 }
}

/** Starts the server; resolves with its address once it listens. */
export function startServer(port = 0, site = SITE) {
	const server = createServer((request, response) => {
		const url = new URL(request.url, "http://localhost")
		const found = resolvePath(url.pathname, site)
		if (found.status === 301) {
			response.writeHead(301, { location: `${found.location}${url.search}` })
			return response.end()
		}
		if (!found.file) {
			response.writeHead(found.status, { "content-type": TYPES[".html"] })
			return response.end(found.status === 404 ? GITHUB_404 : "")
		}
		response.writeHead(found.status, {
			"content-type": TYPES[extname(found.file).toLowerCase()] ?? "application/octet-stream",
			"cache-control": "no-cache",
		})
		if (request.method === "HEAD") return response.end()
		createReadStream(found.file).pipe(response)
	})
	return new Promise((resolveStart) => {
		server.listen(port, "127.0.0.1", () => {
			resolveStart({ server, origin: `http://127.0.0.1:${server.address().port}` })
		})
	})
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const { origin } = await startServer(Number(process.argv[2] ?? 4173))
	console.log(`site/ servi sur ${origin}/cours/ (Ctrl+C pour arrêter)`)
}
