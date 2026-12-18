import roadStory from '../../worlds/road-story.mjs';
import interaction from '../../worlds/interaction.mjs';
import coast from '../../worlds/coast.mjs';
import rome from '../../worlds/rome.mjs';
import ruins from '../../worlds/ruins.mjs';
import waterloo from "./waterloo.mjs";
import outoftime5 from './outoftime5.mjs';
import overtime from './overtime.mjs';
import venice from './venice.mjs';
// Scene packs: drop-in scene files written to the contract in GEMINI_PACKET.md (PHẦN D, "Scene pack contract").
// To add a pack: put the file in this folder, import it here and add it to PACKS. Nothing else in the app needs to change.
import chapter_cards from './chapter_cards.mjs';
import naval_siege_pack from './naval_siege_pack.mjs';
import strategy_finale_pack from './strategy_finale_pack.mjs';
import office_ui_pack from './office_ui_pack.mjs';
import office_hr_pack from './office_hr_pack.mjs';
import war_trade_pack from './war_trade_pack.mjs';
import economy_court_pack from './economy_court_pack.mjs';
import court_trade_pack from './court_trade_pack.mjs';
import map_court_pack from './map_court_pack.mjs';
import culture_unrest_pack from './culture_unrest_pack.mjs';
import crisis_voyage_pack from './crisis_voyage_pack.mjs';
import world_tour_pack from './world_tour_pack.mjs';
import explainer_pack from './explainer_pack.mjs';
import harbor_battle_pack from './harbor_battle_pack.mjs';
import battle_looks_pack from './battle_looks_pack.mjs';
import court_seizure_pack from './court_seizure_pack.mjs';
import napoleon_pack from './napoleon_pack.mjs';
import faceoff_pack from './faceoff_pack.mjs';
import mongol_pack from './mongol_pack.mjs';
import mongol_pack2 from './mongol_pack2.mjs';

// a pack scene with the id of a hidden template scene replaces it (and moves it into the scene picker)
export const PACKS = [chapter_cards, naval_siege_pack, strategy_finale_pack, office_ui_pack, office_hr_pack, war_trade_pack, economy_court_pack, court_trade_pack, map_court_pack, culture_unrest_pack, crisis_voyage_pack, world_tour_pack, explainer_pack, harbor_battle_pack, battle_looks_pack, court_seizure_pack, napoleon_pack, faceoff_pack, mongol_pack, mongol_pack2, venice, overtime, outoftime5, waterloo, coast, rome, ruins, interaction, roadStory];
