# Cinematic 3D baseline audit

The configurable renderer at 872a759 is the newest renderer on the Laundry
production lineage. It extends 81d4941 (Laundry Premium), which follows the
editorial and V7 clock/phone branches. The remote also has the V6 baseline,
the standalone flagship review branch and main. SnapNest Web V6 has its own
campaign plans and capture tooling. The local ALP Studio at c1848a7 adds a
protected storyboard, workspace assets, editorial gates, a worker and Remotion
exports. Its branch diverges from the production lineage.

Today the production phone uses CSS perspective and the clock uses SVG.
Projects already configure scenes, brands, style, references and speech.
They can render with Remotion and FFmpeg in a workflow. They do not have
mesh geometry, physical cameras, rigging, real shadows or a 3D scene graph.
The ALP worker accepts editorial scene types and should keep its asset and
approval boundaries if a 3D adapter is added later.

Three.js and React Three Fiber are viable for interactive previews with
Remotion, but neither is installed and browser WebGL support does not
establish reliable frame capture on a hosted runner. Blender 4.3.2 is
available in Codex Cloud. The initial offline path uses Blender Cycles on CPU
and keeps scene time explicit, then uses FFmpeg for portable H.264 delivery.
This can exercise true lighting and camera depth without a browser GPU,
paid rendering service or changes to existing compositions. Interactive
R3F previews remain a separate evaluation once the asset format stabilizes.
