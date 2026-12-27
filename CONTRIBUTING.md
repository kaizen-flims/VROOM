# Contribute to VROOM

## Without writing code

Use [Community](https://vroom-showroom.premlightroom90.chatgpt.site/#/community) to propose a machine or model. For a correction, open the vehicle and choose **Suggest a correction**. Review the public GitHub draft before posting it. A GitHub account is needed for posting. No file is uploaded by the site.

To preview artwork, export a single glTF 2.0 binary (.glb) with embedded textures and geometry, up to 20 MiB. Select **Preview a GLB**. Standard glTF and Draco geometry are supported. Keep textures modest for phones. The preview checks appearance, not licence or content safety. Open only models you trust.

## Add one vehicle

1. Check [open issues](https://github.com/kaizen-flims/VROOM/issues) for the machine. Fork the project and create a branch.
2. Copy [vehicles/f40.json](vehicles/f40.json) to `vehicles/your-id.json`. Use a permanent lowercase ID with digits or hyphens. Never recycle an ID because bookmarks and shared links depend on it.
3. Replace every field. Identify the edition and market, include an HTTPS specification source and write a short original observation that helps someone explore the shape. Use numbers without units in `stats`.

| category | Fields and units | Example |
| --- | --- | --- |
| cars | power (metric PS), sprint (0–100 km/h seconds), speed (km/h) | [F40](vehicles/f40.json) |
| bikes | power (metric PS), displacement (cc), torque (Nm) | [YZF-R1](vehicles/r1.json) |
| jets | mach (speed class), span and length (m) | [Raptor](vehicles/raptor.json) |
| planes | mach (cruise), span and length (m) | [Concorde](vehicles/concorde.json) |

4. Use the original public Sketchfab model URL ending in its 32-character ID, and the exact artist credit. Test that the viewer permits embedding. Do not paste an iframe, a direct download, a token or a URL with query parameters. For a self-hosted model, ask in an issue first with licence evidence, proposed size and creator approval. Only submit work you have permission to share.
5. Add `public/images/your-id.webp`. Aim for 1200 × 600 with the vehicle centred and space at the bottom for text, no larger than 512 KiB. Credit the creator in `imageCredit` and document the source, licence and edits in [CREDITS.md](CREDITS.md). Disclose generated images.
6. Run `npm ci`, `npm test` and `npm run build`. Check `npm run preview` on a phone and desktop. Test the detail link, 3D view, search, saving and comparison. Vite discovers new JSON files automatically.
7. Submit a pull request with the sources, licence notes and screenshots. Keep changes focused on the entry. Please be respectful of the original artist and other contributors.

## Code changes

`catalog.js` defines units, covers and featured order. `main.js` contains the hash routes. `stage.js` loads the native Three.js studio on demand. `raster.js` draws the lower-fidelity fallback. `model.js` manages external embeds. Run the checks above and include reproduction steps for a bug fix. Preserve the legacy bookmark order.

## Maintainers

Review the linked sources and embedded model before merging. The validation script checks structure and local files, not third-party availability or ownership. Build from the reviewed main branch and publish the contents of `dist/`. The public hosted edition is a separate deployment. A merge does not publish it automatically.
