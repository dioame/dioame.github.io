# Dioame Portfolio v3

Scroll-driven build: a 3D tower goes up as the visitor scrolls, and each stage of construction introduces a skill. Next.js static export, Tailwind CSS and three.js.

```bash
npm install
npm run dev      # http://localhost:3000
npm run deploy   # build, then copy out/ over the repo root (commit and push to publish)
```

## Where to edit

- `src/lib/build/stages.ts`: text, skills, links and callouts for each stage
- `src/lib/build/model.ts`: building pieces, when each is installed, and the camera per stage
- `src/lib/build/engine.ts`: rendering, lighting, crane, screen and sign
- `src/lib/content.ts`: bio, work history and resume data

If you add or remove a stage, update the timings in `model.ts` and `shots` to match.
Every stage is linkable, for example `/#terrace`.
