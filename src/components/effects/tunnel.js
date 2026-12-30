export function projectTunnel(point, progress, centerX, centerY, size, position) {
  const angle = point.fx * Math.PI * 2 + progress * 2.2
  const depth = .26 + (((point.fy - progress * 5) % 1 + 1) % 1) * 2.5
  const radius = (.20 + point.phase * .12) * size / depth
  position.x = centerX + Math.cos(angle) * radius
  position.y = centerY + Math.sin(angle) * radius
  return position
}
