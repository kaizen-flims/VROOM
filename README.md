# VROOM

[**Open the showroom**](https://vroom-showroom.premlightroom90.chatgpt.site/) · [Compare vehicles](https://vroom-showroom.premlightroom90.chatgpt.site/#/compare) · [Contribute](CONTRIBUTING.md) · [Report a problem](https://github.com/kaizen-flims/VROOM/issues/new/choose)

[![VROOM — Porsche 911 GT3 RS in the red studio](public/exhibits/gt3.webp)](https://vroom-showroom.premlightroom90.chatgpt.site/)

An open vehicle collection for people who notice the details. See how the Porsche's rear wing hangs from above, compare the spans of two aircraft or build a garage of your favourites.

## Explore

- Open the Porsche studio for interactive paint, zoom and orbit. Its model loads from the site on demand. A simpler software renderer handles browsers without WebGL 2.
- Browse four categories. Search by model name, manufacturer or 3D artist with `/`. Use the arrow keys or swipe to change the featured machine.
- Compare two entries in one category, copy a link or bookmark a vehicle on this device.
- Open Community to inspect a local GLB, suggest a vehicle or submit a model link. GitHub asks you to review the issue before posting.

The eleven other launch models are external Sketchfab embeds, loaded only when requested. They depend on network and viewer availability. Each links to the original work. Paint controls apply to the hosted Porsche. This is a showroom, with no driving or flight gameplay.

## Start locally

Use Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

`npm test` validates entries, covers, featured posters, references and the studio asset. `npm run build` runs validation first and writes a static site to `dist/`. Use `npm run preview` to inspect that build. No API keys or account needed. Hash routes work on a static host under a subdirectory.

## Build the collection

A new entry normally takes just two files. Start with [the contribution guide](CONTRIBUTING.md) and [a working entry](vehicles/f40.json). Improvements to source quality, mobile support, accessibility and modelling are welcome. Use [Issues](https://github.com/kaizen-flims/VROOM/issues) to coordinate larger changes. Maintainers review changes before publishing.

## Credits and privacy

The source code uses [GPL-3.0](LICENSE). Models, fonts and images have separate terms. See [credits and asset provenance](CREDITS.md). Studio illustrations are AI-generated and may differ from production vehicles. Technical data applies to the edition listed on each page.

Garage IDs stay in browser storage. No local preview files are uploaded. Third-party viewers and GitHub links connect to those services when you open them. Never include secrets or personal details in public issues.
