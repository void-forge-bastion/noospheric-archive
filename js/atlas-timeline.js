/* CP005-D | Published chronology navigator, independent of the atlas renderer. */
(function () {
  'use strict';
  const app = window.ARCHIVE_APP = window.ARCHIVE_APP || {};
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  let events = [], locations = new Map(), chapters = new Map(), selected = null;
  function buildRecords(registry, crossrefs) {
    const map = new Map(crossrefs.mappings.map(x => [x.registryTitle, x]));
    return registry.events.map((event, i) => {
      const entry = map.get(event.title);
      return {...event, id:entry?.id || 'unmapped-'+i, locations:entry?.locations || [], chapterIds:entry?.chapterIds || [], eraKey:entry?.eraKey || null, related:false};
    }).concat(crossrefs.relatedRecords.map(e => ({...e, related:true, summary:'Published chapter reference. No new absolute date or Bastion location is asserted.'})));
  }
  function matches(e, filter, query) {
    const scope = filter === 'all' || (filter === 'outside' && !e.locations.length) ||
      e.locations.includes(filter) || (filter !== 'outside' && e.locations.some(k => locations.get(k)?.system === filter));
    const txt = [e.title,e.date,e.location,e.chronicle,e.summary,...e.locations.map(k=>locations.get(k)?.name),...e.chapterIds,...e.chapterIds.map(id=>chapters.get(id)?.label)].join(' ').toLowerCase();
    return scope && query.trim().toLowerCase().split(/\s+/).every(word=>txt.includes(word));
  }
  function renderList() {
    const filtered = events.filter(e=>matches(e,$('atlas-timeline-filter').value,$('atlas-timeline-search').value));
    $('atlas-timeline-count').textContent=filtered.length+' / '+events.length+' RECORDS';
    if (!filtered.some(e=>e.id===selected)) selected=filtered[0]?.id || null;
    const group=(related)=>filtered.filter(e=>e.related===related).map(e=>
      '<button type="button" class="atlas-timeline-event'+(e.id===selected?' selected':'')+'" data-atlas-event="'+esc(e.id)+'" aria-pressed="'+(e.id===selected)+'"><span>'+esc(e.date)+'</span><strong>'+esc(e.title)+'</strong></button>').join('');
    const dated=group(false), other=group(true);
    $('atlas-timeline-list').innerHTML=(dated?'<h3>REGISTRY CHRONOLOGY</h3>'+dated:'')+(other?'<h3>RELATED RECORDS</h3>'+other:'')||'<p class="starmap-note">No records match these filters.</p>';
    renderDetail();
  }
  function renderDetail() {
    const e=events.find(x=>x.id===selected), el=$('atlas-timeline-detail');
    if (!e) {el.innerHTML='<p class="starmap-note">Select a record to inspect its archive links.</p>';return;}
    const locButtons=e.locations.filter(k=>locations.has(k)).map(k=>'<button type="button" class="nav-btn" data-atlas-focus="'+esc(k)+'">'+esc(locations.get(k).name)+' ↗</button>').join('');
    const era=window.ARCHIVE_STAR_MAP.eras.find(x=>x.key===e.eraKey);
    const links=e.chapterIds.filter(id=>chapters.has(id)).map(id=>'<button type="button" class="atlas-chapter-link" data-atlas-chapter="'+esc(id)+'"><span>'+esc(id)+'</span>'+esc(chapters.get(id).label)+'</button>').join('');
    el.innerHTML='<div class="atlas-detail-date">'+esc(e.date)+'</div><h3>'+esc(e.title)+'</h3>'+
      (e.location?'<p class="atlas-detail-location">'+esc(e.location)+'</p>':'')+
      '<p>'+esc(e.summary)+'</p><div class="atlas-maplinks"><h4>MAP LOCATION</h4>'+
      (locButtons||'<p class="starmap-note">Outside the current atlas or no mapped position in the source.</p>')+
      '</div><p class="starmap-note">'+(era?'Selecting a map location loads '+esc(era.label)+'.':'No exact orbital snapshot assigned; the current era remains unchanged.')+'</p>'+
      (links?'<h4>RELATED CHAPTERS</h4><div class="atlas-chapter-links">'+links+'</div>':'');
  }
  function init(){
    if (!$('atlas-timeline') || !window.ARCHIVE_ATLAS_TIMELINE || !window.ARCHIVE_TIMELINE) return;
    const atlas=window.ARCHIVE_STAR_MAP;
    locations.set('SUB-SECTOR-IX',{name:'Sub-Sector IX',system:null,body:null});
    for(const s of atlas.systems){
      locations.set(s.id,{name:s.name,system:s.id,body:null});
      for(const b of s.bodies) locations.set(b.id,{name:b.name,system:s.id,body:b.id});
    }
    chapters=new Map((window.ARCHIVE_MANIFEST?.chapters||[]).map(c=>[c.id,c]));
    events=buildRecords(window.ARCHIVE_TIMELINE,window.ARCHIVE_ATLAS_TIMELINE);
    const filter=$('atlas-timeline-filter');
    filter.innerHTML='<option value="all">All locations</option>'+Array.from(locations,([id,l])=>'<option value="'+esc(id)+'">'+esc(l.name)+'</option>').join('')+'<option value="outside">Outside / not mapped</option>';
    filter.addEventListener('change',renderList);
    $('atlas-timeline-search').addEventListener('input',renderList);
    $('atlas-timeline-clear').addEventListener('click',()=>{filter.value='all';$('atlas-timeline-search').value='';renderList();});
    $('atlas-timeline-list').addEventListener('click',event=>{
      const btn=event.target.closest('[data-atlas-event]');if(!btn) return;
      selected=btn.dataset.atlasEvent;
      // Update in place so keyboard focus is retained.
      $('atlas-timeline-list').querySelectorAll('[data-atlas-event]').forEach(b=>{
        const on=b.dataset.atlasEvent===selected;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));
      });
      $('atlas-timeline-status').textContent='';renderDetail();
    });
    $('atlas-timeline-detail').addEventListener('click',event=>{
      const focus=event.target.closest('[data-atlas-focus]'), chapter=event.target.closest('[data-atlas-chapter]');
      if(focus){
        const loc=locations.get(focus.dataset.atlasFocus),e=events.find(x=>x.id===selected);
        if(loc&&e&&app.starMap.focusLocation(loc.system,loc.body,e.eraKey)){
          $('atlas-timeline-status').textContent='Map focused on '+loc.name+'. '+(e.eraKey?'Historical snapshot applied.':'Era unchanged.');
        }
      }else if(chapter && chapters.has(chapter.dataset.atlasChapter)) app.starMap.openChapter(chapter.dataset.atlasChapter);
    });
    renderList();
  }
  app.atlasTimeline={init,buildRecords,matches};
})();
