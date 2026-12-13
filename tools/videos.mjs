import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { root, withBrowser } from "./browser.mjs";

const projects = JSON.parse(await readFile(join(root, "content/projects.json"), "utf8"));
const output = join(root, "assets/videos");
await mkdir(output, { recursive: true });

await withBrowser(async (browser, base) => {
    async function record(project) {
        const page = await browser.newPage();
        try {
            await page.goto(base + "404.html");
            const encoded = await page.evaluate(async ({ base, project }) => {
                const canvas = document.createElement("canvas");
                canvas.width = 960;
                canvas.height = 540;
                const context = canvas.getContext("2d");
                const views = ["desktop", "mobile", "feature", "detail"];
                const frames = await Promise.all(views.map(async (name) => {
                    const image = new Image();
                    image.src = `${base}assets/images/projects/${project.id}/${name}.svg`;
                    await image.decode();
                    return image;
                }));
                const stream = canvas.captureStream(20);
                const recorder = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp8", videoBitsPerSecond: 950000 });
                const chunks = [];
                recorder.ondataavailable = ({ data }) => { if (data.size) chunks.push(data); };
                const stopped = new Promise((resolve) => recorder.addEventListener("stop", resolve, { once: true }));
                const secondsPerView = 1450;
                const start = performance.now();
                function draw() {
                    const elapsed = performance.now() - start;
                    const index = Math.min(frames.length - 1, Math.floor(elapsed / secondsPerView));
                    context.drawImage(frames[index], 0, 0, 960, 540);
                    context.fillStyle = "#10171f";
                    context.fillRect(20, 485, 300, 36);
                    context.fillStyle = project.color;
                    context.font = "600 16px system-ui";
                    context.fillText(`${index + 1} / 4  ·  ${views[index].toUpperCase()}`, 34, 508);
                    context.fillStyle = project.color;
                    context.fillRect(0, 535, Math.min(960, 960 * elapsed / (frames.length * secondsPerView)), 5);
                }
                draw();
                recorder.start();
                const timer = setInterval(draw, 50);
                await new Promise((resolve) => setTimeout(resolve, frames.length * secondsPerView));
                clearInterval(timer);
                recorder.stop();
                await stopped;
                stream.getTracks().forEach((track) => track.stop());
                return new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(String(reader.result).split(",")[1]);
                    reader.readAsDataURL(new Blob(chunks, { type: "video/webm" }));
                });
            }, { base, project });
            const video = Buffer.from(encoded, "base64");
            if (video.length < 2000) throw new Error(`Incomplete video for ${project.name}`);
            await writeFile(join(output, `${project.id}.webm`), video);
            console.log(`${project.name}: ${video.length} bytes`);
        } finally {
            await page.close();
        }
    }
    for (let offset = 0; offset < projects.length; offset += 4) {
        await Promise.all(projects.slice(offset, offset + 4).map(record));
    }
});
