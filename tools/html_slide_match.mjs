// Runs in the isolated source document, after its widgets have initialized.
export function matchSlides(cue) {
  const notes = 'aside.notes,.speaker-notes,.presenter-notes,[data-speaker-notes],[role="doc-footnote"],[data-notes]';
  const clean = s => (s || '').normalize('NFKC').replace(/\s+/g,' ').trim();
  const keys = text => {
    const pieces = clean(text).toLowerCase().match(/[\p{L}\d.%]+/gu) || [];
    return new Set(pieces.flatMap(word => [word,...Array.from({length:Math.max(0,word.length-1)},(_,i)=>word.slice(i,i+2))]));
  };
  const score = (a,b) => {
    if (!a.size || !b.size) return 0;
    let same=0;
    for(const k of a) if(b.has(k)) same++;
    return same/Math.sqrt(a.size*b.size);
  };
  let nodes=[...document.querySelectorAll('section,article,[data-slide],.slide')].filter(el=>!el.matches(notes));
  if(!nodes.length) nodes=[document.querySelector('main') || document.body];
  const slides=nodes.map((el,i)=>{
    el.dataset.lectureSlide=String(i);
    const noteEls=[...el.querySelectorAll(notes)];
    if(el.nextElementSibling?.matches(notes)) noteEls.push(el.nextElementSibling);
    const candidates=[...el.querySelectorAll('h1,h2,h3,h4,p,blockquote,li,td,th,dt,dd,label,b,strong,span,svg text,div')].filter(n=>{
      if(n.closest(notes) || n.closest('nav,button,footer'))return false;
      const t=clean(n.textContent);
      const hasOwnText=n.matches('div') && [...n.childNodes].some(child=>child.nodeType===Node.TEXT_NODE && clean(child.data).length>=2);
      return t.length>=2 && t.length<=180 && (!n.children.length || hasOwnText || n.matches('h1,h2,h3,h4,p,blockquote,li,label,td,th'));
    });
    const title=clean(el.querySelector('h1,h2,h3')?.textContent);
    const note=clean([el.getAttribute('data-notes'),...noteEls.map(n=>n.textContent)].join(' '));
    const visible=candidates.map(n=>clean(n.textContent));
    return {el,candidates,visible,title,note,selector:el.id?'#'+CSS.escape(el.id):`[data-lecture-slide="${i}"]`};
  });
  if(!cue) return slides.map(({el,title,note,selector,visible})=>({selector,title,notes:note,text:visible,
    controls:[...el.querySelectorAll('input[type=range]')].map(n=>({id:n.id,key:n.dataset.k,label:clean(n.closest('label')?.textContent),min:n.min,max:n.max,step:n.step,value:n.value}))}));
  const spoken=keys(cue.narration), hints=keys(cue.source_ref);
  const rating=s=>2*score(spoken,keys(s.note))+score(spoken,keys(s.visible.join(' ')))+score(hints,keys(s.title));
  let slide=cue.section && slides.find(s=>s.el.matches(cue.section));
  if(!slide)slide=[...slides].sort((a,b)=>rating(b)-rating(a))[0];
  const root=cue.section?document.querySelector(cue.section):slide.el;
  if(!root)throw Error('원문 영역 없음: '+cue.section);
  const captions=cue.highlights || [];
  const events=[];
  const screenWords=keys((cue.on_screen || []).join(' '));
  const noteSentences=slide.note.match(/[^.!?。！？]+(?:[.!?。！？](?!\d)|$)/g)||[slide.note];
  const onset=Math.max(0,Number(cue.voiceOffset)||0);
  const finish=Math.min(cue.duration,onset+(Number(cue.voiceSeconds)||cue.duration));
  const phrases=clean(cue.narration).match(/[^.!?。！？]+[.!?。！？]*/g)||[];
  const total=phrases.reduce((n,s)=>n+s.length,0);
  let chars=0;
  const inferred=phrases.map(phrase=>{
    const start=onset+(finish-onset)*chars/total;
    chars+=phrase.length;
    return {phrase,start,end:onset+(finish-onset)*chars/total};
  });
  for(const entry of Array.isArray(cue.highlights)?captions:inferred){
    const needle=clean(entry.text), words=keys(entry.phrase||needle);
    if(!words.size || !Number.isFinite(entry.start) || !Number.isFinite(entry.end) || entry.end<=entry.start)continue;
    const noteEvidence=noteSentences.map(sentence=>({words:keys(sentence)}))
      .sort((a,b)=>score(words,b.words)-score(words,a.words))[0]?.words || new Set();
    let best=null, high=0;
    for(const el of slide.candidates){
      if(!root.contains(el) || !el.getBoundingClientRect().width)continue;
      const text=clean(el.textContent);
      if(needle && !text.includes(needle))continue;
      const visibleWords=keys(text);
      const spokenScore=score(words,visibleWords);
      const captionScore=score(screenWords,visibleWords);
      const rank=Math.max(spokenScore,.76*captionScore)+.22*score(visibleWords,noteEvidence)+(needle?1:0);
      if(rank>high){best=el;high=rank;}
    }
    if(!best||high<0.30)continue;
    // Wrap just the matching text in the temporary browser DOM, leaving controls and their listeners intact.
    let target=best;
    if(needle && !best.closest('svg')){
      const walker=document.createTreeWalker(best,NodeFilter.SHOW_TEXT);
      for(let text=walker.nextNode();text;text=walker.nextNode()){
        const pos=text.data.indexOf(needle);
        if(pos<0)continue;
        // Keep direct text in a single flex item when the original callout has an icon.
        if(getComputedStyle(text.parentElement).display.endsWith('flex')){
          const item=document.createElement('span');
          text.before(item);
          item.append(text);
        }
        const range=document.createRange();
        range.setStart(text,pos);range.setEnd(text,pos+needle.length);
        target=document.createElement('span');range.surroundContents(target);break;
      }
    }
    events.push({target,start:entry.start,end:entry.end});
  }
  window.lectureHighlights=events;
  return {section:cue.section||slide.selector, highlights:events.map(e=>({text:clean(e.target.textContent),start:e.start,end:e.end}))};
}
