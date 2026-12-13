import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { root, withBrowser } from "./browser.mjs";

const projects = JSON.parse(await readFile(join(root, "content/projects.json"), "utf8"));
const pages = ["index.html", "about.html", "services.html", "portfolio.html", "contact.html", "404.html",
    ...projects.map(({ id }) => `projects/${id}.html`)];
const screenshots = join(root, "screenshots");
await mkdir(screenshots, { recursive: true });

await withBrowser(async (browser, base) => {
    const page = await browser.newPage({ reducedMotion: "reduce", colorScheme: "dark" });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const links = new Set();
    for (const width of [320, 375, 390, 480, 768, 1024, 1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        for (const file of pages) {
            assert.equal((await page.goto(base + file, { waitUntil: "domcontentloaded" })).status(), 200, file);
            assert.equal(await page.locator("h1").count(), 1, file);
            assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${file} overflows at ${width}`);
            if (width === 1440) {
                const local = await page.locator("a[href]").evaluateAll((anchors) => anchors.map((a) => a.href));
                local.filter((url) => url.startsWith(base)).forEach((url) => links.add(url));
            }
            if (width === 1440 || width === 390) {
                await page.locator("img[src]").evaluateAll((images) => Promise.all(images.map((img) => {
                    img.loading = "eager";
                    return img.decode();
                })));
                await page.screenshot({ path: join(screenshots, `${file.split("/").at(-1).replace(".html", "")}-${width}.png`), fullPage: true });
            }
        }
        console.log(`All ${pages.length} pages passed at ${width}px`);
    }
    for (const value of links) {
        const url = new URL(value);
        const response = await page.request.get(url.href);
        assert.ok(response.ok(), url.href);
        if (url.hash && url.pathname.endsWith(".html")) {
            assert.ok((await response.text()).includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), url.href);
        }
    }
    console.log(`${links.size} internal link targets verified`);

    await page.setViewportSize({ width: 390, height: 850 });
    await page.goto(base);
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await page.getByRole("navigation", { name: "Main navigation" }).waitFor({ state: "visible" });
    await page.keyboard.press("Escape");
    await page.getByRole("navigation", { name: "Main navigation" }).waitFor({ state: "hidden" });
    await page.getByRole("button", { name: "Dark mode" }).click();
    await page.goto(base + "about.html");
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
    await page.getByRole("tab", { name: "Frontend" }).focus();
    await page.keyboard.press("ArrowRight");
    await page.getByRole("tabpanel", { name: "Backend" }).waitFor({ state: "visible" });
    await page.goto(base + "services.html");
    const question = page.getByText("How do I start a conversation?", { exact: true });
    await question.click();
    assert.ok(await question.evaluate((summary) => summary.parentElement.open));
    await page.locator("#service-frontend summary").click();
    await page.locator("#service-frontend a").click();
    assert.equal(await page.locator("#service").inputValue(), "frontend");
    await page.getByRole("button", { name: "Open email draft" }).click();
    assert.equal(await page.locator("[aria-invalid=true]").count(), 6);
    assert.equal(await page.evaluate(() => document.activeElement.id), "name");
    await page.locator("#message").fill("A responsive website.");
    assert.equal(await page.locator("#characters").textContent(), "21 / 1200");
    await page.locator("#email").fill("wrong-address");
    await page.locator("#phone").fill("abc");
    await page.getByRole("button", { name: "Open email draft" }).click();
    assert.match(await page.locator("#email-error").textContent(), /valid email/);
    assert.match(await page.locator("#phone-error").textContent(), /phone number/);

    await page.goto(base + "portfolio.html");
    await page.getByRole("searchbox").fill("FinTrack");
    assert.equal(await page.locator(".work:visible").count(), 1);
    await page.getByLabel("Technology").selectOption("Vanilla JS");
    await page.locator("#empty").waitFor();
    await page.getByRole("button", { name: "Clear filters" }).click();
    await page.getByText("15 projects", { exact: true }).waitFor();
    await page.getByLabel("Category").selectOption("Dashboards");
    assert.equal(await page.locator(".work:visible").count(), 3);
    await page.getByLabel("Sort").selectOption("za");
    assert.equal(await page.locator(".work:visible").first().getAttribute("data-name"), "InsightHub");
    await page.getByRole("button", { name: "List view" }).click();
    assert.ok(await page.locator("#project-grid").evaluate((grid) => grid.classList.contains("list")));
    await page.getByRole("link", { name: "View case study for FinTrack" }).click();
    await page.locator("[data-gallery]").first().click();
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("ArrowRight");
    assert.match(await page.locator("#lightbox img").getAttribute("src"), /mobile\.svg$/);
    await page.getByRole("button", { name: "Zoom" }).click();
    assert.equal(await page.locator("[data-zoom]").getAttribute("aria-pressed"), "true");
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "hidden" });
    await page.getByRole("link", { name: "Next · EduSphere" }).click();
    assert.equal(await page.locator("h1").textContent(), "EduSphere");
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.getByRole("button", { name: "Back to top" }).click();
    await page.waitForFunction(() => scrollY === 0);
    await page.goto(base);
    await page.getByRole("button", { name: "Next slide" }).click();
    assert.equal(await page.locator("[data-slide-status]").textContent(), "2 of 4");
    await page.getByRole("button", { name: "Pause" }).click();
    assert.equal(await page.locator("[data-slide-pause]").getAttribute("aria-pressed"), "true");

    for (const project of projects) {
        await page.goto(base + `projects/${project.id}.html`);
        const played = await page.locator("video").evaluate(async (video) => {
            video.muted = true;
            await video.play();
            await new Promise((resolve) => setTimeout(resolve, 250));
            const result = !video.error && video.readyState >= 2 && video.currentTime > 0;
            video.pause();
            return result;
        });
        assert.ok(played, `${project.name} video failed`);
    }
    const motion = await browser.newPage({ reducedMotion: "no-preference", colorScheme: "dark" });
    await motion.goto(base);
    await motion.waitForFunction(() => document.querySelector("[data-typing]").textContent !== "Full Stack Developer");
    const counter = motion.locator("[data-counter]").first();
    await counter.scrollIntoViewIfNeeded();
    await motion.waitForFunction(() => document.querySelector("[data-counter]").classList.contains("entered"));
    await motion.waitForFunction(() => document.querySelector("[data-counter]").textContent === "15");
    assert.deepEqual(errors, []);
    console.log("All 15 videos played. Interaction checks passed. No page exceptions.");
});
