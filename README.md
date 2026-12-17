# Forum 3D

An interactive map for event organizers at Yoshlar ijod saroyi in Tashkent, Uzbekistan. Find a registration desk, see which role covers a stand, or follow a four-stop tour across two floors. The interface is in Uzbek and runs in a browser or a Telegram Mini App.

**[Start the guided demo](https://xasan044.github.io/forum-3d/?demo=1)** · [Explore the map](https://xasan044.github.io/forum-3d/) · [O‘zbekcha qo‘llanma](docs/GUIDE.md#uz) · [Инструкция на русском](docs/GUIDE.md#ru)

## Try it in a minute

1. Open the guided demo. The camera moves to **A02**, the registration desk on floor 1.
2. Choose **Keyingi joy** to visit **A07** in the GOLD hall, **B01** at the networking stage, and **B05** at the coffee break.
3. Select **Yakunlash** to return to the floor overview. Open **Jamoa ro‘yxati** on a phone. On desktop the roster is already visible.
4. Search for **media** on floor 2. Select **B06** to see the role, location and tasks. Switch to **1-qavat** to clear the filters.

| Floor | Sample staff | Stands | Places to explore |
| --- | ---: | ---: | --- |
| 1 | 10 | 41 | Lobby, registration, partner stands, meeting rooms |
| 2 | 7 | 23 | Stage, networking area, coffee break |

The 17 markers represent ten roles. Positions follow scripted paths. The layout is approximate. Use venue signage and staff guidance for actual navigation or emergencies.

## Run locally

Use a recent browser with WebGL and an internet connection. There is no build step, database, bot token or API key.

```sh
git clone https://github.com/Xasan044/forum-3d.git
cd forum-3d
python3 -m http.server 8000 --bind 127.0.0.1
```

On Windows, run `py -m http.server 8000 --bind 127.0.0.1` from the project folder. Open [the local tour](http://127.0.0.1:8000/?demo=1). Stop the server with Ctrl+C.

## How it works

[The application](index.html) holds the floor geometry, the example roster, the Three.js scene and the interface. It uses Three.js r160, OrbitControls and RoomEnvironment from jsDelivr. Manrope loads from Google Fonts. The Telegram Web App bridge is optional for browser use.

- **Map** — drag to orbit, pinch or scroll to zoom. Select a marker to move the camera to it.
- **Roster** — role and text filters apply to the list and map together. Search accepts straight and curved apostrophes.
- **Privacy** — the demo uses role codes, has no phone links and never requests GPS. Staff positions are simulated. External libraries and fonts load over the network.

## Adapt or contribute

See the [usage and customization guide](docs/GUIDE.md) for editing the roster, changing the tour and testing a contribution. Keep all public examples synthetic. Please include the browser, screen size, expected result and reproduction steps in [bug reports](https://github.com/Xasan044/forum-3d/issues).

## License

The original source code and documentation are available under the [MIT License](LICENSE). External libraries, fonts, third-party names, marks and underlying venue materials remain subject to their respective terms.
