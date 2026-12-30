# SnapNest Video Engine
Standalone public promotional renderer. Remotion, Playwright and Kokoro. Only approved public-facing promotional assets; no private client application source, credentials or customer data. Use illustrative workflows and public page captures. Download encoded videos from GitHub Actions artifacts. No automated social publication.
## Configurable video renderer

The custom renderer extends the Laundry Loop production toolkit with a
separate Remotion composition. Choose `editorial` or `premium` independently
of the project's brand. The existing SnapNest campaigns retain their entry
points, plans and workflows.

### Create a project

Copy [the Moon phases example](projects/moon-phases/project.json) into a new
folder under `projects/`. Keep the referenced media with its config. The
project defines:

- `title`, `style`, and `brand` with a name, optional logo and five palette
  colours (`paper`, `ink`, `deep`, `light`, `accent`).
- `sources`, keyed by ID, with a title and HTTP(S) link.
- `scenes`, with a headline, optional supporting text, duration, narration,
  image credit, and source IDs. Use `title`, `photo`, `phone`, `clock`, or
  `data` as the visual. Photo and phone scenes use `image`. Clock scenes
  accept a short `display` label. Data scenes accept up to four
  `{ "label": "...", "value": "..." }` rows.
- Narration is synthesized locally using FFmpeg's Flite filter. A scene can
  instead provide `audio` (WAV, MP3, M4A, or Ogg). Supply `narration`
  alongside recorded audio to include the corresponding script in the
  export. A scene without speech stays silent. Speech must fit its scene.
  Scene durations are 2–40 seconds in half-second steps, up to a total of
  150 seconds. Assets must resolve inside the project folder.

The example uses verified facts from [NASA Science](https://science.nasa.gov/moon/moon-phases/)
and a NASA/Bill Dunford photograph credited in the scene and source export.

### Render and review

From the repository root, install Node 22+, FFmpeg with Flite, then run:

```sh
npm --prefix v6 install
(cd v6 && npx playwright install chromium)
export CHROMIUM_PATH="$(cd v6 && node --input-type=module -e "import {chromium} from 'playwright'; console.log(chromium.executablePath())")"
node v6/custom-render.mjs projects/moon-phases/project.json v6/out/custom production
```

Use `preview` for 720 × 1280 at 24 FPS or `production` for 1080 × 1920
at 30 FPS. An optional last argument overrides the project style, for example
`preview editorial`. Open `preview.html` in the output folder to review the
MP4 and one JPEG per scene. The folder also contains the script, source links
and media credits, and FFprobe metadata.

### Render with GitHub Actions

The manual **Render a custom video project** workflow uses a GitHub-hosted
runner. Once the workflow is registered on the repository's default branch,
choose a ref with the project, enter its JSON path under `projects/`, and
select quality and an optional style override. Download the ZIP from the
completed run under **Artifacts** and open the extracted `preview.html`.
The runner handles rendering independently of your laptop. Keep the
repository and its source media private. Artifacts follow repository access
and expire after 14 days.

## Integrated rendering paths

Use the current default branch after integration. Earlier production branches are historical snapshots.
- Use the Laundry Premium workflow for either premium or editorial campaigns. Use V7 Production for clock and phone cuts.
- Use the configurable renderer above for new branded projects and docs/cinematic-3d.md for the offline Blender preview.
- For daily vertical batches, run python3 marketing-render/daily.py batch.json new-output-directory with the four briefs described in that script. Its cinema preset is a 2D layout. Blender is a separate command.
- The legacy marketing flagship and portfolio workflows are manual for reproducibility. Use the V6 integration workflow for configurable flagship cuts.
