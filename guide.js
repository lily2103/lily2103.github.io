"use strict";

const icons = {
  map:"M5 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M5 7v10 M5 11h8q3 0 3-3V6 M5 15h9q2 0 2 2v1 M16 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M16 22a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M5 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
  list:"M8 5h13 M8 12h13 M8 19h13 M3 5h.3 M3 12h.3 M3 19h.3",
  search:"M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M16 16l5 5",
  expand:"M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5",
  shrink:"M9 4v5H4 M20 9h-5V4 M15 20v-5h5 M4 15h5v5",
  check:"M4 12l5 5L20 6",
  compass:"M12 1v3 M12 20v3 M1 12h3 M20 12h3 M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0 M16 8l-2.5 5.5L8 16l2.5-5.5Z",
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
  $("quickAdd").title=thisWeek ? "添加本周行动" : "添加到 "+week+" 当周";
  $("meterLabel").textContent=thisWeek ? "本周进度" : week.slice(5).replace("-","/")+" 当周";
  $("meter").style.width=(list.length ? done.length/list.length*100 : 0)+"%";
  $("fraction").textContent=done.length+" / "+list.length;
  $("finishFocus").hidden=!next;
  $("weekFocus").textContent=next ? "下一步　"+next.text : list.length ? "计划已完成，写几句复盘" : "添加这周的第一项行动";
  if(!thisWeek && !list.length) $("weekFocus").textContent="为所选周添加行动";
  $("weekFocus").title=$("weekFocus").textContent;
  $("weekFocus").classList.toggle("empty-focus",!list.length);
  $("weekFocus").onclick=()=>{
    if(next) editAction(next);
    else if(list.length) $("review").focus();
    else editAction();
  };
  $("finishFocus").onclick=()=>{
    moveTask(next,2);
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
        if(!parts.length) {switchStage(0);fields[2].focus();return;}
        if(parts.some(t=>t.length>500)){result.textContent="每条行动最多 500 字，请把长步骤拆成两行。";return;}
        for(const part of parts) {
          if(names.has(part)) continue;
          const input=existing.find(el=>!el.value.trim()) || addStepRow();
          input.value=part;
          names.add(part);
        }
        refresh();
        switchStage(2);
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
