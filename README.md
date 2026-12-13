# Aaliyan Ali · Interactive Developer Portfolio

Devixo Solutions Internship Task 02. A static portfolio and service website for Aaliyan Ali, a full stack developer and computer science student in Islamabad.

[Desktop preview](screenshots/index-1440.png) · [Mobile preview](screenshots/index-390.png) · [Project index](screenshots/portfolio-1440.png)

## Run locally

Open `index.html` in a browser. For a consistent origin for theme storage, video playback, and clipboard access, serve the folder over localhost. For example, from this directory run `python -m http.server 8000` and visit `http://localhost:8000/`.

The checked-in site uses HTML5, CSS3, and vanilla JavaScript. No install or build step is required to view it. See [deployment](DEPLOYMENT.md), [feature traceability](FEATURE_CHECKLIST.md), and the [test report](TEST_REPORT.md).

## Pages and files

| Location | Purpose |
| --- | --- |
| `index.html`, `about.html`, `services.html`, `portfolio.html`, `contact.html` | Main pages |
| `projects/`, `404.html` | 15 individual case studies and an error page |
| `content/profile.json`, `content/projects.json` | Editable profile and structured project data |
| `assets/css/`, `assets/js/` | Shared visual system and interactions |
| `assets/images/`, `assets/videos/`, `assets/documents/` | Portrait, brand, project media, and résumé |
| `tools/`, `screenshots/` | Development scripts and captured desktop and mobile views |

## Edit and rebuild

- Edit `content/profile.json` for the name, email, social links, location, university, and experience. The display name in the large home headline and the AA mark are intentional typographic branding. Edit those in `tools/build.mjs` and update the favicon graphic there if the initials change.
- Replace `assets/images/profile.jpg` and `assets/documents/Aaliyan-Ali-CV.pdf` to update the portrait and CV. Adjust image dimensions and alt text in the generator if the file format or person changes. Review the résumé for personal details before publishing.
- Change theme tokens at the top of `assets/css/site.css`.
- Add or edit a concept in `content/projects.json`, using a unique lowercase URL slug, category, summary, audience, six features, accent color, problem statement, and proposed solution. The generator builds the project page, links, index, and interface artwork.
- Run `node tools/build.mjs` to regenerate the authored HTML, sitemap, and SVGs. The JavaScript and CSS source files are maintained directly.
- The original project media is drawn as SVG, with individual cover, desktop, mobile, feature, detail, and poster files. Edit the generator to change the composition. Run `node tools/videos.mjs` to render the four views to a silent WebM, or replace `assets/videos/<project-id>.webm` with a compatible recording. Update the source MIME type in the generator if the video format changes.

## Contact behavior

The default form validates fields in the browser and opens the visitor’s email app with a draft. The visitor sends the message. The website stores no contact form values and contains no secret keys. Native email and social links provide alternatives.

To configure Netlify Forms, enable form detection in the Netlify project, add `"contactDelivery": "netlify"` to `content/profile.json`, run the build script, and redeploy. Verify a controlled submission through Netlify before relying on delivery. Client-side validation is usability feedback. A live form service must enforce its own size, spam, and abuse limits.

## Testing and accessibility

The site uses semantic headings and navigation, visible keyboard focus, a skip link, accessible dialogs, a keyboard-operable skill tablist, labeled fields, inline errors, and reduced-motion support. Browser automation is a development tool and does not ship in the page scripts.

To rerun the audit, use Node and Playwright with an available Chromium browser. Install Playwright in a development environment or point the `AA_PLAYWRIGHT` environment variable to an existing Playwright module. Run `node tools/audit.mjs`. The helper defaults to Microsoft Edge and accepts `AA_CHANNEL=chrome` for Google Chrome.

The concepts demonstrate interface design. They have no commercial client claims or live application backend. The video format is WebM. See [asset credits](ASSET_CREDITS.md) and the test report for verification limits.
