import {server} from './server.mjs'
import {chromium} from 'playwright'
import {parseHTML} from 'linkedom'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const s=server().listen(3240,'127.0.0.1'),root='http://127.0.0.1:3240'
const browser=await chromium.launch()
try{
const paths=[...fs.readFileSync('out/sitemap.xml','utf8').matchAll(/<loc>https:\/\/bdbillcalculator.netlify.app([^<]+)<\/loc>/g)].map(x=>x[1])
for(const path of [...paths,'/missing-check']){
const r=await fetch(root+path)
const {document}=parseHTML(await r.text())
assert.equal(document.querySelectorAll('footer a[href="https://sowravhasan.pages.dev/"]').length,1,path)
}
console.log(paths.length,'pages and error page have credit')
const p=await browser.newPage()
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.clock.install({time:new Date('2026-12-31T17:57:00Z')})
await p.clock.pauseAt(new Date('2026-12-31T17:59:50Z'))
await p.goto(root)
await p.waitForTimeout(500)
assert.match(await p.title(),/2026/)
await p.clock.fastForward(35000)
await p.waitForFunction(()=>document.title.includes('2027'),undefined,{polling:100,timeout:3000})
for(const path of ['/','/bn','/bangladesh-electricity-rates-2026','/sitemap','/blog','/missing-check']){
await p.goto(root+path)
await p.waitForTimeout(250)
const year=path==='/bn'?'২০২৭':'2027'
assert.ok((await p.locator('.footBase').textContent()).includes(year),path)
if(path==='/bn'||path.includes('rates'))assert.ok((await p.locator('h1').textContent()).includes(year))
if(path==='/')assert.ok((await p.locator('main').textContent()).includes('June 2026'))
for(const width of [320,375,640,768,1024,1440]){
await p.setViewportSize({width,height:900})
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+width)
if(path==='/'&&(width===1440||width===375))await p.locator('footer').screenshot({path:'qa/footer'+width+'.png',animations:'disabled',timeout:3000})
}
}
assert.deepEqual(errors,[])
console.log('Dhaka rollover, historical tariff, localized headlines and widths passed')
}finally{await browser.close();s.close()}
