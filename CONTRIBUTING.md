# Contributing to Forum 3D

A good first contribution is a reproducible bug report, a translation correction or a small floor-plan example with synthetic data.

## Set up

Fork the repository and create a branch for one change. Node.js 20+ runs the validator and tests. Use any static HTTP server to open the app.

```sh
npm test
python3 -m http.server 8000 --bind 127.0.0.1
```

For the complete Chrome test, keep the server running and use a second terminal in the same folder. Install Google Chrome locally first.

```sh
npm install --no-save --package-lock=false --ignore-scripts playwright-core@1.56.1
npm run test:browser
```

The browser tests use the local server at port 8000 unless you set `BASE_URL` to a different URL ending in a slash. Network access to jsDelivr is required for 3D tests. The unit tests run without network access.

## Review checklist

- Show how the problem occurs, what changed and how you tested it.
- For a data change, validate the file and update the catalog. Check the map in 2D and 3D.
- For an interface change, try a phone-sized viewport and a desktop window. Check keyboard navigation and readable labels in Uzbek and English.
- Keep the original demo and deep links working. Include a test for regressions where possible.
- Use your own or appropriately licensed material. Keep credentials, actual contact details and confidential floor plans out of files, screenshots and logs.

## Pull requests

Submit a focused change with a short description. Include a synthetic example when reporting data or rendering problems. If you change the event format, document migration steps in [docs/FORMAT.md](docs/FORMAT.md). Submitted code and documentation are distributed under the project's [MIT license](LICENSE).
