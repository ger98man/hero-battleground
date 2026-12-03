# Rules for changes in this repository

## Language

The game is English-first for an international community. Write all new UI text, server messages,
code comments, docs, wiki pages and changelog entries in English.

## Player documentation

Players read the game description on the `/wiki` page. Its text lives in markdown:

- `docs/wiki/NN-slug.md`: wiki sections (ordered by number, address `/wiki/slug`, title is the first `# …` line).
- `docs/CHANGELOG.md`: the changelog (the "Changelog" tab, newest entries first).

Every PR that changes what a player sees or feels (mechanics, balance numbers,
rewards, interface, new modes), in the same PR:

1. Updates the relevant `docs/wiki/` sections so the numbers match the code.
2. Adds an entry to `docs/CHANGELOG.md` in plain player language, with a date (YYYY-MM-DD).
3. Sets a status mark: ✅ In game, 🧪 Coming soon (built, but not in main yet),
   📝 Planned (decided, not built), 💬 Under discussion (a proposal with no decision).
   After merging, the PR changes 🧪 to ✅ in its sections.

Names of classes, artifacts and skills are working names until the game owner approves them.
