# Journey game handoff

Updated 23 December 2026

Journey is the standalone Korean-learning game in `journey/`. Use `npm ci`, `npm run dev` and `npm run build` there. TaleTalk shares this repository.

## Current direction

- Combine Korean practice with exploration, catching creatures and real-time combat. Preserve direct aim, a little forgiveness, the red laser, companion support and saved lessons. The latest request removes the old range circle and permanent bottom tips and slows shooting.
- Six enlarged districts share one scene. Lotus Park sits between Pine Ridge and Bomnae Village. Their southern neighbours are Seoul, Moonlit Harbour and Ancient Egypt respectively. Seven bridges connect them. WASD, arrows or click to walk, Shift to sprint, E to interact, M for the local map, B for the phrasebook. The bus and time-travel shortcuts remain.
- Complete the marked character’s conversation in each district to begin its word hunt. Collect gold syllables at landmarks and assemble them in the map to unlock a green word and phrasebook entry. Sora teaches 무지개 in Lotus Park. Discover nearby creatures to reveal their map locations. There are 33 conversations, six word hunts and 18 species. Wild creatures live in the park, ridge and harbour.
- Aim with the pointer. Use 1, Space or right-click for the laser, 2 or F to capture a weakened creature, 3 to throw or recall a companion, 4 for a power shot, 5 to heal both allies and Q to select a companion or practise vocabulary. Clicking a shot slot arms it for the next target click. No firing outside the 7.5 m range. Damage numbers omit minus signs.
- The pet runs ahead, attacks the last creature the player hit and takes return fire while deployed. If it falls it rests for eight seconds. Solo players take damage themselves. The laser deals 10 every 0.9 seconds. Power shot deals 23 and Mend restores 35. These are starting balance choices.
- The XP bar below the abilities gives 10 XP per first defeat, including pet finishes and prior catches. Each 50 XP advances the displayed level. Capture grants no duplicate XP. There are no repeat battles or level perks yet.

## Resume here

- `world.ts`, `landscape.ts`, `routes.ts` and `terrain.ts` handle continuous movement. Local coordinates are used for content and saves. World coordinates are used for the camera, actors and combat. `expeditions.ts` defines trails, landmarks and word quests.
- `creatures.ts` builds the models and moving limbs. `wildlife.ts` handles cooldowns, combat, throwing, companion movement and discovery. `VillageExplore.tsx` contains UI and save handling. Preserve the existing save key and optional legacy fields. Discovery and quest progress use `found`, victories use `beaten`, and the collection uses `caught`.
- Strict TypeScript checks and the production build passed. Muted browser tests covered all seven crossings with the same canvas, local path reachability, Sora’s complete word hunt and reload, shot cooldowns, capture, throw, pet targeting and healing, XP persistence, a pet finishing a fight to reach level two, and the round-trip bus. Reviewed desktop and narrow viewport layouts.
- Next playtest the remaining five word hunts end to end and balance the stronger creatures. Live speech, physical touch input and performance on lower-powered devices remain unverified. Vite reports a bundle size warning.
