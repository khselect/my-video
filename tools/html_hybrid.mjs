// Runs in the isolated source page. Capture original diagrams directly and read
// live widget output after its own input handler has updated the plot.
export function installHybrid(plan) {
  const {root, control} = window.lessonCapture;
  const visible = el => el && el.getBoundingClientRect().width > 20 && el.getBoundingClientRect().height > 10;
  const focus = (plan.focus && root.querySelector(plan.focus)) || control?.closest('[data-w],fieldset,form');
  const figures = [...root.querySelectorAll('[data-w],figure,.plot,svg,canvas,img,table')]
    .filter(el => visible(el) && el.getBoundingClientRect().width >= 100);
  const visual = focus || figures.sort((a,b) => b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
  const sourceText=root.innerText.replace(/\s+/g,' ');
  const keyword=plan.keyword && sourceText.includes(plan.keyword) ? plan.keyword : window.lectureHighlights[0]?.target.textContent.trim();
  const anchor=window.lectureHighlights.find(e=>e.target.textContent.trim()===keyword)?.target;

  const panel = document.createElement('div');
  panel.style.cssText='position:fixed;z-index:2147483647;pointer-events:none;background:#f5f8f8;color:#192b3a;box-sizing:border-box;font-family:system-ui,sans-serif;overflow:hidden;display:none';
  document.body.append(panel);
  function line(parent, text, css) {
    const el=document.createElement('div');
    el.style.cssText=css;
    el.textContent=text;
    parent.append(el);
    return el;
  }
  const heading=root.querySelector('h1,h2,h3')?.textContent.trim() || '';
  const sheet=line(panel,'','position:absolute;inset:8% 7% 19%;display:flex;flex-direction:column;justify-content:center;gap:1.5em');
  line(sheet,heading,'color:#316964;font-weight:650;font-size:1.15em');
  const large=line(sheet,keyword || '', 'font-weight:750;line-height:1.3;overflow-wrap:anywhere');
  const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
  const fraction=keyword?.match(/^([^=]+?)\s*=\s*([^÷=]+?)\s*÷\s*([^÷=]+)$/);
  if(fraction && fraction.slice(1).every(term=>term.length<=22)){
    large.textContent='';
    large.style.cssText+=';display:flex;align-items:center;justify-content:center;gap:.5em';
    line(large,fraction[1]+' =','white-space:nowrap');
    const terms=line(large,'','text-align:center');
    line(terms,fraction[2],'padding:0 .3em .18em;border-bottom:.06em solid #253744;color:#107a78');
    line(terms,fraction[3],'padding-top:.12em');
  }
  const plot=visual?.querySelector('.plot');
  const readMetric=()=>{
    const explicit=plan.result && root.querySelector(plan.result);
    return explicit?.closest('.outs > *') || explicit || visual?.querySelector('.outs .hi');
  };
  const metric=readMetric();
  const widgetView=plot?.querySelectorAll('svg').length===1 && metric;
  let diagram, value, inputLabel;
  if(widgetView){
    diagram=line(panel,'','position:absolute;inset:7% 5% 18%;display:none');
    line(diagram,heading,'font-size:1.65em;font-weight:750;line-height:1.2');
    inputLabel=line(diagram,'','position:absolute;top:29%;left:0;width:22%;color:#365d61;font-size:1.1em');
    value=line(diagram,'','position:absolute;top:54%;left:0;width:23%;white-space:pre-line;font-size:1.1em');
    const plotArea=line(diagram,'','position:absolute;inset:18% 0 8% 24%;display:grid;align-items:center');
    const legend=plot.querySelector('.lg')?.cloneNode(true);
    if(legend){legend.style.cssText+=';position:absolute;bottom:0;left:24%';diagram.append(legend);}
    diagram.refresh=()=>{
      const copy=plot.querySelector('svg')?.cloneNode(true);
      if(!copy)return;
      copy.style.cssText='width:100%;height:100%;max-height:100%';
      plotArea.replaceChildren(copy);
      inputLabel.textContent=(control?.labels?.[0] || visual.querySelector('.ctrl label'))?.textContent.trim() || '';
      const metric=readMetric();
      if(!metric){value.replaceChildren();return;}
      value.replaceChildren();
      const num=metric.querySelector('b,output');
      if(num){
        value.append(metric.textContent.replace(num.textContent,'').trim());
        line(value,num.textContent.trim(),'color:#107a78;font-size:2.55em;font-weight:750');
      }else value.textContent=metric.textContent.trim();
    };
  }
  window.hybridFrame=(t,base)=>{
    const time=t+plan.offset;
    const {x,y,width:w,height:h,scale}=base;
    panel.style.display='none';
    const box=visual?.getBoundingClientRect();
    const hasVisual=box && box.width>0 && box.height>0;
    const switchAt=plan.visualAt;
    const live=window.lectureHighlights.find(h=>h.start<=t && t<h.end);
    const keywordEnd=Math.min(switchAt,fraction ? 5.5 : 2.5);
    const showKeyword=!plan.emphasizeInPlace && live && live.target===anchor && time<keywordEnd && switchAt>=2;
    // A crop must not remove the phrase being explained. In the source view the
    // capture lens already highlights that phrase in context.
    if(!control && live && visual && !visual.contains(live.target) && !showKeyword)return base;
    const showDiagram=hasVisual && time>=switchAt;
    if(!showKeyword && !showDiagram)return base;
    const alpha=showDiagram ? ease((time-switchAt)/.55) :
      ease((time-.6)/.65)*(Number.isFinite(switchAt)?ease((keywordEnd-time)/.55):1);
    if(showDiagram && !widgetView){
      const bw=Math.min(w,Math.max(w*.36,box.width*(plan.focusPadding ?? 1.12),box.height*1.22*w/h));
      const bh=bw*h/w;
      const cx=Math.max(x,Math.min(x+w-bw,box.left+scrollX+(box.width-bw)/2));
      const cy=Math.max(y,Math.min(y+h-bh,box.top+scrollY+(box.height-bh)/2));
      const width=w+(bw-w)*alpha;
      return {x:x+(cx-x)*alpha,y:y+(cy-y)*alpha,width,height:width*h/w,scale:scale*w/width};
    }
    panel.style.display='block';
    Object.assign(panel.style,{left:(x-scrollX)+'px',top:(y-scrollY)+'px',width:w+'px',height:h+'px',fontSize:w/54+'px',opacity:String(alpha)});
    sheet.style.display=showKeyword?'flex':'none';
    large.style.fontSize=Math.min(3.6,Math.max(1.8,15/Math.sqrt(keyword?.length || 1)))+'em';
    if(diagram){
      diagram.style.display=showDiagram?'block':'none';
      if(showDiagram)diagram.refresh();
    }
    if(showKeyword){
      const rect=anchor?.getBoundingClientRect();
      const originX=rect ? rect.left+rect.width/2-(x-scrollX) : w/2;
      const originY=rect ? rect.top+rect.height/2-(y-scrollY) : h/2;
      panel.style.transformOrigin=originX+'px '+originY+'px';
      panel.style.transform='scale('+(.48+.52*alpha)+')';
    }else panel.style.transform='none';
    return base;
  };
}
