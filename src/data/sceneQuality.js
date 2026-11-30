export const sceneQuality = {
  high: {
    nodes: 520,
    stars: 950,
    sphere: 80,
    terrain: 64,
    atlas: 768,
    streaks: 150,
    dpr: 1.5,
  },
  balanced: {
    nodes: 280,
    stars: 560,
    sphere: 52,
    terrain: 44,
    atlas: 512,
    streaks: 72,
    dpr: 1.15,
  },
  performance: {
    nodes: 124,
    stars: 240,
    sphere: 32,
    terrain: 26,
    atlas: 256,
    streaks: 24,
    dpr: 0.8,
  },
}

export function initialTier() {
  if (
    navigator.connection?.saveData ||
    navigator.hardwareConcurrency <= 4 ||
    navigator.deviceMemory <= 2
  )
    return 'performance'
  if (
    innerWidth < 760 ||
    navigator.deviceMemory <= 4 ||
    navigator.hardwareConcurrency <= 8
  )
    return 'balanced'
  return 'high'
}
