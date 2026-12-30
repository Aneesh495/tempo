const by=id=>document.getElementById(id);
let cases=[];
function el(tag,value){const n=document.createElement(tag);n.textContent=value;return n;}
function show(){
  const item=cases.find(x=>x.id===by("function").value);
  const v=by("var").value;if(!item||!item.slices[v])return;
  const vi="ABC".indexOf(v),{low,high}=item.slices[v];
  by("status").textContent=`${item.label} · split ${v} · native Tcl receipt`;
  by("expr").textContent=item.expression;
  by("lhead").textContent=`${v}=0`;by("hhead").textContent=`${v}=1`;
  by("rows").replaceChildren(...Array.from({length:8},(_,i)=>{
    const row=document.createElement("tr"),bits=[0,1,2].map(b=>(i>>b)&1);
    for(const bit of bits)row.append(el("td",bit));
    const l=el("td",low[i]),h=el("td",high[i]),r=el("td",item.truth[i]);
    if(bits[vi])h.className="chosen-high";else l.className="chosen-low";
    r.className="result";row.append(l,h,r);return row;
  }));
  by("identity").textContent=`f = (¬${v} ∧ f[${v}=0]) ∨ (${v} ∧ f[${v}=1])`;
}
try{
 const r=await fetch("./cases.json");if(!r.ok)throw Error("Native receipt unavailable");
 cases=await r.json();if(!Array.isArray(cases)||!cases.length)throw Error("No cases");
 by("function").replaceChildren(...cases.map(c=>{const o=el("option",c.label);o.value=c.id;return o;}));
 by("function").addEventListener("change",show);by("var").addEventListener("change",show);
 by("reset").addEventListener("click",()=>{by("function").value=cases[0].id;by("var").value="A";show();});
 show();
}catch(e){by("status").textContent="Native receipts could not load. Reload to try again.";for(const id of ["function","var","reset"])by(id).disabled=true;throw e;}
