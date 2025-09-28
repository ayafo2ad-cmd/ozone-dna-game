# Ozone → DNA Click-Through 3D Story (Starter)

A lightweight starter you can deploy on GitHub Pages. Single `index.html` entry, no build tools. Uses **Three.js** and **GSAP** via CDN.

## How to run locally
Just open `index.html` in a modern browser (double‑click it).

## How to deploy on GitHub Pages (project site)
1. Create a new repo (any name, e.g., `ozone-dna-game`).
2. Upload these files **at the root** of the repo (the same level as README). Make sure the file is named exactly `index.html` (all lowercase).
3. In the repo, go to **Settings → Pages**.
4. Under **Source**, choose **Deploy from a branch**.
5. Select the **main** branch and **/ (root)** folder. Save.
6. Wait for the green check, then open the Pages URL shown there.

> If you prefer a user/organization site: name the repo `USERNAME.github.io` and put `index.html` at the root of that repo.

## Customize
- Replace placeholder geometries (human/plant/fish) with your own models (GLB/GLTF) using Three.js loaders.
- Update the instructional texts in `script.js` (`CAPTION_TEXTS`, `quizData`).
- Tune camera paths with GSAP in `setupStages()`.
- Add images, sounds, better shaders, and particle FX as you like!

## Notes
- This is intentionally simple to help beginners. For React or React‑Three‑Fiber, you can later migrate the scene.
