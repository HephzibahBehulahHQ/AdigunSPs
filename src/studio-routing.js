import {createLandingScan, stepLandingScan} from './landing-scan.js';
import {plcLessonCopy} from './plc-lesson-copy.js';
const studioHash = /^#studio(?:\/(logic|electrical|examples))?$/;

function readView() {
  const match = location.hash.match(studioHash);
  if (match) return { studio:true, tool:match[1] };
  const account = new URLSearchParams(location.search).has("account");
  const authCallback = /(?:^#|&)(?:access_token|refresh_token|error|type)=/.test(location.hash)
    || new URLSearchParams(location.search).has("code");
  return { studio:account || authCallback };
}

export function connectStudioRoutes(onStudioRoute) {
  const overview = document.querySelector("#overviewView");
  const studio = document.querySelector("#studioView");
  const updatePreview = connectPreview(document.querySelector("#overviewTelemetry"));
  let previous;
  function sync() {
    const current = readView();
    if (previous && previous.studio === current.studio && previous.tool === current.tool) return;
    const changedView = previous && previous.studio !== current.studio;
    previous = current;
    if (changedView && !current.studio) {
      for (const dialog of studio.querySelectorAll("dialog[open]")) dialog.close();
    }
    overview.hidden = current.studio;
    studio.hidden = !current.studio;
    updatePreview(!current.studio);
    if (changedView) {
      window.scrollTo(0, 0);
      const focusTarget = current.studio ? studio.querySelector(".studio-back") : overview.querySelector("h1");
      focusTarget.focus({ preventScroll:true });
    }
    if (current.studio) onStudioRoute(current.tool);
  }
  for (const link of document.querySelectorAll("[data-overview-link]")) {
    link.addEventListener("click", (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (!location.hash && !location.search) return;
      history.pushState(null, "", location.pathname+(new URLSearchParams(location.search).get("cinema")==="1"?"?cinema=1":""));
      sync();
    });
  }
  window.addEventListener("popstate", sync);
  window.addEventListener("hashchange", sync);
  sync();
}

function connectPreview(canvas) {
  const ctx=canvas.getContext('2d');
  if(!ctx)return ()=>{};
  let model=createLandingScan(), visible=false, paused=true, timer, feedback='ready';
  const figure=canvas.closest('figure'),educational=new URLSearchParams(location.search).get('cinema')==='1';
  const lesson=document.createElement('section');lesson.className='plc-lesson-intro';
  lesson.innerHTML='<h2 id="plcLessonTitle"></h2><p id="plcLessonPurpose"></p><label><span id="plcProgramLabel"></span><select id="plcLessonMode"><option value="hold"></option><option value="latch"></option></select></label>';
  if(educational)canvas.before(lesson);
  const exercise=document.createElement('div');exercise.className='plc-lesson-exercise';
  exercise.innerHTML='<label><span id="plcPredictionLabel"></span><select id="plcPrediction"><option value=""></option><option value="on">ON</option><option value="off">OFF</option></select></label><button id="plcLessonReset" type="button"></button><p id="plcLessonFeedback" role="status"></p><details><summary id="plcLessonStepsLabel"></summary><p id="plcLessonRule"></p><p id="plcLessonIO"></p><ol id="plcLessonSteps"></ol><p id="plcLessonScope"></p></details>';
  if(educational)figure.append(exercise);
  const mode=lesson.querySelector('select'),prediction=exercise.querySelector('select');
  function copy(){let lang;try{lang=localStorage.getItem('adigun-language');}catch{}return Object.hasOwn(plcLessonCopy,lang)?plcLessonCopy[lang]:plcLessonCopy.en;}
  function renderLesson(){if(!educational)return;const t=copy();for(const [id,key]of [['plcLessonTitle','title'],['plcLessonPurpose','purpose'],['plcProgramLabel','mode'],['plcPredictionLabel','predict'],['plcLessonReset','reset'],['plcLessonStepsLabel','steps'],['plcLessonScope','scope'],['plcLessonIO','io']])document.getElementById(id).textContent=t[key];mode.options[0].textContent=t.hold;mode.options[1].textContent=t.latch;prediction.options[0].textContent=t.choose;document.getElementById('plcLessonRule').textContent=t[model.lesson+'Rule'];const list=document.getElementById('plcLessonSteps');list.replaceChildren(...t[model.lesson+'Steps'].map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));document.getElementById('plcLessonFeedback').textContent=t[feedback];canvas.setAttribute('aria-label',model.lesson==='latch'?t.latchRule:t.holdRule);}
  function resetLesson(changed=false){paused=true;model=createLandingScan(mode.value);prediction.value='';feedback=changed?'changed':'ready';update();}
  mode.addEventListener('change',()=>resetLesson(true));exercise.querySelector('#plcLessonReset').onclick=()=>resetLesson();
  const control=document.querySelector('#overviewPreviewPause');
  const result=document.querySelector('#overviewScanResult');
  const start=document.querySelector('#overviewStartInput');
  const stop=document.querySelector('#overviewStopInput');
  function draw(){
    const active=Boolean(model.runtime.outputs?.Motor);
    ctx.fillStyle='#0b1424';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.strokeStyle='#25364d';ctx.lineWidth=1;ctx.beginPath();
    for(let x=0;x<canvas.width;x+=32){ctx.moveTo(x,0);ctx.lineTo(x,canvas.height)}
    for(let y=0;y<canvas.height;y+=32){ctx.moveTo(0,y);ctx.lineTo(canvas.width,y)}ctx.stroke();
    ctx.font='18px ui-monospace, monospace';ctx.fillStyle='#e7f2ff';ctx.fillText('START  —  STOP  —  MOTOR',58,65);
    ctx.strokeStyle=active?'#22d3ee':'#6f83a0';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(45,105);ctx.lineTo(45,260);ctx.moveTo(45,180);ctx.lineTo(580,180);ctx.moveTo(580,105);ctx.lineTo(580,260);ctx.stroke();
    for(const [x,name,on,nc] of [[155,'Start',model.inputs.Start,false],[315,'Stop',model.inputs.Stop,true]]){
      ctx.fillStyle='#0b1424';ctx.fillRect(x-25,153,50,54);ctx.strokeStyle=(nc?!on:on)?'#22d3ee':'#a48fd9';ctx.beginPath();ctx.moveTo(x-12,156);ctx.lineTo(x-12,204);ctx.moveTo(x+12,156);ctx.lineTo(x+12,204);if(nc){ctx.moveTo(x-20,210);ctx.lineTo(x+20,150)}ctx.stroke();ctx.fillStyle='#dce7fa';ctx.fillText(name+' '+(on?'1':'0'),x-38,240);
    }
    ctx.fillStyle='#0b1424';ctx.fillRect(470,153,60,54);ctx.strokeStyle=active?'#22d3ee':'#6f83a0';ctx.beginPath();ctx.arc(500,180,25,-Math.PI/2,Math.PI/2);ctx.stroke();ctx.beginPath();ctx.arc(500,180,17,Math.PI/2,Math.PI*1.5);ctx.stroke();ctx.fillStyle=active?'#22d3ee':'#dce7fa';ctx.fillText(active?'ON':'OFF',478,240);
    if(model.lesson==='latch'){
      // The second branch is the real native program's Motor NO + Stop NC path.
      ctx.strokeStyle=active?'#22d3ee':'#6f83a0';ctx.beginPath();ctx.moveTo(85,180);ctx.lineTo(85,290);ctx.lineTo(410,290);ctx.lineTo(410,180);ctx.stroke();
      for(const [x,name,on,nc]of [[155,'Motor',Boolean(model.runtime.outputs?.Motor),false],[315,'Stop',model.inputs.Stop,true]]){ctx.fillStyle='#0b1424';ctx.fillRect(x-25,265,50,50);ctx.strokeStyle=(nc?!on:on)?'#22d3ee':'#a48fd9';ctx.beginPath();ctx.moveTo(x-12,267);ctx.lineTo(x-12,313);ctx.moveTo(x+12,267);ctx.lineTo(x+12,313);if(nc){ctx.moveTo(x-20,316);ctx.lineTo(x+20,264)}ctx.stroke();ctx.fillStyle='#dce7fa';ctx.fillText(name+' '+(on?'1':'0'),x-38,338);}
    }
    let locale;try{locale=localStorage.getItem('adigun-language');}catch{}locale=locale||document.querySelector('#overviewView').lang;
    const words=({en:['Scan','native 100 ms PLC scan','Run preview','Pause preview'],de:['Zyklus','nativer 100-ms-SPS-Zyklus','Vorschau starten','Vorschau pausieren'],yo:['Yípo','yípo PLC abinibi 100 ms','Ṣí àwòrán','Dá àwòrán dúró'],pcm:['Scan','native 100 ms PLC scan','Run preview','Pause preview']})[locale]||['Scan','native 100 ms PLC scan','Run preview','Pause preview'];
    result.textContent=educational?`${words[0]} ${model.scans} · Start ${model.runtime.values?.Start?1:0} · Stop ${model.runtime.values?.Stop?1:0} · Motor ${active?'ON':'OFF'} · ${words[1]}`:`${words[0]} ${model.scans} · Motor ${active?'ON':'OFF'} · ${words[1]}`;
    control.textContent=paused?words[2]:words[3];control.setAttribute('aria-pressed',String(!paused));
    start.setAttribute('aria-pressed',String(model.inputs.Start));stop.setAttribute('aria-pressed',String(model.inputs.Stop));renderLesson();
  }
  function advance(){model=stepLandingScan(model);feedback=prediction.value?(Boolean(model.runtime.outputs.Motor)===(prediction.value==='on')?'correct':'different'):'noPrediction';draw()}
  start.addEventListener('click',()=>{model={...model,inputs:{...model.inputs,Start:!model.inputs.Start}};feedback='pending';draw()});
  stop.addEventListener('click',()=>{model={...model,inputs:{...model.inputs,Stop:!model.inputs.Stop}};feedback='pending';draw()});
  document.querySelector('#overviewStepScan').addEventListener('click',()=>{paused=true;advance();update()});
  control.addEventListener('click',()=>{paused=!paused;update()});
  function update(){clearInterval(timer);draw();if(visible&&!paused&&!document.hidden)timer=setInterval(advance,100)}
  document.addEventListener('visibilitychange',update);
  window.addEventListener('adigun-view-preferences',draw);
  window.addEventListener('adigun-native-view-preferences',draw);
  return next=>{visible=next;update()};
}

