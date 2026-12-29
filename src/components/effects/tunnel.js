export function projectTunnel(point, progress, time, width, height) {
  const angle = point.fx * Math.PI * 2 + progress * 2.2
  const depth = .26 + ((point.fy - progress * 2.4 + 3) % 1) * 2.5
  const radius = (.20 + point.phase * .12) * Math.min(width, height) / depth
  return {
    x: width * .52 + Math.sin(time * .21) * width * .025 + Math.cos(angle) * radius,
    y: height * .47 + Math.cos(time * .17) * height * .022 + Math.sin(angle) * radius,
    depth,
  }
}
