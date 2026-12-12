"use strict";
const baseAreas = [
  ["career","职业发展","理想岗位、项目与作品","↗","#ede7f7","#6a4d88","想承担怎样的工作？"],
  ["study","学习成长","知识、技能与阅读","✎","#e0eef7","#3a657c","想熟练掌握什么？"],
  ["health","身心健康","运动、睡眠与精力","☀","#f9e8da","#83512e","希望平常一天的身体状态如何？"],
  ["money","财务规划","储蓄、预算与大额支出","◇","#e2eee3","#4b684e","想为哪件事提前做准备？"],
  ["people","人际关系","家人、友情与陪伴","◎","#f7e3ea","#834f65","想为谁多留一些时间？"],
  ["life","生活体验","兴趣、旅行与日常","✳","#f6efd8","#80642e","一直想尝试哪种体验？"]
];
let areas = baseAreas;
const states = ["待开始","进行中","已完成"];
const $ = id => document.getElementById(id);
const prefix = "lily2103.planner.v1.";
const local = new Map();
function read(key, fallback) {
  if (local.has(key)) return local.get(key);
  try { return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback; }
  catch { return fallback; }
}
function write(key, value) {
  local.set(key,value);
  try {
    localStorage.setItem(prefix + key,JSON.stringify(value));
    $("save").textContent = "已保存到当前浏览器";
  } catch { storageWarning=true; $("save").textContent = "浏览器存储不可用，本次修改仅在此页面保留"; showToast(""); }
}
window.addEventListener("storage",e => {
  if (!e.key || e.key.startsWith(prefix)) { local.clear(); render(); }
});
function dateKey(date) {
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
}
function monday(value) {
  const date = new Date(value+"T12:00:00");
  date.setDate(date.getDate() - (date.getDay()+6)%7);
  return dateKey(date);
}
function node(tag, text, cls) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (cls) el.className = cls;
  return el;
}
const today = new Date();
$("today").textContent = today.toLocaleDateString("zh-CN",{year:"numeric",month:"long",day:"numeric",weekday:"long"});
$("day").value = dateKey(today);
let week = monday($("day").value);
let editing;
function recordTasks(record) {
  const linked=[];
  if(record.next) {
    linked.push({id:record.id,area:record.area,text:record.next,status:record.status,recordId:record.id});
  }
  for(const step of record.steps || []) {
    linked.push({...step,area:step.area || record.area,recordId:record.id});
  }
  return linked;
}
function tasks(forWeek=week) {
  const linked=records().filter(record=>record.week===forWeek).flatMap(recordTasks);
  return [...read("tasks."+forWeek,[]),...linked];
}
function updateTask(task, patch, targetWeek=week) {
  if (!task.recordId) {
    write("tasks."+targetWeek,read("tasks."+targetWeek,[]).map(t=>t.id===task.id ? {...t,...patch} : t));
    return;
  }
  const record = records().find(r=>r.id===task.recordId);
  if(!record) return;
  if (record.id===task.id) {
    saveRecord({...record,area:patch.area ?? record.area,next:patch.text ?? record.next,status:patch.status ?? record.status});
  } else {
    const steps=record.steps.map(step=>step.id===task.id ? {...step,...patch} : step).filter(step=>step.text);
    saveRecord({...record,steps});
  }
}
const folded = new Set(matchMedia("(max-width: 700px)").matches ? baseAreas.map(a=>a[0]) : []);
function drawLinks() {
  if($("map").hidden) return;
  const canvas = $("map").getBoundingClientRect();
  const mobile = matchMedia("(max-width: 700px)").matches;
  const links = document.createDocumentFragment();
  function connect(parent, child, direction, color, fromTop = false) {
    const a = parent.getBoundingClientRect();
    const b = child.getBoundingClientRect();
    const x1 = (fromTop ? a.left + 16 : direction > 0 ? a.right : a.left) - canvas.left;
    const x2 = (direction > 0 ? b.left : b.right) - canvas.left;
    const y1 = (fromTop ? a.bottom : a.top + a.height / 2) - canvas.top;
    const y2 = b.top + b.height / 2 - canvas.top;
    const mid = (x1 + x2) / 2;
    const path = document.createElementNS("http://www.w3.org/2000/svg","path");
    const route = fromTop ? " V "+(y2-9)+" Q "+x1+" "+y2+" "+(x1+9)+" "+y2+" H "+x2 :
      " C "+mid+" "+y1+" "+mid+" "+y2+" "+x2+" "+y2;
    path.setAttribute("d","M "+x1+" "+y1+route);
    path.setAttribute("stroke",color);
    path.setAttribute("stroke-width",parent===$("root") ? "2" : "1.25");
    path.setAttribute("data-for",child.closest(".branch").dataset.area);
    links.append(path);
  }
  for (const group of document.querySelectorAll(".branch")) {
    const branch = group.querySelector(".branch-node");
    const direction = mobile || group.classList.contains("right") ? 1 : -1;
    const color = group.style.getPropertyValue("--tone");
    connect($("root"),branch,direction,color,mobile);
    for (const leaf of group.querySelectorAll(".leaves:not([hidden]) .leaf")) connect(branch,leaf,direction,color);
  }
  $("links").replaceChildren(links);
}
new ResizeObserver(drawLinks).observe($("map"));
function renderMap(list) {
  $("areas").replaceChildren();
  $("root").style.gridRow = Math.ceil(areas.length/4);
  areas.forEach((area,index) => {
    const [id,title,,,wash,tone] = area;
    const group = node("div","","branch "+(index < Math.ceil(areas.length/2) ? "left" : "right"));
    group.dataset.area=id;
    group.style.setProperty("--wash",wash);
    group.style.setProperty("--tone",tone);
    group.style.setProperty("--row",index % Math.ceil(areas.length/2) + 1);
    const branch = node("button","","branch-node");
    branch.title = title;
    branch.id = "branch-"+id;
    branch.append(icon(id),node("strong",title));
    const expanded = !folded.has(id);
    branch.setAttribute("aria-expanded",String(expanded));
    branch.setAttribute("aria-controls","leaves-"+id);
    branch.onclick = () => {
      if (expanded) folded.add(id);
      else folded.delete(id);
      renderMap(list);
      $(branch.id).focus();
    };
    const leaves = node("div","","leaves");
    leaves.id = "leaves-"+id;
    leaves.hidden = !expanded;
    const saved = read("area."+id,{});
    const actions = list.filter(task=>task.area===id);
    const active = actions.find(t=>t.status===1) || actions.find(t=>t.status===0);
    const actionLabel = active ? active.text : actions.length ? "已完成 "+actions.length+" 项" : "";
    for (const [field,label,value] of [["vision","长期方向",saved.vision],["goal","阶段目标",saved.goal],["task","本周行动",actionLabel]]) {
      const leaf = node("button","","leaf");
      leaf.classList.toggle("filled",!!value);
      leaf.append(node("span",value || label));
      leaf.title = title+" · "+label+(value ? "："+value : "");
      leaf.setAttribute("aria-label",leaf.title);
      leaf.onclick = () => {openArea(area); $(field).focus();};
      leaves.append(leaf);
    }
    group.append(branch,leaves);
    if(!expanded) {
      const preview = node("button", saved.goal || actionLabel || saved.vision || "设置目标", "preview");
      preview.setAttribute("aria-label",title+" · "+preview.textContent);
      preview.onclick=()=>{openArea(area);$("goal").focus();};
      group.append(preview);
    }
    $("areas").append(group);
  });
  $("foldAll").textContent = folded.size ? "展开全部" : "收起全部";
  drawLinks();
}
$("foldAll").onclick = () => {
  if(folded.size) folded.clear();
  else areas.forEach(([id])=>folded.add(id));
  renderMap(tasks());
};
function render() {
  areas = [...baseAreas,...read("customAreas",[])];
  const list = tasks();
  const end = new Date(week+"T12:00:00");
  end.setDate(end.getDate()+6);
  const range = week+" 至 "+dateKey(end);
  $("weekLabel").textContent = range;
  $("selectedWeek").textContent = range;
  if(document.activeElement!==$("review")) $("review").value = read("review."+week,"");
  const count = areas.filter(([id]) => read("area."+id,{}).goal).length;
  $("summary").textContent = "已设目标　"+count+" / "+areas.length+" 个领域";
  renderMap(list);
  renderAreaList(list);
  $("board").replaceChildren();
  states.forEach((label,status) => {
    const lane = node("section","","lane");
    enableDrop(lane,status);
    const rows = list.filter(task=>task.status===status);
    const heading = node("h3",label);
    heading.style.setProperty("--tone",["#887b96","#b77c2c","#538567"][status]);
    heading.append(node("span",String(rows.length),"count"));
    lane.append(heading);
    if (!rows.length) {
      const empty=node(status===0?"button":"p",["＋ 添加一项行动","开始后在这里跟进","已完成的行动会汇总在这里"][status],"empty");
      if(status===0) empty.onclick=()=>editAction();
      lane.append(empty);
    }
    for (const task of rows) {
      const item = node("div","","item");
      enableDrag(item,task);
      const select = document.createElement("select");
      select.setAttribute("aria-label",task.text+"的状态");
      states.forEach((name,i)=>select.add(new Option(name,String(i))));
      select.value = String(status);
      select.onchange = () => {
        moveTask(task,Number(select.value));
      };
      const edit = node("button",task.text,"task-link");
      edit.onclick = () => editAction(task);
      const tick=node("button","","tick");
      tick.setAttribute("aria-label",(status===2?"重新打开":"完成")+" "+task.text);
      tick.setAttribute("aria-pressed",String(status===2));
      tick.append(icon("check"));
      tick.onclick=()=>moveTask(task,status===2?0:2);
      const area=areas.find(a=>a[0]===task.area);
      const tag=node("small",area?.[1] || "其他","area-tag");
      tag.style.setProperty("--tone",area?.[5] || "#355978");
      tag.style.setProperty("--wash",area?.[4] || "#e5ecf4");
      item.append(tick,edit,tag,select);
      lane.append(item);
    }
    $("board").append(lane);
  });
  renderStudio(list);
}
function openArea(area) {
  editing = area[0];
  const saved = read("area."+editing,{});
  $("areaTitle").textContent = area[1];
  $("areaTitle").prepend(icon(area[0]));
  $("vision").placeholder = area[6];
  $("vision").value = saved.vision || "";
  $("goal").value = saved.goal || "";
  $("goal").placeholder = "下一阶段，怎样算有了进展？";
  $("task").value = "";
  $("breakdown").disabled=!$("goal").value.trim();
  refreshAreaTasks();
  $("editor").showModal();
}
function refreshAreaTasks() {
  $("areaTasks").replaceChildren();
  for (const task of tasks().filter(t=>t.area===editing)) {
    const row=node("button",states[task.status]+" · "+task.text,"task-link");
    row.type="button";
    row.onclick=()=>editAction(task);
    $("areaTasks").append(row);
  }
}
$("goal").oninput=()=>{ $("breakdown").disabled=!$("goal").value.trim(); };
$("close").onclick = () => $("editor").close();
$("plan").onsubmit = event => {
  event.preventDefault();
  write("area."+editing,{vision:$("vision").value.trim(),goal:$("goal").value.trim()});
  const text = $("task").value.trim();
  if (text) write("tasks."+week,[...read("tasks."+week,[]),{id:crypto.randomUUID(),area:editing,text,status:0}]);
  $("editor").close();
  render();
  if (event.submitter===$("breakdown")) {
    chooseMethod(3);
    const match=records().find(r=>r.method===3 && r.week===week && r.area===editing && r.answers[0]===$("goal").value.trim());
    editRecord(match);
    if(match) return;
    $("entryArea").value=editing;
    $("entryName").value=$("goal").value.trim().slice(0,160);
    $("answers").querySelector("textarea").value=$("goal").value.trim();
    $("answers").querySelector("textarea").focus();
  } else showToast("计划已保存");
};
$("day").onchange = () => {
  if (!$("day").value) $("day").value = dateKey(new Date());
  week = monday($("day").value);
  render();
};
$("review").oninput = () => write("review."+week,$("review").value);
