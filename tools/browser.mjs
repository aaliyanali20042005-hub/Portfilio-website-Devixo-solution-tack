import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("..", import.meta.url));
const mime = {
    html: "text/html", css: "text/css", js: "application/javascript", svg: "image/svg+xml",
    jpg: "image/jpeg", pdf: "application/pdf", webm: "video/webm", xml: "application/xml"
};

export async function withBrowser(run) {
    const require = createRequire(import.meta.url);
    const { chromium } = require(process.env.AA_PLAYWRIGHT || "playwright");
    const server = createServer((request, response) => {
        const pathname = new URL(request.url, "http://localhost").pathname;
        const relative = decodeURIComponent(pathname.replace(/^\/portfolio\//, ""));
        const file = resolve(root, relative || "index.html");
        if (!file.startsWith(resolve(root) + sep)) return response.writeHead(404).end();
        const stats = statSync(file, { throwIfNoEntry: false });
        if (!stats?.isFile()) return response.writeHead(404).end();
        const type = mime[file.split(".").at(-1)] || "application/octet-stream";
        const range = request.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
        if (range) {
            const start = Number(range[1]);
            const end = Math.min(Number(range[2] || stats.size - 1), stats.size - 1);
            if (start > end) return response.writeHead(416).end();
            response.writeHead(206, { "Content-Type": type, "Content-Range": `bytes ${start}-${end}/${stats.size}`, "Content-Length": end - start + 1 });
            createReadStream(file, { start, end }).pipe(response);
        } else {
            response.writeHead(200, { "Content-Type": type, "Content-Length": stats.size, "Accept-Ranges": "bytes" });
            createReadStream(file).pipe(response);
        }
    });
    await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
    let browser;
    try {
        browser = await chromium.launch({ channel: process.env.AA_CHANNEL || "msedge", args: ["--disable-crash-reporter"] });
        await run(browser, `http://127.0.0.1:${server.address().port}/portfolio/`);
    } finally {
        await browser?.close();
        server.close();
    }
}
