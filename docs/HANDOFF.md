# Handover: convert the whole game to the hand-painted MMO look

## Goal
The style is chosen: **hand-painted MMO**, as in `client3d/lab/painted.js` (page: `dist/model-lab-painted.html`). Bring all in-game 3D graphics to that level. No more style labs unless the owner asks.

## State (v0.6.64)
- `migrate` in `client/e.js` keeps item ids (`u`) unique across bag, bank, sales and listings.
- Invisibility: `P.invT` on the client (`drinkInvis`, `breakInvis`, `hidden` in `c.js`), `iv`/`ivn` in the `pos` message, `me.iv` on the server (max 125 s per potion). New items must also be added to `server/src/items.json` or saves lose them.
- `client3d/town.js`: buildings (`KINDS`), city furniture (`DEC`), signs, portals. Still parts merge per texture with vertex colours; moving parts use `userData.keep` and `userData.tick`.
- `townDecor` in `client/b.js` places solid furniture (client and server must match, no random numbers). `roadSigns` and `ptPillars` are in `client/x.js`.
- Monster magic: `mobKind` in `c.js` picks the kind, `MFX` in `d.js` its look; sent as `mk` in `ev proj`.
- Elites: `hellish` in `painted_mobs.js`, effects in `elites.js`, curse in `updEnemies` (`fx:'hen'`). Skeleton body: `skeleton()` in `painted_kit.js`.
- Other players' actions arrive as `act` messages and are drawn by `netActed` / `netSpellLands` in `client/n.js`.
- `spellTarget`, `spellActor`, `spellHitActor` in `client/c.js` pick and hit people with spells; the server checks range and town rules in the `pvp` handler (`ok` = red victim or fighting back).
- Loading screen: `client3d/loadslime.js` (own small renderer, disposed afterwards), driven by `ldTick` in `g3.js`. Test page: `client3d/lab/loader.js` -> `dist/loading-test.html`.
- Weapon glow strength: `POWER` in `client3d/hero3d.js` (plus rarity/enchant), drawn in `weapon()` in `painted_kit.js`.
- Sounds `ouch`, `cling`, `fart` are synthesised in `client/c.js`.
- Auction price form: `askPrice` in `client/x.js`, used by `x.js` (offline) and `p.js` (online).
- Deaths: `client3d/painted_death.js`, started from `makeMobs` when a drawn monster is dead with hp<=0 or `killed`.
- Weapon/armour finishes: the 4th value of a colour in `painted_kit.js` picks texture and shine.
- Spawn numbers are halved and respawns doubled in `client/c.js`, `client/x.js` and `server/src/glue.vm.js`; keep client and server in step.
- Not tested: online play, real phone frame rate.
- Stage 3 is DONE: monsters are in `client3d/painted_mobs.js` (`MOB` table, families, `makeMobs` pool: 3 builds per frame, billboard until built). Human-shaped ones are kit heroes (`humanCfg`). Wind-up uses `e.cd` (offline/sim); online monsters swing when `e.sw` arrives. A new monster type needs a `MOB` entry or it stays a 2D billboard.
- Stages 1 and 2 are DONE (awaiting the owner's phone test). Own hero: `client3d/hero3d.js` (`makeHero`, `stepGameHero(h,state,now)`) on `client3d/painted_kit.js`. Everyone else: `client3d/crowd.js` (looks for bots, guards, online players; near/far detail, one model build per frame, small pool). Debug: `G3.crowd().size()`, `G3.info()`.
- There are no outdoor townsfolk: the `npcs` array is never filled; shopkeepers are `inNpcs`, drawn by the 2D interiors.
- `sculpt.js` is no longer used by any character in the world (remove in stage 6 after checking `G3.scLine` and the loading screen).
- World draw calls (about 600-1800 on High in town) are far above the characters': look at this in stage 4/6.

## Older state (v0.6.52 code)
- Game 3D (`client3d/g3.js`) still uses the OLD look: toon materials, players from `sculpt.js` (sculpted bodies, Web Worker, IndexedDB cache), simple mobs.
- The painted lab is finished and separate. Nothing from it is in the game yet.
- 2D mode must keep working (3D is on by default, `localStorage dp.g3`). Low quality needs light models.
- Real-phone frame rate has never been measured.

## Decisions already made by the owner
- Auto-targeting stays ON for melee and magic. Melee swing stays 0.55 s for every weapon (Swiftness shortens it).
- 3D on by default, Auto quality starts at High and steps down on slow devices.
- Weapons: blades, axe and hammer heads stand edge-up; bow held upright.
- Creator look (`P.app`: sx sex, hs hair style, hc hair colour, sk skin, bd beard, nh hide helmet) must keep working and is synced online.
- Loading screen with joke mobs, then fade in from black, stays.

## Code map
`client/`: a.html shell, b.js world gen (ALSO runs on the server; RNG order matters, only append), art.js 2D sprites, c.js player/combat/items, d.js draw, e.js input, f.js mobs/loop, n.js network, x.js panels + creator, all concatenated by build.sh.
`client3d/g3.js` (search for the `/* ---` headers):
- ground chunks `makeChunk`, grass `makeGrass`; props `mkTree/mkRock/mkBush/mkChest/mkGate/mkFire/mkAnvil`, batched per chunk by `buildBatch`
- buildings `mkBuilding`, street lamps `mkLamp`, night `nightMats/nightUpdate`
- characters `mkHuman`, `poseHuman`, player `playerLook` -> `mkHeroActor`, others `human2`, weapons `wModel/setWeapon/weaponFx`
- mobs: `MOB` table type -> [builder, colours], builders in `MB`: h human, q quadruped, b blob, bat, g golem, gh ghost, sp spider, in insect, bd bird, fm farm, dr drake, vt trap. Unlisted types fall back to 2D billboards (`billFor`).
- `lighting`, `lightPass` (pool of 4 point lights), hazards `mkHaz/updHaz`, drops `updDrops`, spells `drawSpells`, `frame()`
- gear: `eqId(slot)`, `eqTier(slot)`, `eqE('w').ench/.rar`, `wTier`, `artWeap(id)`, `armLv`, `ARM_STYLE`
`client3d/lab/painted.js`:
- `ptex/PM/pm` painted textures + material (self light, rim, glow); palette `C`
- `lo` lofted super-ellipse, `sb` rounded limb, `chestR/shell` torso + armour shell, `lathe`
- `weapon(B,kind,o)`, `hero(cfg)`, `RACE`, classes via `add2`, armour tiers in `T` (T1..T5)
- animation: `ST` guard stances, `MOV` move sets per style (melee, two, staff, bow, dual), `slash1/slash2/smash/spinA/shot`; poses give the weapon position + direction in torso space, `armIK/legIK` solve limbs, `sampleW` staggers hips/torso/hands, `stepCape` cloth, `stepHero` ties it together
- signs: the hero faces +z and his RIGHT side is -x; positive torso yaw brings the right shoulder forward, so right-hand wind-ups use negative yaw

## Stage plan (each one a playable release, owner tests on his phone before the next)
1. (done in 0.6.54) **Shared kit + own hero.** Move kit and animation into `client3d/painted_kit.js`, imported by both the lab and g3.js. Own hero uses it: creator look, equipped armour tier -> T1..T5 look, weapon kind/tier/enchant glow, stances, attacks timed to the 0.55 s swing, casting, death, run. Drop root motion and the dummy; the game owns position. Merge parts per joint and material to cut draw calls. Add an FPS readout to the 3D options so the owner can report phone speed.
2. (done in 0.6.55) **Other players, NPCs, guards, bots.** Same kit; cloth capes only for near heroes; simple version at distance.
3. (done in 0.6.56) **Mobs and bosses** by body type, using the `MB` families, with wind-up + strike moves driven by `e.cd`/`e.sw`.
4. **World:** ground, trees, rocks, houses, lamps, villages.
5. **Dungeons, hazards, spells, loot, lighting.**
6. **Phone speed and polish.** Remove `sculpt.js` if nothing uses it.
Known rough spots: hair looks helmet-like, full helms are boxy.

## Test tools (`tools/shots/`, need python playwright + chromium)
- `python3 lab.py "[('JS','out.png'),...]" [WxH]` steps the painted lab with its clock stopped (`LAB.setSel(i)`, `LAB.start(LAB.HEROES[i],'t1')`, `LAB.step(1/60,n)`).
- `sh strip.sh IDX MOVE "frames" YAW out.png` frame strip of a move; `sh run.sh IDX 0|1 out.png` walk/run cycle; `sh sheet.sh A B out.png FRAMES` idle + attack sheet; `soak.js` random-input stress test, run through lab.py.
- `python3 game.py "JS" out.png` starts the real game offline, waits for loading, runs JS, takes a screenshot (`G3.scLine`, `G3.solo`, `G3.lineup`, `G3.dbg()` help; day `clock=330`, night `clock=120`).
- Shadow type must stay `PCFShadowMap` (PCFSoft turned characters black on the owner's phone).
- Outbound push/deploy may not be possible from the sandbox: deliver `git bundle create X HEAD main --tags` plus `dist/index.html` renamed `darkportals-singleplayer-vX.html`.

## Saving tokens
One contact sheet per stage instead of many screenshots; read only the functions being changed; collect the owner's feedback into one pass per stage; new chat per stage if the current one is long, updating this file first.

## Other backlog (after graphics)
- Outlaw village, already specified: far from main towns in a dangerous biome, no guards, serves red-flagged players (today `openNpc` in client/e.js refuses them), bank + shops, goblin/orc keepers, prices x2, PvP rules unchanged. Append at the END of world gen so saved worlds do not shift.
- Server authority part II, venom mana cost, PvP spell behaviour, SSH hardening, `PROXY_HOPS` if Cloudflare, auction withdrawal, "Entering (area)" text, minimap markers, 3D portals (unverified), online mob attack signal.
