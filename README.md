# Character Archive

A one-stop archive of my roleplay characters across Jcink sites, hosted on GitHub Pages.

- `index.html` is the roster, with a site switcher and group/status filters.
- `character.html?id=<id>` is a single character's dossier.
- `data/sites.json` holds each site: its name, link, theme and member-group colors.
- `data/characters/<id>.json` holds one file per character. The roster finds every file in that folder automatically. `index.json` is only a backup list in case GitHub's API is unavailable.
- `themes/base.css` is the shared layout and only uses CSS variables.
- `themes/<site>.css` is a site skin: variables, fonts and flourishes. Each site gets its own.

## Adding or editing a character
Use the form: **+ NEW CHARACTER** on the roster, or **EDIT FILE** on a character's page.
Clicking **Save to GitHub** copies the finished file and opens GitHub's new-file or edit page.
Paste the file if it isn't already filled in, then click **Commit changes**. Nothing is stored in your browser.

## Adding a site
1. Add an entry to `data/sites.json` with a `theme` name and its group colors.
2. Create `themes/<theme>.css` by copying `themes/dyk.css` and changing the variables.
