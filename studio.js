"use strict";
const methods = [
  {name:"自我觉察", source:"HUMAN 3.0", intro:"从最近反复发生的一件小事入手，找出可以改变的条件。", fields:["当时发生了什么？","想法、身体状态、关系或工作怎样相互影响？","下一次想改变哪个条件？"]},
  {name:"五年路线", source:"人生奥德赛", intro:"为五年后的自己写三个不同版本，再挑一条做小实验。", fields:["沿着现在的方向，五年后普通的一天什么样？","如果当前道路消失，你会怎样生活？","如果可以重新选择，你最想试哪条路？","哪条路最吸引你？它最依赖什么条件？"]},
  {name:"职业能力", source:"Career Coach", intro:"把一段实际经历整理成能力证据，看看还能用在哪里。", fields:["你解决过什么具体问题？","你亲自做了什么，有什么结果或作品？","这项能力还适用于哪个岗位？还缺哪类证据？"]},
  {name:"目标拆解", source:"Executive Coach", intro:"确定完成标准，把目标缩小到本周能够做的一步。", fields:["希望实现的结果和期限是什么？","用什么可观察的结果判断完成？","有哪些里程碑？遇到阻碍时可以把哪一步做小？"]},
  {name:"决策追问", source:"Socrates", intro:"把一个拿不准的判断写下来，试着找到能让你改变看法的证据。", fields:["你现在倾向于哪个判断？","它依赖什么假设，已有证据是什么？","最有力的反例是什么？怎样检验？"]}
];
let selectedMethod = 0;
let currentRecord = null;
let currentAction = null;
function keys() {
  const result = new Set(local.keys());
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(prefix)) result.add(key.slice(prefix.length));
    }
  } catch { /* In-session records remain available. */ }
  return [...result];
}
function records() {
  return keys().filter(key=>key.startsWith("record.")).map(key=>read(key,null))
    .filter(r=>r && !r.deleted).sort((a,b)=>b.updated.localeCompare(a.updated));
}
function saveRecord(record) {
  write("record."+record.id,{...record,updated:new Date().toISOString()});
}
function populateAreas(select, id) {
  select.replaceChildren(...areas.map(([key,name])=>new Option(name,key)));
  select.value = id || areas[0][0];
}
function chooseMethod(index) {
  selectedMethod = index;
  renderStudio(tasks());
}
function carryCandidates() {
  const date=new Date(week+"T12:00:00");
  date.setDate(date.getDate()-7);
  const previous=dateKey(date);
  const candidates=tasks(previous);
  const existing=new Set(read("tasks."+week,[]).map(t=>t.carriedFrom));
  return candidates.filter(t=>t.status!==2 && !existing.has(previous+"/"+t.id)).map(t=>({
    id:crypto.randomUUID(),area:t.area,text:t.text,status:t.status,carriedFrom:previous+"/"+t.id
  }));
}
$("carry").onclick=()=>{
  const pending=carryCandidates();
  if(pending.length) write("tasks."+week,[...read("tasks."+week,[]),...pending]);
  render();
};
function renderStudio(list) {
  const available=carryCandidates().length;
  $("carry").hidden=!available;
  $("carry").textContent="带入上周未完成的 "+available+" 项行动";
  renderShelf();
  const done = list.filter(t=>t.status===2);
  const next = list.find(t=>t.status===1) || list.find(t=>t.status===0);
  updateFocus(list,done,next);
  $("recap").textContent = list.length ? "行动小结　"+done.length+" / "+list.length+" 项完成。"+(done.length ? "已完成："+done.map(t=>t.text).join("、")+"。" : "")+(next ? "下一步："+next.text+"。" : "") : "添加第一项行动后，这里会自动汇总本周进展。";
  const method = methods[selectedMethod];
  if (!$("methods").children.length) {
    methods.forEach((m,i)=>{
      const button=node("button","","method");
      button.append(icon(["lens","life","career","goal","ask"][i]),node("strong",m.name));
      button.append(node("small",m.source));
      button.onclick=()=>chooseMethod(i);
      $("methods").append(button);
    });
  }
  [...$("methods").children].forEach((b,i)=>b.setAttribute("aria-pressed",String(i===selectedMethod)));
  $("methodTitle").textContent = exercises[selectedMethod].question;
  $("newNote").textContent = exercises[selectedMethod].button;
  $("methodIntro").textContent = method.intro;
  $("prompts").replaceChildren(...method.fields.map((question,index)=>{
    const item=node("li","");
    const start=node("button",question);
    start.onclick=()=>{
      editRecord();
      $("answers").querySelectorAll("textarea")[index].focus();
    };
    item.append(start);
    return item;
  }));
  drawMotif(selectedMethod);
  const entries=records().filter(r=>r.method===selectedMethod);
  $("noteCount").textContent = method.name+" · "+entries.length+" 条记录";
  $("notes").replaceChildren();
  entries.forEach(record=>{
    const button=node("button","","note-row");
    const area=areas.find(a=>a[0]===record.area);
    button.append(node("strong",record.title),node("small",(area?.[1] || "")+" · "+record.week+" 当周"));
    if(record.next || record.steps?.length) {
      const linked=recordTasks(record);
      button.append(node("small","已完成 "+linked.filter(t=>t.status===2).length+" / "+linked.length+" 项"));
    }
    button.onclick=()=>editRecord(record);
    $("notes").append(button);
  });
}
function editRecord(record) {
  currentRecord=record || null;
  const method=methods[record?.method ?? selectedMethod];
  $("entryTitle").textContent=method.name;
  $("entryName").value=record?.title || "";
  $("entryName").setCustomValidity("");
  $("answers").replaceChildren();
  method.fields.forEach((question,i)=>{
    const label=node("label",question);
    const input=document.createElement("textarea");
    input.rows=2;
    input.value=record?.answers[i] || "";
    label.append(input);
    $("answers").append(label);
  });
  populateAreas($("entryArea"),record?.area);
  $("entryNext").value=record?.next || "";
  $("entryNext").previousElementSibling.textContent="选填，自动加入 "+(record?.week || week)+" 当周看板";
  $("removeEntry").hidden=!record;
  setupExercise(record);
  switchStage(0);
  $("entry").showModal();
  $("entry").scrollTop=0;
  $("entryName").focus();
}
function requiredText(input) {
  if(input.value.trim()) return true;
  input.setCustomValidity("请输入内容");
  input.reportValidity();
  return false;
}
for (const id of ["entryName","areaName","actionName"]) $(id).oninput=()=>$(id).setCustomValidity("");
$("newNote").onclick=()=>editRecord();
$("entryForm").onsubmit=e=>{
  e.preventDefault();
  if(!$("entryName").value.trim()) switchStage(0);
  if(!requiredText($("entryName"))) return;
  const next=$("entryNext").value.trim();
  const values=exerciseValues();
  saveRecord({
    id:currentRecord?.id || crypto.randomUUID(), method:currentRecord?.method ?? selectedMethod,
    title:$("entryName").value.trim(), answers:[...$("answers").querySelectorAll("textarea")].map(t=>t.value.trim()),
    ...values,
    area:$("entryArea").value, week:currentRecord?.week || week, next,
    status:next===currentRecord?.next ? currentRecord.status : 0
  });
  $("entry").close();render();
  showToast(next || values.steps.length ? "练习已保存，行动已加入看板" : "练习已保存");
};
$("removeEntry").onclick=()=>{
  if(currentRecord && confirm("删除这条练习记录及它关联的行动？")) {
    saveRecord({id:currentRecord.id,deleted:true});$("entry").close();render();
  }
};
$("addArea").onclick=()=>{
  $("areaName").value="";$("areaName").setCustomValidity("");$("newArea").showModal();
};
$("areaForm").onsubmit=e=>{
  e.preventDefault();
  const input=$("areaName");
  if(!requiredText(input)) return;
  const name=input.value.trim();
  if(areas.some(a=>a[1]===name)) {
    input.setCustomValidity("已有同名领域");input.reportValidity();return;
  }
  const extra=["custom-"+crypto.randomUUID(),name,"","✳","#e0ede6","#365b52","这个领域里，你最重视什么？"];
  write("customAreas",[...read("customAreas",[]),extra]);
  $("newArea").close();render();openArea(extra);
};
function editAction(task) {
  currentAction=task || null;
  $("actionTitle").textContent=task ? "编辑行动" : "添加行动";
  $("actionName").value=task?.text || "";
  $("actionName").setCustomValidity("");
  populateAreas($("actionArea"),task?.area);
  $("actionWeek").textContent="安排在 "+week+" 当周";
  $("removeAction").hidden=!task;
  $("actionDialog").showModal();
}
$("quickAdd").onclick=$("boardAdd").onclick=()=>editAction();
$("actionForm").onsubmit=e=>{
  e.preventDefault();
  if(!requiredText($("actionName"))) return;
  const patch={text:$("actionName").value.trim(),area:$("actionArea").value};
  if(currentAction) updateTask(currentAction,patch);
  else write("tasks."+week,[...read("tasks."+week,[]),{...patch,id:crypto.randomUUID(),status:0}]);
  $("actionDialog").close();render();
  if($("editor").open) refreshAreaTasks();
  showToast("行动已保存");
};
$("removeAction").onclick=()=>{
  if(!currentAction || !confirm("删除这项行动？")) return;
  if(currentAction.recordId) updateTask(currentAction,{text:"",status:0});
  else write("tasks."+week,read("tasks."+week,[]).filter(t=>t.id!==currentAction.id));
  $("actionDialog").close();render();
  if($("editor").open) refreshAreaTasks();
};
$("exportNotes").onclick=()=>{
  const lines=["# 我的成长手册",""];
  for(const [id,title] of areas) {
    const plan=read("area."+id,{});
    lines.push("## "+title,plan.vision || "",plan.goal || "","");
  }
  lines.push("## 我的书架","[高性价比人生指南](https://eternity4719.github.io/HowToLiveBetter/)","");
  for (const book of read("books",[])) lines.push("### "+book.name,book.url,book.notes,"");
  const entries=records();
  for (const r of entries) {
    lines.push("## "+r.title,methods[r.method].name+" · "+r.week);
    methods[r.method].fields.forEach((f,i)=>lines.push(f,r.answers[i] || "",""));
    for(const [key,value] of Object.entries(r.details || {})) if(value) lines.push(key+"　"+value,"");
    if(r.next) lines.push("下一步："+r.next,"");
  }
  const weeklyLinks=new Map();
  for(const record of entries) {
    if(!weeklyLinks.has(record.week)) weeklyLinks.set(record.week,[]);
    weeklyLinks.get(record.week).push(...recordTasks(record));
  }
  const weeks=new Set(weeklyLinks.keys());
  keys().filter(k=>/^(tasks|review)\./.test(k)).forEach(k=>weeks.add(k.split(".")[1]));
  for (const w of [...weeks].sort()) {
    lines.push("## "+w+" 当周");
    const list=[...read("tasks."+w,[]),...(weeklyLinks.get(w) || [])];
    for (const t of list) lines.push("- "+states[t.status]+"　"+t.text);
    lines.push("",read("review."+w,""),"");
  }
  const url=URL.createObjectURL(new Blob(["\uFEFF"+lines.join("\n")],{type:"text/markdown;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download="我的成长手册-"+dateKey(new Date())+".md";a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
let editingBook = null;
function editBook(book) {
  editingBook=book || null;
  $("bookName").value=book?.name || "";
  $("bookUrl").value=book?.url || "";
  $("bookNotes").value=book?.notes || "";
  $("bookUrl").setCustomValidity("");
  $("bookName").setCustomValidity("");
  $("deleteBook").hidden=!book;
  $("bookDialog").showModal();
}
function renderShelf() {
  $("shelf").replaceChildren();
  for (const book of read("books",[])) {
    const row=node("article","","shelf-item");
    const title=node(book.url ? "a" : "strong",book.name);
    if(book.url) title.href=book.url;
    const edit=node("button","编辑","quiet");
    edit.onclick=()=>editBook(book);
    const content=node("div","");
    content.append(title,node("p",book.notes));
    const actions=node("div","","tools");
    const planReading=node("button","安排阅读","quiet");
    planReading.onclick=()=>scheduleReading(book.name);
    actions.append(planReading,edit);
    row.append(content,actions);
    $("shelf").append(row);
  }
}
function scheduleReading(title) {
  editAction();
  $("actionName").value="阅读《"+title+"》";
  $("actionArea").value="study";
  $("actionName").select();
}
$("readGuide").onclick=()=>scheduleReading("高性价比人生指南");
$("addBook").onclick=()=>editBook();
$("bookUrl").oninput=()=> $("bookUrl").setCustomValidity("");
$("bookName").oninput=()=> $("bookName").setCustomValidity("");
$("bookForm").onsubmit=e=>{
  e.preventDefault();
  if(!requiredText($("bookName")))return;
  const url=$("bookUrl").value.trim();
  if(url && !/^https?:\/\//i.test(url)) {
    $("bookUrl").setCustomValidity("请输入 http 或 https 网页地址");$("bookUrl").reportValidity();return;
  }
  const book={id:editingBook?.id || crypto.randomUUID(),name:$("bookName").value.trim(),url,notes:$("bookNotes").value.trim()};
  const books=read("books",[]);
  write("books",editingBook ? books.map(b=>b.id===book.id ? book : b) : [...books,book]);
  $("bookDialog").close();renderShelf();
};
$("deleteBook").onclick=()=>{
  if(editingBook && confirm("从书架移除这条收藏？")) {
    write("books",read("books",[]).filter(b=>b.id!==editingBook.id));$("bookDialog").close();renderShelf();
  }
};
render();
