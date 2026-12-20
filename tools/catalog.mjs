// Run from repo root with Node 22+ when changing a world, recording or episode.
import {PORTALS} from '../js/portals.js';
import {EPISODES} from '../js/library.js';
import {FREE_PORTAL_IDS, FREE_EPISODE_IDS} from '../js/membership.js';
import fs from 'node:fs';
const manifest=JSON.parse(fs.readFileSync('audio/library/manifest.json'));
const beds={moon_bus:'cabin',airship:'orbit',rainforest:'rain',sailboat:'tide',snowpiercer:'cabin',lantern:'tide',lighthouse_watch:'tide',attic_library:'rain',nebula_cruiser:'orbit',desert_caravan:'orbit'};
const catalog=[
 ...PORTALS.map(p=>({id:p.id,name:p.title,subtitle:p.ordered ? p.subtitle : 'Guided journey',cover:p.id,file:p.audioDir,count:p.driftPool,bed:p.ordered ? p.id : beds[p.id],free:FREE_PORTAL_IDS.has(p.id)})),
 ...EPISODES.map(e=>({id:e.id,name:e.title,category:e.category,subtitle:e.category+' · '+Math.round(manifest[e.id].durationSec/60)+' min',cover:e.defaultSoundscape==='none'?(e.category==='Meditation'?'sailboat':'airship'):e.defaultSoundscape,file:e.audioPath,count:0,bed:beds[e.defaultSoundscape]||'none',free:FREE_EPISODE_IDS.has(e.id)}))
];
fs.writeFileSync('ios/catalog.json',JSON.stringify(catalog,null,2)+'\n');
