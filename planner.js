"use strict";
const areas = [
  ["career","职业发展","理想岗位、项目与作品","↗","#ede7f7","#6a4d88","想承担怎样的工作？"],
  ["study","学习成长","知识、技能与阅读","✎","#e0eef7","#3a657c","想熟练掌握什么？"],
  ["health","身心健康","运动、睡眠与精力","☀","#f9e8da","#83512e","希望平常一天的身体状态如何？"],
  ["money","财务规划","储蓄、预算与大额支出","◇","#e2eee3","#4b684e","想为哪件事提前做准备？"],
  ["people","人际关系","家人、友情与陪伴","◎","#f7e3ea","#834f65","想为谁多留一些时间？"],
  ["life","生活体验","兴趣、旅行与日常","✳","#f6efd8","#80642e","一直想尝试哪种体验？"]
];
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
  } catch { $("save").textContent = "浏览器存储不可用，本次修改仅在此页面保留"; }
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
function tasks() { return read("tasks."+week,[]); }
function render() {
  const list = tasks();
  const end = new Date(week+"T12:00:00");
  end.setDate(end.getDate()+6);
  const range = week+" 至 "+dateKey(end);
  $("weekLabel").textContent = range;
  $("selectedWeek").textContent = range;
  $("review").value = read("review."+week,"");
  const count = areas.filter(([id]) => read("area."+id,{}).goal).length;
  $("summary").textContent = count+" 个领域已设目标 · 所选周已完成 "+list.filter(t=>t.status===2).length+" / "+list.length+" 项行动";
  $("areas").replaceChildren();
  for (const area of areas) {
    const [id,title,hint,icon,wash,tone] = area;
    const button = node("button","","area");
    button.style.setProperty("--wash",wash);
    button.style.setProperty("--tone",tone);
    const symbol = node("span",icon,"icon");
    symbol.setAttribute("aria-hidden","true");
    button.append(symbol,node("strong",title),node("span",read("area."+id,{}).goal || hint,"hint"));
    button.onclick = () => openArea(area);
    $("areas").append(button);
  }
  $("board").replaceChildren();
  states.forEach((label,status) => {
    const lane = node("section","","lane");
    const rows = list.filter(task=>task.status===status);
    const heading = node("h3",label);
    heading.style.setProperty("--tone",["#887b96","#b77c2c","#538567"][status]);
    heading.append(node("span",String(rows.length),"count"));
    lane.append(heading);
    if (!rows.length) lane.append(node("p","暂无行动","empty"));
    for (const task of rows) {
      const item = node("div","","item");
      const select = document.createElement("select");
      select.setAttribute("aria-label",task.text+"的状态");
      states.forEach((name,i)=>select.add(new Option(name,String(i))));
      select.value = String(status);
      select.onchange = () => {
        write("tasks."+week,tasks().map(t=>t.id===task.id ? {...t,status:Number(select.value)} : t));
        render();
      };
      item.append(node("small",areas.find(a=>a[0]===task.area)[1]),node("p",task.text),select);
      lane.append(item);
    }
    $("board").append(lane);
  });
}
function openArea(area) {
  editing = area[0];
  const saved = read("area."+editing,{});
  $("areaTitle").textContent = area[1];
  $("vision").placeholder = area[6];
  $("vision").value = saved.vision || "";
  $("goal").value = saved.goal || "";
  $("goal").placeholder = "下一阶段，怎样算有了进展？";
  $("task").value = "";
  $("editor").showModal();
}
$("close").onclick = () => $("editor").close();
$("plan").onsubmit = event => {
  event.preventDefault();
  write("area."+editing,{vision:$("vision").value.trim(),goal:$("goal").value.trim()});
  const text = $("task").value.trim();
  if (text) write("tasks."+week,[...tasks(),{id:crypto.randomUUID(),area:editing,text,status:0}]);
  $("editor").close();
  render();
};
$("day").onchange = () => {
  if (!$("day").value) $("day").value = dateKey(new Date());
  week = monday($("day").value);
  render();
};
$("review").oninput = () => write("review."+week,$("review").value);
render();
