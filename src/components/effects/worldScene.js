import * as T from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { sceneQuality } from '../../data/sceneQuality'
import { chapters } from '../../data/cinematicChapters'

gsap.registerPlugin(ScrollTrigger)
const tau = Math.PI * 2
const vector = (values) => new T.Vector3(...values)
const curve = (key) =>
  new T.CatmullRomCurve3(
    chapters.map((c) => vector(c[key])),
    false,
    'catmullrom',
    0.36,
  )

// A directional rim, nested contours and a fine cartographic grid are evaluated
// in object coordinates, so the markings stay attached throughout the descent.
const globeVertex = `
varying vec3 surface;
varying vec3 normalView;
varying vec3 sight;
void main(){
  surface=normalize(position);
  normalView=normalMatrix*normal;
  vec4 view=modelViewMatrix*vec4(position,1.);
  sight=-view.xyz;
  gl_Position=projectionMatrix*view;
}`
const globeFragment = `
varying vec3 surface;
varying vec3 normalView;
varying vec3 sight;
uniform float breakup;
uniform sampler2D atlas;
float hash(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*4375.5453);}

void main(){
 vec3 n=normalize(surface);
 if(breakup>0. && hash(floor(n*98.))<breakup)discard;
 vec2 angles=vec2(atan(n.z,n.x),asin(n.y));
 vec2 packedHeight=texture2D(atlas,angles/vec2(6.2831853,3.14159265)+.5).rg;
 float height=packedHeight.x+packedHeight.y/255.;
 float land=smoothstep(.45,.56,height);
 float contour=1.-smoothstep(.012,.105,abs(fract(height*19.)-.5));
 vec2 uv=angles*vec2(18.,26.);
 vec2 grid=abs(fract(uv)-.5)/max(fwidth(uv),vec2(.003));
 float line=1.-min(1.,min(grid.x,grid.y));
 float light=clamp(dot(normalize(normalView),normalize(vec3(-.55,.78,.4))),0.,1.);
 float rim=pow(1.-clamp(dot(normalize(normalView),normalize(sight)),0.,1.),3.2);
 vec3 col=mix(vec3(.026,.047,.12),vec3(.23,.31,.54),land)*(.42+light*.92);
 col+=vec3(.38,.52,.83)*contour*(.18+light*.45)+vec3(.24,.55,.71)*line*.22;
 col+=vec3(.63,.76,1.)*rim*(.17+light*1.15);
 gl_FragColor=vec4(col,1.);
}`

// Bake the stationary height field once on the GPU. During travel the skin
// samples this small atlas instead of evaluating three octaves per screen pixel.
function createSurfaceAtlas(renderer, width) {
  const atlas = new T.WebGLRenderTarget(width, width / 2, {
    depthBuffer: false,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
    wrapS: T.RepeatWrapping,
  })
  const material = new T.ShaderMaterial({
    vertexShader: `varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 coord;
    float hash(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*4375.5453);}
float noise3(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1)),f.x),f.y),f.z);
}
    void main(){
      vec2 a=(coord-.5)*vec2(6.2831853,3.14159265);
      vec3 n=vec3(cos(a.x)*cos(a.y),sin(a.y),sin(a.x)*cos(a.y));
      float h=noise3(n*4.)*.6+noise3(n*12.)*.27+noise3(n*35.)*.13;
      gl_FragColor=vec4(floor(h*255.)/255.,fract(h*255.),0.,1.);
    }`,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  const bake = () => {
    const previous = renderer.getRenderTarget()
    renderer.setRenderTarget(atlas)
    renderer.render(quad, new T.Camera())
    renderer.setRenderTarget(previous)
  }
  bake()
  return {
    texture: atlas.texture,
    bake,
    dispose() {
      atlas.dispose()
      quad.geometry.dispose()
      material.dispose()
    },
  }
}

function geometry(points) {
  return new T.BufferGeometry().setFromPoints(points)
}
// A single indexed line batch retains per-ring colour and alpha.
function rings(parent, specifications, segments, material) {
  const positions = [],
    colors = [],
    indices = []
  for (const [radius, tint, alpha, tilt = 0] of specifications) {
    const color = new T.Color(tint),
      base = positions.length / 3
    for (let i = 0; i < segments; i++) {
      const angle = (tau * i) / segments,
        y = Math.sin(angle) * radius
      positions.push(
        Math.cos(angle) * radius,
        y * Math.cos(tilt),
        y * Math.sin(tilt),
      )
      colors.push(color.r, color.g, color.b, alpha)
      indices.push(base + i, base + ((i + 1) % segments))
    }
  }
  const batch = new T.BufferGeometry()
  batch.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  batch.setAttribute('color', new T.Float32BufferAttribute(colors, 4))
  batch.setIndex(indices)
  parent.add(new T.LineSegments(batch, material))
}

export function mountWorld(host, root, tier, lowerTier) {
  const preset = sceneQuality[tier]
  const canvas = document.createElement('canvas')
  const mobile = innerWidth < 760
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: tier === 'high' && !mobile,
    powerPreference: 'low-power',
  })
  if (!context) return () => {}
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: tier === 'high' && !mobile,
  })
  host.append(canvas)
  host.dataset.tier = tier
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(44, 1, 0.15, 150)
  scene.fog = new T.FogExp2(0x050914, 0.016)
  let seed = 17
  function rand() {
    seed = (1664525 * seed + 1013904223) >>> 0
    return seed / 4294967296
  }
  const planet = new T.Group()
  planet.position.set(6.6, 5, -1)
  scene.add(planet)
  const atlas = createSurfaceAtlas(renderer, preset.atlas)
  const skin = new T.ShaderMaterial({
    vertexShader: globeVertex,
    fragmentShader: globeFragment,
    uniforms: { breakup: { value: 0 }, atlas: { value: atlas.texture } },
  })
  const body = new T.Mesh(
    new T.SphereGeometry(5.8, preset.sphere, Math.round(preset.sphere * 0.7)),
    skin,
  )
  planet.add(body)
  const atmosphere = new T.Mesh(
    body.geometry,
    new T.ShaderMaterial({
      vertexShader: globeVertex,
      fragmentShader: `varying vec3 normalView;varying vec3 sight;
    void main(){float edge=pow(1.-abs(dot(normalize(normalView),normalize(sight))),5.);
    gl_FragColor=vec4(.48,.67,1.,edge*.45);}`,
      side: T.BackSide,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  atmosphere.scale.setScalar(1.045)
  planet.add(atmosphere)
  const arcs = []
  for (let i = 0; i < 26; i++) {
    const a = rand() * tau,
      b = (rand() - 0.5) * 2.4
    const direction = (t) =>
      new T.Vector3(
        Math.cos(a + t * 0.6) * Math.cos(b + t * 0.2),
        Math.sin(b + t * 0.2),
        Math.sin(a + t * 0.6) * Math.cos(b + t * 0.2),
      ).multiplyScalar(5.86 + 0.18 * Math.sin(t * Math.PI))
    for (let j = 0; j < 16; j++)
      arcs.push(direction(j / 16), direction((j + 1) / 16))
  }
  const surfaceLinks = new T.LineSegments(
    geometry(arcs),
    new T.LineBasicMaterial({
      color: 0x8fdbed,
      transparent: true,
      opacity: 0.7,
    }),
  )
  planet.add(surfaceLinks)
  const orbit = new T.Group()
  orbit.rotation.z = -0.35
  planet.add(orbit)
  const ringMaterial = new T.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
  })
  rings(
    orbit,
    [
      [7.3, 0xa5b9fb, 0.64, 1.19],
      [7.46, 0x668db8, 0.27, 1.19],
      [6.25, 0x73def0, 0.43, -0.91],
    ],
    preset.sphere * 2,
    ringMaterial,
  )
  const stars = Array.from(
    { length: preset.stars },
    () =>
      new T.Vector3(
        (rand() - 0.5) * 135,
        (rand() - 0.25) * 85,
        12 - rand() * 134,
      ),
  )
  scene.add(
    new T.Points(
      geometry(stars),
      new T.PointsMaterial({
        color: 0xc9daff,
        size: 0.07,
        sizeAttenuation: true,
      }),
    ),
  )

  const streakGeometry = geometry(
    stars
      .slice(0, preset.streaks)
      .flatMap((p) => [p, p.clone().add(new T.Vector3(0, 0.05, 0.9))]),
  )
  const streaks = new T.LineSegments(
    streakGeometry,
    new T.LineBasicMaterial({ color: 0x95bbdc, transparent: true, opacity: 0 }),
  )
  scene.add(streaks)

  // One point buffer carries the globe's surface nodes into a research waveform
  // and then into the horizon. Its vertices are reused for every camera sample.
  const count = preset.nodes
  const origins = [],
    field = [],
    research = [],
    end = []
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996,
      y = 1 - (i * 2) / count,
      r = Math.sqrt(1 - y * y)
    origins.push(
      new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(5.85),
    )
    field.push(
      new T.Vector3((rand() - 0.5) * 29, -2.2 + rand() * 3, -12 - rand() * 39),
    )
    research.push(
      new T.Vector3(
        Math.cos(a) * 3.5,
        Math.sin(a) * 2 + 1,
        -54 - (17 * i) / count,
      ),
    )
    end.push(
      new T.Vector3(
        Math.cos(a) * (4 + rand() * 0.14),
        1 + Math.sin(a) * 4,
        -91,
      ),
    )
  }
  const dots = geometry(origins),
    attr = dots.attributes.position
  attr.setUsage(T.DynamicDrawUsage)
  const network = new T.Points(
    dots,
    new T.PointsMaterial({
      color: 0x92edff,
      size: 0.07,
      transparent: true,
      opacity: 0.78,
    }),
  )
  network.frustumCulled = false
  scene.add(network)
  const terrain = new T.PlaneGeometry(
    85,
    105,
    preset.terrain,
    Math.round(preset.terrain * 1.3),
  )
  terrain.rotateX(-Math.PI / 2)
  const vertices = terrain.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i),
      z = vertices.getZ(i)
    const ridge = Math.min(5, Math.abs(x) * 0.24)
    vertices.setY(
      i,
      -4.4 +
        ridge *
          (0.7 +
            Math.sin(z * 0.24 + x * 0.4) * 0.4 +
            Math.cos(x * 0.7 - z * 0.16) * 0.23),
    )
  }
  const ground = new T.LineSegments(
    new T.WireframeGeometry(terrain),
    new T.LineBasicMaterial({
      color: 0x48638f,
      transparent: true,
      opacity: 0.39,
    }),
  )
  terrain.dispose()
  ground.position.z = -41
  scene.add(ground)
  const unit = new T.BoxGeometry(1, 1, 1)
  const towers = new T.InstancedMesh(
    unit,
    new T.MeshBasicMaterial({ color: 0x111d38 }),
    32,
  )
  const edges = new T.EdgesGeometry(unit),
    lines = [],
    dummy = new T.Object3D()
  const routes = []
  for (let i = 0; i < 32; i++) {
    const side = i % 2 ? 1 : -1,
      h = 1 + rand() * 5.5
    dummy.position.set(side * (4 + rand() * 8), -4 + h / 2, -18 - i * 1.15)
    dummy.scale.set(0.6 + rand(), h, 0.8 + rand())
    dummy.updateMatrix()
    towers.setMatrixAt(i, dummy.matrix)
    const v = edges.attributes.position
    for (let j = 0; j < v.count; j++)
      lines.push(
        new T.Vector3().fromBufferAttribute(v, j).applyMatrix4(dummy.matrix),
      )
    const { x, y, z } = dummy.position
    routes.push(
      new T.Vector3(x, y + h / 2, z),
      new T.Vector3(x, y + h / 2, z - 2),
      new T.Vector3(x, y + h / 2, z - 2),
      new T.Vector3(side * 2, -3, z - 2),
    )
  }
  edges.dispose()
  const infrastructure = new T.Group()
  scene.add(infrastructure)
  infrastructure.add(
    towers,
    new T.LineSegments(
      geometry(lines),
      new T.LineBasicMaterial({ color: 0x697baf }),
    ),
    new T.LineSegments(
      geometry(routes),
      new T.LineBasicMaterial({ color: 0x57d6de }),
    ),
  )
  const gate = new T.Group()
  gate.position.set(0, 1, -91)
  scene.add(gate)
  rings(
    gate,
    [
      [4, 0xb8c6ff, 0.96],
      [4.15, 0x66dce3, 0.53],
      [4.7, 0x526b98, 0.44],
    ],
    preset.sphere * 2,
    ringMaterial,
  )
  const road = []
  for (let i = 0; i < 38; i++) {
    const a = (i * tau) / 38
    road.push(
      new T.Vector3(Math.cos(a) * 21, Math.sin(a) * 12, -70),
      new T.Vector3(Math.cos(a) * 4, Math.sin(a) * 4 + 1, -91),
    )
  }
  const beams = new T.Group()
  scene.add(beams)
  beams.add(
    new T.LineSegments(
      geometry(road),
      new T.LineBasicMaterial({
        color: 0x547c97,
        transparent: true,
        opacity: 0.42,
      }),
    ),
  )

  const eyes = curve('eye'),
    targets = curve('target'),
    look = new T.Vector3(),
    point = new T.Vector3(),
    projected = new T.Vector3()
  const pointer = new T.Vector2(9, 9),
    offset = new T.Vector2(),
    projectedGlobe = new T.Vector3()
  const sample = { chapter: 0 }
  let quality = Math.min(devicePixelRatio, preset.dpr),
    slowFrames = 0,
    samples = 0,
    elapsedWindow = 0
  let tick = 0,
    visible = true,
    lost = false,
    last = 0,
    frame = 0,
    dirty = true,
    orbitAngle = 0
  function render(now) {
    frame = 0
    if (lost || document.hidden || !visible) return
    const q = sample.chapter,
      p = q / (chapters.length - 1)
    const ambient = q < 1.8 && !mobile
    if (ambient || dirty) {
      const delta = now - last
      // Count consecutive rendering samples only. Idle gaps and hidden-tab
      // wakeups are not evidence of GPU pressure.
      if (delta > 0 && delta < 180) {
        samples++
        elapsedWindow += delta
        if (samples >= 48) {
          const average = elapsedWindow / samples
          slowFrames = average > 30 ? slowFrames + 1 : 0
          if (slowFrames) {
            const next = Math.max(0.65, quality * 0.82)
            if (quality - next > 0.02) {
              quality = next
              renderer.setPixelRatio(quality)
            } else if (slowFrames >= 2 && tier !== 'performance') {
              lowerTier()
              slowFrames = 0
            }
          }
          samples = 0
          elapsedWindow = 0
        }
      } else {
        samples = 0
        elapsedWindow = 0
        slowFrames = 0
      }
      const elapsed = Math.min(50, delta) * 0.001
      last = now
      if (ambient) orbitAngle += elapsed * 0.038
      eyes.getPoint(p, camera.position)
      targets.getPoint(p, look)
      projectedGlobe.copy(planet.position).project(camera)
      const nearby =
        Math.hypot(pointer.x - projectedGlobe.x, pointer.y - projectedGlobe.y) <
        1.1
      offset.lerp(nearby && !mobile ? pointer : zero, 0.09)
      if (mobile) {
        camera.position.x *= 0.65
        look.x *= 0.65
      }
      camera.position.x += offset.x * 0.27
      camera.position.y += offset.y * 0.13
      const i = Math.min(4, Math.floor(q))
      camera.fov = T.MathUtils.lerp(chapters[i].fov, chapters[i + 1].fov, q - i)
      camera.aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight)
      camera.updateProjectionMatrix()
      camera.lookAt(look)
      camera.updateMatrixWorld()
      planet.position.x = mobile ? 2.95 : 6.6
      planet.rotation.y = orbitAngle + 0.14 * q + offset.x * 0.06
      orbit.rotation.z = -0.35 + q * 0.13 + offset.x * 0.02
      streaks.material.opacity =
        0.52 *
        T.MathUtils.smoothstep(q, 0.3, 1.1) *
        (1 - T.MathUtils.smoothstep(q, 1.15, 1.95))
      streaks.visible = streaks.material.opacity > 0.01
      planet.visible = q < 2.12
      body.visible = q < 2.05
      skin.uniforms.breakup.value = T.MathUtils.smoothstep(q, 1.12, 2.05)
      const landing = T.MathUtils.smoothstep(q, 0.85, 1.95)
      ground.visible = landing > 0 && q < 5
      ground.material.opacity =
        0.39 * landing * (1 - T.MathUtils.smoothstep(q, 4, 5))
      gate.visible = q > 2
      beams.visible = q > 3.55
      atmosphere.visible =
        tier !== 'performance' && q < (tier === 'high' ? 1.5 : 1.2)
      const emergence = T.MathUtils.smoothstep(q, 1.36, 2.18)
      infrastructure.scale.y = Math.max(0.001, emergence)
      infrastructure.position.y = -4 * (1 - emergence)
      infrastructure.visible = emergence > 0.001 && q < 4.8
      const scatter = T.MathUtils.smoothstep(q, 1, 2.12)
      const signal = T.MathUtils.smoothstep(q, 3.15, 4.25)
      const horizon = T.MathUtils.smoothstep(q, 4.25, 5)
      const sin = Math.sin(planet.rotation.y),
        cos = Math.cos(planet.rotation.y)
      surfaceLinks.material.opacity = 0.7 * (1 - skin.uniforms.breakup.value)
      for (let j = 0; j < count; j++) {
        const origin = origins[j]
        point
          .set(
            origin.x * cos + origin.z * sin,
            origin.y,
            origin.z * cos - origin.x * sin,
          )
          .add(planet.position)
        if (nearby && !mobile && q < 1.3) {
          projected.copy(point).project(camera)
          const distance = Math.hypot(
            projected.x - pointer.x,
            projected.y - pointer.y,
          )
          if (distance < 0.2) {
            point.x += (projected.x - pointer.x) * 2
            point.y += (projected.y - pointer.y) * 2
            point.z += (0.2 - distance) * 2
          }
        }
        point.lerp(field[j], scatter)
        point.lerp(research[j], signal)
        point.lerp(end[j], horizon)
        attr.setXYZ(j, point.x, point.y, point.z)
      }
      attr.needsUpdate = true
      renderer.render(scene, camera)

      dirty = false
      if (host.dataset.ready !== 'true') host.dataset.ready = 'true'
      if (host.dataset.camera !== q.toFixed(3))
        host.dataset.camera = q.toFixed(3)
    }
    if (ambient) frame = requestAnimationFrame(render)
  }
  const zero = new T.Vector2()
  function invalidate() {
    dirty = true
    if (!frame && !lost && visible && !document.hidden)
      frame = requestAnimationFrame(render)
  }
  function resize() {
    renderer.setPixelRatio(quality)
    renderer.setSize(innerWidth, innerHeight, false)
    invalidate()
  }
  function move(e) {
    pointer.set(
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.clientY / innerHeight) * 2,
    )
    invalidate()
  }
  function leave() {
    pointer.set(9, 9)
    invalidate()
  }
  function visibility() {
    if (document.hidden) {
      cancelAnimationFrame(frame)
      frame = 0
    } else invalidate()
  }
  function loss(e) {
    e.preventDefault()
    lost = true
    host.dataset.ready = 'false'
    cancelAnimationFrame(frame)
    frame = 0
  }
  function restore() {
    atlas.bake()
    lost = false
    resize()
  }
  let stops = []
  function measureStops() {
    stops = chapters.map(
      (c) =>
        root.querySelector('#' + c.id).getBoundingClientRect().top +
        scrollY -
        innerHeight * 0.14,
    )
    stops[0] = 0
  }
  measureStops()
  // One scrub owns the camera. Resampling measured chapter distances keeps
  // jump links and reverse scrolling deterministic across long and short chapters.
  const journey = { distance: 0 }
  const scrub = gsap.to(journey, {
    distance: 1,
    ease: 'none',
    scrollTrigger: {
      start: 0,
      end: () => Math.max(1, stops.at(-1)),
      scrub: true,
      onRefreshInit: () => {
        if (root.isConnected) measureStops()
      },
    },
    onUpdate: () => {
      const distance = journey.distance * stops.at(-1)
      let index = 0
      while (index < stops.length - 2 && distance > stops[index + 1]) index++
      sample.chapter =
        index +
        T.MathUtils.clamp(
          (distance - stops[index]) /
            Math.max(1, stops[index + 1] - stops[index]),
          0,
          1,
        )
      invalidate()
    },
  })
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    invalidate()
  })
  observer.observe(root)
  const sizeObserver = new ResizeObserver(() => {
    cancelAnimationFrame(tick)
    tick = requestAnimationFrame(() => ScrollTrigger.refresh())
  })
  sizeObserver.observe(root)
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', move, { passive: true })
  document.addEventListener('pointerleave', leave)
  document.addEventListener('visibilitychange', visibility)
  canvas.addEventListener('webglcontextlost', loss)
  canvas.addEventListener('webglcontextrestored', restore)
  resize()
  return () => {
    lost = true
    observer.disconnect()
    sizeObserver.disconnect()
    cancelAnimationFrame(tick)
    cancelAnimationFrame(frame)
    scrub.scrollTrigger.kill()
    scrub.kill()
    document.removeEventListener('visibilitychange', visibility)
    window.removeEventListener('resize', resize)
    window.removeEventListener('pointermove', move)
    document.removeEventListener('pointerleave', leave)
    canvas.removeEventListener('webglcontextlost', loss)
    canvas.removeEventListener('webglcontextrestored', restore)
    scene.traverse((o) => {
      o.geometry?.dispose()
      o.material?.dispose()
      if (o.isInstancedMesh) o.dispose()
    })
    atlas.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  }
}
