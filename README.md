# Dark Portals 1
Browser tile MMO. `client/` = game (built to one HTML file), `server/` = Node + WebSocket + Postgres, `deploy/` = Docker.

## Run locally (no Postgres needed)
    sh client/build.sh && cd server && npm i && USE_PGMEM=1 node src/index.js   # http://localhost:8080
    cd server && npm test

## Deploy (Linux with Docker + compose plugin)
    git clone <repo> /opt/darkportals && cd /opt/darkportals/deploy
    cp .env.example .env && nano .env        # domain, DB password, JWT secret (openssl rand -hex 32)
    docker compose up -d --build
    # firewall: open 80 and 443 only. Backup: add deploy/backup.sh to cron.

## Versioning / rollback
Every release is a git tag (`v0.1.0` …) and a Docker image `darkportals:<version>`.
    git tag -l                      # list versions
    git checkout v0.1.0 && cd deploy && VERSION=0.1.0 docker compose up -d --build
Create a release: `deploy/release.sh 0.2.0 "message"`. DB schema changes must be additive; restore data from `backups/`.

## Current version
See `VERSION` (now 0.6.64) and `CHANGELOG.md` for what changed in every release. Release history: v0.6.64 Trade House purchase fix, v0.6.63 invisibility potion, v0.6.62 city and village looks, giant portals, road signs, skeletons, hellish elites, v0.6.61 online jumps and spells, PvP on red players, slime eats chickens, v0.6.60 slime loading screen, v0.6.59 weapon glow by level and rarity, v0.6.58 hit and death sounds, seller-set auction prices, v0.6.57 death animations, material looks, fewer monsters, v0.6.56 hand-painted monsters and bosses, v0.6.55 hand-painted bots, guards and other players, v0.6.54 hand-painted hero in the game, v0.6.53 handover docs + test tools, v0.6.52 painted lab sculpted bodies + new animation system, v0.6.51 painted lab hammer orientation, v0.6.50 painted lab weapon orientation, v0.6.49 hand-painted MMO lab, v0.6.48 style lab with 14 styles, v0.6.47 style lab with 8 character styles, v0.6.46 old targeting/speed back + blocky style lab, v0.6.45 creator fixes + no auto-targeting, v0.6.44 sculpted heroes in game + shiny armour, v0.6.43 lab smooth sculpted heroes, v0.6.42 lab anatomical bodies, v0.6.41 hero proportions closer to reference, v0.6.40 character creator + female body (stage 1), v0.6.39 lab natural idle posture, v0.6.38 Model Lab barbarian, v0.6.37 3D stylised low-poly characters, v0.6.36 Docker build includes 3D module, v0.6.35 3D hands face torso, v0.6.34 3D weapon grip roll, v0.6.33 default 3D + loading screen + slower melee by weapon, v0.6.32 auto 3D starts at High, v0.6.31 3D weapon models + magic effects, v0.6.30 3D armor detail, v0.6.29 3D characters + dev turn fix, v0.6.28 3D night lights + shadow fix, v0.6.27 3D fixes (turn, drops, attacks, player light), v0.6.26 3D closer camera + quality retune, v0.6.25 3D arena look + spell-range sight, v0.6.24 3D camera rotation, v0.6.23 3D slice 4 player + NPC detail, v0.6.22 3D slice 3 dungeons + spells, v0.6.21 3D slice 2 mobs, v0.6.20 3D look + speed pass, v0.6.19 3D graphics beta (slice 1), v0.6.18 live skills page, v0.6.12 Chicken Curse/zoom, v0.6.13 jewelry/Ancient weapons/spell effects, v0.6.14 campfire fixes, v0.6.15 pickpocket fix, v0.6.16 campsites/spell book/intro, v0.6.17 magic XP fix + speed jewelry.

## Status / roadmap
v0.1: accounts, cloud saves, presence, chat. Game rules still run in each browser (not cheat-proof).
v0.2: server-authoritative world: mobs, combat, loot, PvP, bank/auction/trade between real players, parties + dungeon.

## HTTPS with your domain
1. Create an `A` record `game.yourdomain.com` -> your server's IP; open ports 80 and 443.
2. In `deploy/.env` set `DOMAIN=game.yourdomain.com`, then `docker compose up -d --build`. Caddy gets and renews a free certificate automatically.
3. Own certificate: see the comment at the bottom of `deploy/Caddyfile`.
4. Hiding the server IP: put the domain behind Cloudflare (proxied, SSL mode Full) or a Cloudflare Tunnel, and set `CF=1` in `.env`.

## Admins
Set `ADMINS=yourusername` (comma separated) in `deploy/.env` and rebuild; those accounts get a 🛠 button (teleport, bring, kick, jail, unjail).

## Security and maintenance
- `IP_LIMIT=1` allows one account per IP (needs Caddy's X-Forwarded-For, which the default setup provides); list exceptions in `IP_ALLOW`.
- 🛠 admin panel: broadcast, maintenance mode (survives restarts), kick (10s), jail. Actions are stored in the `admin_log` table.

## Server ledger (SERVER_AUTH)
`SERVER_AUTH=log` (default) inspects every save: duplicated or forged item ids, huge gold/xp jumps are logged (`SUSPICIOUS save …`) and stored in the `ledger` table. `on` additionally rejects saves with duplicated/forged items. `off` disables the checks. The real auction and mail always work. Full server-owned gold/items is planned for 0.6.x.


## Combat timing
Player melee swing time = 0.55s / (1 + Swiftness), the same for every weapon (restored in v0.6.46).


## Model Lab (v0.6.38)
`dist/model-lab.html` is a standalone character test page (no map). Source: `client3d/lab/`. Rebuild: `sh client3d/lab/build.sh`. Controls: WASD/stick move, click/Space/J attack (chain 3), R run, right-drag camera.


## Sculpted heroes (v0.6.44)
`client3d/sculpt.js` generates hero bodies, armour tiers, hair and helmets as signed-distance sculpts (surface nets, skinned to a 16-bone rig). Variants are keyed `b|sex|style|metalBoots`, `h|sex|hair|beard`, `m|sex|helm`, generated in a Web Worker (`sculpt.worker.js`, rebuilt by `client3d/build-worker.sh`) and cached in IndexedDB (`dp-sculpt`, bump `SC_VER` to invalidate).
