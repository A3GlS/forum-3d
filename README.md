# Forum 3D

Build a floor map for a conference, open day or community meetup. Arrange stands, place a team on the map and guide visitors through a sequence of stops. Each event is a JSON file that you can edit in a browser or commit alongside your own site.

**[Open Studio](https://xasan044.github.io/forum-3d/studio.html?lang=en&event=meetup)** · [Take the original tour](https://xasan044.github.io/forum-3d/?demo=1) · [Try a smaller event](https://xasan044.github.io/forum-3d/?event=meetup&lang=en) · [O‘zbekcha](docs/GUIDE.md#uz) · [По-русски](docs/GUIDE.md#ru)

[![Forum 3D Studio showing the example meetup layout](docs/studio.jpg)](https://xasan044.github.io/forum-3d/studio.html?lang=en&event=meetup)

## Help test the map

[Try the short challenge](https://xasan044.github.io/forum-3d/join.html?lang=en) · [O‘zbekcha sinov](https://xasan044.github.io/forum-3d/join.html) · [Share a field report](https://github.com/Xasan044/forum-3d/issues/new?template=experience.yml)

Did you find the coffee break? Can you move a stand on a phone? Reports about confusing steps help as much as successful trials. If you use Forum 3D in a project, you can share a public example with permission.

**For contributors** — browse [open starter tasks](https://github.com/Xasan044/forum-3d/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22), [all open issues](https://github.com/Xasan044/forum-3d/issues) or the [contribution guide](CONTRIBUTING.md).

## Make your first event

1. In [Studio](https://xasan044.github.io/forum-3d/studio.html?event=meetup&lang=en), choose **New map** or edit the meetup template. Give your event a unique ID such as `campus-day`.
2. Set the dimensions in metres. Open **Layout**, add a stand and a marker, then click the plan to move the selected item. Change its label, role and tasks.
3. Select **View in 3D**. Follow the tour and use **Studio** to return to your draft. Select **Download JSON** to keep a copy. The draft lives in the current tab.
4. Add the file to your fork [using the command below](#publish-a-map) or follow the [two-file instructions](docs/FORMAT.md#register-an-event). You can host multiple events on one static site.

## Explore the examples

| Event | What it demonstrates | Source |
| --- | --- | --- |
| [Forum](https://xasan044.github.io/forum-3d/?event=forum&demo=1) | Two floors, 64 stands, 17 team markers, ten roles and a four-stop tour at Yoshlar ijod saroyi | [forum.json](events/forum.json) |
| [Dev Meetup](https://xasan044.github.io/forum-3d/?event=meetup&demo=1&lang=en) | A single hall with a stage, seating, four stands and five markers | [meetup.json](events/meetup.json) |

The counts describe the sample files. All staff codes and movements are simulated. The floor plans are approximate and should never be used for emergency navigation.

[![The original two-floor forum in the 3D viewer](docs/viewer.jpg)](https://xasan044.github.io/forum-3d/?demo=1)

## Run locally

Use a static HTTP server. The app has no build step and requires no account, database, bot token or API key.

```sh
git clone https://github.com/Xasan044/forum-3d.git
cd forum-3d
python3 -m http.server 8000 --bind 127.0.0.1
```

On Windows use `py -m http.server 8000 --bind 127.0.0.1`. Open [Studio](http://127.0.0.1:8000/studio.html?lang=en) or the [viewer](http://127.0.0.1:8000/). Stop the server with Ctrl+C. Opening the HTML directly from disk can prevent module and JSON loading.

## Publish a map

With Node.js 20 or newer, run these commands in your fork. Use the path of your downloaded JSON. The import command validates the file, checks for duplicates and updates the catalog.

```sh
npm run event:add -- /path/to/campus-day.json
npm test
```

Use `npm run event:add -- /path/to/campus-day.json --default` instead of the first command to select a new default event. Review and commit the two changed files under `events/`. Serve the repository root on GitHub Pages or another HTTPS static host. Keep the relative paths intact. The public runtime consists of `index.html`, `studio.html`, `join.html`, `src/`, `events/` and the two screenshots in `docs/`.

## Link or embed

| URL on your host | Result |
| --- | --- |
| `?event=meetup&lang=en` | Open the meetup with English controls |
| `?event=forum&stop=B05` | Open the coffee break card on floor 2 |
| `?demo=1` | Start the default event’s tour |
| `?view=plan` | Open the 2D floor plan without the 3D engine |
| `studio.html?event=meetup` | Edit a copy of the meetup template |

```html
<iframe title="Event map" src="https://xasan044.github.io/forum-3d/?event=meetup&amp;lang=en"
        width="100%" height="650" loading="lazy"></iframe>
```

To integrate with Telegram, set the Mini App URL in your own bot to the hosted HTTPS viewer. Telegram integration is optional. The controls support Uzbek and English. Labels and tasks use the language you put in the event file.

## Architecture

| Module | Responsibility |
| --- | --- |
| [src/format.js](src/format.js) | Data contract, validation and catalog loading |
| [src/scene.js](src/scene.js) | Three.js renderer, floor geometry, camera and animated markers |
| [src/plan.js](src/plan.js) | SVG floor plan shared by Studio and the 2D viewer |
| [src/app.js](src/app.js) | Event selection, search, role filters, cards and tours |
| [src/studio.js](src/studio.js) | Editing, undo, local drafts, file import and export |

Three.js r160 loads from jsDelivr when opening a 3D map. The viewer uses Manrope from Google Fonts and can load the Telegram bridge inside Telegram. If WebGL or the 3D dependency is unavailable, the viewer switches to the 2D plan. Studio uses local project modules. There is no GPS tracking or built-in upload service. Review all public files for sensitive text before publishing.

## Contribute

Start with [CONTRIBUTING.md](CONTRIBUTING.md), the [event format](docs/FORMAT.md) or [the user guide](docs/GUIDE.md). Run `npm test` to check the catalog and data. No package installation is required for the unit tests.

The project’s original code and documentation use the [MIT License](LICENSE). External libraries, fonts, third-party names, marks and venue materials retain their respective terms.
