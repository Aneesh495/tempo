import assert from "node:assert/strict";
import fs from "node:fs";
import {chromium} from "playwright";
const base=process.argv[2]||"http://127.0.0.1:8035/";
const cases=JSON.parse(fs.readFileSync("build-logic/cases.json","utf8"));
const oracle={majority:(a,b,c)=>Number(a+b+c>=2),parity:(a,b,c)=>((a+b+c)%2),choose:(a,b,c)=>c?b:a,and3:(a,b,c)=>a*b*c,implication:(a,b)=>Number(!a||b)};
assert.equal(cases.length,5);
let comparisons=0;
for(const e of cases)for(const v of "ABC")for(let i=0;i<8;i++){
 const bits=[0,1,2].map(b=>(i>>b)&1),vi="ABC".indexOf(v),a=[...bits],b=[...bits];a[vi]=0;b[vi]=1;
 assert.equal(Number(e.truth[i]),oracle[e.id](...bits));
 assert.equal(Number(e.slices[v].low[i]),oracle[e.id](...a));
 assert.equal(Number(e.slices[v].high[i]),oracle[e.id](...b));comparisons+=3;
}
const browser=await chromium.launch({headless:true});
for(const viewport of [{width:1280,height:800},{width:360,height:780}]){
 const page=await browser.newPage({viewport});const errors=[];page.on("pageerror",e=>errors.push(e.message));await page.goto(base);
 await page.getByText("Majority · split A · native Tcl receipt",{exact:true}).waitFor();
 assert.deepEqual(await (await page.request.get(new URL("cases.json",base).href)).json(),cases);
 for(const e of cases)for(const v of "ABC"){
   await page.locator("#function").selectOption({value:e.id});await page.locator("#var").selectOption({value:v});
   await page.getByText(`${e.label} · split ${v} · native Tcl receipt`,{exact:true}).waitFor();
   assert.equal(await page.locator("#rows tr").count(),8);
   for(let i=0;i<8;i++){const values=await page.locator("#rows tr").nth(i).locator("td").allTextContents();
     assert.deepEqual(values,[...([0,1,2].map(b=>String((i>>b)&1))),e.slices[v].low[i],e.slices[v].high[i],e.truth[i]]);}
 }
 await page.getByRole("button",{name:"Reset"}).click();await page.getByText("Majority · split A · native Tcl receipt",{exact:true}).waitFor();
 assert.equal(await page.locator("#function").inputValue(),"majority");
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);await page.close();
}
await browser.close();console.log(`${comparisons} independent truth/cofactor assertions, all 120 native rows verified per viewport, reset/mobile passed.`);
