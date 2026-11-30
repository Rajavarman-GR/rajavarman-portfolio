// Camera and look targets share one coordinate system, in world units.
export const chapters = [
  {
    id: 'identity',
    label: 'Identity',
    eye: [0, 6, 18],
    target: [0, 5, 0],
    fov: 44,
  },
  {
    id: 'descent',
    label: 'Descent',
    eye: [3, 5.6, 9],
    target: [4, 2.3, -2],
    fov: 52,
  },
  {
    id: 'capabilities',
    label: 'Capabilities',
    eye: [1, 1, -9],
    target: [-1, -2, -29],
    fov: 64,
  },
  {
    id: 'infrastructure',
    label: 'Infrastructure',
    eye: [-2, -0.5, -25],
    target: [1, -1, -47],
    fov: 56,
  },
  {
    id: 'evolution',
    label: 'Evolution',
    eye: [2, 1, -48],
    target: [0, 0, -73],
    fov: 48,
  },
  {
    id: 'horizon',
    label: 'Horizon',
    eye: [0, 0.6, -74],
    target: [0, 1, -93],
    fov: 43,
  },
]
