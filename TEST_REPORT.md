# Portfolio verification

## Results

| Check | Result |
| --- | --- |
| Page coverage | All 21 HTML pages loaded with a single primary heading. |
| Responsive coverage | All 21 pages passed horizontal-overflow checks at 320, 375, 390, 480, 768, 1024, 1280, 1440, and 1920 px. |
| Visual coverage | 42 full-page captures at 390 and 1440 px. Page compositions were reviewed in desktop and mobile contact sheets. |
| Routing and assets | The local test server used a `/portfolio/` prefix to simulate repository-based hosting. 131 distinct internal link targets resolved. Referenced page images decoded in the screenshot audit. |
| Project media | All 15 native video players loaded and played their corresponding local WebM. Four views per case study were generated, alongside individual covers and posters. |
| Main interactions | Mobile menu open and Escape, theme switch and persistence, FAQ toggle, form validation, first-error focus, previous and next slide, carousel pause, animated typing, data counter, and back-to-top passed. |
| Additional interactions | Search, category and technology filters, empty results, reset, sorting, phone-width list layout, skill tabs by keyboard, project navigation, lightbox zoom, Escape and arrow navigation, simulated touch swipe, service prefill, character count, email clipboard copy and toast passed. |
| Browser exceptions | No uncaught page exceptions in the primary audit context. |

## Browser and accessibility coverage

Microsoft Edge was available for automated tests. Google Chrome, Firefox, and Safari were not tested. Keyboard coverage included navigation dismissal, tab switching, the gallery dialog, and focus on invalid form fields. Reduced-motion mode was used for the primary layout run. A separate motion-enabled check verified typing and counters. A formal WCAG conformance audit was outside this verification.

## Performance and media

The runtime uses local system fonts, lazy image loading, dimensioned media, and videos configured with `preload="none"`. The 15 videos total about 4.9 MB. No Lighthouse scores were measured. Walkthroughs are silent WebM recordings of visual studies and do not show completed backend workflows.

## Fixes and unverified paths

- The screenshot audit explicitly loads lazy images so gallery images appear in full-page captures.
- Sort order changes the DOM order so keyboard navigation follows the results. The compact list layout works at 320 px.
- The audit verifies video playback in Edge. Device-native video fullscreen and Safari playback were not tested.
- Actual mail app handoff, sent email, and Netlify form delivery were not tested. Hosting, hosted 404 handling, and search engine indexing remain unverified. Configure the real site URL to populate the sitemap.
- No failures remained in the checks listed as passed.
