import {createLandingScan, stepLandingScan} from './landing-scan.js';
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
  let model=createLandingScan(), visible=false, paused=true, timer;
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
    const locale=document.querySelector('#overviewView').lang;
    const words=({en:['Scan','native 100 ms PLC scan','Run preview','Pause preview'],de:['Zyklus','nativer 100-ms-SPS-Zyklus','Vorschau starten','Vorschau pausieren'],yo:['Yípo','yípo PLC abinibi 100 ms','Ṣí àwòrán','Dá àwòrán dúró'],pcm:['Scan','native 100 ms PLC scan','Run preview','Pause preview']})[locale]||['Scan','native 100 ms PLC scan','Run preview','Pause preview'];
    result.textContent=`${words[0]} ${model.scans} · Motor ${active?'ON':'OFF'} · ${words[1]}`;
    control.textContent=paused?words[2]:words[3];control.setAttribute('aria-pressed',String(!paused));
    start.setAttribute('aria-pressed',String(model.inputs.Start));stop.setAttribute('aria-pressed',String(model.inputs.Stop));
  }
  function advance(){model=stepLandingScan(model);draw()}
  start.addEventListener('click',()=>{model={...model,inputs:{...model.inputs,Start:!model.inputs.Start}};draw()});
  stop.addEventListener('click',()=>{model={...model,inputs:{...model.inputs,Stop:!model.inputs.Stop}};draw()});
  document.querySelector('#overviewStepScan').addEventListener('click',()=>{paused=true;advance();update()});
  control.addEventListener('click',()=>{paused=!paused;update()});
  function update(){clearInterval(timer);draw();if(visible&&!paused&&!document.hidden)timer=setInterval(advance,100)}
  document.addEventListener('visibilitychange',update);
  window.addEventListener('adigun-view-preferences',draw);
  window.addEventListener('adigun-native-view-preferences',draw);
  return next=>{visible=next;update()};
}

