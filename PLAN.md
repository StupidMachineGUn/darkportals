# Plan (not built yet)

## v0.5.3 candidates
- Auction: seller sets own starting bid (required) and optional buy-now price. No % of value button, no auto buy-now x2.
- Auction has NO ending time: listing stays open until the seller accepts the top bid (or buy-now sells instantly). Cancel only while no bids. Keep 5-listing limit and 5% fee. Idea: return listing by mail after 30 days seller inactivity.
- Outbid: gold returns automatically with a message, no confirmation, shown only when the player opens the Trade House (also if they were offline).
- Open (decide later): bidder withdraws own bid? Seller sees new-bid notice on opening Trade House.
- Area name: remove the permanent caption; show a one-time fading "Entering (name of area)" when crossing into a different area (towns, villages, dungeon, wizard chamber).
- Sleeping-player size bug: could not reproduce, needs a screenshot.

## Death & loot rework (DONE in v0.5.9; follow-ups: gold coins on floor, minimap markers)
- Items dropped on death must be much more visible (glow/beam/bounce, bigger icon, marker).
- Player death shows an animation, e.g. birds/stars circling the head while dead.
- PvP: killed player's items drop on the ground like any other drop; they do NOT transfer directly to the killer. Killer must pick them up.
- Mob loot works the same: stays on the floor until picked up, no direct transfer.
- Dropped items (PvP, mob, death) stay 10 minutes on the ground, then disappear. Server-owned timer.

## Server authority II (planned v0.6.2): server computes xp/gold/loot from kills, gathering, crafting and shops; client only sends actions. (Authority I = validation, done in v0.6.0.)

## World & audio expansion (now v0.6.2; LPC character graphics v0.6.3 if approved) (planned, user request)
- Music changes per village/area (own theme or mood per place). Combat music is always more jumpy and alert, and takes over while fighting.
- Area titles show ONCE when entering a place, then disappear (already listed as "Entering (area)").
- Use ALL 79 mobs from the Art Pack as real gameplay mobs (biome-based spawns).
- Bigger map (size to decide, 3x or 10x) and more dungeons.
- Final boss and his minions are 2x stronger.
- Magic/spell tuning: ON HOLD, no change for now.

## Character graphics v2 (DONE in v0.5.7; follow-up: hand-tune faces)
- More humanlike bodies: shoulders, arms, hands outlined; less "planked tree" look. Mockup: tools/art human3.py.
- Decision pending: hand-drawn 8-direction pixel sprites (recommended) vs pre-rendered 3D voxel look (demo map published; faces hard to read at game size).
- Applies to all players/NPCs, all armour tiers, held weapons and glow aligned; cells grow to about 22x30.

## Security upgrade (DONE in v0.5.8 items 1-5,7; 6 anti-cheat continues with v0.6.0/6.1; 8 is a manual step on the Linux box: docs/SERVER_HARDENING.md)
1. Fix spoofable IP: stop trusting X-Forwarded-For blindly; use only the proxy's real header (last hop), set CF=1 behind Cloudflare and block direct origin access.
2. Signup protection: CAPTCHA (Cloudflare Turnstile), global cap on new accounts per hour, optional email verification, block lookalike/odd usernames.
3. Login brute force: per-username lockout with backoff (not only per IP).
4. WebSocket flooding: per-connection message rate limit, connections per IP limit, drop sockets that do not log in within ~10s.
5. DB spam: per-account save rate limit and max save size, row caps per account (auction, mail), cleanup of never-played accounts, parameterised queries only.
6. Anti-cheat: server rejects impossible values (XP jumps, huge stacks, speed). Full fix comes with v0.6.0 / v0.6.1 server-owned economy and XP.
7. Basics: rate-limit public endpoints (leaderboard), body size caps, private DB network, strong ADMINS and secrets, nightly backups with tested restore, fail2ban / Cloudflare rules on repeated 429s.
8. Linux box (SSH): keys only, password login disabled, no root login, ufw firewall, fail2ban, DB/app ports not public, unattended upgrades, backups. Step-by-step guide: docs/SERVER_HARDENING.md. (User reported 1164 failed SSH logins.)
Order: 1+2, then 3+4, then 5+6 with the economy work.

## Magic weapons (DONE in v0.5.6; follow-ups)
- Glow/aura tiers by magic level: Plain, Enchanted (teal), Rare (blue), Epic (violet), Legendary (gold/fire). Higher tier = bigger glow, more sparkles.
- Applies to icons and in-hand weapon: sword, dagger, axe, staff, scepter, spear, bow, mace, wand.
- Follow-up: add scepter, spear, mace and wand as real items (art ready); dedicated enchant-level tiers; glow on dropped items on the ground.

## Later
- v0.6.0 server-owned gold/items; v0.6.1 server-validated XP/gathering/crafting.
- Graphics upgrade study (see chat).

## Spell tuning (v0.5.3 candidate, not built)
- Venom bolt: fires 3 bolts per cast, faster cast, poison damage over time (about 5s, ticks every second, ~60% of hit damage in total).
- Frost bolt: +20% direct damage; 20% chance to freeze for 2s (shorter on bosses); frozen enemies then take 3s of damage over time.
- Fireball: small splash (1.5 tiles); burning damage over time, also applied to nearby enemies.
- Confirmed by user: venom and frost and fireball defaults above. NOT decided yet: PvP behaviour (same or weaker vs players). Venom (user decision): damage is SPREAD across the 3 bolts, so the three bolts together do about the same direct damage as the old single bolt (each ~1/3), plus the poison over time. Open: mana cost; whether to keep poison at ~60% of hit damage.

## Dev button (v0.5.3 candidate, not built)
- The 🛠 dev button (all skills 99, all spells) must not show for non-admin players online. Only admins (ADMINS list) see it online. Also have the server ignore/reject saves flagged dev for non-admins. Open: keep it in offline single-player mode?

## Art Pack (v0.5.3 offline preview) – follow-ups
- Enable online (`ART_ONLINE=true`) after offline review; same variants must show for all players (biome is derived from position, so it already matches).
- Autotile edge blending between biomes (edge overlays already in the bundle).
- Make biomes real: lava hazard, ice slow, desert heat, swamp poison; biome-specific mob spawns on the server; new mobs' drops/stats.
- Bigger world (10x) + new items/weapons/armor tiers (mithril, dragon) as real gameplay content.
- Real walk/attack animation frames for mobs (currently 2 frames) and per-direction attack poses; skin/hair choices from the pack.
- Texture-pack selector (Classic / Art Pack) and optional lighting layer at dusk.

## Audio & scenes additions (v0.6.2, from user 17 Nov)
- Music rule (confirmed by user): the existing **Cloister Hymn** track (x.js `MED.cloister`) is the default music everywhere (overworld, villages, dungeons when not in combat). The existing **Tavern Dance** track (`MED.tavern`) plays only inside the **bank and shops** (and the inn). Both are already in the game, original and synthesized, so no new licensing. Combat keeps its own jumpier music; houses are silent.
- Inn / tavern scene: patrons dancing, lots of beer mugs on tables, a bard playing on a stage (animated NPCs, instrument sprite, floating notes).
- **Inn details (user, 17 Nov):** furnished with tables and seats, beer mugs everywhere, dancing patrons, a bard on a stage. **Beer can be bought** at the bar. Effect: after **3 beers** you are *drunk* and move with a wobbling, staggering walk, but your **power is x1.3** (applies to both magic and melee damage; confirm that "both" means melee + magic). Proposed defaults, to be confirmed: price ~15g, effect lasts 3 min and refreshes per beer, max 5 beers before you "pass out" for 5 s, no drunk effect inside safe-zone PvP. Buff is applied server-side once Server authority II exists (until then client-side and clamped by the save validator).
- No music inside houses (quiet interior ambience only: fire crackle).
- Resting/sleeping in a house: flying sheep drift above the sleeper (the same sheep sprites already in the game), "counting sheep" effect.
- Keeps the earlier items: per-area music, jumpy combat music, area titles shown once, all 79 mobs, bigger map + dungeons, final boss and minions 2x.

## Process rule (user, 17 Nov)
- Always ask before any deployment: I only deliver bundles and instructions; no deploy step is assumed without the user saying so.

## Version order (current)
v0.6.1 done (Art Pack default, fire vs lightning). Next: v0.6.2 audio + scenes + world expansion, v0.6.3 LPC characters/monsters (needs approval), then Server authority II, then small items.

## v0.6.2 DONE
Music rule, inn scene + beer/drunk, house sheep, area titles once. World expansion (79 mobs, bigger map, dungeons, boss x2) is next as v0.6.3; LPC after.

## World expansion II (v0.6.4, approved by user 18 Nov) - GO CRAZY
**Final dungeon ("the Wyrm's Citadel")**: much bigger and scarier. Traps (spike floors, dart walls, fire jets, collapsing floor, teleport pads, poison gas), secret rooms/hidden doors (cracked walls, levers, hidden treasure), mini-bosses on the way, dark fog / limited vision.
**Final boss (Wyrm)**: needs more than a few players to win (HP/scaling by number of players present). Huge fireballs with area (AoE) magic, fire walls that sweep the room, summons minions in waves, phases (enrage under 50%/25%), telegraphed attacks so skilful groups can dodge. Minions and boss 2x stronger than before.
**Legendary items**: much harder to find, dropped ONLY by the final boss (removed from all other drops/chests/mobs).
**New mobs**: more bad and weird types with magic (curse casters, summoners, life-drain, teleporters, shielders, poison clouds, mirror/split mobs, ghosts, etc.). Use all 79 art mobs.
**Bigger map + new dungeons**: quite big and hard, higher level mobs, own traps/secret rooms/mini-bosses.
**Scroll of Town Portal**: consumable (craftable/sold), teleports the player to the MAIN town. Player portals (portal stone) always lead to the main city.
**Every town gets a small bank** (so players can bank without going to the capital).
Process: show examples/discuss first for non-trivial parts (boss mechanics, dungeon layout) and wait for approval; ask before any deployment.
Version order: v0.6.3 (test/accept) -> v0.6.4 world expansion (maybe split: map+towns+scroll, then Citadel+boss) -> LPC -> Server authority II.

## v0.6.5 DONE (step 1): 420 map, 3 towns, all 79 mobs, magic abilities.
Next: step 2 = Citadel + 3 new big hard dungeons with traps/secrets/mini-bosses (hazard system); step 3 = Ashen Wyrm boss fight, legendary-only drops.

## v0.6.6 DONE (step 2): 4 big dungeons, traps, secrets, seals. Next step 3: Ashen Wyrm boss fight + legendary-only drops.

## v0.6.7 DONE (step 3): Ashen Wyrm raid boss, legendary-only drops. World expansion II complete. Next: LPC graphics (needs approval), Server authority II, small items.

## v0.6.11 BUILT (was: Next version, NOT built yet - user said wait; 18 Nov late)
1. Dev mode additions (dev toggle, admin-only on client): automatic GODMODE (no damage), speed x2, "Kill all" button (all mobs dead), plus existing all skills 99 + all spells.
2. Mob material drops cut down x3: every mob material drop chance (bone, pelt, feather, essence, gem, scale, tusk, gel, iron, shroom etc, both the old and new ESPEC lt tables and the old dr() drops) divided by 3. Gold/potion drops unchanged unless asked.
3. Revert the v0.6.10 Ember Wyrm change (user: "don't change the Ember Wyrm"): spawn distance, leash and re-home go back to v0.6.9 behaviour. (Working tree already restored, not yet versioned.)
4. DONE in working tree (not versioned): every mob now has a Classic drawing (family templates + per-mob colours, 60+ new). Art Pack stays optional in settings. The Ashen Dragon is ash-grey so it never looks like the red Ember Wyrm.
5. Fewer fireball casters near villages: mobs with fire/bolt/frost magic only appear far from settlements (higher diffAt); near villages mostly melee mobs. Ranged/magic mobs are limited in number.
6. Casting speed scales with magic skill (higher magic = faster casting). Applies ONLY to players and elite mobs (ordinary mobs keep fixed cast speed). Confirmed by user.
7. Magic loot: magic staves and mana potions drop from mobs that use magic (casters: bolt/fire/frost/curse/summon etc.), not from non-magic mobs. Drop chances stay low (see x3 material cut).

## Chicken Curse spell (user request, 19 Nov; NOT built yet)
- Magic 99 spell "Chicken Curse", bought at the Witch's Hut for 20000 gold.
- Turns another PLAYER (PvP) or a MOB into a chicken. On players it lasts until they sleep at an inn or house (same as the mushroom chicken form: cannot cast, shooed from shops).
- 2 minute cooldown, mana cost, not usable in safe zones (towns/villages), so it cannot be used to grief inside protected areas.
- Open points to settle before building: how long a mob stays a chicken (suggest 60 s, then back); whether the target gets a "you were cursed by <name>" message; does it need the PvP flag/wanted rules (suggest: counts as an attack, caster turns red like other PvP); immunity for party members; boss mobs and elites immune. Online needs a server-side status (server authority) so the victim cannot ignore it.
- Process: show examples/discuss first, then build; ask before any deployment.

## iPhone 17 Safari: screen / zoom (user report, 20 Nov; NOT built yet)
- On iPhone 17 Safari the game fills ("maximizes") the screen and the player cannot zoom out.
- To investigate before changing anything: current viewport meta (maximum-scale / user-scalable), safe-area / dvh handling, and whether the in-game zoom (if any) is blocked by touch handlers. Ask the user what they expect: a zoom-out control in the game, pinch-zoom, or a smaller default view. Test with a mobile Safari emulation.

## Spell visual effects (user request, 29 Nov; NOT built yet)
- Spells get much richer graphics: fireball = light trail + shadow trail and it lights the area yellowish while flying; ice = blue aura/frost trail and cold glow; lightning = yellow flash/arcs and brief light; same idea for poison, curse, heal, etc. Impact bursts and screen light per element.
- Process: build a single-player preview first with examples, user tests, then bundle.

## Dev mode keeps 99 skills after disabling (user report, 29 Nov)
- FIXED in working tree (commit "dev mode is never saved") but NOT yet in a version/bundle/deploy: real skills are saved while dev is on, dev/god reset on login, old saves with the backup are restored. Accounts already saved as 99 with no backup need the server backups/ folder.

## Ultimate weapons "Ancient" (user request, 29 Nov; NOT built yet)
- Elite final bosses get a chance to drop an ULTIMATE weapon: Ancient Staff, Ancient Axe, Ancient Spear (named "Ancient ..."). Super big weapon sprites with particles and glow; best damage in the game.
- Special effects (some or all, to settle): life leech, mana leech, stun, poison, fire/burn, with lots of graphics effects.
- Very rare, only from elite final bosses (like legendary-only drops). Not craftable, not shop-bought.
- Always create the single-player version first so the user can test without the server.

## v0.6.12 BUILT (single-player test sent; bundle after user tests): dev-save fix, zoom buttons, Chicken Curse (5 min, criminal 60s, final boss immune).
## Order of next work (user, 29 Nov: "go"): v0.6.13 spell visual effects, v0.6.14 Ancient weapons. Server authority II, LPC graphics, venom mana cost, PvP spells, SSH hardening, PROXY_HOPS reminder stay as later plans.

## User requests, 30 Nov (NOT built yet; discuss/show examples first, single-player test first)
1. Fireplaces: scare away mobs and create a small temporary safe zone for players (small radius). To settle: radius, whether it needs fuel/wood and burns out, whether PvP is blocked inside, mob flee behaviour (bosses/elites immune?).
2. Jewelry slots on the paper doll: 2 ring slots + 2 amulet/necklace slots.
   - Common tiers: bronze > silver > gold > platinum, with added stats: mana regen, health regen, extra magic damage, extra melee damage (higher tier = stronger/more stats).
   - CURSED jewelry: turns the wearer into a chicken, with other silly stats. The Witch can uncurse these items for gold; the higher the item tier, the higher the fee (user wrote "free" - read as fee; confirm free vs paid).
   - Needs: items catalog entries (items.json regenerate), server authority for stats, drops/shops/crafting source, doll page UI.
3. All NPCs (even guards) open with a dad joke / silly line, funny. Needs a big joke list, random pick per NPC visit.
4. Dev tool: summon any item by its id, with a list of all item ids shown (searchable).
Numbering note: the user's message had two "4"s; listed here as 3 and 4.

### Answers from user (30 Nov) for the 30 Nov requests
- Uncursing is a FEE (gold) paid to the Witch; higher tier = higher fee.
- Fireplace: small area about 10x10 tiles, lit by the fire; protects players from mobs AND mob projectiles (mobs cannot enter / are scared away, projectiles blocked inside).
- Jewelry source: drops and crafting. The rarer the gem/jewel, the better the stats.
- Still open: fire fuel/burn-out, PvP inside the fire zone, which crafting station/recipes, cursed-jewelry silly stats list.

### Decisions (30 Nov, confirmed): fireplace takes wood (refuel), PvP disabled inside fire zone, jewelry crafted at the blacksmith (ore bars + gem), cursed jewelry silly stats approved. User wants spell effects + Ancient weapons + fireplace + jewelry + NPC jokes + dev item summon ALL in ONE build (v0.6.13), single-player file first.
