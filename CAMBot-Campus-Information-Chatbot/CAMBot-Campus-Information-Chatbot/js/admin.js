const $=id=>document.getElementById(id);
async function call(url,body){
 try{const r=await fetch(url,{method:body?"POST":"GET",headers:{"X-Token":$("token").value},body:body&&JSON.stringify(body)});
  const data=await r.json();if(!r.ok)throw new Error(data.error);
  $("status").textContent=data.length+" document(s)";
  $("docs").replaceChildren(...data.map(name=>{const li=document.createElement("li"),b=document.createElement("button");b.textContent="Delete";
   b.onclick=()=>call("/api/delete",{name});li.append(name+" ",b);return li;}));
 }catch(e){$("status").textContent=e.message;}
}
$("refresh").onclick=()=>call("/api/docs");
$("file").onchange=async()=>{const f=$("file").files[0];if(f){const body={name:f.name};
 if(/\.(docx|pdf)$/i.test(f.name))body.base64=btoa(Array.from(new Uint8Array(await f.arrayBuffer()),c=>String.fromCharCode(c)).join(""));else body.text=await f.text();
 await call("/api/docs",body);}$("file").value="";};

Object.keys(CAMPUS).forEach(k=>$("key").add(new Option(ENTITIES[k].name,k)));
async function api(url,body){const res=await fetch(url,{method:body?"POST":"GET",headers:{"X-Token":$("token").value},body:body&&JSON.stringify(body)});
 const data=await res.json();if(!res.ok)throw new Error(data.error);return data;}
const item=text=>{const li=document.createElement("li");li.textContent=text;return li;};
async function refreshContent(){
 try{const audit=await api("/api/audit"),rows=await api("/api/content"),docs=await api("/api/docs");
  $("overview").textContent=docs.length+" documents · "+rows.length+" information entries";
  $("content").replaceChildren(...rows.map(x=>{const li=item(x.kind+": "+x.title+" "),b=document.createElement("button");b.textContent="Delete";
   b.onclick=async()=>{await api("/api/content/delete",{id:x.id});refreshContent();};li.append(b);return li;}));
  $("audit").replaceChildren(...audit.map(a=>item(a.at+" UTC · "+a.action)));
 }catch(e){$("cstatus").textContent=e.message;}
}
$("savec").onclick=async()=>{const kind=$("kind").value,key=kind==="info"?$("key").value:"";
 try{await api("/api/content",{kind,key,title:$("title").value||(key&&ENTITIES[key].name),text:$("text").value});$("cstatus").textContent="Saved";$("title").value=$("text").value="";refreshContent();}
 catch(e){$("cstatus").textContent=e.message;}};
$("refresh").addEventListener("click",refreshContent);
