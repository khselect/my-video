// Capture the original standalone HTML in Chrome. Times in the cue file are scene-local seconds.
import puppeteer from 'puppeteer-core';
import {installHybrid} from './html_hybrid.mjs';
import {matchSlides} from './html_slide_match.mjs';
import {readFile, writeFile, mkdir, mkdtemp, rename, rm} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const width = 1280, height = 720, fps = 24;
const [source, cuePath, output] = process.argv.slice(2);
if (!source || !cuePath || (!output && cuePath !== '--inspect')) {
  throw Error('node tools/html_lesson.mjs original.html --inspect | original.html cue.json output.mp4');
}
const chrome = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome','/usr/bin/chromium',process.env.PROGRAMFILES && path.join(process.env.PROGRAMFILES,'Google/Chrome/Application/chrome.exe')].find(p=>p && existsSync(p));
if (!chrome) throw Error('Chrome 실행 파일 경로를 CHROME 환경변수로 지정하세요.');
const browser = await puppeteer.launch({executablePath:chrome, headless:true});
try {
  const page = await browser.newPage();
  await page.setViewport({width,height});
  const cue = cuePath === '--inspect' ? null : JSON.parse(await readFile(cuePath,'utf8'));
  // Use an isolated origin. The original script can operate its DOM without access to Studio or local files.
  const url = 'https://lecture.invalid/original.html';
  const html = await readFile(source,'utf8');
  const fontStyles = new Set(cue?.fontStyles || []);
  const fontOrigins = [...new Set([...fontStyles].map(value=>new URL(value).origin))].join(' ');
  const missing = new Set();
  await page.setRequestInterception(true);
  page.on('request',req=>{
    if (req.url() === url && req.isNavigationRequest()) {
      return req.respond({contentType:'text/html; charset=utf-8', body:html,
        headers:{'Content-Security-Policy':`default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' data:; style-src 'unsafe-inline' data: ${fontOrigins}; img-src data: blob:; font-src data:; media-src data: blob:; frame-src 'none'`}});
    }
    if (/^(data|blob):/.test(req.url())) return req.continue();
    // A capture can explicitly use bundled/system fonts in place of remote font CSS.
    if (req.resourceType() === 'stylesheet' && fontStyles.has(req.url())) {
      return req.respond({contentType:'text/css',body:''});
    }
    missing.add(req.url()); return req.abort();
  });
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.text().includes('Content Security Policy') && m.type()==='error') errors.push(m.text());});
  await page.goto(url,{waitUntil:'load'});
  await page.evaluate(()=>document.fonts.ready);
  if(cuePath === '--inspect'){
    const sections=await page.evaluate(matchSlides,null);
    console.log(JSON.stringify(sections,null,2));
  } else {
    const motion=cue.motion;
    if(!motion && cue.fontStyles?.length){
      const fontDir=path.resolve(path.dirname(source),'../assets/fonts');
      const faces=await Promise.all([['Regular',400],['Bold',700],['Black',900]].map(async ([face,weight])=>{
        const font=await readFile(path.join(fontDir,`Pretendard-${face}.woff2`)).catch(error=>{
          if(error.code!=='ENOENT')throw error;
          return null;
        });
        return font ? `@font-face{font-family:Pretendard;font-weight:${weight};src:url(data:font/woff2;base64,${font.toString('base64')}) format('woff2')}` : '';
      }));
      await page.addStyleTag({content:faces.join('\n')});
    }
    if(!motion && cue.nextSlide){
      const slides=await page.evaluate(matchSlides,null);
      await page.evaluate(({section,nextSlide,limit})=>{
        const slide=document.querySelector(section);
        const next=document.querySelector(nextSlide);
        if(!slide || !next)throw Error('원문 슬라이드 또는 다음 장표 버튼을 찾을 수 없습니다');
        for(let i=0;i<limit && !slide.getBoundingClientRect().width;i++)next.click();
        if(!slide.getBoundingClientRect().width)throw Error('원문 슬라이드를 열 수 없습니다: '+section);
        slide.style.animation='none';
      },{section:cue.section,nextSlide:cue.nextSlide,limit:slides.length});
    }
    await page.evaluate(()=>document.fonts.ready);
    if(!motion)cue.section=(await page.evaluate(matchSlides,cue)).section;
    const {duration, section, slider, scroll, start=0, end=duration, release=duration}=cue;
    if(!(Number.isFinite(duration)&&duration>0&&duration<=300&&(motion || (start>=0&&start<end&&end<=release&&release<=duration)))){
      throw Error('duration 또는 구간(start < end ≤ release ≤ duration)을 확인하세요');
    }
    if(!motion){
      await page.addStyleTag({content:'.lecture-key-accent{outline:2px solid #148578;outline-offset:2px}'});
      await page.evaluate(({section,slider,scroll,hide,focus,hybrid})=>{
        const root=document.querySelector(section);
        if(!root)throw Error('원문 영역 없음: '+section);
        if(hide) document.querySelectorAll(hide).forEach(el=>el.style.visibility='hidden');
        root.scrollIntoView({block:'center',behavior:'instant'});
        const control=slider && root.querySelector(slider.selector);
        if(slider && (!(control instanceof HTMLInputElement)||control.type!=='range'||![slider.from,slider.to].every(v=>Number.isFinite(v)&&v>=Number(control.min||0)&&v<=Number(control.max||100)))){
          throw Error('슬라이더 선택자 또는 값 범위를 확인하세요');
        }
        const scroller=scroll && (scroll.selector ? root.querySelector(scroll.selector) : document.scrollingElement);
        if(scroll && (!scroller || ![scroll.from,scroll.to].every(Number.isFinite)))throw Error('스크롤 대상과 시작·끝 위치를 확인하세요');
        for(const [selector,value] of Object.entries(hybrid?.values || {})){
          const input=root.querySelector(selector);
          if(input?.type==='range'){
            input.value=String(value);
            input.dispatchEvent(new Event('input',{bubbles:true}));
          }
        }
        const widget=control?.closest('[data-w],fieldset,form') || (focus && root.querySelector(focus)) || root;
        // This slide widget exposes its numeric domains to plot(). Keep the same scale
        // across the actual input steps while leaving its probability calculations intact.
        const domain=hybrid?.axis || slider;
        const axisControl=domain && root.querySelector(domain.selector);
        const axisWidget=axisControl?.closest('.wid2[data-w]');
        const plotEl=axisWidget?.querySelector('.plot');
        if(plotEl && typeof window.plot==='function'){
          const original=window.plot, axes={x:[Infinity,-Infinity],y:[Infinity,-Infinity]};
          let sampling=true, compatible=true;
          window.plot=function(el,options,...rest){
            if(el!==plotEl)return original.call(this,el,options,...rest);
            for(const key of ['x','y']){
              const domain=options[key];
              if(!Array.isArray(domain)||domain.length!==2||!domain.every(Number.isFinite)){compatible=false;break;}
              if(sampling){
                axes[key][0]=Math.min(axes[key][0],domain[0]);
                axes[key][1]=Math.max(axes[key][1],domain[1]);
              }
            }
            if(sampling)return;
            return original.call(this,el,compatible ? {...options,...axes} : options,...rest);
          };
          const steps=Math.min(100,Math.max(1,Math.ceil(Math.abs(domain.to-domain.from)/(Number(axisControl.step)||1))));
          const restore=control ? slider.from : axisControl.value;
          for(let i=0;i<=steps;i++){
            axisControl.value=String(domain.from+(domain.to-domain.from)*i/steps);
            axisControl.dispatchEvent(new Event('input',{bubbles:true}));
          }
          sampling=false;
          if(!Object.values(axes).flat().every(Number.isFinite))window.plot=original;
          axisControl.value=String(restore);axisControl.dispatchEvent(new Event('input',{bubbles:true}));
        }
        const lens=document.createElement('div');
        lens.style.cssText='position:fixed;display:none;z-index:2147483647;pointer-events:none;box-sizing:border-box;padding:3px 9px;border:2px solid #147b70;border-radius:6px;background:#f0fff9;color:#075c53;font-family:sans-serif;font-weight:750;line-height:1.15;box-shadow:0 2px 8px #163f3526;';
        document.body.append(lens);
        window.lessonCapture={root,widget,control,scroller,lens};
      },{section,slider,scroll,hide:cue.hide,focus:cue.focus,hybrid:cue.hybrid});
      if(cue.hybrid && !scroll)await page.evaluate(installHybrid,{...cue.hybrid,focus:cue.focus || cue.hybrid.focus,result:cue.result,
        emphasizeInPlace:cue.emphasizeInPlace,focusPadding:cue.focusPadding});
    }
    await mkdir(path.dirname(output),{recursive:true});
    const tmp=await mkdtemp(path.join(path.dirname(output),'.html-motion-'));
    try{
      const cdp=await page.createCDPSession();
      for(let frame=0;frame<Math.ceil(duration*fps);frame++){
        const t=frame/fps;
        const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
        const progress=smooth((t-start)/(end-start));
        const clip=await page.evaluate(async({t,start,end,release,progress,slider,scroll,width,height,resultSelector,motion,duration,emphasizeInPlace})=>{
          if(motion){
            if(typeof window.renderMotion !== 'function')throw Error('모식도 HTML에 renderMotion 함수가 필요합니다');
            await window.renderMotion(t, duration, motion);
            return {x:0,y:0,width,height,scale:1};
          }
          const state=window.lessonCapture;
          const {root,widget,control,scroller,lens}=state;
          if(control){
            const last=control.value;
            control.value=String(slider.from+(slider.to-slider.from)*progress);
            if(last!==control.value || progress===0)control.dispatchEvent(new Event('input',{bubbles:true}));
            if(progress===1 && !control.dataset.captureDone){control.dispatchEvent(new Event('change',{bubbles:true}));control.dataset.captureDone='1';}
          }
          if(scroller)scroller.scrollTo({top:scroll.from+(scroll.to-scroll.from)*progress,behavior:'instant'});
          await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
          const r=root.getBoundingClientRect();
          if(!r.width||!r.height)throw Error('원문 영역을 볼 수 없습니다');
          const w=Math.min(width,r.width),h=w*height/width;
          const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,Math.max(lo,hi)));
          const left=r.left+(r.width-w)/2;
          let top=scroller===document.scrollingElement ? clamp(0,r.top,r.bottom-h) : r.top+(state.offset||0);
          const live=window.lectureHighlights.find(e=>e.start<=t && t<e.end);
          let target,text,placement='above';
          if(control && t>=start && t<end){
            target=control;
            const label=control.labels?.[0];
            text=label?.innerText.trim() || control.getAttribute('aria-label') || '';
            if(!label?.querySelector('b,output,[aria-live]') && !control.getAttribute('aria-valuetext'))text=(text+' '+control.value).trim();
            if(control.getAttribute('aria-valuetext'))text=control.getAttribute('aria-valuetext');
            placement='below';
          }else if(control && t>=end && t<release){
            target=resultSelector ? root.querySelector(resultSelector) : widget.querySelector('.outs .hi b,output');
            if(target)text=target.value || target.textContent.trim();
            placement='over';
          }else if(!control && live){
            target=live.target;text=target.textContent.trim();
          }
          const largeHeading=placement==='above' && target && (emphasizeInPlace || target.closest('h1,h2') || parseFloat(getComputedStyle(target).fontSize)>=30);
          if(state.accent && state.accent!==target)state.accent.classList.remove('lecture-key-accent');
          if(largeHeading){target.classList.add('lecture-key-accent');state.accent=target;}
          lens.style.display='none';
          if(target && text && text.length<=52){
            const box=target.getBoundingClientRect();
            if(!scroller && r.height>h && (box.bottom<top || box.top>top+h)){
              top=clamp(box.top-(h-box.height)/2,r.top,r.bottom-h);
              state.offset=top-r.top;
            }
            if(!largeHeading && box.bottom>=top && box.top<=top+h){
              lens.textContent=text;
              lens.style.display='block';
              lens.style.fontSize=clamp(parseFloat(getComputedStyle(target).fontSize)*1.45,22,42)+'px';
              lens.style.maxWidth=Math.max(40,w-16)+'px';
              const {width:lw,height:lh}=lens.getBoundingClientRect();
              let y=placement==='below'?box.bottom+4:placement==='over'?box.bottom-lh:box.top-lh-3;
              if(y<top && placement==='above')y=box.bottom+3;
              lens.style.left=clamp(box.left,left+4,left+w-lw-4)+'px';
              lens.style.top=clamp(y,top+3,top+h-lh-3)+'px';
            }
          }
          const base={x:left+scrollX,y:top+scrollY,width:w,height:h,scale:width/w};
          return window.hybridFrame ? window.hybridFrame(t,base) : base;
        },{t,start,end,release,progress,slider,scroll,width,height,resultSelector:cue.result,motion,duration,emphasizeInPlace:cue.emphasizeInPlace});
        const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:94,clip,captureBeyondViewport:true});
        await writeFile(path.join(tmp,String(frame).padStart(6,'0')+'.jpg'),Buffer.from(data,'base64'));
      }
      if(errors.length||missing.size)throw Error('원본 HTML을 단일 파일로 내보내세요. '+[...errors,...missing].slice(0,3).join(' / '));
      const encoded=spawnSync('ffmpeg',['-v','error','-framerate',String(fps),'-i',path.join(tmp,'%06d.jpg'),
        '-vf','scale=1280:720,setsar=1','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',path.join(tmp,'clip.mp4')],{stdio:'inherit'});
      if(encoded.status!==0)throw Error('FFmpeg 녹화 인코딩 실패');
      await rename(path.join(tmp,'clip.mp4'),output);
    }finally{await rm(tmp,{recursive:true,force:true});}
  }
}finally{await browser.close();}
