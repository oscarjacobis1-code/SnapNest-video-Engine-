# Cinematic 3D development preview

See the [branch and engine audit](cinematic-3d-audit.md). The existing
Remotion paths and editorial review site stay in place. The 3D adapter is an
offline Blender scene renderer with an FFmpeg delivery command. It shares
the existing Kokoro speech preparation command for optional English and
Spanish narration. The scene graph is driven by project data and explicit
time; no browser GPU or external rendering account is required.

## Review a configuration

From the repository root with Blender 4.x, Python and FFmpeg installed:

```bash
python3 v6/cinematic/produce.py projects/laundry-nfc/project.json v6/out/cinematic \
  --stills --quality review
python3 v6/cinematic/produce.py projects/laundry-nfc/project.json v6/out/wallet \
  --scene wallet --quality preview
```

Remove `--scene` for a full timeline. Production defaults to 30 FPS. Use
`--fps 60` as needed and `--format wide` or `square` for other delivery
shapes. Review is 360p, preview is 720p, and production is 1080p, with the
dimension rotated for vertical work. Choose `--voice female --language en`
or `--voice female --language es` after installing the existing voice
pipeline's Kokoro, torch, numpy, soundfile and eSpeak dependencies. Spanish
uses the existing Kokoro voice, whose Venezuelan pronunciation has not been
validated. The default is silent. Outputs include MP4, one review frame per
shot, scene-timed SRT and a wall-clock report. Each MP4 carries a concept
disclosure. CI renders one wallet still as a hosted smoke check when the development
branch changes. Manual execution renders the selected scene or all review stills.

## Configuration and assets

The [Laundry Loop project](../projects/laundry-nfc/project.json) is a
42-second, six-scene bilingual configuration. Each scene specifies a
duration, narration, camera preset and objects with their content and
transforms. An optional lighting array defines area lights. Eye and target
keyframes have three coordinates and smooth or linear easing. Perspective
lenses accept focal length and optional f-stop; orthographic shots use a
scale. Coordinates place the storefront on the XY ground plane with the
front toward negative Y. Phone screens face positive Z. Frame timing is
sampled from timeline seconds at the requested FPS.

Reusable models include storefronts, facade details, washers, countertop
signs, a metal-and-glass phone housing, a configurable membership or reminder
card and an illustrative location marker. GLTF/GLB imports accept models
inside the project folder. Styles supply material colors, color temperature
and exposure; projects can override the palette. Proximity events sample an
animated path against a configurable circle and record entries and exits.
A phone in the same scene can reveal its pass on entry. The Laundry config
uses a separate notification close-up for the narrative edit.

## Acceptance status

This is a technical preview. The location marker stands in for a visitor.
The countertop shot animates the handset but has no rigged hand contact.
The alternate businesses share a facade system and have no finished
venue-specific interiors. Phone content is simplified demonstration UI.
No real NFC, geofence or wallet service is called.

Further work includes character rigs, higher-detail architecture and
materials, legibility tests across all delivery shapes, post-production
bloom and grading, richer camera and typography presets, overlays timed
to speech alignment, audio ducking and sound design, texture optimisation
and a secure editor integration with the existing Studio.
