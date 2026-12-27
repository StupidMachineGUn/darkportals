# Dark Portals
Mobile-first tile MMO. Before any graphics work read `docs/HANDOFF.md` (goal, code map, stage plan, test tools).
- Build: `sh client/build.sh` -> `dist/index.html` + `server/public/index.html`. Tests: `cd server && npm test` (last line must be `v069 done`).
- First time in a fresh checkout: `(cd client3d && npm i)` and `(cd server && npm i)`.
- Every release: bump `VERSION`, add to `CHANGELOG.md`, update README "Current version" line, build, test, commit, tag `vX.Y.Z`.
- Never deploy without asking. The owner deploys himself.
- The owner tests on an Android phone. Keep replies short, in plain words.
