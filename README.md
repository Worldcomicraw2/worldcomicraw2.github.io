# Worldcomicraw2

Static manga information and chapter website published from this repository with GitHub Pages.

## Publishing
- Source branch: `main`
- Site URL: https://worldcomicraw2.github.io/
- Main entry: `index.html`
- Canonical chapter reader: `/chapters/<chapter-slug>/` (legacy query URLs still supported)
- Public data: `data/content.json`, `data/manual-chapters.json`, `data/upcoming-chapters.json`, and `data/extra-chapters.json`

## Admin
The browser-based admin pages use a GitHub token to update this repository's JSON data and upload images. The token is stored in the current browser session and is removed when the admin logs out. Use a fine-grained token with access only to this repository and Contents read/write permission. Never put a token in public HTML or commit it to the repository.

## Ads
Independent ad sections are configured in `data/ads-config.json` and managed through `/admin/ads-v3.html`. Enabled script-only units are loaded once per distinct script URL. Provider approval and site verification may need to be updated for the new domain. The migration preserves all saved codes and enable flags.

## Automation
- `.github/workflows/build-chapter-pages.yml` generates static chapter pages and the sitemap when chapter data changes.
- GitHub Pages publishes the site from the repository's configured Pages source.
- Do not rerun the old ZIP extraction workflow unless deliberately restoring the archived original project; it may overwrite current site files.
