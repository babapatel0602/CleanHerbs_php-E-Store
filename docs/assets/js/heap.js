// The powder heap on a product page. It shows how much 100, 250 or 500 g really is, next to a teaspoon.
// Everything is measured in centimetres. Loose herb powder weighs about 0.45 g for each ml and piles up at about 34 degrees,
// so 100 g makes a heap 13 cm wide. Drawn by the graphics chip, with no 3D library. It draws only while something changes.

const VERTEX = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0, 1); }`;

const FRAGMENT = `#version 300 es
precision highp float;
out vec4 pixel;
uniform sampler2D noiseMap;
uniform vec2 size;
uniform vec3 eye, aim, field, pigment, ink;
uniform float across, R, pour, clock, spoonX;   // across: how many cm fit in half the picture

const vec3 SUN = vec3(-.596, .681, .426);
const float SLOPE = .67;
vec3 col; float left;
void put(vec3 c, float a) { a = clamp(a, 0., 1.); col += left * a * c; left *= 1. - a; }
float n(vec2 p) { return textureLod(noiseMap, p / 64., 0.).r; }

/* How high the powder is at one place on the table */
float heap(vec2 p) {
  float s = max(R, .6), r = length(p) + (n(p / s * 2.6 + 7.) - .5) * .17 * s, tip = .15 * s;
  float h = SLOPE * (R - sqrt(r * r + tip * tip) + tip * .5), body = smoothstep(0., .3 * s, h);
  return h + (n(p / s * 8. + 20.) - .5) * .075 * s * body + (n(p * 1.9 + 3.) - .5) * .3 * smoothstep(0., .8, h);
}
float stick(vec3 o, vec3 d, vec3 a, vec3 b, float r) {
  vec3 ba = b - a, oa = o - a; float bb = dot(ba, ba), bd = dot(ba, d), bo = dot(ba, oa), od = dot(d, oa), oo = dot(oa, oa);
  float A = bb - bd * bd, B = bb * od - bo * bd, C = bb * oo - bo * bo - r * r * bb, h = B * B - A * C; if (h < 0.) return -1.;
  float t = (-B - sqrt(h)) / A, y = bo + t * bd; if (y > 0. && y < bb) return t;
  vec3 oc = y <= 0. ? oa : o - b; B = dot(d, oc); C = dot(oc, oc) - r * r; h = B * B - C; return h > 0. ? -B - sqrt(h) : -1.;
}
float egg(vec3 o, vec3 d, vec3 r) { vec3 on = o / r, dn = d / r; float a = dot(dn, dn), b = dot(on, dn), h = b * b - a * (dot(on, on) - 1.); return h < 0. ? -1. : (-b - sqrt(h)) / a; }
vec3 room(vec3 d) { // a soft room with a window on the left, for the steel to reflect
  vec3 c = mix(field * .45, field * .85 + .16, smoothstep(-.6, .8, d.y)), w = normalize(vec3(-.75, .55, .4)), u = normalize(cross(vec3(0, 1, 0), w));
  float f = max(dot(d, w), .05); vec2 q = abs(vec2(dot(d, u), dot(d, cross(w, u))) / f);
  return c + 1.1 * smoothstep(.06, -.06, max(q.x - .42, q.y - .5)) + .45 * smoothstep(.3, -.1, length(d - normalize(vec3(.5, .8, -.3))) - .3);
}
vec3 powder(vec3 x, vec3 nn, float fine) {
  vec3 rough = vec3(n(x.xz * fine), n(x.xz * fine + 31.), n(x.xz * fine + 57.)) - .5; nn = normalize(nn + rough * .85);
  float sun = max(dot(nn, SUN), 0.), speck = n(x.xz * fine * 1.6 + 5.);
  return pigment * (.4 + .78 * sun) * (.76 + .5 * speck) + .05 * smoothstep(.72, .9, speck) * sun;
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2. - size) / size.x;
  vec3 f = normalize(aim - eye), s = normalize(cross(f, vec3(0, 1, 0))), up = cross(s, f), o = eye, d = normalize(f * (length(aim - eye) / across) + uv.x * s + uv.y * up);
  col = vec3(0); left = 1.;
  float top = SLOPE * R * 1.02 + .5;

  // the stream that feeds the heap
  if (pour > .01) {
    float t = -dot(o.xz, d.xz) / dot(d.xz, d.xz); vec3 p = o + d * t; float side = dot(p, s), y = p.y - top * .93;
    if (y > 0.) { float wide = .32 + .022 * y, g = smoothstep(.42, .7, n(vec2(side * 15. + 13., p.y * 4.5 + clock * 52.))) * .75 + .3; put(pigment * (.66 + .6 * n(vec2(side * 21., p.y * 8. + clock * 60.))), smoothstep(wide, wide * .25, abs(side)) * g * pour); }
  }

  // the heap: walk along the ray until it meets the powder
  float t = max(0., (top - o.y) / d.y), ground = -o.y / d.y, hit = -1.;
  if (d.y < 0. && R > .05) for (int i = 0; i < 64; i++) { vec3 p = o + d * t; float gap = p.y - heap(p.xz); if (gap < .03) { hit = t; break; } if (t > ground) break; t += gap * .62 + .012; }
  if (hit > ground) hit = -1.;

  // a teaspoon, 14 cm long, with one spoon of powder in it
  vec3 at = vec3(spoonX, .6, 3.6), way = normalize(vec3(.93, .055, .36)), side_ = normalize(cross(way, vec3(0, 1, 0))), high = cross(side_, way);
  mat3 turn = mat3(way, high, side_); vec3 lo = (o - at) * turn, ld = d * turn; float near_ = hit > 0. ? hit : 1e5; int part = 0; float q;
  q = stick(lo, ld, vec3(1.9, .12, 0), vec3(11.4, .5, 0), .3); if (q > 0. && q < near_) { near_ = q; part = 1; }
  q = egg(lo, ld, vec3(2.3, .55, 1.55)); if (q > 0. && q < near_) { near_ = q; part = 2; }
  q = egg(lo - vec3(-.05, .3, 0), ld, vec3(1.75, .75, 1.15)); if (q > 0. && q < near_) { near_ = q; part = 3; }
  if (part > 0) {
    vec3 x = lo + ld * near_, nn;
    if (part == 1) { float along = clamp(x.x, 1.9, 11.4); nn = normalize(x - vec3(along, .12 + (along - 1.9) * .04, 0)); nn = turn * nn; vec3 w = reflect(d, nn); put(mix(field, vec3(1), .3) * (.4 + .32 * w.y) + .2 + .75 * pow(max(dot(w, normalize(vec3(-.75, .55, .4))), 0.), 5.), 1.); }
    else if (part == 2) { nn = turn * normalize(x / vec3(5.29, .3, 2.4)); put(mix(vec3(.17), room(reflect(d, nn)) * vec3(.95, .96, .98), .88), 1.); }
    else { nn = turn * normalize((x - vec3(-.05, .3, 0)) / vec3(3.06, .56, 1.32)); put(powder(x + 40., nn, 7.), 1.); }
  } else if (hit > 0.) {
    vec3 p = o + d * hit; vec2 k = vec2(.16, 0); vec3 nn = normalize(vec3(heap(p.xz - k) - heap(p.xz + k), .32, heap(p.xz - k.yx) - heap(p.xz + k.yx)));
    float foot = smoothstep(0., .9, p.y); put(powder(p, nn, 6.5) * (.72 + .28 * foot), 1.);
  }

  // the table: shadows, and a few grains around the foot
  if (left > .01 && d.y < 0.) {
    vec2 p = (o + d * ground).xz; float r = length(p) / max(R, .6);
    put(pigment * .82, step(.66 + .3 * smoothstep(1., 1.5, r), n(p * 7.5 + 11.)) * smoothstep(1.5, 1.02, r) * smoothstep(.2, 2., R));
    vec2 far = vec2(.78, -.5) * R; float k = clamp(dot(p, far) / max(dot(far, far), .01), 0., 1.), dist = length(p - far * k) - R * (1. - .82 * k);
    float shade = smoothstep(.16 * R + .2, -.2 * R, dist) * .3 + smoothstep(.1 * R + .5, -.3, length(p) - R) * .24;
    vec2 v = p - vec2(spoonX, 3.6) - vec2(.35, -.35), w = vec2(.933, .36); float l = clamp(dot(v, w), 0., 11.4); shade += smoothstep(1.5, .1, length(v - w * l) - (l < 1.9 ? 1.1 : .05)) * .26;
    put(ink, min(shade, .55));
  }
  pixel = vec4(col, 1. - left);
}`;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const colour = (name) => { const hex = document.body.style.getPropertyValue(name).trim(); return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); };
const radius = (grams) => Math.cbrt(grams / .45 * 3 / (Math.PI * .67)); // the heap as a cone

export async function start(box, grams) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), canvas = Object.assign(document.createElement('canvas'), { ariaHidden: 'true' });
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  if (!gl) throw new Error('No 3D on this device');
  const quick = gl.getExtension('KHR_parallel_shader_compile'), program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) { const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader); }
  gl.linkProgram(program);
  while (quick && !gl.getProgramParameter(program, quick.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 30));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(program).map((s) => gl.getShaderInfoLog(s)).join('\n'));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);

  // a small square of noise that repeats without a seam
  const side = 64, dots = new Uint8Array(side * side); let seed = 11; for (let i = 0; i < dots.length; i++) { seed = (seed * 16807) % 2147483647; dots[i] = seed & 255; }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, side, side, 0, gl.RED, gl.UNSIGNED_BYTE, dots);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const where = {}, set = (name, ...v) => { const at = name in where ? where[name] : (where[name] = gl.getUniformLocation(program, name)); gl[`uniform${v.length}f`](at, ...v); };

  let goal = grams, now = calm.matches ? grams : 0, pour = 0, clock = 0, last = 0, seen = false, going = false, look = 0, want = 0, sharp = 2, slow = 0;
  function draw() {
    const w = Math.round(canvas.clientWidth * sharp), h = Math.round(canvas.clientHeight * sharp); if (!w) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    const R = radius(now), spoon = R + 4.6, from = -R, to = spoon + 12; // the whole heap and the whole spoon always fit
    const narrow = w / h < 2 ? 1.04 : 1, half = Math.max(21, (to - from) / 2 + 2.6, (R * .66 + .8) * w / h) * narrow, middle = [(from + to) / 2, .8 + R * .075, 0], a = -.1 + look * .3, far = half * 3.1;
    set('size', w, h); set('across', half); set('aim', ...middle); set('eye', middle[0] + Math.sin(a) * Math.cos(.4) * far, middle[1] + Math.sin(.4) * far, Math.cos(a) * Math.cos(.4) * far);
    set('R', R); set('spoonX', spoon); set('pour', pour); set('clock', clock);
    for (const name of ['field', 'pigment', 'ink']) set(name, ...colour('--' + name));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(time) {
    const dt = clamp((time - last) / 1000, 0, .05), lag = time - last; last = time; clock = (clock + dt) % 60;
    if (calm.matches) { now = goal; look = want; } else { now += (goal - now) * (1 - Math.exp(-3.1 * dt)); look += (want - look) * (1 - Math.exp(-5 * dt)); }
    const growing = goal - now > goal * .012 + .6; pour = clamp(pour + (growing ? 7 : -3.5) * dt); if (Math.abs(goal - now) < .15) now = goal;
    draw();
    if (lag > 28 && ++slow > 8 && sharp > .9) { sharp *= .8; slow = 0; } // a slow device gets a softer picture
    if (seen && (now !== goal || pour > 0 || Math.abs(want - look) > .002)) requestAnimationFrame(frame); else going = false;
  }
  const wake = () => { if (!going && seen) { going = true; last = performance.now(); requestAnimationFrame(frame); } };
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; wake(); }, { threshold: .15 }).observe(box);
  new ResizeObserver(() => { if (!going) draw(); }).observe(box);
  if (matchMedia('(hover: hover)').matches && !calm.matches) { box.addEventListener('pointermove', (event) => { const b = box.getBoundingClientRect(); want = (event.clientX - b.left) / b.width * 2 - 1; wake(); }, { passive: true }); box.addEventListener('pointerleave', () => { want = 0; wake(); }); }
  canvas.addEventListener('webglcontextlost', () => { seen = false; canvas.remove(); box.classList.add('only-words'); });
  box.prepend(canvas); draw();
  return (next) => { goal = next; wake(); };
}
