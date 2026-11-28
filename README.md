# Character Archive

A one-stop archive of my roleplay characters across Jcink sites, hosted on GitHub Pages.

- `index.html` is the roster, with a site switcher and group/status filters.
- `character.html?id=<id>` is a single character's dossier.
- `data/sites.json` holds each site: its name, link, theme and member-group colors.
- `data/characters/<id>.json` holds one file per character. `data/characters/index.json` lists which ones are shown.
- `themes/base.css` is the shared layout and only uses CSS variables.
- `themes/<site>.css` is a site skin: variables, fonts and flourishes. Each site gets its own.

## Adding a character
1. Copy an existing file in `data/characters/` and rename it to the new character's id, for example `nam-hanjae.json`.
2. Fill in the fields, then add the id to `data/characters/index.json`.

## Adding a site
1. Add an entry to `data/sites.json` with a `theme` name and its group colors.
2. Create `themes/<theme>.css` by copying `themes/dyk.css` and changing the variables.
