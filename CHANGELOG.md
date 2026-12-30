# Changelog

## v0.6.64
- Single player: after reloading a save, Trade House listings could share an item id with your own gear, so "Buy" gave a different item or the bought one was hidden as "equipped". Ids are now unique across bag, bank and listings, and old saves are repaired on load.
- Buying shows where the item went and saves at once.

## v0.6.63
- Invisibility Potion (15g, any shop; new characters start with 2): 2 minutes unseen by monsters and other players. Attacking, casting or becoming a criminal ends it. Party members see a ghost. Dungeon creatures are not fooled. Quick button, bag and buff timer.
- Shop: the town scroll no longer shows "MAG +undefined".

## v0.6.62
- Buildings each have their own look in 3D: glowing mage towers, porch inn with warm windows, market shop, burning forge, columned Elder Hall and bank, trade house, witch's hut, thatched village cottages, town houses.
- The city is paved and has a fountain, statues, market stalls, gates and walls. Villages have wells and hay.
- Dark Portals are now drawn in 3D: huge horned gates with a swirling vortex, lightning and a pillar of light in four colours. Sealed ones go dark. Signposts lead to them from every town and village.
- Skeletons are real skeletons.
- Monster magic has nine looks (fire, ice, poison, lightning, dark, arcane, rock, arrow, chicken), online too.
- Elites are charred and horned, with hellfire, rune rings and circling shards, and cast a slow Chicken Curse (4 seconds, then 18 seconds safe).

## v0.6.61
- Online: other players' jumps and healing are now visible, and every spell shows its own colour, shape, direction, impact, area ring and lightning chain.
- PvP: tapping a red or orange player attacks them; criminals in reach go before animals; spells aim at and hit players (60% damage). Red players can be fought inside towns, and may fight back.
- Loading screen: the slime eats chickens and swells until it bursts (was a pump).
- Heroes lean much less when turning.

## v0.6.60
- New loading screen: the game's slime is pumped up as the world loads and bursts when it is ready, then fades into the game. Replaces the joke screen.

## v0.6.59
- Weapon glow grows with level, rarity and enchantment: plain low gear stays dull; strong ones get halos, light along the blade and circling sparks.
- Staff orbs grow and brighten with level.
- Ancient staff, axe and spear are oversized and blaze (also a glow on Low quality). 3D only.

## v0.6.58
- Hit sound: a small cling and a cute "haa / huu / hoo" (lower voice for big monsters).
- A funny raspberry when you die, or a nearby player or bot does.
- Trade House: the seller types the starting bid and buy-now price (online and offline). Server accepts 1 to 10M start, up to 100M buy-now.

## v0.6.57
- Half as many monsters and animals in the world, dungeons and portals; respawn takes twice as long. Bosses, mini-bosses, summons, bots and guards are unchanged.
- 3D death animation: slain monsters come apart at the joints (slimes splat), with blood, bone or feather chunks and ground stains. Gore off: they just crumple.
- Weapons, armour, helmets and boots show their material: rusted, copper, iron, steel, wyrm scale, titan gold, mithril (blue shine), dragon scale, celestial. Staffs and ancient weapons are tinted by type.
- Single-headed axe head turned around.
- Chicken Curse: cursed monsters now show as chickens in 3D (was a dark blob), and chicken-form players look like chickens too.
## 0.6.56 - Hand-painted monsters and bosses (graphics stage 3)
- All monsters and animals have new hand-painted 3D models, including those that were still flat pictures in 3D (mushroom folk, fire ants, scorpions, lizardmen, wisps, deer, camels, dragons, yetis, drakes and others).
- Human-shaped monsters use the hero kit and its moves. Beasts wind up before a blow and strike when it lands, and flash when hit.
- Low quality uses lighter models; on Medium and High the nearest ones (5 / 10) and bosses get full detail and shadows.
- New `client3d/painted_mobs.js`; the old mob builders are removed from `g3.js`. Gameplay is unchanged.
## 0.6.55 - Hand-painted bots, guards and other players (graphics stage 2)
- Other online players, bots, guards and goblin guards use the hand-painted look, with the same walk, attack, cast and death motion as your hero.
- The closest characters (3 on Medium, 6 on High) get cloth capes, weapon trails, glows and shadows; the rest use a light model that animates less often when standing still. At most 10 / 16 / 24 are drawn on Low / Medium / High.
- New `client3d/crowd.js`; goblin ears and straw hats added to the kit.
- Fix: a hidden helmet is now sent to other players as no helmet, not as the first helmet.
- Shopkeepers are inside buildings, which are still drawn in 2D. Mobs are unchanged (stage 3).
## 0.6.54 - Hand-painted hero in the game (graphics stage 1)
- Your own hero now uses the hand-painted MMO look from the lab: creator look, armour (5 looks, coloured by armour), helmet, boots, weapon model and glow (tier, enchant, element).
- New motion: guard stances, three-swing combos timed to the swing speed (also while running), casting and healing with the free hand, jump, death fall, run, cloth cape.
- Kit and animation moved to `client3d/painted_kit.js`, shared with the lab. Parts are merged per material.
- Low quality: lighter model, no cape, trail or glows.
- FPS counter switch in the options.
- Other players, NPCs and mobs are unchanged (later stages).
## 0.6.53 - Handover for the graphics conversion
- Added `CLAUDE.md`, `docs/HANDOFF.md` (goal, decisions, code map, 6-stage plan) and `tools/shots/` (screenshot and stress-test tools). No game changes.
## 0.6.52 - Painted lab: sculpted bodies, cloth capes, new animation system
- Bodies: boxes replaced by smooth lofted shapes (chest, waist, muscled limbs, boots), necks, real fingers and thumbs, gorgets, larger heads; calmer brush-stroke textures and deeper steel.
- Capes are simulated cloth (gravity, wind, body and floor collision) with painted gold trim; robes, tabards and tassets follow the legs.
- Animation: each weapon style has its own guard stance; swings are driven by the weapon path and arms are solved with IK, so both hands stay on greatswords and axes. Torso wind-up direction corrected. Moves cross-fade, hips lead the hands.
- Feet are planted with real steps when standing or attacking, and follow a speed-matched gait when walking or running. Leaning into turns, starts and stops; breathing, weight shifts, glances, blinking and attack shouts.
- Bow: reach for an arrow, nock, draw to the chin with a bending string, release. Bow is upright at rest. Third shot is a slower, fuller draw. Mage has three spells; the dodge roll turns around the body centre.
- Heroes stop at the training dummy instead of walking through it. Phone layout: scrolling name bar, 2-column Compare, full stick push runs.
- Lab only.
## 0.6.51 - Painted lab: hammer orientation
- Hammer heads turned 90 degrees to stand upright across the haft (striking faces front and back), matching the blades and axes; the swing trail follows the new head.
## 0.6.50 - Painted lab: weapon orientation
- Swords, greatswords and daggers are turned 90 degrees so the blade stands edge-up (flat side facing sideways) instead of lying flat; cross-guards turned to match.
- Double-axe heads now stand vertical along the haft.
- Bow re-built 90 degrees turned: held upright in the bow hand with the string toward the archer when drawn; arrows leave from the grip.
## 0.6.49 - Hand-painted MMO lab
- New `dist/model-lab-painted.html` (source `client3d/lab/painted.js`) focused on the hand-painted MMO style.
- Painted look: every material gets a procedurally painted texture (light-to-dark gradient, brush strokes; separate metal, leather, fur, wood, hair and skin styles), a painted-light shader that keeps shadows colourful, a warm rim light and pulsing enchant glow. Painted faces with eyes, brows, nose and mouth per race.
- 8 class heroes: Warrior (greatsword), Paladin (hammer + shield, full helm with plume), Mage (glowing staff, circlet, robe), Rogue (hood, mask, twin daggers), Orc Berserker (fur, war paint, double axe), Elf Ranger (bow, ponytail, pack), Dwarf Defender (braided beard, horned helm, hammer + shield), Valkyrie (braid, spiked pauldrons, sword).
- Armour tiers T1 Recruit, T2 Mercenary, T3 Knight, T4 Champion (gilded, spiked, glowing) and T5 Legendary (runic plate with aura).
- Class moves: two-handed cleaves, staff spell with flying orb, bow draw and arrow, twin-dagger stabs and cross slash, plus the sword combo, spin, roll and jump; star-burst hit effects coloured by the weapon's glow. Lab only.
## 0.6.48 - Style lab: 6 common game art styles
- Character style lab now has 14 styles. New: PS1 Retro (few polygons, snapped wobbly vertices, tiny dithered textures), Hand-painted MMO (huge pauldrons and hands, painted gradient textures), Anime Cel (big eyes, two-tone shading, thin ink outline), Pixel Sprite 3D (3D model rendered live to a tiny pixel sprite that still casts a shadow in the 3D world), Stylized Hero (smooth glossy heroic shapes, gradient hair, glowing blade), Dark ARPG (hooded rogue, worn leather and iron, glowing eyes, red rim light, cloak).
- All share the combo, spin, roll and jump moves. Lab only.
## 0.6.47 - Style lab: 8 character styles
- `dist/model-lab-blocky.html` now has 8 styles in a grid: Voxel, Chunky, Block Knight, plus new Bean (one glossy capsule body), Micro-Voxel (hundreds of tiny cubes), Clay (soft matte round shapes), Toon Outline (cel shading with ink outlines) and Faceted (flat-shaded low-poly gems). All share the same moves (combo, spin, roll, jump). Lab only.
## 0.6.46 - Old targeting back, blocky style lab
- Auto-targeting for melee and magic is back as it was before 0.6.45.
- Melee swing speed is back to the original 0.55 s (Swiftness still speeds it up); the per-weapon slowdown from 0.6.33 is removed.
- New `dist/model-lab-blocky.html` (source `client3d/lab/blocky.js`): three blocky hero styles side by side (Voxel cubes with pixel face, Chunky rounded chibi with shiny steel, Block Knight tapered low-poly plate with cape) and a new animation set: 3-hit combo with wind-ups and follow-through, jump smash with shockwave, spin attack, dodge roll, jump, plus smear trails, hit-stop, squash and stretch, camera shake and training dummies that wobble when hit. Lab only, not in the game yet.
## 0.6.45 - Creator fixes, no auto-targeting
- Changing the look no longer flashes the old blocky model: your current hero stays on screen until the new hair/body is ready. Your choice now jumps to the front of the build queue, and all hair styles are pre-built in the background when the creator opens.
- The creator preview never shows the helmet, so you can see the hair. New "Show helmet" toggle in the creator hides the helmet in game too (synced online).
- Short hair re-sculpted smoother so it no longer looks like a cap or helmet (sculpt cache version bumped).
- Auto-targeting is off for melee and magic: melee only hits what is in front of you, spells fly the way you are facing. Tapping a mob to chase it still works.
## 0.6.44 - Sculpted heroes in the game + shiny armour redesign
- Players (you and other online players) now use the smooth sculpted male/female heroes from the Model Lab in 3D (Medium/High quality). Low quality and NPCs keep the light models.
- Armour redesigned on the new bodies, by tier: clothes; leather (vest, strap, pauldron, bracers, gloves); chainmail (mail shirt, twin steel pauldrons with gold rims, vambraces, knee cops); full plate (breastplate with centre ridge and gold trim, layered pauldrons, rerebraces, elbow and knee cops, vambraces, gauntlets, tassets, cuisses, greaves, sabatons). Metal is physically based and reflective; tier colour tints the steel.
- Helmets re-sculpted: leather cap, nasal helm, open-face helm with cheek guards, great helm with eye slit; red plume at the top tier.
- All 9 creator hair styles sculpted (short, long, bald, ponytail, mohawk, spiky, bun, braid, bob); new Beard option for male heroes (synced online).
- Each body/hair/helmet variant is generated once in a background worker and stored in the browser (IndexedDB), so later launches are instant. First launch shows the loading screen a few seconds longer while your hero is sculpted.
## 0.6.43 - Model Lab: smooth sculpted heroes
- Male and female heroes are now one smooth sculpted surface (signed-distance sculpt of ~80 muscle and bone shapes, meshed with surface nets and projected onto the exact surface), skinned to a 16-bone rig, so joints bend without seams.
- Real faces: eye sockets, eyeballs with iris and pupil, lids, brows, nose, lips, ears; sculpted hair (short for male, long for female) and beard.
- Clothes are fitted shells of the body: tunic with V-neck and sleeves, trousers, cuffed boots, belt, cross strap, pauldron, bracers, gloves.
- Realistic lighting: physically based skin (sheen), fabric, leather and mirror-like metal axe with environment reflections.
- Lab file only (`client3d/lab/body.js`); not in the game yet.
## 0.6.42 - Model Lab: anatomical low-poly bodies
- Lab hero rebuilt on lofted low-poly male and female base bodies (continuous faceted mesh: pelvis, torso, neck, head, arms, hands, legs, feet) modelled after the supplied T-pose references, with clothes layered on top. New lab buttons: Male/Female, Clothes on/off, T-pose turntable.
- Not yet ported into the game (next step).
## 0.6.41 - Heroes closer to the barbarian reference
- Compared against the reference: removed the long tunic skirt (trousers now show), smaller head, longer legs and arms, V-shaped broad-shouldered torso, faceted flat-shaded body (8-sided torso), pecs and ab lines on the male body, big dark pauldron, dark full-forearm bracers, tall dark cuffed boots.
- Default hero outfit is now cream tunic + khaki trousers instead of all-red.
## 0.6.40 - Character creator, male/female bodies (stage 1)
- New "Create your hero" panel on first start and in Options (Character look): male/female, 9 hair styles (short, long, bald, ponytail, mohawk, spiky, bun, braid, bob), 10 hair colours, 8 skin colours, Random button. The camera orbits the hero while you edit.
- Female body in 3D: narrower shoulders and waist, wider hips, softer face with lips and lashes. Hair styles work on both.
- The look is saved with the character (`P.app`) and synced to other players: the server whitelists the new `lk.sx/hs/hc/sk` fields, other players are drawn with them.
- Stage 2 (armor reshape) and stage 3 (metallic weapons) follow.
## 0.6.39 - Lab: natural idle posture
- Model Lab barbarian: relaxed stance with bent knees, slow weight shift between legs, tilted hips and counter-tilted spine, forward chest/head lean, toes turned out, and visible breathing (chest swell, shoulder lift, head sway). Walk/run get pelvis tilt and sway.
## 0.6.38 - Model Lab (barbarian)
- New standalone test page `dist/model-lab.html` (source in `client3d/lab/`, build with `sh client3d/lab/build.sh`): only the character, no map. Barbarian with battle axe, playable with WASD/stick, walk and run cycles, 3-hit combo (overhead chop, side sweep, heavy slam) with hip/torso twist, lunge steps, hands IK-locked on the haft, slash trail, dust and shockwave. Slow-mo and per-attack test buttons.
## 0.6.37 - 3D stylised low-poly characters
- Inspired by the low-poly adventurer reference: bigger head, faceted spiky hair (new style, now the player's default), red V-collar, cross-body leather strap with buckle, one trimmed pauldron, bracers with light trim, tall pale greaves when no boots are worn.
- Applies to cloth/leather outfits; plate/mail armour keeps its own look.
## 0.6.36 - Docker build includes the 3D module
- deploy/Dockerfile now copies client3d/g3.bundle.js into the client build stage. Before, Docker images had no 3D code and the 3D option said '3D module missing'.
## 0.6.35 - 3D hands face the torso
- Both hands (fingers and thumb) are turned 90 degrees inward so the palms face the body, thumbs forward. Weapons keep their own grip.
## 0.6.34 - 3D weapon grip roll
- Swords, daggers and axes are rolled a further 90 degrees inward around their own axis, so blades point forward with the edge up instead of lying sideways in the hand.
## 0.6.33 - Default 3D + loading screen, weapon hold, slower melee
- 3D graphics are ON by default (Auto quality starting at High, stepping down only on slow devices). Players who explicitly turned 3D off keep 2D.
- New loading screen with funny mobs and jokes; once the 3D world is built it fades in from black.
- Held weapons (swords, daggers, axes) now sit at a full 90 degrees in the hand.
- Melee: base swing time doubled (0.55s to 1.1s), then scaled by weapon type and damage. Dagger about 0.8s, sword about 1.1s+, spear, mace, axe slower, Greatsword and Titan Axe slowest (about 1.7s). Attack-speed gear (Swiftness) still speeds it up.
## 0.6.32 - 3D starts at High
- Auto quality now starts at High and only steps down if the device is slow (frame time over ~31 ms), then steps back up when it recovers.
## 0.6.31 - 3D weapons: distinct models + magic effects
- Every weapon kind and tier has its own model: dagger (curved/venom), short/long/broad swords with guards, pommels and fullers, steel and mithril blades, hatchet/battle/double-bit axes, bows of growing size, and four staff families (wooden claw-orb, fire brazier flame, frost crystals, venom skull-orb).
- Higher tiers get glowing edges; mithril shimmers; enchanted weapons (attack red, defense blue, magic purple, life green, etc.) get a coloured aura and sparks.
- Fire staffs spit embers, frost staffs drip sparkles, venom weapons bubble. Particles only on Medium/High.
## 0.6.30 - 3D characters: armor and helmet detail
- Leather armor: belt, crossed chest straps, bracers. Mail armor: ringed torso, tabard front and back, neck ring. Plate armor: breastplate with ridge, layered faulds, double pauldrons, vambraces, knee cops, greaves and plated boots.
- Helmets by tier: nasal guard, cheek plates, full visor with eye slit, plume.
- Armor metals are darker and bluer so they read as steel instead of bone. Low quality skips these details.
## 0.6.29 - 3D characters: more natural body + dev-mode turning fix
- Body: smooth lathed torso (shoulders, chest, waist), tunic skirts for cloth outfits, rounded hips, neck, jaw, tapered limbs with elbow/knee joints, fingers and thumb on hands, shaped boots with toe and ankle.
- Movement: feet stay flatter while walking, knees and elbows bend more, hips and shoulders counter-rotate, slight forward lean, head steadies, idle breathing.
- FIXED: in DEV mode the 3D player never turned (the dev shirt colour shimmer made the model rebuild every frame and reset its facing). It now keeps its facing and only rebuilds on real gear changes.
## 0.6.28 - 3D night lights + shadow fix
- FIXED: in 3D at Medium/High quality characters and buildings could render black (only the eyes showing). Cause: the soft-shadow mode; now uses the standard shadow mode. Low quality was never affected.
- 3D villages: a street lamp (iron post, glowing lantern, warm halo and a real light on the nearest ones) at every building, and house windows on all four sides that glow with a warm halo at night.
- Night ambient light raised a little so characters stay readable.
## 0.6.27 - 3D fixes: turning, drops, attacks, player visibility
- 3D mobs and NPCs now turn at a limited speed instead of snapping (mobs slowest, NPCs faster, player quick).
- Ground drops are visible in 3D: a coloured light beam (by rarity), a ring, the item's icon floating, and a shadow; they blink before despawn like in 2D.
- Mobs now lunge at you when they attack (wind-up, then a forward bite/strike) instead of just dealing damage.
- Player was too dark in forests at Medium/High (only the eyes showed): added a soft light around the player and slightly brighter ambient light.
## 0.6.26 - 3D closer camera, sharper quality levels
- 3D camera is now as close as the arena's (about 1.8x closer), so characters, trees and grass look as big and detailed. Zoom still works.
- Quality levels retuned: Low (pixel ratio 1.25, grass), Medium (pixel ratio 2, 20 px/tile ground, denser grass), High (pixel ratio 2.5, 28 px/tile ground = arena sharpness, dense grass).
## 0.6.25 - 3D look matched to the arena, shorter sight
- 3D lighting now uses the arena's painterly dusk (day) and night torchlight (night): same sun/sky colours, exposure and ramp, warm tint and a soft vignette.
- Range of sight is now tied to the longest spell range (about 11 tiles) instead of the zoom level: far mobs, props, buildings and ground chunks beyond it are not built or drawn. Low 9, Medium 11, High 12 tiles.
- 2D mode unchanged.
## 0.6.24 - 3D camera rotation
- 3D mode: rotate the camera with right-mouse drag on the background (PC) or by dragging one finger on the background (phone). Tapping still moves; the joystick/WASD follow the camera direction, sprites and the see-through roofs follow it too.
## 0.6.23 - 3D graphics, slice 4: player and NPC detail
- Player, NPCs, guards, bots and other players now have faces (eye whites, pupils, brows, nose, mouth, ears), a neck and collar, thumbs, cuffs, knee pads, boot soles and toes, belt buckle and pouch.
- Variety: hair styles (short, long, bald, ponytail, spiky), beards, hats (cap, hood, straw, wizard), backpacks and aprons, picked from each character's name so they stay the same.
- Armor: shoulder plates for medium+ armor, helmet visor and crest on high tiers.
- Low 3D quality skips the small details for speed. 2D mode unchanged.
## 0.6.22 - 3D graphics, slice 3: dungeons + spell effects
- 3D dungeons: fixed the over-dark lighting, the player now carries a warm torch light inside dungeons, trap fire glows.
- Dungeon traps are drawn in 3D: spike plates (warning glow, then spikes), fire jets, drifting poison gas, teleport rings, dart slots.
- New spell effects: fire/ice/poison/lightning/curse projectiles with glow and trails (ice is a spinning crystal), ground glow discs for rings and flashes, jagged lightning lines, a small particle system for impacts.
- 2D mode unchanged.
## 0.6.21 - 3D graphics, slice 2: remaining mobs
- 3D mode: ~20 more mob types are now real 3D models instead of flat sprites: wraith, demon (horns + wings), fire/frost giants, treant, venus trap, spider, beetle, centipede, harpy, vulture, phoenix, chicken, rooster, cow, sheep, pig, rabbit and the wyrm (visual only, behaviour untouched).
- Cursed (chicken-form) mobs still show as sprites. 2D mode unchanged.
## 0.6.20 - 3D look + speed pass
- 3D ground now has painted grass tufts, flowers and path stones like the style lab; fog and sight distance follow the zoom.
- Range of sight: only things near the camera are built or drawn. Nearest mobs are full 3D, the next are sprite billboards (cached), the far ones are tiny markers.
- Trees/rocks/bushes are merged per chunk (few draw calls); roofs and canopies go see-through near the player. Lights use a fixed pool of 4.
- New option 🧊 3D quality: Auto / Low / Medium / High. Auto lowers itself when the frame rate drops. Low also runs at 30 fps and has no shadows.
## 0.6.19 - 3D graphics (beta), slice 1
- New option 🧊 3D graphics (beta) in Options. The 2D look stays the default and is untouched; the 3D renderer is a separate module (`client3d/`, three.js bundled into the single file).
- Slice 1 draws: procedural painterly ground (biomes, water, paths), trees/rocks/bushes/chests/gates/campfires/anvils, 3D buildings (roofs, door, glowing windows, Mage Tower), a new articulated player body (head, arms, hands, legs, boots, armor tiers, helm, weapon in hand), NPCs/guards/bots/other players, ~45 mob types as 3D models (slimes, wolves/bears, humanoids, bats, golems), all other mobs as billboards of their 2D sprite, spell lights, labels and health bars.
- Game logic, server and saves are unchanged. Tap-to-move works in 3D.
## 0.6.18 - Live skills page
- The Skills panel now refreshes every second while open (client only, no network use). It pauses while you drag a slider or type.
## 0.6.17 - Magic XP fix, speed jewelry
- Killing a mob with a spell (or a spell's burn/poison) now trains Magic, not Melee. Melee kills still train Melee.
- New jewelry bonuses: Arcane Haste (faster casting) and Swiftness (faster melee attacks). They only appear on jewelry dropped by elite mobs and final bosses.
- Elite jewelry: bronze/silver have one speed bonus, gold adds a normal stat, platinum has both speed bonuses plus two normal stats.
- Final bosses (Ashen Wyrm 35%, Malachar 15%, Ember Wyrm 15%) can drop a platinum ring or amulet with ALL six bonuses.
- The server accepts the new jewelry stats (up to 6 on platinum).
## 0.6.16 - Campsites, spell book fix, intro
- Campfires in towns have no tent; the tent and bench are only drawn at player campsites outside towns.
- Campsite safe zone is half the size (4x4 tiles). While the wood burns nobody inside can melee or cast attack spells (mend/healing still works); mobs flee and drop aggro. The server enforces it for hits, spell effects, PvP and the Chicken Curse.
- Spell book fix: dev mode could silently fill your spell book with every spell (the book was created while skills were 99). The book now always uses your real Magic level, and on login any spell above your real Magic level is removed. Spells are bought at the Mage Tower / Witch's Hut.
- Intro tutorial: new Campsites page and a The 3 Seals page (need Crypt, Frost and Forge Seals to enter the Citadel) with a joke about the devs complicating the game.
- README: version history now lists each release.
## 0.6.15 - Pickpocket fix
- Fixed pickpocketing/snooping always saying "Wait a moment": the cooldown timer was being saved with your character and, after a reload, stayed in the future for a long time. It is no longer saved, and old saves are cleaned on login.
## 0.6.14 - Campfire fixes
- Campfire safe zone is now 8x8 tiles and no longer draws a box; only the warm light aura shows.
- Mobs stop targeting you the moment you stand inside the campfire zone (no more following you to its edge), and they give up the chase. Online, the server now knows about campfires, so server mobs really flee and drop aggro too.
- Campfires now have a small tent and a bench next to them.
- Dev: the kill-all button is removed; only the kill-nearby button remains.
## 0.6.13 - Jewelry, Ancient weapons, fireplaces, jokes
- Jewelry: 2 ring and 2 amulet slots on the doll. Bronze, Silver, Gold and Platinum tiers with health regen, mana regen, magic damage or melee damage; crafted at the blacksmith or found as rare drops (the rarer the jewel, the better the stats).
- Cursed jewelry: silly stats and it turns you into a chicken while worn and cannot be removed. The Witch lifts the curse for a fee that rises with the tier.
- Ancient weapons (Staff, Axe, Spear): the best damage in the game with glow and particles, life/mana leech, stun, fire or poison. Very rare drops from the Ashen Wyrm and dungeon overlords.
- Spell visual effects: light, trails and impact flashes per element.
- Campfires: add wood to keep them burning; a 10x10 safe zone where mobs flee, mob projectiles stop and PvP is off.
- Every NPC and guard greets you with a silly intro and a dad joke (125 jokes).
- Dev: item summon panel by id (🎒) and tap-the-title switch for dev mode.
## 0.6.12 - Chicken Curse, zoom buttons, dev mode never saved
- NEW SPELL: Chicken Curse (Magic 99, 20000 gold at the Witch's Hut). Turns a player or a mob into a chicken for 5 minutes. 2 minute cooldown, mana cost 24, not castable in safe zones, and the caster is flagged criminal (orange, not murderer) for 60 seconds. Cursed mobs cannot attack or cast. Party members, safe-zone targets and the final bosses (Ashen Dragon, Ember Wyrm) are immune. Online the server checks range, cooldown, party and safe zones and relays the curse to the victim.
- iPhone / small screens: new zoom out/in buttons (and pinch/wheel zoom now goes one step further out). Zoom level is remembered. iOS page-zoom gestures are blocked inside the game.
- Dev mode is never saved: real skills are stored while DEV is on, DEV and godmode always start off after login, and old dev saves are repaired from their backup.
- Dev mode (single-player file): tap the title "DARK PORTALS" 5 times on the start screen to switch the DEV button on or off.
- Dev mode: GM label and tag, speed x3, separate godmode button with aura, kill-nearby button.
## 0.6.11 - Safer villages, Classic art for every mob, dev tools
- The Ember Wyrm change from 0.6.10 is reverted: the Wyrm behaves exactly as in 0.6.9.
- Far fewer fireball/magic mobs near villages: fire and frost slimes, shamans, archers, spitters and cultists now live farther out and are rarer; near towns you mostly meet melee mobs.
- Casting speed now grows with your Magic skill (up to 1.5x faster at high levels). Elite mobs cast 1.5x faster; ordinary mobs are unchanged.
- Magic staves and Mana Potions now drop only from mobs that use magic (and staves get stronger with tougher casters).
- Mob material drops (bones, pelts, feathers, essence, gems, scales...) are 3x rarer. Potions, gold and guaranteed drops are unchanged.
- Every mob now has a Classic-style drawing (no more red-dragon look-alikes); the Art Pack stays optional in settings. The Ashen Dragon is ash-grey.
- Dev mode: automatic godmode, speed x2, and a kill-all button (the Ember Wyrm is skipped).
## 0.6.10 - The Ember Wyrm stays in the wilds
- The roaming Ember Wyrm (red dragon) now spawns at least 90 tiles from every village and 110 from the capital, and can no longer be dragged more than 40 tiles from where it appeared, so beginners never meet it near a settlement.
- The wake-up announcement says how far the Wyrm is from the nearest town.
## 0.6.9 - One session per account, safe saving
- Only one live session per account: logging in on a new tab or device ends the old one with a clear "Opened somewhere else" screen (different accounts in different tabs are fine and save separately).
- Fixed a save race: if a save reached the server but the reply was lost (phone sleep, bad signal), the retry was wrongly refused as "saved from another session" and progress stopped saving. The live session can now always save.
- The game now warns loudly when saves are rejected or the connection keeps failing, so progress is never silently lost.
## 0.6.8 - Safe hunting near villages
- Monster difficulty now eases around every village and town: the closer you are to any settlement the weaker the mobs, and they get harder the farther you walk from one. Far-off towns no longer sit in dragon country.
- Village-themed spawns toned down (no trolls/demons/giants/liches around villages).
## 0.6.7 - The Ashen Wyrm
- Final boss in the Wyrm's Citadel: the Ashen Wyrm. Its HP scales with how many heroes are near it (90,000 +28% per extra hero up to 10) so it takes a raid, not a few players.
- Attacks are telegraphed with red zones: fireball barrages on every hero, sweeping fire walls with a safe gap, lingering lava patches, minion waves, and meteor rain. Phase 2 below 60% (minions and lava) and Phase 3 enrage below 30% (meteors). After 12 minutes the room burns down.
- Legendary gear now drops ONLY from the Ashen Wyrm (about 40% per contributing hero, 3000+ damage needed). Every other source (smithing, dungeons, chests, other bosses) is capped at Unique.
- Fixed: the online server could crash when a mob summoned minions (cultists, liches, orc warlords, the Dark Wizard).
- Online HP bars of the Wyrm may look off while its HP rescales (known, cosmetic).
## 0.6.6 - Four huge dungeons
- Four big procedural dungeons (18-24 rooms each, dark with limited vision): Sunken Crypts (gate at Gloomspire), Frostbound Vault (Mistfall), Ashen Forge (Cinderhold) and the Wyrm's Citadel (Frostmere). The old Dark Wizard dungeon stays.
- Traps: spike floors and fire jets with a warning glow, poison gas clouds, dart walls and teleport pads. They work online and hurt everyone in the room.
- Secrets: some walls are fake - walk into suspicious cracked-looking walls (they shimmer when you are close) to find hidden closets with treasure chests (gold, gems, essence, potions, gear).
- Each dungeon has 3 named mini-bosses with big HP. The last one drops that dungeon's Seal (Crypt, Frost, Forge) plus good loot.
- The Citadel gate needs all three Seals. Its boss room holds the Ashen Wyrm (full boss rework comes next).
- Dungeon mobs use the new magic mobs and are tough elites.
## 0.6.5 - A bigger, stranger world
- The world grows from 300x300 to 420x420 tiles, with three new far-off hard towns: Mistfall, Cinderhold and Gloomspire (each with a bank). Existing characters are moved to the main town once because the map moved.
- All 79 art mobs are now in the game, spread by distance from the capital and by terrain (foxes, boars, yetis, giants, liches, wisps, ghosts, phoenixes, drakes...). Cows, pigs, deer, rabbits and camels roam as harmless animals. Gold slimes carry lots of gold.
- Magic mobs: fireball throwers, frost bolts that slow you, poison spitters, curse casters, summoners that raise minions, life-drainers, blinkers that teleport behind you, shielded knights and golems (hits do 85% less while the shield is up), area novas with a warning ring, healers, and jelly kings that split in two when killed. They work online too.
- New status effects on you: slowed, cursed and poisoned.
- Mob drops: many new mobs drop gems, essence, scales, pelts and other materials. Legendary gear still only from the final boss (coming).
## 0.6.4 - Town portal & village banks
- Scroll of Town Portal (90g at the shop): read it from the bag, stand still 3 s, and you arrive in the main town. No cooldown; one scroll is used up.
- Your portal spell now always opens to the main town (Hearthmoor), not the last village.
- Every village now has a small Bank (same vault as the capital's).
## 0.6.3 - Classic default, real drops, glow
- Classic graphics (no art pack) are the default again; the Art Pack stays optional in settings (one-time reset).
- Dropping an item puts it on the floor like loot: anyone can pick it up (you ignore it for 4 s so you don't re-grab it). Equipped items must be unequipped first.
- Bag full no longer deletes or silently banks things: gathered, crafted-drop, kill and PvP loot falls on the floor instead. Shop buying/crafting still refuse with "Bag full!". Mail and auction returns still go to your bank on purpose.
- Glow: staffs and other magic weapons glow arcane violet, enchanted weapons teal, rare/unique/legendary by rarity - on your equipped weapon, on the floor and in the bag.
## 0.6.2 - Music, inn & sheep dreams
- Music: the Cloister Hymn is now the default everywhere; the Tavern Dance plays only in shops, the bank and the inn; houses are silent; combat keeps its own tracks. Medieval tracks now follow the music volume setting.
- Inn: stage with a bard playing (floating notes), tables with seats and lots of beer, dancing patrons. Buy a beer at the bar (15g): 3 beers = drunk (wobbly walk, x1.3 attack and magic for 3 min, refreshed per beer). Beer number 6 makes you pass out for 5 s.
- Resting in a house: flying sheep drift above the sleeper.
- Area titles (e.g. "Hearthmoor Town") show for 5 seconds when you enter an area, then hide.
## 0.6.1 - Art Pack default + spell balance
- The Art Pack (new graphics) is now the default for everyone, including players who had switched to Classic before (one-time reset; it can still be switched back in settings).
- Fireball is faster (projectile speed 14 vs 9) and hits 60% harder; Inferno 13 speed and +90%. Chain Bolt and Storm Call stay slower (speed 8) and chain through many enemies at 70% each, so fire is the single-target/burst spell and lightning is the crowd spell.

## 0.6.0 - Server authority I
- The server now decides what a save may contain (`server/src/authority.js`, `AUTHORITY=on|log|off`, default on): items must exist in the catalog (`items.json`, regenerate with `tools/gen_items.py`), rarity/enchant are clamped, forged items are stripped.
- XP and gold can only grow at human rates (token buckets: XP 3000 burst + 25/s per skill, gold 2000 burst + 30/s, plus the value of items you sold and anything the server paid you). Inflated values are clamped, logged (`AUTHORITY ...`) and sent back; the client adopts the corrected numbers ("Server corrected your save").
- Brand-new items from nowhere, huge stack jumps and dev mode are removed for non-admins; admins (`ADMINS`) are exempt.
- HSTS header so browsers only ever use HTTPS.

## 0.5.9 - Death & loot rework
- Items dropped on death are far more visible: coloured light beam (red for death drops, rarity colours otherwise), pulsing ring, bigger bobbing icon, skull marker; blinks in its last 30 s.
- PvP kills no longer hand the item to the killer; it drops on the floor like any other drop (gold and skill % still transfer).
- Mob item loot (not gold/XP) now lands on the floor where the mob died and is picked up by walking over it (offline: local, online: server-owned shared ground).
- Everything on the ground disappears after 10 minutes (server-owned timer online; `GROUND_TTL_MS`).
- Death animation: birds and a star circle the head while knocked out (also shown for other players).
- Offline deaths now drop the item on the ground instead of deleting it.

## 0.5.8 - Security upgrade
- Spoof-proof client IP (last proxy hop / CF header), new `PROXY_HOPS` setting.
- Signup: reserved/lookalike names refused, global hourly cap, optional Cloudflare Turnstile captcha.
- Login: per-username lockout with backoff; constant-time check for unknown users; /api rate limit; save rate limit.
- WebSocket: connections per IP, connect rate, per-connection message rate, flood disconnect.
- Cleanup of never-played accounts and old claimed mail; security headers; greppable `SECURITY ...` log lines.
- Docs: docs/SECURITY.md.

## 0.5.7 - Character graphics v2 (8 directions)
- Players, NPCs and guards are now pre-rendered 3D-style sprites with 8 facing directions and 3 walk frames (diagonal movement shows real diagonal views).
- Armour tiers (cloth..mithril/dragon) and 16 NPC colours baked; weapons (sword, steel, mithril, dagger, axe, bow, staffs) are separate layers drawn in front of or behind the body per direction, with the five magic glow tiers.
- Facing (8-dir) is relayed to other players inside the look data (`lk.d8`, server clamps 0..7).
- Classic / Art Pack toggle still works; mobs unchanged.

## 0.1.1 – Dark Portals 1
- Game renamed to Dark Portals 1 (town: Hearthmoor)
- 12 Dark Portals around the world spawn monsters (stronger farther from towns)
- Slaying the Dark Wizard closes all portals for 10 min (their monsters vanish); then portals reopen and the wizard respawns
## 0.1.0 – online foundation
- Node server (HTTP + WebSocket) with PostgreSQL: accounts (scrypt), cloud character saves, shared Hall of Heroes
- Live presence of other players, global chat, server speed-hack snapback
- Docker Compose: Caddy (HTTPS) + game + Postgres, backup + release scripts
- Gameplay (still client-side): sheep added, chickens reduced, bank, trade house, dungeon & Dark Wizard, gore, music
## 0.0.0 – offline prototype (single-player, localStorage)

## 0.2.0
- Server-authoritative shared world: mobs, elites, Ember Wyrm, Rooster Lord, dungeon, Dark Wizard and Dark Portals now run once on the server (same game logic, headless) and stream to all players.
- Weapon swings and spell bolts are now visible to other players; other players show their real weapon.
- Real PvP between players (stance on): flags, spoils, bounty, relayed via server.
- Kill credit and loot go to the killer; Wyrm rewards by damage dealt; wizard-chamber world shake for everyone.
- Server caps hit damage and range (anti-cheat).
- Red ping readout (bottom-left).
- Known limits: spells don't hit players (melee PvP only), guards/shrooms stay client-side.

## 0.2.1
- Fix huge lag (ping tens of seconds): snapshots were resending every mob 10x/s (~220 KB/s per player) and queued up on slower links. Now delta-only, smaller view radius (24 tiles), rounded coords, and skipped when a client's send buffer is backed up (~37 KB/s).

## 0.3.0 – network optimisation
- Mobs halved (wild mobs; elites, dungeon, bosses, farm animals kept).
- Dead-reckoning: server sends position + velocity only when a mob deviates >0.3 tile from the client's prediction, or HP/state changes; client extrapolates in between.
- Binary updates (13 bytes/mob vs ~40 JSON), 20 Hz, distance-based rates (far mobs every 4th tick), 150 updates/tick cap nearest-first, backpressure.
- TCP_NODELAY on sockets.
- Ping readout (red) now also shows server loop delay, download KB/s and queued bytes.

## 0.3.1
- Server mob speed: fast mobs (bat, wolf, wraith, spider) and bosses/rooster keep their speed; all other mobs move at 50% speed (fewer position updates).

## 0.3.2
- Server no longer exits on a simulation/unhandled error; errors are logged (SIM ERROR / UNCAUGHT) instead of crash-looping.

## 0.3.3
- Other players now render with your real look: weapon (or none), weapon tint, armour tint, armour/helm/boots tiers.
- zZ above a player idle for 30s (server-decided); oO while chatting or in a shop. Shown on your own character too.

## 0.4.0 – shared buildings, trade, spells, fixes
**Fixes**
- Criminal status: orange / red / blue player names are now shown to other players.
- Chat now appears as a speech bubble above the player's head (the oO marker is only used inside shops).
- Inventory not saved on exit: saves are now forced when the page is closed / hidden, trailing saves are never dropped, and the server writes saves in order (no lost or out-of-order writes).
- Android "map or background disappears": render errors are caught and shown, tile/sprite canvases are rebuilt if the browser discards them (tab switch, memory pressure), canvas size is capped.
- Death: equipped items are never lost. One random backpack item drops on every death (ground loot anyone can pick up after 10 s; in PvP it goes to the killer).
- Server: kill/chat/ping reporting hardened.

**New**
- Shared interiors: players can enter shops, the inn, the bank, the Trade House and cottages together and see/chat with each other. Rooms are 50% bigger and NPCs are now player-sized. Visit a cottage when someone is home.
- Activity icons above the head (chopping, mining, fishing, cooking, foraging, fighting, casting, healing…).
- Real player-to-player trade at the Trade House (both sides confirm; any change resets confirmations).
- Spell book (📖): choose one attack and one support spell for the hotbar. Spells can fizzle (chance falls as your Magic level passes the spell level).
- Mage Tower (main town and the larger villages): attack spells to level 50 and early support spells for gold + ingredients.
- The Witch's Hut (forest, with a campfire safe zone and friendly goblin guards): higher-tier spells (level 50–100), and she buys/sells magic mushrooms and ingredients.
- New support spells: Ward Shield, Haste, Regrowth, Greater Mend, Aegis.
- Existing characters keep the attack spells they had already unlocked.

## 0.5.0 – parties, jail, admin tools, HTTPS docs
- Other players' titles ("the Swordsman") now show above their name, in the world and inside shops/houses
- Trade: stackable items (food, potions, ingredients…) can be offered with +1 / All, not only gear
- Autowalk watchdog: if a walk gets stuck it re-paths once, then cancels ("Path blocked"); paths clear on server correction, shop entry, death, jail
- Portal status (🌀 open / closed Nm) in the red ping line (portal spawning itself was verified working server-side)
- Parties (max 5): 👥 panel, invite/accept/leave/kick, member HP, `/p text` party chat, no PvP between members, free warp to a member (60s cooldown; blocked in combat, dungeon, jail, buildings)
- Admin tools (🛠 button, only for names in `ADMINS` env): player list, teleport to, bring, kick (5-min block), jail 25/50, unjail — enforced on the server
- Jail: fenced yard with potato plants in Hearthmoor; dig the sentence (25 potatoes, 50 if set higher) to go free; server-authoritative, confined to the yard, saved across logout, safe from mobs/PvP
- Town guards: attacking a non-red player inside a safe zone does no damage and gets the attacker jailed for assault
- Deploy: HTTPS/domain docs (Caddy auto-cert, own certificate, Cloudflare), `CF=1` makes rate limiting use the real client IP behind Cloudflare

## 0.5.1 – welcome screen, safer saves, balance, admin tools
- New welcome screen: animated night scene, ALPHA tag + version, slime mascot (green/smiling = server online, red/sad = offline, amber/sleepy = maintenance), Play online / Play offline (offline progress is separate and local)
- Log out button (⏻): saves, waits for confirmation, returns to the welcome screen (blocked during combat); closing the page still tries a final save
- Saves: server-side version check (an old tab/device can no longer overwrite newer progress), response is checked, failures retry, "💾 saved / ⚠ NOT SAVED" indicator, saves right after level-ups, shop/bank/trade actions and death, 5s interval, local backup, server logs every save
- Buttons moved to a column on the left under the HP bars
- Combat: armor now has diminishing returns (armor/(armor+60)), hits always do at least 12%, agility = capped dodge (25%) and capped speed (+25%), mob HP and damage scale with distance from town
- Fixed mobs showing ~1 HP while actually healthy (server now resyncs HP after every hit)
- 3 new medieval music tracks (Tavern Dance, Cloister Hymn, Knight's March) – pick one in Options > Track, or Auto
- Security: one account per IP (IP_LIMIT, IP_ALLOW exceptions)
- Admin: IP shown next to names, 📢 broadcast banner, maintenance mode (new logins refused; admins and players already online stay; rejoin allowed 5 min), admin action log table
- Kick: "You got kicked", back to the welcome screen, 10 second block

## 0.5.2 – thievery, real auction, server ledger
- 🗝️ Thievery skill: tap ✋ near a player or mob → 🔍 Snoop / 🤏 Pickpocket. Players need PvP stance, get the 🟠 criminal flag, and guards jail thieves in town. Mobs: gold only, no flag, failure may aggro them. Success rises with level; victim's client decides the outcome (relayed by the server).
- 🏠 Cottages online: free to rent, one owner per house server-wide (server-tracked, others see who rents it); no NPC occupants online.
- 🔨 Real player auction (online): server escrow, bids, buy-now, cancel, 5% fee; fake listings are gone online (offline mode keeps the simulation). 📬 Mail delivers wins/refunds/payouts and shows notices at login.
- 🧾 Server item/gold ledger: unique item registry, duplicate/forged item detection, gold/xp jump detection, `ledger` table. `SERVER_AUTH=off|log|on` (default `log`; `on` rejects saves with duplicated/forged items). Reversible, additive tables.
- Buffs (shield etc.) as icons with timers under the HP bar and effects on the character, visible to others.
- Fishing, mining, smithing cost stamina (no AFK macros).
- One-tap logout (no popup loops); welcome text "A tiny MMO that grows with you".
- 10s of silence → client saves and disconnects; server drops silent players. Local online backup removed (cheating risk).
- Music: a different tune per town/village, 4 combat tracks (heavier for bosses/dungeon), fade between tunes.
- Tutorial on first start (and in Options); 📱 low-detail mode for weak phones.
- Removed the yellow level/gold bar.

## 0.5.6 – Magic weapons
- Weapons glow by tier: Enchanted (teal), Rare (blue), Epic (violet), Legendary (gold). Higher tier = bigger glow and more sparkles, shimmering in-hand.
- Tier rule: Rare = tier 2, Unique = tier 3, Legendary = tier 4; an enchant adds one tier (an enchanted common weapon is tier 1). Capped at 4.
- Works for sword, dagger, axe, staff and bow, on the player and on other players online (server relays the tier in the look data, clamped 0-4).
- Sword-swing smear takes the tier colour. Inventory and equipment icons get a matching glow.
- Scepter, spear, mace and wand glow art is drawn (tools/art/magicwep.py) but those weapons do not exist as items yet.

## 0.5.5 – Sprite polish
- Polish pass on every player, mob and animal sprite: tinted (not flat black) outlines, light on upper-left edges, darker lower/right sides, softer colour banding.
- Players: nose, rosy cheeks, brows, hair strands, gold belt buckle, boot cuffs.
- Dragons redrawn bigger (dragon/wyrm drawn at 2x, drakes 1.7x): wings with bones, jaw and eyes, belly scales, spine spikes, clawed legs, spiked tail, real front/back/side views.
- Bats (also ice/fire bats): separate front, back and flapping side views.
- Plan: magic weapon glow tiers (Enchanted, Rare, Epic, Legendary) pending approval.

## 0.5.4 – Art Pack polish
- Terrain edges: grass fringes over sand, dirt and stone, sand shores with foam on water, shallow-to-deep water edges, and softer blending between biomes.
- New ground details: flower patches in several colours; lily pads (some with flowers) on shallow water.
- Trees, bushes, rocks and crystals redrawn with leafy clumps, highlights and mossy rocks; richer flower and reed props.
- Item icons: top-to-bottom shading and shine on potions, gems, crystals and metals.
- Buildings: shingled roofs, timber frames, window frames, flower boxes, doors with steps, brick chimneys; the Witch's Hut is now a mossy flowered log cabin; towers redrawn.
- New menu skin (with Art Pack on): wood panels, green title bars, tan item slots, green buttons, wood HUD buttons.
- Server: item registry upsert fix (no more duplicate-key log).

## 0.5.3 – Art Pack (offline preview)
- Fix: item registry no longer logs a harmless duplicate-key DB error (now an upsert).
- New original pixel-art pack ("Art Bundle Pack": 24 biomes, 79 mobs, 129 item icons, 71 props/buildings, 4-direction characters with 7 armor tiers and 11 weapon looks), baked into the client (`client/artdata.js`, generator in `tools/art`).
- Offline / single-player uses it: ground tiles, animated water/lava/ice, buildings, trees/rocks/bushes, players, NPCs, guards and all monsters, inventory/equipment item icons, paper-doll.
- Cosmetic biomes around the starting area: snow & tundra (north), lava/ash (north-east), canyon (east), desert (south-east), jungle (south), swamp (south-west). Trees, rocks and monster looks follow the biome (e.g. ice slime / frost spider in snow, scorpion in desert, lava golem in ash).
- Settings: "Art Pack (offline)" toggle returns to the old look any time.
- Online play is unchanged (`ART_ONLINE=false` in `client/art.js`); flip it to enable the pack online.
- Gameplay unchanged: biomes/variants are visual only for now.
- Art Pack: animated weapon swing – the blade/staff now sweeps through the arc with a fading slash smear (was a static sprite + arc), per weapon look.
- Art Pack: monster attack animations (wind-up, lunge, slime squash, flyer dive, claw/slash arc); player sword swing made smaller.
- Names, titles and bars now sit above the head of the taller Art Pack characters.
- Settings: separate SFX and Music volume sliders (saved per device).
- Art Pack: redrawn farm animals/wildlife (sheep, chicken, rooster, cow, pig, rabbit, fox, deer, wolves, bears, boar, camel) with real front/back/side views; richer trees, bushes and flowers; detailed terrain (tufts, flowers, pebbles, sand ripples, embers); weapon on back view no longer a white slab.
- Shop titles on buildings (Shop, Blacksmith, Inn, Bank, Trade House, Elder Hall, Mage Tower) as gold-framed signs over the roof.
- DEV button hidden for everyone except admins online (server `ADMINS` list). Offline testing: add `#dev` to the URL or set localStorage `dp.dev=1`.
- Sheep now say "meh" with a bleat sound instead of clucking like chickens.
- Art Pack is now ON for online play too (`ART_ONLINE=true`). Verified against a local server: world, shared mobs, players and UI render with the pack; the Settings switch still returns to the classic look. Server mob attack animations need a server `sw` field (planned); mobs lunge only in offline play for now.
