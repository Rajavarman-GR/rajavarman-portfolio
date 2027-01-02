// Both backends consume the same perspective-projected point stream in CSS pixels.
// Each vertex carries its centre, diameter, fogged opacity, tint and streak aspect.
const stride = 7
const vertex = `#version 300 es
in vec4 point;
in vec3 style;
in float particleTint;
in vec4 seedData;
in vec4 targets;
in vec4 flowData;
in vec2 metadata;
uniform bool tunnelPass;
uniform vec4 motion; // progress, tube travel, breathing scale, foreground opacity
uniform vec2 viewport;
uniform float density;
out float alpha;
out float tint;
out float aspect;
out float angle;
void main() {
  if (tunnelPass) {
    float p = motion.x, f = fract(p), seed = seedData.x;
    float blend = smoothstep(.16 * seed, 1., f);
    bool entering = p < 6., wall = metadata.y > .5;
    vec3 pos = entering ? vec3(targets.xy * (1.-blend),0.) : vec3(targets.zw,flowData.w) * blend;
    float flow = flowData.x + p;
    pos += 4.*blend*(1.-blend)*vec3(.28*sin(flow*3.+flowData.y), .31*cos(flow*2.-flowData.z), .89*sin(flow*2.+metadata.x));
    if (!entering) pos.y -= seedData.w * .44 * blend * (1.-smoothstep(.65,1.,f));
    float z = -11. + 14.*fract(seedData.z + motion.y);
    float a = seedData.y + z*.25 + .23*sin(z*.67+seedData.y);
    float r = 1.55 + .18*sin(3.*a+z) + seed*.17;
    vec3 tube = vec3(cos(a)*r+.34*sin(z*.51),sin(a)*r+.28*cos(z*.58),z);
    float proximity = 1.-abs(p-6.);
    float weight = wall ? 1. : smoothstep(0.,1.,proximity);
    pos = mix(pos,tube,weight);
    aspect = 1.+weight*max(0.,pos.z+.8)*1.45;
    angle = atan(pos.y,pos.x);
    float depth = 4./max(1.,4.-pos.z);
    gl_Position = vec4(pos.xy*motion.z*depth/viewport*vec2(2.,-2.),0.,1.);
    gl_PointSize = max(1.,(1.45+seed*1.25)*depth*(viewport.x<650.?.76:1.))*density*aspect;
    alpha = min(1.,(wall ? .22+.14*seed+.30*proximity : .56+.44*seed)*min(1.2,depth)*motion.w);
    tint = particleTint;
    return;
  }
  gl_Position = vec4(point.xy / viewport * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  gl_PointSize = point.z * density * style.y;
  alpha = point.w;
  tint = style.x;
  aspect = style.y;
  angle = style.z;
}`
const fragment = `#version 300 es
precision mediump float;
in float alpha;
in float tint;
in float aspect;
in float angle;
out vec4 colour;
void main() {
  vec2 d = 2. * (gl_PointCoord - .5);
  vec2 axis = vec2(cos(angle), sin(angle));
  vec2 uv = vec2(dot(d,axis), dot(d,vec2(-axis.y,axis.x)) * aspect);
  float grain = 1. - smoothstep(.48, 1., length(uv));
  vec3 ink = mix(vec3(.73,.87,.89), vec3(.88,.67,.42), max(tint,0.));
  colour = vec4(mix(ink, vec3(79.,195.,255.) / 255., max(-tint,0.)), grain * alpha);
}`

function createProgram(gl) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program
  gl.deleteProgram(program)
  return null
}

export function createPointSurface(host, points, invalidate) {
  const count = points.length
  const canvas = document.createElement('canvas')
  host.replaceChildren(canvas)
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false })
  const data = new Float32Array(count * stride)
  let width = 1, height = 1, density = 1, program, buffer, ctx, viewport, pixelRatio
  let seeds, tunnelPass, motion
  let activeCanvas = canvas
  function setup() {
    program = gl && createProgram(gl)
    if (program) {
      gl.useProgram(program)
      buffer = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW)
      for (const [name, size, offset] of [['point', 4, 0], ['style', 3, 4]]) {
        const loc = gl.getAttribLocation(program, name)
        gl.enableVertexAttribArray(loc)
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride * 4, offset * 4)
      }
      // Static particle identities and both endpoints travel to the GPU once.
      seeds = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, seeds)
      const packed = new Float32Array(count * 15)
      points.forEach((q,i) => packed.set([q.seed,q.angle,q.along,i%4-1.5,
        ...q.shapes[2].slice(0,2), ...q.shapes[4].slice(0,2),
        .9*q.target[0]+.6*q.target[1],q.z,q.x,q.shapes[4][2],q.y,Number(Boolean(q.wall)),q.tint],i*15))
      gl.bufferData(gl.ARRAY_BUFFER, packed, gl.STATIC_DRAW)
      for (const [name,size,offset] of [['seedData',4,0],['targets',4,4],['flowData',4,8],['metadata',2,12],['particleTint',1,14]]) {
        const loc = gl.getAttribLocation(program,name)
        gl.enableVertexAttribArray(loc)
        gl.vertexAttribPointer(loc,size,gl.FLOAT,false,60,offset*4)
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      tunnelPass = gl.getUniformLocation(program,'tunnelPass')
      motion = gl.getUniformLocation(program,'motion')
      viewport = gl.getUniformLocation(program, 'viewport')
      pixelRatio = gl.getUniformLocation(program, 'density')
      gl.enable(gl.BLEND)
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    } else {
      activeCanvas = document.createElement('canvas')
      host.replaceChildren(activeCanvas)
      ctx = activeCanvas.getContext('2d')
    }
    host.dataset.renderer = program ? 'webgl2' : 'canvas2d'
  }
  function resize(w, h) {
    width = w
    height = h
    density = Math.min(devicePixelRatio || 1, 1.5)
    activeCanvas.width = Math.round(w * density)
    activeCanvas.height = Math.round(h * density)
  }
  function restore() {
    setup()
    resize(width, height)
    invalidate()
  }
  const lose = event => event.preventDefault()
  canvas.addEventListener('webglcontextlost', lose)
  canvas.addEventListener('webglcontextrestored', restore)
  setup()
  return {
    data, resize,
    draw(tunnel) {
      if (program) {
        if (gl.isContextLost()) return
        gl.viewport(0, 0, canvas.width, canvas.height)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.uniform2f(viewport, width, height)
        gl.uniform1f(pixelRatio, density)
        gl.uniform1i(tunnelPass, tunnel ? 1 : 0)
        if (tunnel) gl.uniform4fv(motion, tunnel)
        else gl.bufferSubData(gl.ARRAY_BUFFER, 0, data)
        gl.drawArrays(gl.POINTS, 0, count)
      } else {
        ctx.setTransform(density, 0, 0, density, 0, 0)
        ctx.clearRect(0, 0, width, height)
        for (let i = 0; i < data.length; i += stride) {
          const x = data[i], y = data[i + 1], size = data[i + 2]
          const opacity = data[i + 3], tint = data[i + 4], aspect = data[i + 5]
          ctx.fillStyle = tint < -.5 ? '#4fc3ff' : tint > .5 ? '#e0ab6b' : '#badede'
          ctx.globalAlpha = opacity
          if (aspect > 1.2) {
            const angle = data[i + 6], cos = Math.cos(angle) * density, sin = Math.sin(angle) * density
            ctx.setTransform(cos, sin, -sin, cos, x * density, y * density)
            ctx.fillRect(-size * aspect / 2, -size / 2, size * aspect, size)
            ctx.setTransform(density, 0, 0, density, 0, 0)
          } else ctx.fillRect(x - size / 2, y - size / 2, size, size)
        }
      }
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', lose)
      canvas.removeEventListener('webglcontextrestored', restore)
      if (program) { gl.deleteBuffer(seeds); gl.deleteBuffer(buffer); gl.deleteProgram(program) }
      host.replaceChildren()
    },
  }
}
