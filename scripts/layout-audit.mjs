import { chromium } from "playwright";
import fs from "node:fs";
import { server } from "./server.mjs";
const srv=server();
await new Promise(r=>srv.listen(3217,"127.0.0.1",r));
const sm=fs.readFileSync("out/sitemap.xml","utf8");
const urls=[...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
console.log("pages",urls.length);
const browser=await chromium.launch();
const results=[];
for(const [vpName,vp] of [["desktop",{width:1366,height:900}],["mobile",{width:390,height:844}]]){
 const ctx=await browser.newContext({viewport:vp});
 await ctx.route("**/*",r=>{const u=r.request().url();return u.startsWith("http://127.0.0.1")?r.continue():r.abort()});
 const page=await ctx.newPage();
 for(const url of urls){
  try{
   const resp=await page.goto("http://127.0.0.1:3217"+url,{waitUntil:"load",timeout:15000}); const status=resp.status();
   await page.waitForTimeout(60);
   const d=await page.evaluate(()=>{
    const vw=document.documentElement.clientWidth;
    const out={title:document.title,bodyLen:document.body.innerText.length,overflow:document.documentElement.scrollWidth-vw,h1:document.querySelectorAll("h1").length,headSkip:[],narrow:[],wide:[],clipped:[],emptySec:0,sections:document.querySelectorAll("section").length,brokenImg:[],noAlt:0,tables:0,tableOverflow:0,fixed:[]};
    let prev=0;document.querySelectorAll("h1,h2,h3,h4,h5,h6").forEach(h=>{const l=+h.tagName[1];if(prev&&l>prev+1)out.headSkip.push(prev+"->"+l+":"+h.textContent.trim().slice(0,40));prev=l});
    document.querySelectorAll("section").forEach(s=>{if(!s.textContent.trim()&&!s.querySelector("img,svg,input,button"))out.emptySec++});
    document.querySelectorAll("p,li,h1,h2,h3,td,th,span,small,a,div").forEach(el=>{
      const r=el.getBoundingClientRect(),t=el.textContent.trim();if(!t||r.width===0)return;
      const fs2=parseFloat(getComputedStyle(el).fontSize)||16;
      const charsPerLine=r.width/(fs2*0.5);
      if(t.length>14&&r.width<48&&r.height>80&&el.children.length===0)out.narrow.push(el.tagName+"."+(el.className||"").toString().slice(0,40)+" w="+Math.round(r.width)+" cpl="+Math.round(charsPerLine)+" :: "+t.slice(0,50));
      if(el.scrollHeight>el.clientHeight+4&&getComputedStyle(el).overflowY==="hidden"&&t.length>20)out.clipped.push(el.tagName+" :: "+t.slice(0,50));
    });
    document.querySelectorAll("body *").forEach(el=>{
      const r=el.getBoundingClientRect();if(r.width===0)return;
      if(r.right>vw+2&&getComputedStyle(el).position!=="fixed")out.wide.push(el.tagName+"."+(el.className||"").toString().slice(0,50)+" right="+Math.round(r.right)+" vw="+vw);
      const cs=getComputedStyle(el);if(cs.position==="fixed"&&r.height>0&&r.width>0)out.fixed.push(el.tagName+"."+(el.className||"").toString().slice(0,40)+" h="+Math.round(r.height)+" bottom="+Math.round(innerHeight-r.bottom));
    });
    out.wide=[...new Set(out.wide)].slice(0,5);out.narrow=[...new Set(out.narrow)].slice(0,5);out.clipped=[...new Set(out.clipped)].slice(0,5);out.fixed=[...new Set(out.fixed)];
    document.querySelectorAll("img").forEach(i=>{if(i.complete&&i.naturalWidth===0&&i.src)out.brokenImg.push(i.src.slice(-60));if(!i.hasAttribute("alt"))out.noAlt++});
    document.querySelectorAll("table").forEach(t=>{out.tables++;const r=t.getBoundingClientRect();if(r.right>vw+2)out.tableOverflow++});
    return out;
   });
   results.push({vp:vpName,url,status,...d});
  }catch(e){results.push({vp:vpName,url,error:String(e).slice(0,200)})}
 }
 await ctx.close();
 console.log(vpName,"done");
}
await browser.close();srv.close();
fs.writeFileSync("/tmp/layout-results.json",JSON.stringify(results,null,1));
// summary
for(const vp of ["desktop","mobile"]){
 const rs=results.filter(r=>r.vp===vp);
 const f=(k,fn)=>rs.filter(fn||(r=>r[k]&&r[k].length));
 console.log("\n==",vp,rs.length);
 console.log("errors",f("error").map(r=>r.url));
 console.log("overflow>1",rs.filter(r=>r.overflow>1).map(r=>r.url+":"+r.overflow));
 console.log("h1!=1",rs.filter(r=>r.h1!==1).map(r=>r.url+":"+r.h1));
 console.log("headSkip pages",f("headSkip").length,f("headSkip").slice(0,5).map(r=>r.url+" "+r.headSkip[0]));
 console.log("narrow pages",f("narrow").length);f("narrow").slice(0,15).forEach(r=>console.log(" N",r.url,r.narrow[0]));
 console.log("wide pages",f("wide").length);f("wide").slice(0,15).forEach(r=>console.log(" W",r.url,r.wide[0]));
 console.log("clipped pages",f("clipped").length);f("clipped").slice(0,10).forEach(r=>console.log(" C",r.url,r.clipped[0]));
 console.log("emptySec pages",rs.filter(r=>r.emptySec).map(r=>r.url+":"+r.emptySec).slice(0,10));
 console.log("brokenImg",rs.filter(r=>r.brokenImg?.length).map(r=>r.url+" "+r.brokenImg[0]).slice(0,10));
 console.log("noAlt total",rs.reduce((a,r)=>a+(r.noAlt||0),0));
 console.log("tableOverflow pages",rs.filter(r=>r.tableOverflow).map(r=>r.url+":"+r.tableOverflow).slice(0,15));
 console.log("fixed sample",rs[0]?.fixed);
}
