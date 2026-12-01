const tau = 2*Math.PI
const signature = [
  [[.15,.8],[.15,.22],[.32,.22],[.4,.29],[.4,.41],[.32,.5],[.15,.5],[.42,.8]],
  [[.78,.3],[.7,.22],[.55,.22],[.48,.31],[.48,.67],[.56,.79],[.76,.79],[.76,.55],[.64,.55]],
]
function line(points,t) {
  const n=t*(points.length-1), k=Math.min(points.length-2,Math.floor(n))
  return points[k].map((v,i)=>v+(points[k+1][i]-v)*(n-k))
}
export const chapters = [
  ['#identity',0],['#descent',3],['#capabilities',4],['#infrastructure',1],
  ['.portfolio-signature-card:nth-child(2)',2],['#evolution',5],['#horizon',9],
]

// Ordered strands give each glyph the same stable identity across every form.
export function form(preset,index,count) {
  const strands=16, row=index%strands, t=Math.floor(index/strands)/Math.max(1,Math.ceil(count/strands)-1)
  const depth=(row+1)/strands, angle=t*tau, r=.10+.32*depth
  switch(preset) {
    case 1: {
      const side=row%2?1:-1, level=row%4<2?1:-1
      const points=[[.5,.5],[.5+side*.18,.5],[.5+side*.18,.5+level*.24],[.5+side*.36,.5+level*.24]]
      const [x,y]=line(points,t)
      return [x+Math.cos(angle*4)*.012*depth,y+depth*.018]
    }
    case 2:return [.08+.84*t,.14+.70*depth+.045*Math.sin(angle*1.5+depth*4)]
    case 3:return [((index*73)%997)/997,((index*139)%991)/991]
    case 4:return [.5+.37*Math.cos(angle*3+depth*.21),.5+.32*Math.sin(angle*2+depth*.35)]
    case 5:return [.08+.84*t,.48+depth*.025+(Math.cos(angle*4)**16)*.24*(row%2?1:-1)]
    case 6:return [.5+Math.cos(angle)*r*.85,.52+Math.sin(angle)*r+.08*Math.cos(angle*2)]
    case 7:return [.09+.82*t,.48+.29*Math.sin(angle*2+depth*3)*Math.sin(Math.PI*t)]
    case 8:return [.5+.26*Math.cos(row*tau/4)+.11*Math.cos(angle)*(1+depth/2),.5+.25*Math.sin(row*tau/4)+.12*Math.sin(angle)]
    case 9:{const [x,y]=line(signature[row%2],t);return [x,y+depth*.028]}
    case 10:return [.16+.65*t+(row%3)*.014,.15+depth*.68+.03*Math.sin(angle)]
    default:return [.5+Math.cos(angle)*r,.50+Math.sin(angle)*r*.83+.12*Math.sin(2*angle+.8)*depth]
  }
}
