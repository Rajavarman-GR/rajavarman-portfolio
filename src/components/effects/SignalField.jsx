import { memo, useEffect, useRef } from 'react'
import { chapters, form } from './artworkPresets'

const glyphs = ['·',':','+','∷','◇','╱','×','≡','░','▒','0','1']
const inks = ['#a8c6a0','#dccda0','#ebe8dc','#909b84']
function mount(canvas, preset, journey) {
  const ctx=canvas.getContext('2d')
  if (!ctx) return
  const atlas=document.createElement('canvas'), tile=32
  atlas.width=glyphs.length*tile
  atlas.height=inks.length*tile
  const brush=atlas.getContext('2d')
  if (!brush) return
  function inkAtlas() {
    brush.clearRect(0,0,atlas.width,atlas.height)
    brush.font='500 23px "IBM Plex Mono", monospace'
    brush.textAlign='center';brush.textBaseline='middle'
    inks.forEach((ink,y)=>{brush.fillStyle=ink;glyphs.forEach((glyph,x)=>brush.fillText(glyph,x*tile+16,y*tile+16))})
  }
  inkAtlas()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(any-pointer: fine)')
  let particles=[], shapes=[], stops=[], width=0,height=0,frame=0,visible=false,alive=true,last=0
  let px=-10000,py=-10000,speed=0,pulse=0,started=0
  function schedule(){
    if(alive && visible && !document.hidden && !frame) frame=requestAnimationFrame(draw)
  }
  function measure(){
    width=canvas.clientWidth;height=canvas.clientHeight
    if(!width || !height)return
    const ratio=Math.min(devicePixelRatio||1,2)
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
    const count=Math.max(192,Math.min(innerWidth<700?560:1440,Math.round(width*height/145)))
    if(count!==particles.length){
      particles=Array.from({length:count},(_,i)=>({x:0,y:0,vx:0,vy:0,depth:.35+(i%13)/19,glyph:(i*7)%glyphs.length,ink:i%7===0?2:i%4}))
      shapes=[]
      const presets=journey?new Set(chapters.map(([,k])=>k)):[preset]
      for(const k of presets)shapes[k]=particles.map((_,i)=>form(k,i,count))
    }
    stops=journey?chapters.flatMap(([selector,k])=>{
      const node=document.querySelector(selector)
      return node?[[node.getBoundingClientRect().top+scrollY,k]]:[]
    }).sort((a,b)=>a[0]-b[0]):[]
    schedule()
  }
  function draw(now){
    frame=0
    if(!visible || !width || !height || document.hidden)return
    const dt=Math.min(2,Math.max(.4,(now-last)/16.67));last=now
    const pos=scrollY+(journey?innerHeight*.22:0)
    let a=preset,b=preset,mix=0
    if(stops.length && !reduced.matches){
      let k=0
      while(k+1<stops.length && stops[k+1][0]<=pos)k++
      const next=stops[Math.min(k+1,stops.length-1)]
      a=stops[k][1];b=next[1]
      mix=Math.min(1,Math.max(0,(pos-stops[k][0])/Math.max(1,next[0]-stops[k][0])))
      mix=mix*mix*(3-2*mix)
    }else if(!reduced.matches){
      mix=Math.max(-.5,Math.min(.5,(innerHeight*.5-canvas.getBoundingClientRect().top-height*.5)/innerHeight))
    }
    ctx.clearRect(0,0,width,height)
    const radius=Math.min(105,width*.28), age=(now-started)/1000
    let moving=false
    particles.forEach((p,i)=>{
      const [x,y]=shapes[a][i], [u,v]=shapes[b][i]
      const tx=(x+(u-x)*mix)*width
      const ty=(y+(v-y)*mix)*height+(journey?Math.sin(mix*Math.PI)*8:mix*13)*p.depth
      const dx=tx+p.x-px,dy=ty+p.y-py,dist=Math.hypot(dx,dy),fall=Math.max(0,1-dist/radius)
      const radial=fall*fall*(2.8+speed*.10)*p.depth
      const twist=fall*speed*.10
      const wave=pulse && age<.65 ? 1.6*Math.exp(-((dist-age*200)**2)/220)*(1-age/.65) : 0
      const inv=1/Math.max(1,dist)
      p.vx=(p.vx+((dx*(radial+wave)-dy*twist)*inv-p.x*.08)*dt)*(.77**dt)
      p.vy=(p.vy+((dy*(radial+wave)+dx*twist)*inv-p.y*.08)*dt)*(.77**dt)
      p.x+=p.vx*dt;p.y+=p.vy*dt
      if(Math.abs(p.x)+Math.abs(p.y)+Math.abs(p.vx)+Math.abs(p.vy)<.065 && !fall)p.x=p.y=p.vx=p.vy=0
      moving ||= Math.abs(p.vx)+Math.abs(p.vy)>.02 || (!fall && (p.x!==0 || p.y!==0))
      const size=Math.min(16,Math.max(6,width/52))*(.65+p.depth*.55)
      const glyph=(p.glyph+(fall>.3 && i%9===0?1:0))%glyphs.length
      ctx.globalAlpha=.48+p.depth*.50
      ctx.drawImage(atlas,glyph*tile,p.ink*tile,tile,tile,tx+p.x-size/2,ty+p.y-size/2,size,size)
    })
    speed*=.88
    if(moving || speed>.2 || (pulse && age<.65))schedule()
  }
  function release(){
    px=py=-10000;speed=pulse=0
    if(reduced.matches)particles.forEach(p=>{p.x=p.y=p.vx=p.vy=0})
    schedule()
  }
  function point(e){
    if(!visible || reduced.matches || !fine.matches || e.pointerType==='touch')return
    const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
    if(x<0 || y<0 || x>width || y>height){if(px!==-10000)release();return}
    speed=px===-10000?0:Math.min(48,Math.hypot(x-px,y-py))
    px=x;py=y;started=performance.now();pulse=1;schedule()
  }
  const abort=new AbortController(), options={signal:abort.signal,passive:true}
  window.addEventListener('pointermove',point,options)
  for(const event of ['blur','pointercancel'])window.addEventListener(event,release,options)
  document.documentElement.addEventListener('pointerleave',release,options)
  window.addEventListener('scroll',schedule,options)
  document.addEventListener('visibilitychange',release,options)
  reduced.addEventListener('change',release,options);fine.addEventListener('change',release,options)
  const resize=new ResizeObserver(measure);resize.observe(canvas)
  if(journey)resize.observe(document.body)
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){measure();schedule()}else release()})
  observer.observe(canvas);measure()
  document.fonts.ready.then(()=>{if(alive){inkAtlas();schedule()}})
  return ()=>{alive=false;abort.abort();resize.disconnect();observer.disconnect();cancelAnimationFrame(frame)}
}
function SignalField({variant=0,journey=false}) {
  const ref=useRef(null)
  useEffect(()=>mount(ref.current,variant,journey),[variant,journey])
  return <canvas ref={ref} className="signal-field" data-preset={variant} aria-hidden="true" width="560" height="500" />
}
export default memo(SignalField)
