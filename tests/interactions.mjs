import {assert,out,fs,send,evaluate,go,resize,shot,until,sleep,errors,crashes,socket} from './browser.mjs'
await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable');await send('Network.enable');

const results={}
await resize(1440,900);await go('/');await sleep(700)
results.name=await evaluate('document.querySelector("main h1").innerText.replace(/\\s+/g," ").trim()')
const paint=()=>evaluate('document.querySelector(".world-canvas canvas").toDataURL()')
const first=await paint()
await evaluate('scrollTo({top:240,behavior:"instant"})');await sleep(180)
assert.notEqual(await paint(),first)
await evaluate('scrollTo({top:0,behavior:"instant"})');await sleep(150)
assert(await evaluate('!!document.querySelector(".world-canvas canvas")'))
results.reverseScroll=true
results.frameIntervalsMs=await evaluate('new Promise(resolve=>{const samples=[];let previous=performance.now();function frame(now){samples.push(now-previous);previous=now;scrollBy({top:12,behavior:"instant"});if(samples.length<100)requestAnimationFrame(frame);else{samples.sort((a,b)=>a-b);resolve({median:samples[50],p95:samples[95]})}}requestAnimationFrame(frame)})')
await go("/projects")
await until('!!document.querySelector(".archive-project")')
await evaluate('document.querySelector(".archive-header>button:last-of-type").click()')
for(let i=0;i<14;i++){await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',windowsVirtualKeyCode:9});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',windowsVirtualKeyCode:9})}
assert(await evaluate('document.activeElement.closest("dialog")!==null'))
await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',windowsVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',windowsVirtualKeyCode:27})
await until('!document.querySelector("dialog[open]")');results.keyboardMenu=true
await evaluate('document.querySelector("[aria-haspopup=dialog]").click();document.querySelector(".archive-menu a[href=\\"/about\\"]").click()')
await until('location.pathname==="/about" && document.querySelector(".route-system").dataset.stage==="idle"')
await evaluate('document.querySelector("[aria-haspopup=dialog]").click();document.querySelector(".archive-menu a[href=\\"/projects\\"]").click()')
await until('location.pathname==="/projects" && document.querySelector(".route-system").dataset.stage==="idle" && !!document.querySelector(".archive-project")')
results.rapidNavigation=true
await evaluate('history.back()');await until('location.pathname==="/about" && document.querySelector(".route-system").dataset.stage==="idle"')
await evaluate('history.forward()');await until('location.pathname==="/projects" && document.querySelector(".route-system").dataset.stage==="idle"')
for(const slug of ['sdwan-it-ot-security-lab','network-packet-sniffer']){
 await go('/projects/'+slug)
 const diagram=await evaluate('(async()=>{const e=document.querySelector(".engineering-diagram");e.scrollIntoView({behavior:"instant"});await e.decode();return {width:e.naturalWidth,height:e.naturalHeight,src:e.currentSrc,title:document.querySelector("main h1").innerText}})()')
 assert.equal(diagram.title,slug.startsWith("sdwan")?"SD-WAN IT/OT Security Lab":"Network Packet Sniffer");assert(diagram.width>0 && diagram.height>0);assert(diagram.src.endsWith('.svg'));results[slug]=diagram
 await shot(slug+'-diagram-desktop');await resize(390,844);await evaluate('document.querySelector(".engineering-diagram").scrollIntoView({block:"center",behavior:"instant"})');await shot(slug+'-diagram-mobile');await resize(1440,900)
}
await go('/projects/network-packet-sniffer');await evaluate('document.querySelectorAll(".packet-row")[1].click()');assert(await evaluate('document.querySelectorAll(".packet-row")[1].getAttribute("aria-pressed")==="true"'))
await go('/projects/sdwan-it-ot-security-lab');await evaluate('const s=document.querySelector("#demo select");s.value="2";s.dispatchEvent(new Event("change",{bubbles:true}))');await until('document.querySelector(".topology").ariaLabel.includes("WAN2")');results.demos=true
await go('/contact');results.contacts=await evaluate('Array.from(document.querySelectorAll("main a")).map(a=>a.href)');results.resume=await evaluate('fetch("/resume.pdf").then(async r=>({status:r.status,signature:(await r.text()).slice(0,4)}))')
await resize(390,844);await go('/contact');const point=await evaluate('(()=>{const r=document.querySelector(".archive-header>button:last-of-type").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()')
await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await until('!!document.querySelector(".archive-menu[open]")');results.touchMenu=true
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await evaluate('document.querySelectorAll(".archive-menu a")[8].click()');await until('!!document.querySelector(".recruiter-profile")')
results.recruiter=await evaluate('({stage:document.querySelector(".route-system").dataset.stage,animations:document.querySelector(".recruiter-profile").getAnimations({subtree:true}).length})')
assert.equal(errors.length,0);assert.equal(crashes.length,0);console.log(JSON.stringify(results));await fs.writeFile(out+'/interactions.json',JSON.stringify({results,errors},null,2));socket.close()

