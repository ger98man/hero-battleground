# Designer folder

Everything related to the game's art goes here: sketches, sources, 3D models, fonts
and final images. The game itself **does not read** this folder: it only takes images from `public/img/`.
Final files get there from `design/export/` (see below).

## What goes where

| Folder | What's inside |
|---|---|
| `inbox/` | Incoming. If you don't know where to put something, put it here and the developer will sort it out. |
| `references/` | References, mood boards, screenshots of other games for mood. Not used in the game. |
| `concepts/` | Sketches and concepts: variants of heroes, troops, screens. |
| `sources/heroes/` | Hero portrait sources (PSD, Krita, Procreate and so on). |
| `sources/units/` | Creature (troop) sources. |
| `sources/ui/` | Interface mockups: screens, buttons, frames, panels (Figma, PSD). |
| `sources/backgrounds/` | Backgrounds: battlefield, main screen, pages. |
| `sources/icons/` | Icons: skills, artifacts, stats, troop tags, resources. |
| `sources/effects/` | Battle effects: strikes, projectiles, spells, particles. |
| `sources/animations/` | Animations and sprite sheets (After Effects, Spine, frame-by-frame sheets). |
| `sources/3d/` | 3D models and scenes (Blender, FBX, GLB, textures). |
| `fonts/` | Fonts and a file with their license. |
| `export/` | **Ready for the game.** The structure mirrors `public/img/`. |

Inside any folder you can create subfolders per faction: `dawn/`, `ash/`, `grove/`, `rot/`.

## Final images for the game (`export/`)

| Folder in `export/` | Where it goes in the game | What it is | Format |
|---|---|---|---|
| `figures/` | `public/img/figures/` | Hero and creature portraits. **Already works:** the game shows the picture instead of the temporary figure by itself. | PNG, 1:1 square, ideally 512×512, transparent or dark background |
| `ui/` | `public/img/ui/` | Interface elements | PNG or SVG |
| `backgrounds/` | `public/img/backgrounds/` | Backgrounds | WebP or JPG, up to 1920 wide |
| `icons/` | `public/img/icons/` | Icons | SVG or PNG 128×128 |
| `effects/` | `public/img/effects/` | Effects and sprite sheets | PNG with transparency |

Hooked up in the game so far: portraits and creature figures (`figures/`), hero face portraits (`portraits/`),
battle animations (`units/<id>/<kind>.gif`), the battlefield (`backgrounds/battlefield.jpg`, no grid or objects painted in)
and battlefield obstacles (`objects/`: `rocks_tall`, `rocks_wide`, `log`, `fence`, `spring`, `well`, transparent PNG).
The other folders are for the future: when the first files appear, the developer will hook them up in code.

To get a picture into the game, the developer copies the file from `design/export/...` to the same path
in `public/img/...` and pushes the changes. You can put files straight into `public/img/figures/` if you work with git yourself.

## How to name files

- Latin letters, lowercase, words separated by `_`: `dawn_paladin.png`, `btn_end_turn.png`.
- A hero or creature portrait is named exactly by its `id`. The list of all `id`s with prompts is
  in [`docs/art-prompts.md`](../docs/art-prompts.md) (for example `dawn_paladin`, `dawn_griffin`).
- Source versions get a suffix: `dawn_paladin_v2.psd`. `export/` holds only the latest version, without a suffix.
- No spaces or non-Latin characters in names of files that go into the game.

## Large files (Git LFS)

Heavy sources in `design/` (`.psd`, `.psb`, `.kra`, `.procreate`, `.ai`, `.fig`, `.sketch`, `.tif`,
`.blend`, `.fbx`, `.obj`, `.glb`, `.max`, `.ma`, `.ztl`, `.spp`, `.aep`, `.mp4`, `.mov`, `.zip`)
are stored via [Git LFS](https://git-lfs.com); the list is in `.gitattributes` at the repository root.
Before your first commit of such files, run `git lfs install` once.
GitHub has a limited free LFS quota, so really huge files (gigabytes) are better
kept in the cloud, with a link placed here in a text file.

Final images in `public/img/` are regular git files and don't need LFS.

If you don't work with git, just send the files to the game owner, who will sort them into these folders.
