// Builds GEMINI_PACKET.md from docs/packet_template.md + the live code (script prompt, scene lists).
// Run after every change to the app: node pipeline/make_packet.mjs
import fs from 'fs';
import { buildChatPrompt } from '../core/gemini.mjs';
import { SCENES, HIDDEN_SCENES, HUB_NAMES } from '../core/validate.mjs';

const root = new URL('..', import.meta.url).pathname;
const read = f => fs.readFileSync(root + f, 'utf8');
const assets = JSON.parse(read('core/assets.json')), sample = JSON.parse(read('samples/ep01.json'));
const CH = 6;
// Vietnamese scene names from the app page
const app = read('app.mjs'), viSrc = app.slice(app.indexOf('const SCENE_VI = {'), app.indexOf('};', app.indexOf('const SCENE_VI = {')) + 2);
const SCENE_VI = Function(viSrc.replace('const SCENE_VI =', 'return'))();
const name = s => SCENE_VI[s] || HUB_NAMES[s] || s;
const today = new Date().toISOString().slice(0, 10);
const out = read('docs/packet_template.md')
  .replaceAll('{{DATE}}', today).replaceAll('{{CH}}', String(CH))
  .replaceAll('{{N_SHOWN}}', String(SCENES.length)).replaceAll('{{N_HIDDEN}}', String(HIDDEN_SCENES.length))
  .replace('{{SCRIPT_PROMPT}}', () => buildChatPrompt('<<ĐỀ TÀI>>', CH, assets, sample))
  .replace('{{SHOWN}}', () => SCENES.map(s => `| \`${s}\` | ${name(s)} |`).join('\n'))
  .replace('{{HIDDEN_BLOCK}}', () => HIDDEN_SCENES.length ? `Hidden (${HIDDEN_SCENES.length}): they render if a script uses them, but are simple shared templates — good candidates to redraw:\n` + HIDDEN_SCENES.map(s => '`' + s + '`').join(', ') : 'No hidden scenes left: every scene has its own drawing and is in the list above.');
fs.writeFileSync(root + 'GEMINI_PACKET.md', out);
console.log('GEMINI_PACKET.md', out.length, 'chars,', SCENES.length, 'scenes +', HIDDEN_SCENES.length, 'hidden');
