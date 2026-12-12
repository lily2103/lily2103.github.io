"use strict";

const icons = {
  mountain: "M2 18 9 5l4 8 3-5 6 10H2Z M6 11l3 1 2-2 M16 4a1 1 0 1 1 2 0 1 1 0 1 1-2 0",
  plus: "M5 12h14 M12 5v14",
  calendar: "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2 M3 10h18 M8 3v4 M16 3v4 M8 15h3",
  career: "M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2 M8 7V5q0-2 2-2h4q2 0 2 2v2 M2 12q10 4 20 0 M12 13v3",
  study: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  health: "M12 21C5 16 2 13 2 8a5 5 0 0 1 10-1A5 5 0 0 1 22 8c0 5-3 8-10 13Z M5 12h4l2-3 2 6 2-3h4",
  money: "M19 8V4L5 6a3 3 0 0 0-2 3v9a2 2 0 0 0 2 2h15V8H5 M21 12h-5a2 2 0 0 0 0 4h5Z",
  people: "M4 8a4 4 0 1 1 8 0 4 4 0 1 1-8 0 M1 20a7 6 0 0 1 14 0 M16 5a3.5 3.5 0 0 1 0 7 M17 15q5 0 5 5",
  life: "M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0 M16 8l-2.5 5.5L8 16l2.5-5.5Z",
  sprout: "M12 22v-6C12 5 22 5 22 5S22 16 12 16 M12 18Q12 8 2 8q0 10 10 10",
  lens: "M3 12Q12-2 21 12 12 26 3 12Z M9 12a3 3 0 1 1 6 0 3 3 0 1 1-6 0",
  goal: "M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0 M7 12a5 5 0 1 1 10 0 5 5 0 1 1-10 0 M12 12h.1",
  ask: "M4 4h16v14H9l-5 4V4Z M9 9a3 2 0 1 1 4 2l-1 1 M12 15h.1"
};
function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");
  svg.setAttribute("class","glyph");
  svg.setAttribute("aria-hidden","true");
  const path = document.createElementNS(svg.namespaceURI,"path");
  path.setAttribute("d",icons[name] || icons.sprout);
  svg.append(path);
  return svg;
}
document.querySelectorAll("[data-icon]").forEach(el=>el.replaceWith(icon(el.dataset.icon)));

function drawLandscape() {
  const canvas = $("landscape");
  const c = canvas.getContext("2d");
  if (!c) return;
  canvas.width = 2400;
  canvas.height = 540;
  c.scale(2,2);
  let seed = 8480;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }
  function gradient(stops,horizontal=false) {
    const g=c.createLinearGradient(0,0,horizontal?1200:0,horizontal?0:270);
    stops.forEach(([offset,color])=>g.addColorStop(offset,color));
    return g;
  }
  c.fillStyle=gradient([[0,"#d9e5dc"],[.57,"#fff0cd"],[1,"#ffdfaf"]]);
  c.fillRect(0,0,1200,270);
  c.fillStyle="#f0ad62";
  c.beginPath(); c.arc(895,98,43,0,Math.PI*2); c.fill();
  function pine(x,y,height) {
    const w=height*.18;
    c.beginPath();
    c.moveTo(x,y-height);
    for (const side of [-1,1]) {
      c.moveTo(x,y-height);
      for(let i=1;i<=15;i++) {
        const fraction=i/16;
        c.lineTo(x+side*w*(.16+fraction)*(.52+random()*.63),y-height+height*fraction);
        c.lineTo(x+side*w*fraction*.42,y-height+height*(fraction-.022));
      }
      c.lineTo(x,y);
    }
    c.fill();
    c.fillRect(x-w*.055,y-height*.35,w*.11,height*.4);
  }
  function ridge(points, color, height, detail) {
    const noise=Array.from({length:128},()=>random()-.5);
    const contour=[];
    let segment=0;
    for (let x=0;x<=1200;x++) {
      while(x>points[segment+1][0]) segment++;
      const [start,top]=points[segment];
      const [end,bottom]=points[segment+1];
      const t=(x-start)/(end-start);
      let y=top+(bottom-top)*t;
      for(const scale of [55,18,7,3]) {
        const k=x/scale;
        const i=Math.floor(k);
        y+=(noise[i%127]*(1-k+i)+noise[(i+1)%127]*(k-i))*Math.sqrt(scale)*detail;
      }
      contour.push(y);
    }
    c.fillStyle=color;
    c.beginPath(); c.moveTo(0,270);
    contour.forEach((y,x)=>c.lineTo(x,y));
    c.lineTo(1200,270);c.fill();
    if(height) for(let x=405;x<1200;x+=.8+random()*2) pine(x,contour[Math.floor(x)]+3,height*(.18+random()**2));
  }
  ridge([[0,152],[470,147],[597,103],[640,116],[722,73],[785,108],[828,97],[926,139],[1020,82],[1071,101],[1160,52],[1200,64]],"#bcc9b9",0,2.2);
  ridge([[0,170],[455,144],[575,118],[650,152],[739,121],[810,140],[897,163],[1032,108],[1084,119],[1160,85],[1200,91]],"#92b0a0",0,1.85);
  ridge([[0,180],[487,156],[596,143],[740,171],[855,183],[936,174],[1040,145],[1200,92]],"#628e80",7,1.3);
  c.fillStyle=gradient([[0,"#faefd9"],[.65,"#e9e8cb"],[1,"#80ada3"]]);
  c.fillRect(0,184,1200,86);
  for(let i=0;i<340;i++) {
    c.fillStyle=random()>.4?"#fffff46b":"#e5b67175";
    c.fillRect(890+(random()-.5)*210,184+random()*86,2+random()*32,.75);
  }
  ridge([[0,191],[400,145],[500,121],[640,164],[735,188],[838,199],[952,274],[1200,290]],"#4e7d6b",15,.85);
  ridge([[0,285],[866,279],[982,204],[1050,185],[1120,140],[1200,121]],"#33695c",23,.8);
  ridge([[0,256],[530,196],[625,206],[775,248],[839,278],[960,300],[1030,234],[1200,161]],"#204d43",40,.65);
  c.fillStyle="#193f39";
  for(const [x,y,h] of [[1170,221,138],[1110,245,81],[1143,236,92],[1189,207,86],[1060,254,54],[665,263,84],[688,262,68],[643,266,101],[720,268,47]]) pine(x,y,h);
  c.strokeStyle="#37564b";c.lineWidth=1.55;
  for(const [x,y,s] of [[809,56,9],[771,40,6],[796,32,4],[833,44,5]]) {
    c.beginPath(); c.moveTo(x-s,y-s*.32); c.quadraticCurveTo(x-2,y-s*.36,x,y+2);c.quadraticCurveTo(x+3,y-s*.53,x+s,y-s*.58);c.stroke();
  }
  c.fillStyle=gradient([[0,"#eaf0e6"],[.23,"#eaf0e6"],[.38,"#eaf0e6f4"],[.52,"#eaf0e69c"],[.68,"#eaf0e600"]],true);
  c.fillRect(0,0,1200,270);
  const image=c.getImageData(0,0,canvas.width,canvas.height);
  for(let i=0;i<image.data.length;i+=4) {
    const grain=(random()-.5)*12;
    for(let j=0;j<3;j++) image.data[i+j]+=grain;
  }
  c.putImageData(image,0,0);
}
drawLandscape();


let storageWarning=false;
let toastTimeout;
function showToast(message) {
  const el=$("toast");
  el.textContent=storageWarning ? "存储空间不足或不可用，请在关闭页面前导出手册。" : message;
  el.hidden=false;
  clearTimeout(toastTimeout);
  if(!storageWarning) toastTimeout=setTimeout(()=>el.hidden=true,3000);
}
function changeWeek(offset) {
  const date=offset ? new Date(week+"T12:00:00") : new Date();
  date.setDate(date.getDate()+offset*7);
  $("day").value=dateKey(date);
  $("day").onchange();
}
$("prevWeek").onclick=()=>changeWeek(-1);
$("nextWeek").onclick=()=>changeWeek(1);
$("thisWeek").onclick=()=>changeWeek(0);
function updateFocus(list,done,next) {
  const thisWeek=week===monday(dateKey(new Date()));
  $("meterLabel").textContent=thisWeek ? "本周进度" : week.slice(5).replace("-","/")+" 当周";
  $("meter").style.width=(list.length ? done.length/list.length*100 : 0)+"%";
  $("fraction").textContent=done.length+" / "+list.length;
  $("finishFocus").hidden=!next;
  $("weekFocus").textContent=next ? "下一步　"+next.text : list.length ? "计划已完成，写几句复盘" : "想先做点什么？记下这一周的第一步";
  $("weekFocus").onclick=()=>{
    if(next) editAction(next);
    else if(list.length) $("review").focus();
    else editAction();
  };
  $("finishFocus").onclick=()=>{
    updateTask(next,{status:2});
    render();
    showToast("已完成，可在行动看板修改状态");
  };
}

const exercises=[
  {question:"为什么同一件事总会卡住？",button:"梳理一次经历"},
  {question:"五年后，你想过怎样的一天？",button:"比较三条路线"},
  {question:"哪些能力可以带到下一份工作？",button:"整理能力证据"},
  {question:"这周能为目标做哪几件事？",button:"拆解一个目标"},
  {question:"什么证据会让你改变看法？",button:"检验一个判断"}
];
const dimensions=["想法","身体","关系与意义","工作"];
const questions=["哪种想法最常出现，它影响了哪个选择？","精力或睡眠变化时，同一件事有何不同？","谁的支持或期待在影响你？","哪个具体环节占用了最多精力？"];
const paths=["延续现在","转换方向","自由选择"];
let exerciseIndex=0;
function addDetail(parent,key,initial,choices,placeholder="") {
  const label=node("label",key);
  const control=document.createElement(choices ? "select" : "input");
  if(choices) {
    control.add(new Option("待选择",""));
    choices.forEach(choice=>control.add(new Option(choice,choice)));
  } else {
    control.placeholder=placeholder;
    control.maxLength=400;
  }
  control.dataset.detail=key;
  control.value=initial?.[key] || "";
  label.append(control);
  parent.append(label);
  return control;
}
function addStepRow(step) {
  const row=node("div","","step-row");
  const input=document.createElement("input");
  input.placeholder="再写一件可以独立完成的事";
  input.setAttribute("aria-label","行动步骤");
  input.maxLength=500;
  input.value=step?.text || "";
  input.dataset.step=step?.id || crypto.randomUUID();
  const remove=node("button","×","close");
  remove.type="button";
  remove.setAttribute("aria-label","移除这一步");
  remove.onclick=()=>{row.remove();$("entryForm").oninput();};
  row.append(input,remove);
  $("stepRows").append(row);
  return input;
}
$("addStep").onclick=()=>addStepRow().focus();

function setupExercise(record) {
  exerciseIndex=record?.method ?? selectedMethod;
  const details=record?.details || {};
  const form=$("entryForm");
  const answers=$("answers");
  const tool=$("toolkit");
  const result=$("exerciseResult");
  tool.replaceChildren();
  result.textContent="";
  $("entry").classList.toggle("wide",exerciseIndex===1);
  $("steps").hidden=exerciseIndex!==3;
  $("stepRows").replaceChildren();
  (record?.steps || []).forEach(addStepRow);
  const fields=[...answers.querySelectorAll("textarea")];
  const meta=(key,choices,placeholder)=>addDetail(tool,key,details,choices,placeholder);
  let refresh;
  switch(exerciseIndex) {
    case 0: {
      const focus=meta("先观察哪个方面",dimensions);
      const affected=meta("它还影响了什么",dimensions);
      refresh=()=>{
        const index=dimensions.indexOf(focus.value);
        result.textContent=index<0 ? "选一个最有感触的方面，看看它和其他方面的关系。" :
          questions[index]+(affected.value && affected.value!==focus.value ? " 这会怎样影响你的"+affected.value+"？" : "");
      };
      break;
    }
    case 1: {
      const ratings=[];
      paths.forEach((name,i)=>{
        const column=answers.children[i];
        const fieldset=node("fieldset","","route");
        fieldset.append(node("legend",name));
        column.replaceWith(fieldset);
        fieldset.append(column);
        const scores=["意愿","可行性"].map(dimension=>{
          const select=addDetail(fieldset,name+" · "+dimension,details,["1","2","3","4","5"]);
          select.parentElement.firstChild.textContent=dimension+"（1–5）";
          return select;
        });
        ratings.push(scores);
      });
      const chosen=meta("先试哪条路线",paths);
      refresh=()=>{
        const index=paths.indexOf(chosen.value);
        const scores=ratings.map(pair=>pair.map(s=>Number(s.value)));
        const summary=scores.map(([desire,feasible],i)=>desire && feasible ? paths[i]+" "+(desire+feasible)+"/10" : "").filter(Boolean);
        let advice="意愿和可行性各占一半，选一条路线做七天小实验。";
        if(index>=0) advice=scores[index][0]>scores[index][1] ? "先找一个实际做过这件事的人，验证最担心的限制。" : "接下来的七天，试着按这条路线过一个普通下午。";
        result.textContent=[...summary,advice].join("　");
      };
      break;
    }
    case 2: {
      const skill=meta("可迁移能力",null,"例如：把复杂问题讲清楚");
      const role=meta("目标岗位",null,"这项能力用在哪里？");
      refresh=()=>{
        result.textContent=skill.value.trim() && fields[1].value.trim() ?
          (role.value.trim() || "能力记录")+" · "+skill.value.trim()+"\n"+fields[1].value.trim() :
          "写下你亲手完成的工作和结果，再填写可迁移能力，就能得到一条能力证据。";
      };
      break;
    }
    case 3: {
      const deadline=meta("计划完成日期");
      deadline.type="date";
      const split=node("button","按行拆成行动","quiet");
      split.type="button";
      fields[2].placeholder="每行写一件事，可一键放入看板";
      fields[2].rows=4;
      tool.append(split);
      split.onclick=()=>{
        const parts=fields[2].value.split(/\r?\n/).map(line=>line.trim().replace(/^[-*•]\s+/,"")).filter(Boolean);
        const existing=[$("entryNext"),...$("stepRows").querySelectorAll("input")];
        const names=new Set(existing.map(el=>el.value.trim()));
        if(!parts.length) {fields[2].focus();return;}
        if(parts.some(t=>t.length>500)){result.textContent="每条行动最多 500 字，请把长步骤拆成两行。";return;}
        for(const part of parts) {
          if(names.has(part)) continue;
          const input=existing.find(el=>!el.value.trim()) || addStepRow();
          input.value=part;
          names.add(part);
        }
        refresh();
        $("entryNext").focus();
      };
      refresh=()=>{
        const count=[$("entryNext"),...$("stepRows").querySelectorAll("input")].filter(el=>el.value.trim()).length;
        result.textContent=count ? "保存后，这一周的看板会有 "+count+" 项关联行动。" : "每行写一个里程碑，再点「按行拆成行动」。";
      };
      break;
    }
    case 4: {
      const scale=["0%","10%","20%","30%","40%","50%","60%","70%","80%","90%","100%"];
      const before=meta("最初的把握",scale);
      const after=meta("考虑反例后的把握",scale);
      meta("现在的判断",null,"你会保留还是修改原判断？");
      refresh=()=>{
        if(!before.value || !after.value) {result.textContent="从反对者的角度想一想，他会拿出哪条最有力的证据？";return;}
        const delta=parseInt(after.value,10)-parseInt(before.value,10);
        result.textContent=delta ? "把握"+(delta>0?"增加":"减少")+"了 "+Math.abs(delta)+" 个百分点。哪条证据影响最大？" : "把握没有变化。还缺哪条信息才能验证判断？";
      };
    }
  }
  form.oninput=refresh;
  form.onchange=refresh;
  refresh();
}
function exerciseValues() {
  const details={};
  $("entry").querySelectorAll("[data-detail]").forEach(el=>details[el.dataset.detail]=el.value.trim());
  const steps=[];
  for(const el of $("stepRows").querySelectorAll("input")) {
    const previous=currentRecord?.steps?.find(s=>s.id===el.dataset.step);
    const text=el.value.trim();
    if(!text) continue;
    steps.push({...previous,id:el.dataset.step,text,status:previous?.text===text ? previous.status : 0});
  }
  return {details,steps};
}


const menuLinks=[...document.querySelectorAll(".chapters a")];
function highlightSection() {
  let active=menuLinks[0];
  for (const link of menuLinks) {
    if($(link.hash.slice(1)).getBoundingClientRect().top<=155) active=link;
  }
  if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-3) active=menuLinks.at(-1);
  for(const link of menuLinks) {
    if(link===active) link.setAttribute("aria-current","location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll",highlightSection,{passive:true});
window.addEventListener("load",highlightSection);
