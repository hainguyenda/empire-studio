// Scene packs: drop-in scene files written to the contract in GEMINI_PACKET.md (PHẦN D, "Scene pack contract").
// To add a pack: put the file in this folder, import it here and add it to PACKS. Nothing else in the app needs to change.
import chapter_cards from './chapter_cards.mjs';
import naval_siege_pack from './naval_siege_pack.mjs';

export const PACKS = [chapter_cards, naval_siege_pack];
