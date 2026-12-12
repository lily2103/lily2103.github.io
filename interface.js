"use strict";

// Draw the panorama at display resolution so the sun and boat keep their shape on narrow screens.
function paintLake() {
  const canvas=$("landscape");
  const c=canvas.getContext("2d");
  if(!c) return;
  const width=canvas.clientWidth;
  const height=canvas.clientHeight;
  if(!width || !height) return;
  const scale=Math.min(2,window.devicePixelRatio||1.5);
  canvas.width=Math.round(width*scale);
  canvas.height=Math.round(height*scale);
  c.scale(scale,scale);
  const compact=width<720;
  const water=height*(compact ? .775 : .676);
  const aspect=Math.min(width/1250,height/375);
  const sunX=width*(compact ? .81 : .747);
  const sunY=height*(compact ? .55 : .368);
  let seed=72;
  function rand() {
    seed=seed*16807%2147483647;
    return seed/2147483647;
  }
  function fillGradient(g,stops) {
    for(const [pos,color] of stops) g.addColorStop(pos,color);
    c.fillStyle=g;
    c.fillRect(0,0,width,height);
  }
  function disc(x,y,r,color) {
    c.beginPath();
    c.arc(x,y,r,0,2*Math.PI);
    c.fillStyle=color;
    c.fill();
  }
  fillGradient(c.createLinearGradient(0,0,0,height),[[0,"#d9e5f5"],[.48,"#f6ece1"],[.65,"#fae5d3"],[1,"#b0c5d7"]]);
  fillGradient(c.createRadialGradient(sunX,sunY,0,sunX,sunY,width*.4),[[0,"#ffe2bd"],[.35,"#ffebd8aa"],[1,"#e2ecfa00"]]);
  disc(sunX,sunY,compact?21:32*aspect,"#fff8df");
  // Layer ridges, then mirror their silhouettes into the lake.
  const layers=[
    [[0,.56],[.27,.34],[.36,.51],[.43,.39],[.49,.485],[.56,.314],[.59,.345],[.62,.295],[.715,.498],[.77,.447],[.8,.486],[.896,.28],[.925,.33],[1,.23]],
    [[0,.56],[.34,.62],[.46,.438],[.51,.53],[.572,.435],[.622,.514],[.65,.47],[.73,.57],[.833,.405],[.88,.5],[.945,.358],[1,.37]],
    [[0,.48],[.33,.36],[.43,.508],[.47,.47],[.57,.567],[.61,.54],[.705,.624],[.8,.568],[.89,.46],[.92,.48],[1,.33]],
    [[0,.54],[.37,.45],[.49,.54],[.585,.591],[.687,.666],[.806,.66],[.886,.571],[.962,.49],[1,.454]]
  ];
  const colors=["#a9b8cd","#849ab7","#607e9f","#355674"];
  function ridge(points,level) {
    let k=0;
    const noise=Array.from({length:1024},()=>rand()-.5);
    const path=new Path2D();
    path.moveTo(0,water);
    for(let x=0;x<=width;x++) {
      const fraction=x/width;
      while(points[k+1][0]<fraction) k++;
      const [a,h1]=points[k], [b,h2]=points[k+1];
      let y=h1+(h2-h1)*(fraction-a)/(b-a);
      for(const interval of [46,21,9,4,2]) {
        const u=x/interval;
        const i=Math.floor(u);
        y+=(noise[i%1023]*(1-u+i)+noise[(i+1)%1023]*(u-i))*Math.sqrt(interval)*.005*(1-level*.12);
      }
      const top=water+(y-.676)*height*(compact ? .54:1);
      path.lineTo(x,Math.min(top,water));
    }
    path.lineTo(width,water);
    path.closePath();
    const haze=c.createLinearGradient(0,height*.29,0,water);
    haze.addColorStop(0,colors[level]);
    haze.addColorStop(1,level===3?"#476886":"#d1d7df");
    c.fillStyle=haze;
    c.fill(path);
    c.save();
    c.translate(0,water*1.43);
    c.scale(1,-.43);
    c.globalAlpha=.35;
    c.fill(path);
    c.restore();
  }
  layers.forEach(ridge);
  fillGradient(c.createLinearGradient(0,water,0,height),[[0,"#bbcedf00"],[.01,"#dde8f06b"],[1,"#8cabc8"]]);
  fillGradient(c.createLinearGradient(sunX-width*.14,0,sunX+width*.14,0),[[0,"#ffe7c900"],[.5,"#ffead05e"],[1,"#ffe7c900"]]);
  for(let i=0;i<width*1.6;i++) {
    const y=water+rand()*(height-water);
    const x=rand()*width;
    c.fillStyle=rand()>.4?"#ffffff4a":"#3b63992b";
    c.fillRect(x,y,rand()*26+1,rand()*.85);
  }
  for(let i=0;i<215;i++) {
    c.fillStyle="#fff9dfb0";
    c.fillRect(sunX+(rand()-.5)*65*rand(),water+rand()*(height-water),rand()*9,.75);
  }
  // Small islands with a windbreak of conifers.
  function island(edge,span,depth,color) {
    c.fillStyle=color;
    for(let x=0;x<=span;x+=.6) {
      const t=x/span;
      const h=depth*Math.pow(t,1.35)*(.95+.09*Math.sin(t*18)+rand()*.06);
      const px=width-span+x;
      const y=edge-h;
      c.fillRect(px,y,1.5,h+1);
      c.globalAlpha=.22;
      c.fillRect(px,edge,1.6,h*.37*rand());
      c.globalAlpha=1;
      if(rand()<.36) {
        const top=h*(.12+rand()*.49);
        c.beginPath();
        c.moveTo(px-1.5,y+2);c.lineTo(px,y-top);c.lineTo(px+1.5,y+2);c.fill();
      }
    }
  }
  island(water+height*.045,width*.176,height*.084,"#304e6b");
  island(water+height*.118,width*.115,height*.115,"#233d57");
  const boatX=width*(compact ? .718:.693);
  const boatY=water+(height-water)*.38;
  c.save();
  c.translate(boatX,boatY);
  const size=compact ? .67:Math.max(.7,aspect);
  c.scale(size,size);
  c.fillStyle="#213d56";
  c.fill(new Path2D("M-21 -5 Q0 -2 22 -6 L16 0 Q0 3 -15 0 Z"));
  c.fillRect(-1,-62,1,59);
  c.fillStyle="#fffef3";
  c.fill(new Path2D("M-3 -60 Q-4 -42 -22 -10 L-3 -7 Z"));
  c.fillStyle="#fff4dd";
  c.fill(new Path2D("M1 -53 Q18 -35 18 -10 L1 -7 Z"));
  for(let i=0;i<36;i++){
    c.fillStyle=i<6?"#2f485f66":"#fff9ef75";
    c.fillRect(rand()*11-16,i*1.15,(1-i/40)*rand()*30+3,1);
  }
  c.restore();
  c.strokeStyle="#394f69";c.lineWidth=1.2;
  for(const [u,v,s] of [[.58,.32,7],[.61,.27,5],[.632,.30,3.5],[.87,.24,5],[.888,.20,4]]) {
    const x=width*(compact ? .2+u*.8 : u);
    const y=height*(compact ? .44+v*.3 : v);
    c.beginPath(); c.moveTo(x-s,y-2);c.quadraticCurveTo(x-2,y-2,x,y+1);c.quadraticCurveTo(x+2,y-3,x+s,y-3);c.stroke();
  }
  fillGradient(c.createLinearGradient(0,0,width,0),[[0,"#eef3fa"],[.19,"#edf3f9f7"],[.33,"#eef3f9d9"],[.46,"#edf3fa77"],[.63,"#e4eaf500"]]);
  if(compact) fillGradient(c.createLinearGradient(0,0,0,height),[[0,"#eef3fa"],[.35,"#eff4faea"],[.7,"#eef3fa00"]]);
  const image=c.getImageData(0,0,canvas.width,canvas.height);
  for(let i=0;i<image.data.length;i+=4) {
    const grain=(rand()-.5)*9;
    for(let j=0;j<3;j++) image.data[i+j]+=grain;
  }
  c.putImageData(image,0,0);
}
new ResizeObserver(paintLake).observe($("landscape"));

function renderAreaList(list) {
  const rows=document.createDocumentFragment();
  for(const area of areas) {
    const [id,name,,,wash,tone]=area;
    const row=node("div","","area-row");
    row.style.setProperty("--tone",tone);
    row.style.setProperty("--wash",wash);
    const title=node("button",name,"area-name");
    title.prepend(icon(id));
    title.onclick=()=>openArea(area);
    const plan=read("area."+id,{});
    const related=list.filter(t=>t.area===id);
    const total=related.length;
    const progress=total ? related.filter(t=>t.status===2).length+" / "+total+" 项完成" : "添加行动";
    row.append(title);
    for(const [field,label,value] of [["vision","长期方向",plan.vision],["goal","阶段目标",plan.goal],["task","当周行动",progress]]) {
      const cell=node("button","","area-cell");
      cell.append(node("small",label),node("span",value || "点击填写"));
      cell.onclick=()=>{openArea(area);$(field).focus();};
      row.append(cell);
    }
    rows.append(row);
  }
  $("areaList").replaceChildren(rows);
}
function setView(list) {
  $("map").hidden=list;
  $("areaList").hidden=!list;
  $("graphView").setAttribute("aria-pressed",String(!list));
  $("listView").setAttribute("aria-pressed",String(list));
  document.querySelector(".map-note").hidden=list;
  if(!list) drawLinks();
}
$("graphView").onclick=()=>setView(false);
$("listView").onclick=()=>setView(true);
$("root").onclick=()=>$("foldAll").click();

function toggleFocus() {
  const active=$("atlas").classList.toggle("expanded");
  for(const el of document.querySelectorAll("header,.mast,#studio,#weekly,#library,footer")) el.inert=active;
  const trigger=$("expandMap");
  trigger.setAttribute("aria-pressed",String(active));
  trigger.title=active?"退出专注查看":"专注查看";
  trigger.setAttribute("aria-label",trigger.title);
  trigger.replaceChildren(icon(active?"shrink":"expand"));
  drawLinks();
  trigger.focus({preventScroll:true});
}
$("expandMap").onclick=toggleFocus;
function lightBranch(event) {
  const group=event.target.closest(".branch");
  for(const path of $("links").children) {
    path.classList.toggle("muted",!!group && path.dataset.for!==group.dataset.area);
    path.classList.toggle("lit",!!group && path.dataset.for===group.dataset.area);
  }
}
$("map").onpointerover=lightBranch;
$("map").onfocusin=lightBranch;
$("map").onpointerleave=$("map").onfocusout=()=>lightBranch({target:$("map")});

let dragging=null;
function enableDrag(item,task) {
  item.draggable=true;
  item.ondragstart=event=>{
    dragging={task,week};
    event.dataTransfer.effectAllowed="move";
    event.dataTransfer.setData("text/plain",task.id);
    item.classList.add("dragging");
  };
  item.ondragend=()=>{
    item.classList.remove("dragging");
    document.querySelectorAll(".over").forEach(el=>el.classList.remove("over"));
    dragging=null;
  };
}
function enableDrop(lane,status) {
  lane.ondragover=event=>{
    if(!dragging || dragging.week!==week || dragging.task.status===status) return;
    event.preventDefault();
    lane.classList.add("over");
  };
  lane.ondragleave=event=>{
    if(!lane.contains(event.relatedTarget)) lane.classList.remove("over");
  };
  lane.ondrop=event=>{
    event.preventDefault();
    lane.classList.remove("over");
    if(!dragging || dragging.week!==week) return;
    moveTask(dragging.task,status);
    dragging=null;
  };
}
function moveTask(task,status) {
  const originalWeek=week;
  const existing=tasks().find(t=>t.id===task.id);
  if(!existing || existing.status===status) return;
  updateTask(existing,{status});
  render();
  showToast("已移至「"+states[status]+"」");
  if(storageWarning) return;
  const undo=node("button","撤销");
  undo.onclick=()=>{
    const current=tasks(originalWeek).find(t=>t.id===task.id);
    if(!current || current.status!==status) {showToast("行动已变化，请在看板查看");return;}
    updateTask(current,{status:existing.status},originalWeek);
    render();
    showToast("已撤销");
  };
  $("toast").append(undo);
  clearTimeout(toastTimeout);
  toastTimeout=setTimeout(()=>$("toast").hidden=true,5500);
}

function openSearch() {
  $("query").value="";
  renderMatches();
  $("finder").showModal();
  $("query").focus();
}
function renderMatches() {
  const query=$("query").value.toLocaleLowerCase().trim();
  const results=document.createDocumentFragment();
  function add(label,title,description,action) {
    if(![label,title,description].join(" ").toLocaleLowerCase().includes(query)) return;
    const row=node("button","","match");
    row.append(node("small",label),node("span",title));
    row.onclick=()=>{ $("finder").close();action(); };
    results.append(row);
  }
  for(const area of areas) {
    const plan=read("area."+area[0],{});
    add("规划",area[1]+(plan.goal?" · "+plan.goal:""),plan.vision,()=>openArea(area));
  }
  for(const task of tasks()) add("当周行动",task.text,states[task.status],()=>editAction(task));
  methods.forEach((m,i)=>add("练习",m.name,m.source,()=>{chooseMethod(i);editRecord();}));
  for(const r of records()) {
    add(methods[r.method].name,r.title,[...r.answers,r.next,...Object.values(r.details||{}),...(r.steps||[]).map(s=>s.text)].join(" "),()=>{
      chooseMethod(r.method);
      editRecord(r);
    });
  }
  add("书架","高性价比人生指南","eternity4719",()=>{$("library").scrollIntoView();$("readGuide").focus({preventScroll:true});});
  for(const b of read("books",[])) add("书架",b.name,b.notes,()=>editBook(b));
  if(!results.childNodes.length) results.append(node("p","没有匹配的记录，试试其他关键词。","empty"));
  $("matches").replaceChildren(results);
  $("matches").scrollTop=0;
}
$("find").onclick=openSearch;
$("query").oninput=renderMatches;
$("finder").onkeydown=event=>{
  if(event.isComposing) return;
  const rows=Array.from($("matches").querySelectorAll("button"));
  if(!rows.length) return;
  if(event.key==="Enter" && event.target===$("query")) {
    event.preventDefault();rows[0].click();
  }
  if(event.key==="ArrowDown" || event.key==="ArrowUp") {
    event.preventDefault();
    const index=rows.indexOf(document.activeElement);
    const next=event.key==="ArrowDown" ? index+1 : index-1;
    (next<0 || next>=rows.length ? $("query") : rows[next]).focus();
  }
};
document.addEventListener("keydown",event=>{
  if(document.querySelector("dialog[open]")) return;
  if(event.key==="Escape" && $("atlas").classList.contains("expanded")) toggleFocus();
  if((event.metaKey || event.ctrlKey) && event.key.toLowerCase()==="k") {
    event.preventDefault();
    if($("atlas").classList.contains("expanded")) toggleFocus();
    openSearch();
  }
});

const stages=Array.from($("stages").children);
function switchStage(index) {
  stages.forEach((button,i)=>button.setAttribute("aria-pressed",String(index===i)));
  $("reflectStage").hidden=index!==0;
  $("toolkit").hidden=index!==1;
  $("actionStage").hidden=index!==2;
  $("exerciseResult").hidden=index===0;
  $("entry").classList.toggle("wide",exerciseIndex===1 && index===0);
  $("continueEntry").hidden=index===2;
  $("continueEntry").textContent=index===0?"继续分析":"安排行动";
  $("continueEntry").onclick=()=>switchStage(index+1);
  $("saveEntry").className=index===2?"primary":"quiet";
  $("entry").scrollTop=0;
  if($("entry").open) stages[index].focus({preventScroll:true});
}
stages.forEach((button,i)=>button.onclick=()=>switchStage(i));
$("entryName").oninvalid=()=>switchStage(0);

function drawMotif(index) {
  const canvas=$("motif");
  if(canvas.dataset.index===String(index)) return;
  canvas.dataset.index=String(index);
  const c=canvas.getContext("2d");
  if(!c) return;
  c.clearRect(0,0,480,480);
  c.save();
  c.translate(240,240);
  c.lineWidth=1.5;
  const colors=["#607bb6","#498783","#996f98","#b6834b","#616e9d"];
  c.strokeStyle=colors[index];
  for(let i=0;i<33;i++) {
    const p=i/32;
    c.beginPath();
    c.globalAlpha=.28+.48*p;
    c.ellipse(Math.sin(p*Math.PI*2)*[12,28,0,30,20][index],0,195-p*85,55+p*57,
      Math.PI*(p*[1,1.6,2,.72,1.4][index]+index*.2),0,Math.PI*2);
    c.stroke();
  }
  c.restore();
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    canvas.animate([{opacity:0,transform:"rotate(-12deg) scale(.94)"},{opacity:1,transform:"none"}],{duration:380,easing:"ease-out"});
  }
}
