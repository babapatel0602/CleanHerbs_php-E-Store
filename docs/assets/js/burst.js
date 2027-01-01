// The powder burst at the top of the home page. Thousands of grains, drawn by the graphics chip, with no 3D library.
// app.js loads this file after the pouch picture is ready. Without it the page is the same, only still.
// A grain keeps no memory: its place is worked out from the time alone, so the processor has almost nothing to do.

/* Where things are in each pouch photo, as a share of its width and height.
   bag: middle, top, bottom, half width at the top, half width at the bottom   heap: middle, tip, foot, half width */
const PHOTOS = {
  moringa: { bag: [.4995, .166, .85, .234, .204], heap: [.655, .79, .912, .115] },
  hibiscus: { bag: [.5, .166, .852, .222, .197], heap: [.645, .811, .908, .11] },
  amla: { bag: [.4995, .154, .855, .22, .194], heap: [.647, .793, .905, .115] },
  ashwagandha: { bag: [.5, .161, .852, .235, .208], heap: [.657, .792, .905, .115] },
  turmeric: { bag: [.5, .166, .85, .235, .207], heap: [.678, .788, .912, .115] },
  neem: { bag: [.5, .166, .85, .235, .204], heap: [.659, .796, .908, .115] },
};
const OTHER = { bag: [.5, .5, .5, 0, 0], heap: [.5, .86, .9, .2] }; // a picture added later: nothing to hide behind

const VERTEX = `#version 300 es
precision highp float;
in vec4 a, b;                       // eight random numbers for each grain
uniform vec2 size, finger, wind;
uniform vec3 photo, pigment;        // photo: left, top and width on the canvas
uniform float T, drift, fall, line, dot_, clouds, luck, bag[5];
uniform vec4 heap;
uniform float trailing, now, when[36]; uniform vec4 trail[36]; // powder that follows the mouse: place and speed
out vec4 tint; out vec2 seed; flat out float behind, soft;

float h(float n) { return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
vec3 shade() { return mix(pigment * (.62 + .62 * a.w), vec3(1), .22 * b.x * b.x); }

void follow() { // each grain belongs to one of the last 36 places the mouse has been
  int k = gl_VertexID % 36; float age = now - when[k] - a.w * .12; bool cloud = gl_VertexID < 144;
  float slow = 1. - exp(-3.4 * age), g = a.x * 6.2832, r = pow(a.y, .7);
  vec2 at = trail[k].xy + vec2(cos(g), sin(g)) * r * (.008 + (cloud ? .045 : .075) * slow) + trail[k].zw * slow * (.25 + .9 * b.z) + vec2(sin(age * 3. + b.y * 20.) * .006, .055 * age * age * (.3 + a.z));
  vec2 px = photo.xy + at * photo.z; gl_Position = age < 0. || age > 2. ? vec4(9., 9., 9., 1.) : vec4(px / size * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  behind = 0.; soft = cloud ? 1. : 0.; seed = b.xy * 40.; float fade = pow(max(0., 1. - age / 2.), 1.3);
  if (cloud) { gl_PointSize = (.05 + .13 * slow * (.5 + b.x)) * photo.z; tint = vec4(mix(shade(), pigment, .5), .34 * fade * fade); }
  else { gl_PointSize = max(1.3, (1.1 + 2.2 * pow(b.z, 5.)) * dot_); tint = vec4(shade(), .95 * fade); }
}

void main() {
  if (trailing > .5) { follow(); return; }
  bool cloud = float(gl_VertexID) < clouds;
  float foot = bag[2] - .016;

  // 1. The burst: twelve plumes shoot up from behind the pouch, then slow down in the air
  float jet = floor(a.x * 12.), turn = (h(jet * 7.1 + luck) * 2. - 1.) * 1.7;
  vec3 way = vec3(sin(turn) * 1.1, cos(turn) * .9 + .2, (h(jet * 3.7 + luck) * 2. - 1.) * .8) + (b.xyz - .5) * vec3(.6, .5, .8) * (cloud ? .7 : 1.);
  float t = max(T - b.w * b.w * .42, 0.), slow = 1. - exp(-4.4 * t), reach = .16 + .28 * h(jet * 5.3 + luck) + .8 * a.y * a.y;
  vec3 p = vec3((a.z - .5) * .26, .1 + .12 * a.w, -.13) + way * reach * slow * (cloud ? .8 : 1.);
  p.y -= .085 * t * t * (.35 + a.w);
  p += (sin(p.yzx * vec3(9., 8., 10.) + vec3(jet, jet * 2., luck) + t * 1.2) * .04 + sin(p.zxy * 23. + a.w * 1.6 + t * 1.9) * .015) * slow * (1. + t * .6);

  // 2. The swirl: three ribbons wind down around the pouch, in front of it and behind it
  float strand = floor(b.x * 3.), down = smoothstep(.75, 3.5, T - a.w * .75), high = mix(.8, .02, down) + (b.y - .5) * .1;
  float round_ = strand * 2.0944 + high * 7.5 + T * 2.5 + (b.z - .5) * .75, wide = .325 + .06 * sin(high * 9. + strand * 2.) + (a.y - .5) * .1;
  p = mix(p, vec3(cos(round_) * wide, high, sin(round_) * wide), smoothstep(.7, 1.85, T - a.z * .45));

  // 3. Rest: most grains join the heap in the photo, some stay on the table, a few keep floating
  float role = h(a.x * 91.7 + b.y * 17.3), rest = smoothstep(0., 1., (T - 2.05 - a.w * 1.35) / .95), stay = 1.;
  vec2 land; float z = p.z;
  if (role < .5) {
    float r = sqrt(a.y), g = a.z * 6.2832; land = vec2(heap.x + cos(g) * r * heap.w, heap.z - .012 - (1. - r) * (heap.z - heap.y) + sin(g) * r * .018);
    stay = 1. - smoothstep(.86, 1., rest) * .8; z = mix(z, .3, rest);
  } else if (role < .82) {
    float side = (a.y - .5) * (.3 + a.z * a.z * .95), deep = (b.y + b.z + b.x - 1.5) * (.11 - abs(side) * .07); land = vec2(mix(bag[0], heap.x, .62) + side, foot + .045 + deep); z = mix(z, deep + .03, rest);
  } else {
    float g = a.z * 6.2832 + drift * (.1 + .12 * b.z), r = .3 + .34 * b.x; vec3 q = vec3(cos(g) * r * 1.25, .04 + .8 * a.y + .025 * sin(drift * .6 + b.y * 30.), sin(g) * r);
    float near_ = 1. / (1. - q.z * .4); land = vec2(bag[0] + q.x * near_, foot - q.y * near_ + q.z * .12); z = mix(z, q.z, rest); stay = .85;
  }
  float near_ = 1. / (1. - clamp(p.z, -1., 1.) * .4);
  vec2 at = mix(vec2(bag[0] + p.x * near_, foot - p.y * near_ + p.z * .12), land, rest);
  at.y = min(at.y, foot + .14 + .02 * b.x);

  // 4. A finger or mouse blows the grains away. They come back when it is gone.
  vec2 off = at - finger; float push = exp(-dot(off, off) / .011) * (role < .5 ? .35 * rest + (1. - rest) : 1.);
  at += (wind * (.5 + b.x) + normalize(off + 1e-4) * length(wind) * .55 + vec2(0., -length(wind) * .35 * b.y)) * push;

  // 5. Scrolling down pours the powder out of the picture and onto the colour card below
  vec2 px = photo.xy + at * photo.z; float q = clamp((fall - a.w * .42) / .58, 0., 1.), go = h(a.y * 37.1 + b.z * 53.9);
  float ridge = .35 + .65 * abs(sin(go * 9. + 1.) * sin(go * 23.));
  px = vec2(mix(px.x, go * size.x, 1. - (1. - q) * (1. - q)), mix(px.y, line - b.y * b.y * 7. * dot_ * ridge, q * q));
  stay = mix(stay, 1., smoothstep(0., .08, q)) * (h(a.z * 71.3) > .5 ? 1. - smoothstep(.9, 1., q) : 1.);

  gl_Position = vec4(px / size * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  behind = z < 0. && q < .05 ? 1. : 0.; soft = cloud ? 1. : 0.; seed = b.xy * 40.;
  float born = smoothstep(0., .03, t);
  vec3 c = shade() * (z < 0. ? .9 : 1.04);
  if (cloud) { gl_PointSize = (.07 + .3 * slow * (.5 + b.x)) * photo.z; tint = vec4(mix(c, pigment, .5), .5 * born * exp(-1.55 * t) * (1. - q)); if (tint.a < .004) gl_Position = vec4(9., 9., 9., 1.); }
  else { gl_PointSize = max(1.3, (1.05 + 2.3 * pow(b.z, 5.)) * near_ * dot_ * clamp(photo.z / dot_ / 760., .72, 1.25)); tint = vec4(c, born * stay * .95); }
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec4 tint; in vec2 seed; flat in float behind, soft; out vec4 pixel;
uniform vec2 size; uniform vec3 photo; uniform float bag[5];
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
void main() {
  vec2 c = gl_PointCoord * 2. - 1.; float r = length(c), alpha = tint.a; vec3 k = tint.rgb;
  if (soft > .5) { vec2 p = c * 2.6 + seed; float w = n(p) * .5 + n(p * 2.1) * .3 + n(p * 4.3) * .2; alpha *= smoothstep(1., .1, r + (w - .5) * .7) * (.35 + w); k *= .88 + .3 * w - .1 * c.y; }
  else { alpha *= smoothstep(1., .5, r); k *= 1. - .22 * (c.y + c.x * .5); }
  if (behind > .5) { // hidden by the pouch
    vec2 at = (vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) - photo.xy) / photo.z; float y = (at.y - bag[1]) / max(bag[2] - bag[1], 1e-4);
    float edge = mix(bag[3], bag[4], y) - .022 * smoothstep(.035, 0., y) - abs(at.x - bag[0]) - .002, inside = min(edge, min(at.y - bag[1], bag[2] - at.y));
    alpha *= smoothstep(.0015, -.0015, inside);
  }
  alpha *= smoothstep(0., .13, (size.y - gl_FragCoord.y) / photo.z); // no hard edge under the menu
  if (alpha < .003) discard;
  pixel = vec4(k * alpha, alpha);
}`;

const LENGTH = 5.2; // seconds until every grain is at rest

export async function start(hero, next) {
  const image = hero.querySelector('[data-hero-image]'), home = hero.parentElement, small = innerWidth < 821;
  const canvas = Object.assign(document.createElement('canvas'), { className: 'burst', ariaHidden: 'true' });
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  if (!gl) throw new Error('No powder on this device');
  const quick = gl.getExtension('KHR_parallel_shader_compile'), program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) { const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader); }
  gl.linkProgram(program);
  while (quick && !gl.getProgramParameter(program, quick.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 30));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(program).map((s) => gl.getShaderInfoLog(s)).join('\n'));
  gl.useProgram(program); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let count = small ? 9000 : 20000; const clouds = small ? 70 : 130, random = new Float32Array(count * 8);
  for (let i = 0; i < random.length; i++) random[i] = Math.random();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, random, gl.STATIC_DRAW);
  ['a', 'b'].forEach((name, i) => { const at = gl.getAttribLocation(program, name); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 32, i * 16); });
  const where = {}, at = (name) => name in where ? where[name] : (where[name] = gl.getUniformLocation(program, name));
  const set = (name, ...v) => gl[`uniform${v.length}f`](at(name), ...v);

  const sharp = Math.min(devicePixelRatio, small ? 2 : 1.75);
  let poured = 0, photo = [0, 0, 1], line = 0, T = LENGTH, drift = 0, last = 0, seen = false, going = false, busy = 0, slow = 0, finger = [9, 9], wind = [0, 0], before = null;
  const when = new Float32Array(36).fill(-9), trail = new Float32Array(144); let clock = 0, puffed = -9, slot = 0;
  const puff = (x, y, vx, vy) => { when[slot] = puffed = clock; trail.set([x, y, vx, vy], slot * 4); slot = (slot + 1) % 36; };

  function measure() { // how the browser has cropped the photo
    let box = image, left = 0, top = 0; for (; box && box !== home; box = box.offsetParent) { left += box.offsetLeft; top += box.offsetTop; }
    const w = image.offsetWidth, h = image.offsetHeight, side = Math.max(w, h), [x, y] = getComputedStyle(image).objectPosition.split(' ').map((v) => parseFloat(v) / 100), skip = hero.offsetTop;
    photo = [(left + (w - side) * x) * sharp, (top - skip + (h - side) * y) * sharp, side * sharp];
    line = (next.offsetTop - skip) * sharp;
    canvas.style.top = skip + 'px'; canvas.style.height = next.offsetTop - skip + 'px';
    canvas.width = Math.round(hero.offsetWidth * sharp); canvas.height = Math.round(line); gl.viewport(0, 0, canvas.width, canvas.height);
    set('size', canvas.width, canvas.height); set('photo', ...photo); set('line', line); set('dot_', sharp); set('clouds', clouds);
  }
  function frame(now) {
    const dt = Math.min(.05, Math.max(0, (now - last) / 1000)), lag = now - last; last = now;
    if (!seen || (busy -= dt) < 0) { going = false; return; }
    T += dt; clock += dt; drift += dt * Math.min(1, busy / 2); // the last floating grains slow down before they stop
    wind = wind.map((v) => v * Math.exp(-3.2 * dt));
    const pour = Math.min(1, Math.max(0, scrollY / hero.offsetHeight * 1.1)); poured += Math.max(-.55 * dt, Math.min(.55 * dt, pour - poured)); // at most half of it in a second, however fast you scroll
    if (poured !== pour) busy = Math.max(busy, .5);
    set('T', T); set('drift', drift); set('fall', poured); set('finger', ...finger); set('wind', ...wind);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, count);
    if (clock - puffed < 2.3) { set('trailing', 1); set('now', clock); gl.uniform1fv(at('when'), when); gl.uniform4fv(at('trail'), trail); gl.drawArrays(gl.POINTS, 0, Math.min(count, small ? 4000 : 9000)); set('trailing', 0); }
    if (lag > 24 && T > .3) { if (++slow > 10) { slow = 0; count = Math.max(2500, Math.round(count * .75)); } } else slow = Math.max(0, slow - .5); // a slow device gets fewer grains
    requestAnimationFrame(frame);
  }
  const wake = (seconds) => { busy = Math.max(busy, seconds); if (!going && seen) { going = true; last = performance.now(); requestAnimationFrame(frame); } };

  /** Plays the burst in the colour of the herb that is showing. */
  function pop(wait = 0) {
    const found = PHOTOS[image.getAttribute('src').match(/([\w-]+)\.webp/)?.[1]] ?? OTHER;
    gl.uniform1fv(at('bag'), found.bag); set('heap', ...found.heap); set('luck', Math.random() * 40);
    set('pigment', ...[1, 3, 5].map((i) => parseInt(document.body.style.getPropertyValue('--pigment').trim().slice(i, i + 2), 16) / 255));
    T = -wait; measure(); wake(LENGTH + 16);
    image.classList.remove('thump'); void image.offsetWidth; image.classList.add('thump');
  }

  home.append(canvas); pop(.2);
  if (scrollY > hero.offsetHeight * .3) { T = LENGTH; poured = Math.min(1, scrollY / hero.offsetHeight * 1.1); } // they have already scrolled past it
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) wake(Math.max(6, busy)); }).observe(canvas);
  new ResizeObserver(() => { measure(); wake(2); }).observe(hero);
  addEventListener('scroll', () => wake(3), { passive: true });
  const place = (event) => { const box = canvas.getBoundingClientRect(); return [((event.clientX - box.left) * sharp - photo[0]) / photo[2], ((event.clientY - box.top) * sharp - photo[1]) / photo[2]]; };
  let from = null; // where the last puff of the trail was
  hero.addEventListener('pointermove', (event) => {
    const here = place(event); wake(8);
    if (before) wind = wind.map((v, i) => Math.max(-.3, Math.min(.3, v + (here[i] - before[i]) * .9)));
    finger = before = here; from ??= here;
    const x = here[0] - from[0], y = here[1] - from[1], far = Math.hypot(x, y);
    if (far < .035) return;
    for (let i = 1, n = Math.min(5, Math.ceil(far / .07)); i <= n; i++) puff(from[0] + x * i / n, from[1] + y * i / n, x / n * .9, y / n * .9); // a fast move leaves no gaps
    from = here;
  }, { passive: true });
  hero.addEventListener('pointerdown', (event) => { const [x, y] = place(event); wake(6); for (let i = 0; i < 9; i++) { const g = i / 9 * 6.283; puff(x, y, Math.cos(g) * .1, Math.sin(g) * .1 - .05); } }, { passive: true });
  hero.addEventListener('pointerleave', () => { before = from = null; });
  canvas.addEventListener('webglcontextlost', () => { seen = false; canvas.remove(); });
  return pop;
}
