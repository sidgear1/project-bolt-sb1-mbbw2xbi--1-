# Journey game handoff

Updated 23 December 2026

Journey is the standalone Korean-learning game in `journey/`. Run `npm ci`, `npm run dev` or `npm run build` from that directory. The repository also contains TaleTalk. Keep changes to Journey scoped to its own game and launchers.

## What to preserve

- The player asked for a red laser, visible range, slight aim assistance without a lock, damage both ways and a captured creature that fights alongside the gun. Language practice remains part of exploring and collecting.
- Move with WASD, arrows or click-to-walk. Right-click or use Space to fire along the aim line. Clicking a creature also fires. Press F when weakened, then Q to deploy or recall a companion. The companion follows and attacks the last wild creature hit by the player. Deployment persists between wild areas.
- M opens the map. Walk through the marked exits in either direction around Lotus Park, Seoul, Moonlit Harbour and Pine Ridge. Bus and time travel remain available. Wild battles take place in the park, harbour and ridge. The city is a safe area.
- Six new conversations cover shopping for fish, buying tickets, asking permission, directions to the summit, borrowing a blanket and describing a view. B opens the phrasebook. Q offers Korean word practice using caught creatures, with optional romanisation and voice playback. There are now 33 encounters and 12 creature species.

## Implementation and tuning

- `wildlife.ts` handles combat, capture, companion movement and floating numbers. Starting balance is a 7.5 m radius, up to 0.12 m of additional aim tolerance, 10 laser damage and 7 companion damage. Orange attacks can be dodged. Health recovers out of combat. Defeat returns the player to the area start with the collection intact.
- `routes.ts` builds both new areas and defines paired exits. `world.ts` and `terrain.ts` handle movement, collision and transitions. `creatures.ts` and `lessons.ts` hold gameplay content. `VillageExplore.tsx` contains UI and save handling. Preserve the existing save key and learned phrases. The active companion is optional in older saves.
- Characters, lessons and navigation in the earlier village and Egypt areas were retained. No separate downloadable assets are needed for the new scenery.

## Verification and next session

- Strict TypeScript checks and the Journey production build passed. Muted browser playtests covered intentional misses, range, hits, dodging, damage, recovery, defeat, capture, deploying and recalling Sprout, combined damage against Peach, quiz feedback, reload and a legacy save. Tested both directions of all four walking links, bus travel, all six new conversations and phrasebook persistence. Also checked the companion panel at phone width.
- Voice playback was muted for testing. Physical touch controls and a full replay of the older time-travel quests remain unverified. Vite reports a non-blocking bundle size warning.
- Resume with playtesting the aim tolerance and companion damage against the stronger harbour and ridge creatures. Each species is captured once per save. Repeat encounters after completing a collection are not implemented or requested.
