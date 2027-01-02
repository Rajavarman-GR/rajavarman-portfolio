// Both backends consume the same perspective-projected point stream in CSS pixels.
// Each vertex carries its centre, diameter, fogged opacity, tint and streak aspect.
const stride = 7
const vertex = `#version 300 es
in vec4 point;
in vec3 style;
uniform vec2 viewport;
uniform float density;
out float alpha;
out float tint;
out float aspect;
out float angle;
void main() {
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

export function createPointSurface(host, count, invalidate) {
  const canvas = document.createElement('canvas')
  host.replaceChildren(canvas)
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false })
  const data = new Float32Array(count * stride)
  let width = 1, height = 1, density = 1, program, buffer, ctx, viewport, pixelRatio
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
    draw() {
      if (program) {
        if (gl.isContextLost()) return
        gl.viewport(0, 0, canvas.width, canvas.height)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.uniform2f(viewport, width, height)
        gl.uniform1f(pixelRatio, density)
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data)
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
      if (program) { gl.deleteBuffer(buffer); gl.deleteProgram(program) }
      host.replaceChildren()
    },
  }
}
