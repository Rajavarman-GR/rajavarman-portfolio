import { useEffect, useRef } from 'react'

// Every chapter uses the same ordered glyphs so a scroll reversal retraces each path.
function position(chapter, i) {
  const t = i / 180, a = t * Math.PI * 2, band = i % 6
  switch (chapter) {
    case 0: return [.5 + .37*Math.cos(a), .50 + .28*Math.sin(a*3)]
    case 1: return [((i*73)%181)/181, ((i*31)%181)/181]
    case 2: return [.5+.4*Math.cos(a*3), .5+.34*Math.sin(a*2)]
    case 3: return [.1+.8*t, .24+Math.floor(t*4)%2*.42+band*.025]
    case 4: return [.08+.84*t, .15+band*.13+Math.sin(a*4)*.045]
    case 5: return [.08+.84*t, .5+(i%15===0?.3:band*.014)]
    default: return [.08+.84*t,.52+.22*Math.sin(a*3)*(1-t)-.19*t]
  }
}
const forms = Array.from({length:7},(_,c)=>Array.from({length:180},(_,i)=>position(c,i)))
export default function ChapterSignal() {
  const ref = useRef(null)
  useEffect(()=>{
    const canvas=ref.current, context=canvas.getContext('2d')
    if (!context) return
    const nodes=['identity','descent','capabilities','infrastructure','demo-network-packet-sniffer','evolution','horizon'].map(id=>document.getElementById(id))
    nodes[4]=document.querySelectorAll('.portfolio-signature-card')[1]
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    let frame=0
    function draw(){
      frame=0
      const stops=nodes.map(n=>n?.getBoundingClientRect().top ?? Infinity)
      const line=innerHeight*.4
      let c=0
      while(c<5 && stops[c+1]<line)c++
      const p=media.matches?0:Math.max(0,Math.min(1,(line-stops[c])/(stops[c+1]-stops[c]||1)))
      context.clearRect(0,0,320,120)
      context.font='9px monospace'
      forms[c].forEach(([x,y],i)=>{
        const [u,v]=forms[c+1][i]
        context.fillStyle=i%4?'#a8c6a0':'#dccda0'
        context.fillText('.:+*'[i%4],(x+(u-x)*p)*304,(y+(v-y)*p)*110+8)
      })
    }
    function update(){if(!frame)frame=requestAnimationFrame(draw)}
    draw()
    window.addEventListener('scroll',update,{passive:true})
    window.addEventListener('resize',update)
    media.addEventListener('change',update)
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',update);window.removeEventListener('resize',update);media.removeEventListener('change',update)}
  },[])
  return <div className="archive-environment" aria-hidden="true"><canvas ref={ref} width="320" height="120"/></div>
}
