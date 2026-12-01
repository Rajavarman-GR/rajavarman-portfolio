import {assert,out,fs,send,evaluate,go,resize,shot,until,sleep,errors,crashes,socket} from './browser.mjs'
await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable');await send('Network.enable');
const links = new Set()
const checks=[]
for(const path of ['/','/about','/projects','/projects/sdwan-it-ot-security-lab','/projects/network-packet-sniffer','/experience','/research','/community','/insights','/contact','/recruiter','/missing','/insights/missing','/projects/missing']){
 await go(path);await until('document.querySelector(".route-system").dataset.stage==="idle"')
 const hrefs = await evaluate('Array.from(document.querySelectorAll("main a[href],header a[href],footer a[href]"),a=>new URL(a.getAttribute("href"),location.href)).filter(u=>u.origin===location.origin).map(u=>u.pathname)')
 hrefs.forEach(href=>links.add(href))
 for(const width of [360,390,768,1024,1280,1440,1920]){
 await resize(width,900); await sleep(90)
 checks.push({path,width,local:await evaluate(`[...document.querySelectorAll("main h1,main h2,main h3,main p,main button,main label,footer a")].filter(e=>e.clientWidth>0 && e.scrollWidth>e.clientWidth+2).map(e=>e.textContent.slice(0,60))`),...await evaluate('({overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,title:document.querySelector("main h1")?.innerText})')})
 if(width===1440 || path==='/'&&width===390) {await sleep(600);await shot((path.slice(1)||'home').replaceAll('/','-')+'-'+width)}
 }
}
await resize(1440,900);await go('/');await sleep(600)
for(const selector of ['#descent','#capabilities','.portfolio-featured-list','#evolution','footer']){
 await evaluate('document.querySelector('+JSON.stringify(selector)+').scrollIntoView({behavior:"instant"})');await sleep(450); await shot(selector.replace(/[^a-z-]/g,''))
}
await evaluate('window.scrollTo({top:0,behavior:"instant"});document.querySelector("[aria-haspopup=dialog]").click()')
if(!await evaluate('!!document.querySelector(".archive-menu[open]")'))await evaluate('document.querySelector(".archive-header>button:last-of-type").click()')
await sleep(400);await shot('menu')
await evaluate('document.querySelectorAll(".archive-menu a")[1].click()');await sleep(170);await shot('transition');await sleep(900)
await evaluate('history.back()');await until('location.pathname==="/"')
console.log(JSON.stringify({overflow:checks.filter(x=>x.overflow>0),errors}))
await fs.writeFile(out+'/checks.json',JSON.stringify({checks,errors,crashes},null,2))
assert.equal(errors.length,0);assert.equal(crashes.length,0);assert(!checks.some(c=>c.overflow>0));assert(!checks.some(c=>c.local.length))
const routes = new Set(checks.map(c=>c.path))
for(const href of links) assert(routes.has(href) || href==='/resume.pdf' || href.startsWith('/images/'), 'Unverified internal link '+href)
socket.close()



