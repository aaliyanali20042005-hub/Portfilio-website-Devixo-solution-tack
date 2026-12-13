import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const read = (name) => JSON.parse(readFileSync(`content/${name}.json`, "utf8"));
const projects = read("projects");
const profile = read("profile");
const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const write = (name, content) => {
    mkdirSync(dirname(name), { recursive: true });
    writeFileSync(name, content);
};
const projectUrl = (project) => `projects/${project.id}.html`;
const media = (project, name) => `assets/images/projects/${project.id}/${name}.svg`;
const number = (project) => String(projects.indexOf(project) + 1).padStart(2, "0");
const pages = { Home: "index.html", About: "about.html", Services: "services.html", Portfolio: "portfolio.html", Contact: "contact.html" };
const nav = (prefix, active) => Object.entries(pages).map(([label, url]) =>
    `<a href="${prefix + url}"${active === label ? ' aria-current="page"' : ""}>${label}</a>`).join("");
const logo = (prefix) => `<a class="brand" href="${prefix}index.html" aria-label="${escape(profile.name)} home"><span>AA<span>.</span></span><span>${escape(profile.name)}</span></a>`;
const button = (href, label, secondary = false) => `<a class="button${secondary ? " secondary" : ""}" href="${href}">${label}</a>`;
const tags = (project) => `<ul class="tags">${project.tools.map((tool) => `<li>${tool}</li>`).join("")}</ul>`;
const image = (prefix, project, view, eager = false) => `<img src="${prefix + media(project, view)}" width="960" height="540" alt="${project.name} ${view} interface study"${eager ? "" : ' loading="lazy"'}>`;
const crumb = (prefix, current, nested = false) => `<nav class="crumb" aria-label="Breadcrumb"><a href="${prefix}index.html">Home</a>${nested ? `<a href="${prefix}portfolio.html">Portfolio</a>` : ""}<span aria-current="page">${current}</span></nav>`;
const description = "Full stack developer and computer science student in Islamabad, Pakistan.";

write("assets/images/aa.svg", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#111821"/><path d="M7 47l11-29h7l11 29m-25-9h20m-3 9l11-29h7l11 29m-25-9h20" fill="none" stroke="#c8ff45" stroke-width="4"/></svg>');

function layout(title, summary, body, { prefix = "", active = "", home = false } = {}) {
    const structured = home ? {
        "@context": "https://schema.org", "@graph": [
            { "@type": "Person", name: profile.name, jobTitle: "Full Stack Developer", alumniOf: { "@type": "EducationalOrganization", name: profile.university }, sameAs: [profile.github, profile.linkedin] },
            { "@type": "WebSite", name: `${profile.name} — Developer Portfolio`, ...(profile.siteUrl && { url: profile.siteUrl }) }
        ]
    } : null;
    return `<!doctype html>
<html lang="en">
<head>
    ${title === "Page unavailable" && profile.siteUrl ? `<base href="${escape(profile.siteUrl.replace(/\/$/, "") + "/")}">` : ""}
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escape(title)} | ${escape(profile.name)}</title>
    <meta name="description" content="${escape(summary)}">
    <meta property="og:type" content="website">
    <meta name="twitter:card" content="summary">
    <meta property="og:title" content="${escape(title)} | ${escape(profile.name)}">
    <meta property="og:description" content="${escape(summary)}">
    <link rel="icon" href="${prefix}assets/images/aa.svg" type="image/svg+xml">
    <link rel="stylesheet" href="${prefix}assets/css/site.css">
    <script src="${prefix}assets/js/theme.js"></script>
    <script defer src="${prefix}assets/js/site.js"></script>
    ${structured ? `<script type="application/ld+json">${JSON.stringify(structured).replace(/</g, "\\u003c")}</script>` : ""}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
    <div class="wrap header-inner">
        ${logo(prefix)}
        <button id="menu" type="button" aria-controls="navigation" aria-expanded="false" hidden>Menu</button>
        <nav id="navigation" aria-label="Main navigation">${nav(prefix, active)}</nav>
        <div class="header-actions"><button id="theme" type="button" aria-label="Dark mode" aria-pressed="true" hidden>◐</button>${button(prefix + "contact.html", "Hire me", true)}</div>
    </div>
    <div class="progress" aria-hidden="true"></div>
</header>
<main id="main" tabindex="-1">
${body}
</main>
<footer>
    <div class="wrap footer-grid">
        <div>${logo(prefix)}<p>Full stack developer and computer science student based in ${escape(profile.location)}.</p></div>
        <div><h2>Explore</h2><nav aria-label="Footer">${nav(prefix, "")}</nav></div>
        <div><h2>Selected work</h2><a href="${prefix + projectUrl(projects[0])}">Nexora Digital</a><a href="${prefix + projectUrl(projects[1])}">FinTrack</a><a href="${prefix}services.html#service-frontend">Frontend development</a><a href="${prefix}services.html#service-full-stack">Full stack development</a></div>
        <div><h2>Connect</h2><a href="mailto:${escape(profile.email)}">${escape(profile.email)}</a><a href="${escape(profile.github)}">GitHub</a><a href="${escape(profile.linkedin)}">LinkedIn</a></div>
    </div>
    <div class="wrap footer-end"><p>© <span data-year>2026</span> ${escape(profile.name)}</p><p>Designed and built with HTML, CSS, and JavaScript.</p></div>
</footer>
<button id="top" type="button" hidden>Back to top</button>
<p id="toast" role="status"></p>
</body>
</html>
`;
}

function heading(title, introduction, label = "") {
    return `<header class="page-heading">${label ? `<p class="eyebrow">${label}</p>` : ""}<h1>${title}</h1><p class="lead">${introduction}</p></header>`;
}

function tiles(items) {
    return `<div class="tiles">${items.map(([title, content]) => `<article><h3>${title}</h3><p>${content}</p></article>`).join("")}</div>`;
}

function faq(items) {
    return `<div class="faq">${items.map(([question, answer]) => `<details name="questions"><summary>${question}</summary><p>${answer}</p></details>`).join("")}</div>`;
}

function preview(project, eager = false) {
    return `<article class="work" data-category="${project.category}" data-tools="${project.tools.join("|")}" data-name="${project.name}">
        <a class="work-image" href="${projectUrl(project)}" tabindex="-1" aria-hidden="true">${image("", project, "cover", eager)}</a>
        <div class="work-copy"><p class="eyebrow">${number(project)} / ${project.category}</p><h3>${project.name}</h3><p>${project.summary}. ${project.solution}</p>${tags(project)}<a class="inline-link" href="${projectUrl(project)}">View case study<span class="visually-hidden"> for ${project.name}</span></a></div>
    </article>`;
}

const services = [
    ["frontend", "Frontend web development", "◇", "Turn requirements or a design into semantic pages with clear navigation and keyboard-friendly interactions.", "HTML, CSS, JavaScript", "Responsive pages and reusable components", "New websites and frontend rebuilds"],
    ["full-stack", "Full stack web development", "⇄", "Plan how the interface, endpoints, and data model support the same user flow.", "JavaScript, Node.js, Express, SQL", "Interface, API plan, and data model", "Forms, dashboards, and records"],
    ["responsive", "Responsive website development", "▤", "Adapt layouts around content so reading order and controls stay usable across screen sizes.", "CSS Grid, Flexbox", "Responsive layouts and breakpoint checks", "Mobile sites and existing desktop layouts"],
    ["business", "Business and portfolio websites", "□", "Build an organized web presence that explains services, shows work, and makes inquiries straightforward.", "HTML, CSS, JavaScript", "Multi-page site and deployment notes", "Independent businesses and professionals"],
    ["ui-ux", "UI/UX implementation", "◫", "Translate a design into working states for navigation, forms, and content discovery.", "CSS, SVG, JavaScript", "Components, interaction states, and design notes", "Design handoffs and prototypes"],
    ["performance", "Website performance optimization", "↗", "Inspect network and rendering behavior, then improve how assets load and reserve space.", "Browser DevTools, Web APIs", "Audit notes and prioritized fixes", "Media-heavy sites and slow pages"],
    ["software", "Software and application development", "⌘", "Break a workflow into smaller, testable steps before choosing how to implement it.", "C#, JavaScript, SQL", "Scope, interface prototype, and test cases", "Internal tools and academic applications"],
    ["maintenance", "Website maintenance and improvements", "⊕", "Make focused updates to content, responsiveness, and interactions while preserving established behavior.", "Git, HTML, CSS, JavaScript", "Documented changes and regression checks", "Existing sites needing incremental work"]
];
const workflow = [
    ["Discover", "Understand the audience and the task."], ["Plan", "Set scope and organize the content."],
    ["Design", "Sketch layout, navigation, and states."], ["Build", "Implement the shortest complete user flow."],
    ["Test", "Check screen sizes, input, and accessibility."], ["Deliver", "Prepare deployment and maintenance notes."]
];
const questions = [
    ["What kind of work do you take on?", "I can discuss responsive websites, interface implementation, and full stack projects. Share your scope and timeline so we can assess the fit."],
    ["Are the portfolio projects live products?", "The case studies are independent interface concepts. Each page describes its scope and identifies work that would be required for a live product."],
    ["How do I start a conversation?", "Use the Contact page or email me with your goals, the people the site should serve, and any dates you are working toward."]
];
const aboutLinks = `${button("services.html", "Explore services")}${button("portfolio.html", "View work", true)}${button("contact.html", "Get in touch", true)}`;
const resume = '<a class="inline-link" href="assets/documents/Aaliyan-Ali-CV.pdf" download>Download CV</a>';

write("index.html", layout("Full Stack Developer", description, `
<section class="wrap hero">
    <div class="hero-copy"><p class="eyebrow">Developer portfolio <span> / </span> Islamabad, Pakistan</p><h1>Aaliyan <em>Ali.</em></h1>
    <p class="role"><span class="visually-hidden">Full Stack Developer and Computer Science Student</span><span aria-hidden="true" data-typing="Full Stack Developer|Computer Science Student|Frontend Developer">Full Stack Developer</span></p>
    <p class="lead">I build web interfaces and the systems behind them. I’m studying computer science at PMAS Arid Agriculture University and developing my full stack practice.</p>
    <div class="actions">${button("portfolio.html", "View my work")}${button("contact.html", "Contact me", true)}${resume}</div></div>
    <figure class="portrait"><img src="assets/images/profile.jpg" width="600" height="600" alt="Portrait of Aaliyan Ali"><figcaption><span>AA / Islamabad, PK</span><span>Full stack development</span></figcaption></figure>
</section>
<section class="tech-band" aria-label="Technology stack"><div class="wrap"><p class="eyebrow">Technology stack</p><ul><li>HTML5</li><li>CSS3</li><li>JavaScript</li><li>C#</li><li>SQL</li><li>Node.js</li><li>GitHub</li><li>REST APIs</li><li>Responsive Web Design</li></ul></div></section>
<section class="wrap section split"><h2>How I build</h2><div><p class="lead">I start with what a visitor needs to do, then work back to the pages, data, and interactions that support it.</p><p>I use projects to practice decisions I can explain and test, from mobile navigation to maintaining a clear separation between interface and data.</p><a class="inline-link" href="about.html">More about me</a></div></section>
<section class="wrap section"><div class="section-head"><h2>Selected work</h2><a href="portfolio.html" class="inline-link">All ${projects.length} projects</a></div><div class="work-grid">${projects.slice(0, 4).map((project) => preview(project)).join("")}</div></section>
<section class="band"><div class="wrap section split"><div><h2>Development services</h2><p>From an existing design to a complete responsive website.</p><a class="inline-link" href="services.html">See all services</a></div><ul class="service-index">${services.slice(0, 6).map(([id, title]) => `<li><a href="services.html#service-${id}">${title}</a></li>`).join("")}</ul></div></section>
<section class="wrap section"><h2>Portfolio at a glance</h2><div class="stats">${[[projects.length, "Project studies"], [projects.length + 6, "HTML pages"], [new Set(projects.map((project) => project.category)).size, "Project categories"]].map(([value, label]) => `<div><strong data-counter="${value}">${value}</strong><span>${label}</span></div>`).join("")}</div></section>
<section class="wrap section"><h2>From idea to delivery</h2><ol class="process">${workflow.map(([title, body]) => `<li><h3>${title}</h3><p>${body}</p></li>`).join("")}</ol></section>
<section class="band"><div class="wrap section"><h2>Development principles</h2>${tiles([["Maintainable code", "Keep responsibilities clear and make names describe behavior."], ["Accessible, responsive design", "Keep reading order, keyboard access, and touch targets usable."], ["Reliable user journeys", "Check errors and loading states, and keep assets and scripts focused."]])}</div></section>
<section class="wrap section split"><div><h2>Common questions</h2></div>${faq(questions)}</section>
<section class="wrap section"><div class="slider" aria-label="Project image slider"><div class="section-head"><h2>Project interface tour</h2><div class="actions slider-buttons"><button data-slide-step="-1" type="button" aria-label="Previous slide">‹</button><button data-slide-pause type="button" aria-pressed="false">Pause</button><button data-slide-step="1" type="button" aria-label="Next slide">›</button></div></div>${projects.slice(0, 4).map((project, index) => `<figure data-slide${index ? " hidden" : ""}>${image("", project, "desktop")}<figcaption><a href="${projectUrl(project)}">${project.name}</a></figcaption></figure>`).join("")}<p data-slide-status aria-live="off">1 of 4</p></div></section>
<section class="band"><div class="wrap section section-head"><h2>Have a project in mind?</h2>${button("contact.html", "Start a conversation")}</div></section>`, { active: "Home", home: true }));

const skills = [
    ["Frontend", "HTML, CSS, JavaScript, and React experience. The portfolio itself uses vanilla JavaScript."],
    ["Backend", "Node.js, Express, ASP.NET, and REST API fundamentals."],
    ["Languages", "JavaScript, C++, C#, and SQL."], ["Databases", "SQL, PL/SQL, and Oracle APEX development."],
    ["Tools", "GitHub, Jira, and browser developer tools."], ["Engineering", "Object-oriented programming, requirements, and testing."],
    ["Machine learning", "Explored the field during the NCERT internship."], ["Mobile development", "Responsive mobile interfaces and an interest in native application development."]
];
write("about.html", layout("About", "Aaliyan Ali’s education, development experience, and technical interests.", `
<section class="wrap section page">${crumb("", "About")}
${heading("About me", "I’m Aaliyan Ali, a full stack developer and computer science student. I’m interested in how software design choices affect the people using the product.")}
<div class="split about-intro"><div><h2>Education</h2><p class="lead">BS Computer Science · ${escape(profile.university)}</p><p>September 2024–Present. My interests include software engineering, database-driven applications, and accessible web development.</p></div><img class="about-photo" src="assets/images/profile.jpg" width="600" height="600" alt="Aaliyan Ali"></div></section>
<section class="band"><div class="wrap section"><h2>My journey</h2><div class="timeline">
${[["Computer science education", "I’m studying programming fundamentals, data, and software development."], ["Frontend exploration", "I’ve used web projects to practice navigation, responsive layouts, and interaction states."], ...profile.experience.slice().reverse().map(([company, role, date]) => [company, `${role} · ${date}`]), ["Continued development", "I’m using case studies to explore frontend engineering, application design, and emerging technologies."]].map(([title, body]) => `<details><summary>${title}</summary><p>${body}</p></details>`).join("")}</div></div></section>
<section class="wrap section"><h2>Technical skills</h2><div data-tabs><div role="tablist" aria-label="Skill categories">${skills.map(([name], i) => `<button type="button" role="tab" id="skill-tab-${i}" aria-controls="skill-panel-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${name}</button>`).join("")}</div>${skills.map(([name, body], i) => `<section role="tabpanel" tabindex="0" id="skill-panel-${i}" aria-labelledby="skill-tab-${i}"${i ? " hidden" : ""}><h3>${name}</h3><p>${body}</p></section>`).join("")}</div></section>
<section class="wrap section split"><div><h2>What I’m working toward</h2><p>I want to build reliable applications and get better at explaining technical tradeoffs. I’m especially interested in software engineering, AI, web applications, and the problems people encounter in everyday workflows.</p></div><div><h2>Résumé</h2><p>View the supplied résumé or download a copy.</p><div class="actions"><a class="inline-link" href="assets/documents/Aaliyan-Ali-CV.pdf">View CV</a>${resume}</div></div></section>
<section class="wrap section actions">${aboutLinks}</section>`, { active: "About" }));

write("services.html", layout("Services", "Responsive web development, UI implementation, and maintainable full stack services.", `
<section class="wrap section page">${crumb("", "Services")}${heading("Web development services", "Choose the kind of work you need, from a focused interface update to a multi-page website.")}
<div class="services">${services.map(([id, title, icon, summary, tools, delivery, use]) => `<details id="service-${id}"><summary><span aria-hidden="true">${icon}</span>${title}</summary><div><p>${summary}</p><dl><dt>Features and deliverables</dt><dd>${delivery}</dd><dt>Technologies</dt><dd>${tools}</dd><dt>Suitable for</dt><dd>${use}</dd></dl>${button(`contact.html?service=${id}`, "Ask about this service")}</div></details>`).join("")}</div></section>
<section class="band"><div class="wrap section"><h2>How an inquiry becomes a project</h2>${tiles([["Share the problem", "Send your goal and any existing site or documents."], ["Agree on scope", "Identify the pages, interactions, and handoff materials."], ["Review and iterate", "Use concrete examples to check what works before delivery."]])}</div></section>
<section class="wrap section split"><div><h2>Service questions</h2><p>I work through requirements, design, development, and testing with a focus on keeping the implementation understandable.</p></div>${faq(questions)}</section>
<section class="band"><div class="wrap section section-head"><h2>Discuss your requirements</h2>${button("contact.html", "Contact me")}</div></section>`, { active: "Services" }));

const categories = [...new Set(projects.map((project) => project.category))].sort();
const toolNames = [...new Set(projects.flatMap((project) => project.tools))].sort();
const options = (items) => items.map((item) => `<option>${item}</option>`).join("");
write("portfolio.html", layout("Portfolio", "Browse fifteen independent interface concepts, from business websites to learning tools and dashboards.", `
<section class="wrap section page">${crumb("", "Portfolio")}${heading("Project index", "Fifteen independent concepts exploring how people navigate, compare information, and make decisions in a web interface.")}
<form class="filters" role="search" aria-label="Project filters"><label>Search<input name="query" type="search" placeholder="Search projects"></label><label>Category<select name="category"><option value="">All categories</option>${options(categories)}</select></label><label>Technology<select name="technology"><option value="">All technologies</option>${options(toolNames)}</select></label><label>Sort<select name="sort"><option value="index">Project order</option><option value="az">Name A–Z</option><option value="za">Name Z–A</option></select></label><div class="actions"><button data-view type="button" aria-pressed="false">List view</button><button type="reset">Clear filters</button></div></form>
<p id="project-count" role="status">${projects.length} projects</p><p id="empty" hidden>No projects match those filters. Try a different search or clear the filters.</p>
<div class="work-grid" id="project-grid">${projects.map((project, i) => preview(project, i < 2)).join("")}</div></section>`, { active: "Portfolio" }));

const field = (name, label, type = "text", attributes = "") => `<label for="${name}">${label}<input id="${name}" name="${name}" type="${type}" ${attributes} aria-describedby="${name}-error"><span class="error" id="${name}-error"></span></label>`;
const select = (name, label, values, optional = false) => `<label for="${name}">${label}<select id="${name}" name="${name}" ${optional ? "" : "required"} aria-describedby="${name}-error"><option value="">Select an option</option>${values}</select><span class="error" id="${name}-error"></span></label>`;
write("contact.html", layout("Contact", "Contact Aaliyan Ali to discuss a development project or professional opportunity.", `
<section class="wrap section page">${crumb("", "Contact")}${heading("Let’s talk about your project.", "Tell me what you’re building, who it’s for, and what you need help with.")}
<div class="contact-grid"><aside><h2>Contact details</h2><p>${escape(profile.location)}</p><a class="inline-link" id="contact-email" href="mailto:${escape(profile.email)}">${escape(profile.email)}</a> <button data-copy type="button">Copy email</button><div class="actions"><a href="${escape(profile.github)}">GitHub</a><a href="${escape(profile.linkedin)}">LinkedIn</a></div><h2>Before you send</h2><p>Include your goal, any existing website, and dates you are working toward.</p></aside>
<form id="inquiry" name="inquiry" method="POST" data-netlify="true" netlify-honeypot="bot-field"${profile.contactDelivery === "netlify" ? ' data-delivery="netlify"' : ""} novalidate>
<input type="hidden" name="form-name" value="inquiry"><p hidden><label>Leave this field empty<input name="bot-field"></label></p>
<div class="form-grid">${field("name", "Full name", "text", 'required autocomplete="name" maxlength="100"')}${field("email", "Email address", "email", 'required autocomplete="email" maxlength="180"')}
${field("phone", "Phone (optional)", "tel", 'autocomplete="tel" maxlength="35"')}${field("company", "Company (optional)", "text", 'autocomplete="organization" maxlength="120"')}
${select("service", "Service required", services.map(([id, title]) => `<option value="${id}">${title}</option>`).join(""))}${select("type", "Project type", options(["New website", "Redesign", "Application", "Other"]))}
${field("budget", "Estimated budget (optional)", "text", 'maxlength="80"')}${field("timeline", "Preferred timeline (optional)", "text", 'maxlength="80"')}</div>
${field("subject", "Subject", "text", 'required maxlength="120"')}
<label for="message">Project description<textarea id="message" name="message" rows="6" required minlength="20" maxlength="1200" aria-describedby="message-error characters"></textarea><span id="characters">0 / 1200</span><span class="error" id="message-error"></span></label>
<label class="check" for="privacy"><input id="privacy" type="checkbox" name="privacy" required aria-describedby="privacy-error">I agree to share these details so Aaliyan can reply to my inquiry.</label><span class="error" id="privacy-error"></span>
<button class="button" type="submit" disabled>Open email draft</button><p id="form-status" role="status">The form opens an email draft for you to review and send.</p><noscript><p>Use the email link to send your inquiry.</p></noscript>
</form></div></section><section class="band"><div class="wrap section split"><h2>Contact questions</h2>${faq(questions)}</div></section>`, { active: "Contact" }));

function projectArt(project, view) {
    const index = projects.indexOf(project);
    const mobile = view === "mobile";
    const detail = view === "feature" || view === "detail";
    const x = mobile ? 326 : 66;
    const y = mobile ? 22 : 55;
    const width = mobile ? 308 : 828;
    const height = mobile ? 496 : 430;
    const theme = ["#171e29", "#202332", "#152624", "#211e30", "#312721"][index % 5];
    const title = detail ? project.features[view === "feature" ? 2 : 4] : project.name;
    const desktopHero = !mobile && !detail && ["Business", "E-commerce"].includes(project.category);
    const chart = ["Dashboards", "AI"].includes(project.category);
    const sidebar = !mobile && !desktopHero;
    const left = x + (sidebar ? 169 : 23);
    const top = y + 148;
    const inner = width - (sidebar ? 190 : 46);
    const labels = project.features.slice(detail ? (view === "feature" ? 2 : 3) : 0, detail ? 6 : 3);
    const blocks = labels.map((label, j) => {
        const stacked = mobile || detail;
        const itemWidth = stacked ? inner : (inner - 20) / 3;
        const xx = left + (stacked ? 0 : j * (itemWidth + 10));
        const yy = top + (stacked ? j * 57 : chart || desktopHero ? 148 : 0);
        return `<rect x="${xx}" y="${yy}" width="${itemWidth}" height="${stacked ? 48 : 102}" rx="7" fill="#ffffff" fill-opacity=".075"/><circle cx="${xx + 13}" cy="${yy + 18}" r="3" fill="${project.color}"/><text x="${xx + 23}" y="${yy + 23}" font-size="${mobile ? 13 : 14}">${escape(label)}</text><rect x="${xx + 23}" y="${yy + 33}" width="${Math.min(itemWidth - 33, 70 + j * 9)}" height="3" rx="1" fill="#ffffff" opacity=".22"/>`;
    }).join("");
    const bars = chart && !mobile && !detail ? Array.from({ length: 13 }, (_, j) => {
        const h = 16 + ((j * (19 + index) + j * j * 7) % 85);
        return `<rect x="${left + 14 + j * (inner - 24) / 13}" y="${top + 119 - h}" width="${(inner - 30) / 22}" height="${h}" rx="4" fill="${project.color}" opacity="${.35 + j / 22}"/>`;
    }).join("") : "";
    const decorative = desktopHero ? `<path d="M${left + inner * .53} ${top + 127}l77-109 49 71 35-43 70 81z" fill="${project.color}" opacity=".65"/><circle cx="${left + inner * .75}" cy="${top + 26}" r="19" fill="${project.color}"/><text x="${left + 20}" y="${top + 55}" font-size="31" fill="#141a1b" font-weight="700">${escape(project.features[0])}</text><text x="${left + 20}" y="${top + 82}" fill="#26342f" font-size="14">${escape(project.summary)}</text>` : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540" role="img" aria-label="${escape(project.name)} ${view}">
<defs><pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M 28 0 H 0 V 28" fill="none" stroke="#fff" stroke-opacity=".14"/></pattern></defs>
<rect width="960" height="540" fill="${theme}"/><rect width="960" height="540" fill="url(#grid)"/><circle cx="${120 + index * 47}" cy="${index % 2 ? 430 : 84}" r="260" fill="${project.color}" opacity=".13"/>
<g font-family="system-ui, sans-serif" fill="#f5f7fa">
<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="17" fill="#111822" stroke="${project.color}" stroke-opacity=".5"/>
<path d="M${x} ${y + 48}h${width}" stroke="#ffffff" opacity=".19"/>
<circle cx="${x + 20}" cy="${y + 24}" r="5" fill="${project.color}"/><text x="${x + 36}" y="${y + 29}" font-size="14" font-weight="700">${escape(project.name)}</text>
<text x="${x + width - 18}" y="${y + 28}" text-anchor="end" font-size="11" fill="${project.color}">${view.toUpperCase()}</text>
${sidebar ? `<path d="M${x + 147} ${y + 49}v${height - 49}" stroke="#ffffff" opacity=".15"/>${project.features.slice(0, 5).map((label, j) => `<text x="${x + 17}" y="${y + 85 + j * 31}" font-size="12" opacity="${j === 0 ? 1 : ".65"}">${escape(label)}</text>`).join("")}` : ""}
<text x="${left}" y="${y + 91}" font-size="12" fill="${project.color}" letter-spacing="2">${escape(project.category.toUpperCase())}</text>
<text x="${left}" y="${y + 125}" font-size="${mobile ? 24 : 31}" font-weight="750">${escape(title)}</text>
${desktopHero || bars ? `<rect x="${left}" y="${top}" width="${inner}" height="134" rx="10" fill="${desktopHero ? "#eef2e5" : "#ffffff"}" fill-opacity="${desktopHero ? 1 : ".08"}"/>` : ""}
${decorative}${bars}${blocks}
${view === "poster" ? `<circle cx="480" cy="284" r="48" fill="#111822" stroke="${project.color}" stroke-width="2"/><path d="M467 261l35 23-35 23z" fill="${project.color}"/>` : ""}
</g></svg>`;
}

const views = ["desktop", "mobile", "feature", "detail"];
projects.forEach((project, index) => {
    for (const view of ["cover", ...views, "poster"]) write(media(project, view), projectArt(project, view));
    const previous = projects[(index + projects.length - 1) % projects.length];
    const next = projects[(index + 1) % projects.length];
    const gallery = views.map((view) => `<figure><a data-gallery href="../${media(project, view)}">${image("../", project, view)}</a><figcaption>${view[0].toUpperCase() + view.slice(1)} interface</figcaption></figure>`).join("");
    write(projectUrl(project), layout(project.name, `${project.summary}. Independent interface concept by ${profile.name}.`, `
<section class="wrap section page project-hero">${crumb("../", project.name, true)}
${heading(project.name, `${project.summary} for ${project.audience.toLowerCase()}.`, `Case study ${number(project)} / ${project.category} / Independent concept`)}
${tags(project)}
<figure class="project-cover">${image("../", project, "cover", true)}</figure></section>
<section class="wrap section split"><div><h2>Overview</h2><p>${project.name} explores how ${project.audience.toLowerCase()} can move from an overview to a useful detail screen. The scope covers the interface structure and presentation of sample content.</p></div><div><h3>Problem</h3><p>${project.problem}</p><h3>Proposed solution</h3><p>${project.solution}</p></div></section>
<section class="band"><div class="wrap section"><h2>Interface features</h2><p>These features are shown as interface designs. The case study gallery and video are interactive portfolio components.</p><ul class="feature-list">${project.features.map((feature) => `<li>${feature}</li>`).join("")}</ul></div></section>
<section class="wrap section split"><div><h2>Technology and design</h2><p>The case study uses semantic HTML and the shared CSS layout. SVG renders the interface studies, and vanilla JavaScript provides the gallery controls.</p></div><div><h3>Layout and accessibility</h3><p>The ${project.category.toLowerCase()} concept pairs a dark interface with a ${project.color} accent. The desktop view gives the overview and supporting information room to coexist. The mobile view prioritizes one reading column and prominent labels.</p></div></section>
<section class="wrap section"><h2>Project gallery</h2><p>Desktop, mobile, feature, and detail explorations.</p><div class="gallery">${gallery}</div><dialog id="lightbox" aria-label="Project image viewer"><button data-close type="button" autofocus>Close</button><figure><img alt="" width="960" height="540"><figcaption></figcaption></figure><div class="actions"><button data-gallery-step="-1" type="button">Previous</button><button data-gallery-step="1" type="button">Next</button><button data-zoom type="button" aria-pressed="false">Zoom</button></div></dialog></section>
<section class="wrap section"><h2>Video walkthrough</h2><video controls playsinline preload="none" width="960" height="540" poster="../${media(project, "poster")}"><source src="../assets/videos/${project.id}.webm" type="video/webm"><a href="../assets/videos/${project.id}.webm">Download the walkthrough</a></video><p class="caption">Silent visual walkthrough: ${project.features[0]}, the mobile layout, ${project.features[2].toLowerCase()}, and ${project.features[4].toLowerCase()}.</p></section>
<section class="wrap section split"><div><h2>Development process</h2><p>The study started by identifying the primary reader and the task. A desktop overview established the content hierarchy, then a mobile layout and two feature views tested how the same information could be reorganized.</p></div><div><h3>Challenge and response</h3><p>${project.problem} ${project.solution}</p><h3>Responsive behavior</h3><p>Desktop uses a wider workspace. Tablet retains the grouped content with narrower columns, and mobile reorganizes it into a vertical sequence.</p></div></section>
<section class="band"><div class="wrap section"><h2>Interface flow</h2><ol class="flow"><li>${project.features[0]}</li><li>${project.features[2]}</li><li>${project.features[4]}</li></ol><h3>Outcome and next steps</h3><p>The visual study makes the proposed flow concrete. A working application would require accessible controls for its domain, realistic data, and testing with ${project.audience.toLowerCase()}.</p></div></section>
<nav class="wrap section project-nav" aria-label="Project navigation"><a href="${previous.id}.html">Previous · ${previous.name}</a><a href="../portfolio.html">Back to portfolio</a><a href="${next.id}.html">Next · ${next.name}</a></nav>`, { prefix: "../", active: "Portfolio" }));
});

write("404.html", layout("Page unavailable", "Find the right page in Aaliyan Ali’s portfolio.", `<section class="wrap section page">${heading("Page unavailable", "That address doesn’t point to a portfolio page.", "404")}${button("index.html", "Go home")} ${button("portfolio.html", "View portfolio", true)}</section>`));
const paths = [...Object.values(pages), ...projects.map(projectUrl)];
const base = profile.siteUrl.replace(/\/$/, "");
// Absolute URLs are required for sitemap entries. Keep the XML valid before hosting is configured.
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${base ? paths.map((path) => `\n  <url><loc>${escape(base + "/" + (path === "index.html" ? "" : path))}</loc></url>`).join("") : ""}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\n${base ? `Sitemap: ${base}/sitemap.xml\n` : ""}`);
