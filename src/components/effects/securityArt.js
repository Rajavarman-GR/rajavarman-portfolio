const shield = [[0,-74],[62,-48],[52,24],[0,72],[-52,24],[-62,-48],[0,0]]

export function drawSecurityArt(ctx, width, height, phase, time, pointer) {
  const size = Math.min(width, height) / 580
  ctx.save()
  ctx.translate(width * .53, height * .48)
  ctx.scale(size,size)
  ctx.strokeStyle = '#4FC3FF'
  ctx.fillStyle = '#4FC3FF'
  if (phase < .31) {
    for (const band of [-1, 1]) {
      ctx.beginPath()
      for (let i = 0; i < 35; i++) {
        const x = (i - 17) * 25
        const y = band * (150 + 34 * Math.sin(i * 2.7 + time * .22))
        ctx.globalAlpha = Math.hypot(pointer.x - (width * .53 + x * size), pointer.y - (height * .48 + y * size)) < 160 ? .95 : .48
        ctx.fillRect(x, y, 2, 2)
        if (i % 3 === 0) ctx.moveTo(x,y)
        else ctx.lineTo(x,y)
      }
      ctx.stroke()
    }
  } else if (phase >= .87) {
    const build = Math.max(0, Math.min(1,(phase - .87) / .035))
    ctx.globalAlpha = build
    for (let i = 0; i < 6; i++) {
      const [x,y] = shield[i]
      const [nextX,nextY] = shield[(i + 1) % 6]
      ctx.beginPath()
      ctx.moveTo(0,0)
      ctx.lineTo(x,y)
      ctx.lineTo(nextX,nextY)
      ctx.closePath()
      ctx.stroke()
    }
  } else {
    ctx.globalAlpha = .8
    for (let i = 0; i < 14; i++) {
      const angle = i * Math.PI / 7
      ctx.beginPath()
      ctx.arc(0,0,94,angle + time * .13,angle + time * .13 + .23)
      const outerAngle = angle - time * .08
      ctx.moveTo(112 * Math.cos(outerAngle), 112 * Math.sin(outerAngle))
      ctx.arc(0,0,112,outerAngle,outerAngle + .19)
      ctx.stroke()
    }
    ctx.strokeRect(-32,-6,64,49)
    ctx.beginPath()
    const closure = Math.min(1,(phase - .76) / .08)
    ctx.arc(0,-6,23,Math.PI,Math.PI * (1.55 + .45 * closure))
    ctx.stroke()
    for(let i = 0; i < 8; i++) ctx.fillRect(((i * 42 + time * 26) % 336) - 168, 125, 9, 3)
  }
  ctx.restore()
}
