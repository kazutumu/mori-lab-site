"use strict";
const $=id=>document.getElementById(id);
const limit=2000000;
const demo='<nav><a href="#朝">朝の章</a> <a href="#%E6%98%BC">昼の章</a> <a href="#夜">夜の章</a> <a href="next.xhtml#p">別ファイル</a></nav>\n<h2 id="朝">朝</h2><h2 id="昼">昼</h2><h2 id="昼">昼の重複</h2>';
let operation=0;
function inspect(html){
  const template=document.createElement("template");
  template.innerHTML=html;
  const body=template.content, counts=new Map(), issues=[];
  for(const el of body.querySelectorAll("[id], a[name]")){
    const names=new Set([el.getAttribute("id"),el.localName==="a"?el.getAttribute("name"):null]);
    for(const name of names) if(name) counts.set(name,(counts.get(name)||0)+1);
  }
  let good=0, bad=0, ignored=0;
  for(const el of body.querySelectorAll("a[href]")){
    const value=el.getAttribute("href").trim();
    if(!value.startsWith("#")||value==="#"){ignored++;continue;}
    const label=(el.textContent||"").replace(/\s+/g," ").trim().slice(0,70);
    const fragment=value.slice(1);
    let key;
    try{key=decodeURIComponent(fragment);}catch{bad++;issues.push("確認できないリンク表記："+value.slice(0,120));continue;}
    const n=counts.get(key)||0;
    if(n===1){good++;continue;}
    bad++;
    issues.push((n===0?"リンク先なし":"リンク先が重複")+"："+(label?label+" → ":"")+"#"+key.slice(0,120));
  }
  const duplicates=[...counts].filter(([,n])=>n>1);
  for(const [id,n] of duplicates) issues.push("重複したIDまたはアンカー：#"+id.slice(0,120)+"（"+n+"か所）");
  return {good,bad,ignored,duplicates:duplicates.length,issues};
}
function show(text,issues=[]){
  $("summary").textContent=text;
  const list=$("issues");
  list.replaceChildren();
  for(const item of issues.slice(0,80)){
    const li=document.createElement("li");li.textContent=item;list.append(li);
  }
  if(issues.length>80){const li=document.createElement("li");li.textContent="残り "+(issues.length-80)+" 件は省略しました。";list.append(li);}
  list.hidden=!issues.length;
}
function run(){
  const html=$("source").value;
  if(!html.trim()){show("HTMLを貼り付けるか、ファイルを選んでください。");return;}
  if(html.length>limit){show("入力が大きすぎます。HTMLを分けて確認してください。");return;}
  const {good,bad,ignored,duplicates,issues}=inspect(html);
  const suffix="／重複した行き先 "+duplicates+" 種類／対象外 "+ignored+" 件";
  show(good+bad?"同一ファイル内 "+(good+bad)+" 件：正常 "+good+" 件、要確認 "+bad+" 件 "+suffix:"点検対象のページ内リンクはありません "+suffix,issues);
}
$("run").addEventListener("click",run);
$("sample").addEventListener("click",()=>{++operation;$("file").value="";$("source").value=demo;run();});
$("clear").addEventListener("click",()=>{++operation;$("file").value="";$("source").value="";show("まだ点検していません。");});
$("source").addEventListener("input",()=>{++operation;$("file").value="";show("入力が変わりました。点検するを押してください。");});
$("file").addEventListener("change",async()=>{
  const f=$("file").files[0], ticket=++operation;
  if(!f)return;
  $("source").value="";
  if(!/\.(html?|xhtml)$/i.test(f.name)||f.size>limit){show("UTF-8のHTML / XHTMLファイル（2 MB以下）を選んでください。");return;}
  show("ファイルを読み込んでいます。");
  try{
    const bytes=await f.arrayBuffer();
    if(ticket!==operation)return;
    $("source").value=new TextDecoder("utf-8",{fatal:true}).decode(bytes);run();
  }catch{if(ticket===operation)show("読み込めませんでした。UTF-8のHTMLとして保存し直してください。");}
});
