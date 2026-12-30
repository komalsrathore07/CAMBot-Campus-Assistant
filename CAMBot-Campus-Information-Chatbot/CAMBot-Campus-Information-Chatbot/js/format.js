// Safe formatter: builds DOM nodes and only ever sets text, never innerHTML.
function inline(el,text){
 text.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s<>"]+[^\s<>".,!?)])/).forEach(p=>{
  if(/^\*\*.+\*\*$/.test(p)){const b=document.createElement("strong");b.textContent=p.slice(2,-2);el.append(b);}
  else if(/^https?:\/\//.test(p)){const a=document.createElement("a");a.href=a.textContent=p;a.target="_blank";a.rel="noopener noreferrer";el.append(a);}
  else el.append(p);});
}
function format(box,text){
 let list;
 text.split("\n").forEach(line=>{
  const m=line.match(/^\s*(?:([-•])|(\d+\.))\s+(.*)/),h=line.match(/^#{1,3}\s+(.*)/);
  if(m){const tag=m[1]?"UL":"OL";if(!list||list.tagName!==tag){list=document.createElement(tag);box.append(list);}
   const li=document.createElement("li");inline(li,m[3]);list.append(li);return;}
  list=null;if(!line.trim())return;
  const el=document.createElement(h?"h3":"p");inline(el,h?h[1]:line);box.append(el);
 });
}
