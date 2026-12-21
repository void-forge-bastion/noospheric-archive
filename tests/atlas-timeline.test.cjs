/* Pure Node test: actual registry and DOM event wiring with lightweight mocks. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const atlas=read('data/registry/star-map.json'),registry=read('data/registry/timeline.json'),cross=read('data/registry/atlas-timeline.json'),manifest=read('data/lore/manifest.json');
class Element {
 constructor(){this.value='';this.textContent='';this.innerHTML='';this.events={};this.dataset={};this.classList={toggle(){}}}
 addEventListener(k,f){this.events[k]=f}
 querySelectorAll(){return []}
 setAttribute(){}
 fire(k,e={}){this.events[k]?.(e)}
}
const el=new Map(),get=id=>{if(!el.has(id))el.set(id,new Element());return el.get(id)};
const focus=[],chapters=[];
const app={starMap:{focusLocation(...args){focus.push(args);return true},openChapter(id){chapters.push(id)}}};
const sandbox={window:{ARCHIVE_APP:app,ARCHIVE_STAR_MAP:atlas,ARCHIVE_TIMELINE:registry,ARCHIVE_ATLAS_TIMELINE:cross,ARCHIVE_MANIFEST:manifest},document:{getElementById:get}};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync(path.join(root,'js/atlas-timeline.js'),'utf8'),sandbox);
const mapIds=new Set(['SUB-SECTOR-IX',...atlas.systems.flatMap(s=>[s.id,...s.bodies.map(b=>b.id)])]);
const chapterIds=new Set(manifest.chapters.map(c=>c.id)),eraKeys=new Set(atlas.eras.map(e=>e.key));
assert.equal(cross.mappings.length,registry.events.length);
for(const record of [...cross.mappings,...cross.relatedRecords]){
 assert(record.locations.every(x=>mapIds.has(x)),record.id);
 assert(record.chapterIds.every(x=>chapterIds.has(x)),record.id);
 assert(!record.eraKey||eraKeys.has(record.eraKey),record.id);
}
assert.equal(new Set([...cross.mappings,...cross.relatedRecords].map(x=>x.id)).size,21);
get('atlas-timeline-filter').value='all';app.atlasTimeline.init();
assert.equal(get('atlas-timeline-count').textContent,'21 / 21 RECORDS');
get('atlas-timeline-filter').value='RW-19377';get('atlas-timeline-filter').fire('change');
assert(get('atlas-timeline-list').innerHTML.includes('The Tidal Corridor'));
assert(!get('atlas-timeline-list').innerHTML.includes('Foundry XVII'));
get('atlas-timeline-search').value='VFB-CW-P02';get('atlas-timeline-search').fire('input');
assert.equal(get('atlas-timeline-count').textContent,'1 / 21 RECORDS');
assert(get('atlas-timeline-detail').innerHTML.includes('Aida'));
get('atlas-timeline-detail').fire('click',{target:{closest:s=>s==='[data-atlas-focus]'?{dataset:{atlasFocus:'aida'}}:null}});
assert.deepEqual(focus.at(-1),['RW-19377','aida',null]);
get('atlas-timeline-detail').fire('click',{target:{closest:s=>s==='[data-atlas-chapter]'?{dataset:{atlasChapter:'VFB-CW-P02'}}:null}});
assert.equal(chapters.at(-1),'VFB-CW-P02');
get('atlas-timeline-clear').fire('click');assert.equal(get('atlas-timeline-count').textContent,'21 / 21 RECORDS');
get('atlas-timeline-list').fire('click',{target:{closest:()=>({dataset:{atlasEvent:'TL-16'}})}});
assert(get('atlas-timeline-detail').innerHTML.includes('Cycle 88'));
get('atlas-timeline-detail').fire('click',{target:{closest:s=>s==='[data-atlas-focus]'?{dataset:{atlasFocus:'otar'}}:null}});
assert.deepEqual(focus.at(-1),['CD-941','otar','cycle-88']);
get('atlas-timeline-filter').value='outside';get('atlas-timeline-filter').fire('change');assert.equal(get('atlas-timeline-count').textContent,'6 / 21 RECORDS');
get('atlas-timeline-search').value='no such event';get('atlas-timeline-search').fire('input');assert.equal(get('atlas-timeline-count').textContent,'0 / 21 RECORDS');
assert(get('atlas-timeline-detail').innerHTML.includes('Select a record'));
console.log('PASS: 21 records, location/era/chapter IDs, location and chapter search, empty state, map and reader event dispatch.');
