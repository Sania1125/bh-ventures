# B&H Ventures website

Static website with no build step. The deployed URL is assumed to be
https://sania1125.github.io/bh-ventures/.

## Run locally

Open index.html in a browser, or run `python3 -m http.server 8000` in this
directory and visit http://localhost:8000/. The local server is preferable for
testing network behavior and browser developer tools.

| File | Purpose |
| --- | --- |
| index.html | Content, semantic layout, metadata, and schema |
| style.css | Design tokens, responsive styles, themes, and motion |
| app.js | Navigation, theme, project selection, and form behavior |
| config.js | Public email address and HTTPS form endpoint |
| assets/ | Responsive hero art, project mockups, social card, favicon, and OFL fonts |

## Contact delivery

The form works in brief mode immediately and never sends personal data in that
mode. To receive enquiries, create an endpoint with your chosen form provider
and verify the recipient address. In config.js, set endpoint to that provider's
public HTTPS submission URL and email to your approved public business address.
The provider must accept cross-origin multipart POST requests and use a
successful HTTP status only when it accepts the submission. Keep API keys or
other secrets out of config.js and the public repository.

Test a submission from the deployed site, check delivery in the actual inbox,
and review the provider’s spam settings. Test a rejected submission as well.
Add a privacy notice describing the provider and how long enquiries are kept.

## Content and deployment

The retail and logistics work are labelled concepts. Replace these with
permission-cleared real projects and measured results when available. The
testimonial section contains an explicit placeholder. Add approved client
quotes before submitting for judging. The hero artwork was AI-generated.
Check your competition’s artwork disclosure rules before entry.

For GitHub Pages, publish the root of the main branch. Use the contents of this
directory as the site root and retain relative paths. For a new domain, update
the canonical URL, social metadata and structured data in index.html. After
publishing, test the share preview, enquiry delivery, navigation and themes.
Run Lighthouse on the final public URL in both mobile and desktop modes.

## Competition walkthrough

The judging additions are available on the homepage. The dispatch demo uses
sample deliveries and records local actions only. The case study compares an
explicit six-action manual reference workflow with a two-action task in the
demo. It does not estimate time savings or report client results.

The project-fit tool recommends a starter scope based on two selections and
can carry it into the consultation form. The design walkthrough is a
60-second, silent MP4 made from screenshots of the working site. The page
provides an equivalent text transcript and before/after mobile examples.
