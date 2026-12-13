# Static deployment

The website is prepared for static hosting. No deployment URL has been assigned.

## GitHub Pages

1. Create or select a repository for this portfolio and place the contents of this folder in its root. Keep nested project paths and the `.nojekyll` file.
2. Set `siteUrl` in `content/profile.json` to the Pages URL. For a project repository, use the address displayed by GitHub Pages, including the repository path. Run `node tools/build.mjs` and commit the generated files.
3. In **Settings → Pages**, choose **Deploy from a branch**, then select the publishing branch and **/ (root)**. Save the settings.
4. Check the published home, a nested project, a video, a deliberately missing path, and the email-draft form.

The sitemap stays empty until `siteUrl` is set. The configured base URL also lets a hosted custom 404 load assets when the missing address is nested.

## Netlify

1. Import a dedicated repository with this folder at the root or upload this folder for a manual deploy. For a monorepo import, set the base directory to `aaliyan-portfolio`.
2. Publish the folder containing `index.html`. The included `netlify.toml` uses `.` and has no SPA redirect. No build command is necessary.
3. Add the generated site URL to `content/profile.json`, regenerate the site, and redeploy.
4. Use the default email workflow or enable Netlify Forms as described in the README. Test the contact workflow and the custom 404 on the deployed copy.
