// The 3D mixing glass. It is drawn by one small program on the graphics chip, with no 3D library.
// app.js loads this file only after the visitor starts to scroll.
// The steps are normal text in the page, so everything still works if this file never loads.

/* ---------- What happens, step by step ----------
   Each line is [step, changes]. Anything not named keeps its last value.
   fill: how full   drop: how far the powder has sunk   mix: 0 streaks, 1 even colour   spin: speed of the swirl
   twist: how wound up the streaks are   spoon: 0 away, 1 above with powder, 2 poured, 3 in the glass, 4 stirring, 5 out   dome: the dough becomes a ball
   mint: lime and mint arrive   stop: where the camera is, 0 bowl, 1 board, 2 tawa   pin: 0 away, 1 on the dough, 2 rolled, 3 gone
   cook: brown spots underneath   flip: turned over   puff: fills with air
   The second vessel: fill2, spoon2 and spin2 are its own level, spoon and swirl. strain: the strainer arrives   flow: the drink pours in   flame: the gas ring   spice: whole spices
   At the end: coat: paste goes on   rinse: water takes it off   brush: 0 away, 1 on the plate
   From plant to powder: laid: pieces fall on the tray   dry   pestle: arrives   grind   sieve: arrives   rain: powder falls   pile: the heap grows */
const START = { fill: .04, drop: 0, mix: 0, spin: 0, twist: 0, spoon: 0, foam: 0, steam: 0, ice: 0, dome: 0, mint: 0, stop: 0, pin: 0, cook: 0, flip: 0, puff: 0, fill2: .03, spoon2: 0, spin2: 0, strain: 0, flow: 0, flame: 0, spice: 0, coat: 0, rinse: 0, brush: 0, laid: 0, dry: 0, pestle: 0, grind: 0, sieve: 0, rain: 0, pile: 0 };
// Most recipes begin in a pan or a bowl: the powder goes in and is stirred until the colour is even.
const PAN_STORY = [[0, { flame: 1, fill: .05 }], [.1, {}], [.5, { fill: .72 }], [.62, { spice: 1 }], [.95, { steam: .7, spoon: 0 }], [1.15, { spoon: 1 }], [1.35, { spoon: 2, drop: .8 }], [1.5, { spoon: 3, drop: 1, twist: 1.5 }], [1.62, { spoon: 4, spin: .7, twist: 3 }], [1.92, { mix: 1, twist: 6, spin: .6 }], [2.02, { spoon: 5, spin: .1, flame: 0 }], [2.08, {}]];
const BOWL_STORY = [[0, { fill: .62 }], [.12, { spoon: 1 }], [.35, { spoon: 2, drop: 1 }], [.5, { spoon: 3, twist: 1 }], [.65, { spoon: 4, spin: .55, twist: 3 }], [1, { mix: .8, twist: 6, spin: .5 }]];
const INTO_GLASS = (from, fill = .74) => [[from + .4, { stop: 1, steam: 0 }], [from + .5, { strain: 1 }], [from + .54, { flow: 1 }], [from + .86, { fill2: fill, steam: .4 }], [from + .89, { flow: 0 }]];
const ON_HAIR = (from) => [[from + .4, { stop: 1 }], [from + .95, { coat: 1 }]];
const STORIES = {
  hot: [...PAN_STORY, ...INTO_GLASS(2.08), [3.1, { strain: 0 }], [3.18, { spoon2: 1 }], [3.34, { spoon2: 2 }], [3.48, { spoon2: 3 }], [3.58, { spoon2: 4, spin2: .6 }], [3.78, { foam: .8 }], [3.9, { spoon2: 5, spin2: .05, foam: 1, steam: 1 }]],
  iced: [...PAN_STORY, ...INTO_GLASS(2.08, .66), [3.1, { strain: 0, steam: 0 }], [3.5, { ice: 1, fill2: .76 }], [3.85, { mint: 1 }]],
  lassi: [[0, { fill: .34 }], [.15, { spoon: 1 }], [.45, { spoon: 2, drop: 1 }], [.65, { spoon: 3, twist: 1 }], [.95, { spoon: 4, spin: .5, twist: 3, mix: .35 }], [1.2, {}], [1.7, { fill: .74, spin: .3 }], [2, {}], [2.15, { spin: .9 }], [2.75, { mix: 1, twist: 8, spin: .9 }], [2.9, { spoon: 5, spin: .1 }], [3.28, { stop: 1 }], [3.36, { flow: 1 }], [3.72, { fill2: .8, foam: .6 }], [3.76, { flow: 0 }], [3.9, { foam: 1 }]],
  bowl: [...BOWL_STORY, [1.5, { mix: 1, twist: 8, spin: .3 }], [1.7, { spoon: 5, spin: .04 }], [1.8, {}], [2.2, { stop: 1 }], [2.9, { coat: 1 }], [3.25, {}], [3.9, { rinse: 1 }]],
  pack: [...BOWL_STORY, [1.3, { mix: 1, twist: 8, spin: .3 }], [1.5, { spoon: 5, spin: .04 }], [1.8, {}], [2.15, { stop: 1 }], [2.28, { brush: 1 }], [2.82, { coat: 1 }], [2.95, { brush: 0 }], [3.35, { dry: 1 }], [3.45, {}], [3.9, { rinse: 1 }]],
  wash: [...BOWL_STORY, [1.1, { mix: 1, spoon: 5, spin: .05 }], ...INTO_GLASS(1.1, .7), [2.02, { strain: 0, foam: 1 }], [2.1, {}], [2.45, { stop: 2 }], [2.95, { coat: 1 }], [3.25, {}], [3.9, { rinse: 1 }]],
  oil: [...PAN_STORY, ...INTO_GLASS(2.08, .8), [3.02, { strain: 0 }], [3.1, {}], [3.45, { stop: 2 }], [3.95, { coat: 1 }]],
  // Every herb page: from the plant on the tray to the powder in your glass or bowl
  make: [[0, { laid: .16 }], [.45, { laid: 1 }], [.95, { dry: 1 }], [1.02, {}], [1.3, { stop: 1 }], [1.4, { pestle: 1 }], [1.48, { spin: .8 }], [1.9, { grind: 1 }], [1.97, { spin: 0 }], [2.02, { pestle: .999 }], [2.3, { stop: 2 }], [2.38, { sieve: 1 }], [2.44, { rain: 1 }], [2.88, { pile: 1 }], [2.94, { rain: 0 }], [3.02, { fill: .62 }], [3.3, { stop: 3 }], [3.38, { spoon: 1 }], [3.52, { spoon: 2, drop: .85 }], [3.62, { spoon: 3, drop: 1, twist: 1 }], [3.7, { spoon: 4, spin: .7, twist: 3 }], [3.92, { mix: 1, twist: 6, foam: .6, steam: 1 }], [4, { spin: .3 }]],
  dough: [[0, { fill: .5 }], [.15, { spoon: 1 }], [.45, { spoon: 2, drop: 1 }], [.65, { spoon: 3, twist: 1 }], [1, { spoon: 4, spin: .5, twist: 5, mix: .5 }], [1.35, { mix: .9, twist: 8, spin: .4 }], [1.5, { spoon: 5, spin: .1, mix: 1, fill: .42, dome: .3 }], [1.8, { dome: 1, fill: .05, spin: 0 }], [1.95, {}],
    [2.3, { stop: 1 }], [2.42, { pin: 1 }], [2.85, { pin: 2 }], [2.98, { pin: 3 }], [3.25, { stop: 2 }], [3.42, { cook: 1 }], [3.62, { flip: 1 }], [3.8, { puff: 1, steam: 1 }]],
  // The home page: one glass, a new drink for every step.
  menu: [[0, {}], [.1, {}], [.26, { fill: .74 }], [.3, { spoon: 1 }], [.45, { spoon: 2, drop: 1 }], [.55, { spoon: 3, twist: 1.5 }], [.75, { spoon: 4, spin: 1, twist: 7, mix: .8 }], [.86, { mix: 1, spin: .7, foam: .5 }], [.93, { spoon: 5, spin: .2 }]],
};
const GLASS = { shape: [.56, .76, 2.05], glass: 1, view: [-.22, .27, 5.5, .98], tall: 1 };
const BOWL = { shape: [.62, 1.28, .98], glass: 0, view: [-.3, .72, 5.6, .5], tall: 0 };
const PAN = { shape: [1.02, 1.16, .76], glass: 0, metal: 1, lift: .36, view: [-.3, .68, 5.9, .42], tall: 0 };

const VERTEX = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0, 1); }`;

const FRAGMENT = `#version 300 es
precision highp float; precision highp sampler3D;
out vec4 pixel;
uniform sampler3D noiseMap;
uniform vec2 size, shift;
uniform vec3 home, stick_; uniform float shown, metal, flow, strain, spice; // home: where the vessel stands
uniform vec3 eye, aim, shape, base, done, deep, ink, field, powder, spoonAt, rotiAt, pinAt;
uniform mat3 spoonWay;
uniform float lens, clock, turn, glass, fill, whirl, mixed, drop, twist, foam, steam, ice, mound, pour, wood, thinBase, thinDone, heap, dome, wet_, mint, rolled, cook, flip, puff;

const float WALL = .05, FLOOR = .13;
vec3 col; float left;                       // colour so far, and how much light still gets through
void put(vec3 c, float a) { a = clamp(a, 0., 1.); col += left * a * c; left *= 1. - a; }
float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n3(vec3 p) { return textureLod(noiseMap, p * .125, 0.).r; } // Lod makes the program build many times faster on Windows
float fbm(vec3 p) { return n3(p) * .55 + n3(p * 2.03 + 3.1) * .28 + n3(p * 4.1 + 7.7) * .17; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

/* A room with a window on the left and a thin light on the right. Glass and steel reflect this. */
float panel(vec3 d, vec3 w, vec2 half_, float soft) {
  float f = dot(d, w); if (f < .05) return 0.;
  vec3 u = normalize(cross(vec3(0, 1, 0), w)), v = cross(w, u);
  vec2 q = abs(vec2(dot(d, u), dot(d, v)) / f) - half_;
  return smoothstep(soft, -soft, max(q.x, q.y));
}
vec3 room(vec3 d) {
  vec3 c = mix(field * .5, field * .9 + .12, smoothstep(-.7, .8, d.y));
  vec3 w = normalize(vec3(-.8, .42, .55));
  float f = max(dot(d, w), .05); vec3 u = normalize(cross(vec3(0, 1, 0), w));
  float bars = smoothstep(.012, .03, abs(dot(d, u) / f)) * smoothstep(.012, .03, abs(dot(d, cross(w, u)) / f - .1));
  c += vec3(1., .98, .94) * panel(d, w, vec2(.4, .62), .04) * (.35 + .65 * bars) * 2.1;
  c += panel(d, normalize(vec3(.96, .2, .22)), vec2(.07, .8), .05) * 1.1;
  return c + panel(d, normalize(vec3(.1, 1., .1)), vec2(.5, .5), .25) * .5;
}

/* Where a ray goes in and out of a straight-sided cup shape */
vec2 cup(vec3 o, vec3 d, float rb, float rt, float y0, float y1) {
  float s = (rt - rb) / (y1 - y0), k = rb + s * (o.y - y0), m = s * d.y;
  float a = dot(d.xz, d.xz) - m * m, b = dot(o.xz, d.xz) - k * m, c = dot(o.xz, o.xz) - k * k, h = b * b - a * c;
  vec2 y = (vec2(y0, y1) - o.y) / d.y; if (y.x > y.y) y = y.yx;
  if (a < 0.) return h < 0. ? y : s < 0. ? vec2(max(y.x, (-b - sqrt(h)) / a), y.y) : vec2(y.x, min(y.y, (-b + sqrt(h)) / a));   // looking down steeply, at a powder heap or into a wide dish
  if (h < 0.) return vec2(1, -1);
  h = sqrt(h);
  vec2 t = vec2(-b - h, -b + h) / a;
  return vec2(max(t.x, y.x), min(t.y, y.y));
}
float stick(vec3 o, vec3 d, vec3 a, vec3 b, float r) {      // a rounded rod
  vec3 ba = b - a, oa = o - a; float bb = dot(ba, ba), bd = dot(ba, d), bo = dot(ba, oa), od = dot(d, oa), oo = dot(oa, oa);
  float A = bb - bd * bd, B = bb * od - bo * bd, C = bb * oo - bo * bo - r * r * bb, h = B * B - A * C;
  if (h < 0.) return -1.;
  float t = (-B - sqrt(h)) / A, y = bo + t * bd;
  if (y > 0. && y < bb) return t;
  vec3 oc = y <= 0. ? oa : o - b; B = dot(d, oc); C = dot(oc, oc) - r * r; h = B * B - C;
  return h > 0. ? -B - sqrt(h) : -1.;
}
float egg(vec3 o, vec3 d, vec3 r) {                          // a squashed ball
  vec3 on = o / r, dn = d / r; float a = dot(dn, dn), b = dot(on, dn), h = b * b - a * (dot(on, on) - 1.);
  return h < 0. ? -1. : (-b - sqrt(h)) / a;
}

/* The spoon, and the powder on it. Returns distance and leaves its colour in hue. */
vec3 hue;
float spoon(vec3 o, vec3 d) {
  float best = 1e5; vec3 lo = spoonWay * (o - spoonAt), ld = spoonWay * d, n; int part = 0;
  float t = stick(lo, ld, vec3(.17, .012, 0), vec3(2.2, .09, 0), .032); if (t > 0. && t < best) { best = t; part = 1; }
  t = egg(lo, ld, vec3(.23, .055, .15)); if (t > 0. && t < best) { best = t; part = 2; }
  if (mound > .02) { t = egg(lo - vec3(0, .035, 0), ld, vec3(.18, .03 + .1 * mound, .12) * (.55 + .45 * mound)); if (t > 0. && t < best) { best = t; part = 3; } }
#ifdef STRAIN
  float high = shape.z + .42, low_ = .13 + (shape.z - .13) * fill; bool inside = false; vec3 sieve_ = vec3((1. - strain) * 4.6, high, 0.);
  if (flow > .01) {
    t = stick(o, d, vec3(0, low_ - .06, 0), vec3(0, high - .12, 0), .052 * flow); if (t > 0. && t < best) { best = t; part = 4; }
    t = stick(o, d, vec3(-.04, high - .05, 0), vec3(-.34, high + 4.5, .1), .085 * flow); if (t > 0. && t < best) { best = t; part = 4; }
  }
  if (strain > .01) {
    t = stick(o, d, sieve_ + vec3(.5, .0, 0), sieve_ + vec3(1.75, .3, -.9), .035); if (t > 0. && t < best) { best = t; part = 6; }
    vec3 on = (o - sieve_) / vec3(.52, .3, .52), dn = d / vec3(.52, .3, .52); float a = dot(dn, dn), b = dot(on, dn), h = b * b - a * (dot(on, on) - 1.);
    if (h > 0.) { h = sqrt(h); t = (-b - h) / a; bool in2 = false; if (on.y + dn.y * t > 0.) { t = (-b + h) / a; in2 = true; } if (t > 0. && on.y + dn.y * t < 0. && t < best) { best = t; part = 5; inside = in2; } }
  }
#endif
  if (part == 0) return -1.;
#ifdef STRAIN
  if (part >= 4) {
    vec3 x = o + d * best;
    if (part == 4) { vec3 m = normalize(vec3(x.x + (x.y > high ? (x.y - high) * .066 : 0.), 0, x.z) + .25 * vec3(sin(x.y * 9. - clock * 14.), 0, 0)); hue = mix(done, deep, .25) * (.62 + .5 * max(dot(m, normalize(vec3(-.7, .3, .5))), 0.)) + .28 * pow(max(dot(reflect(d, m), normalize(vec3(-.8, .42, .55))), 0.), 12.); }
    else if (part == 5) { vec3 q = (x - sieve_) / vec3(.52, .3, .52), m = normalize(q) * (inside ? -1. : 1.); float a = atan(q.z, q.x), net = smoothstep(.3, .46, max(abs(fract(a * 7.) - .5), abs(fract(q.y * 9.) - .5))); hue = mix(vec3(.5), vec3(.86), net) * (.45 + .6 * max(dot(m, normalize(vec3(-.7, .8, .5))), 0.)); if (inside) hue = mix(hue, powder * .8, smoothstep(-.45, -.8, q.y) * .8 * flow); hue += .2 * smoothstep(-.1, -.02, q.y); }
    else hue = vec3(.42) + .5 * pow(max(dot(reflect(d, vec3(0, .9, .4)), normalize(vec3(-.8, .42, .55))), 0.), 4.);
    return best;
  }
#endif
  vec3 q = lo + ld * best;
  if (part == 1) { float x = clamp(q.x, .17, 2.2); n = normalize(q - vec3(x, .012 + (x - .17) * .038, 0)); }
  else if (part == 2) n = normalize(q / vec3(.053, .003, .0225));
  else { vec3 r = vec3(.18, .03 + .1 * mound, .12); n = normalize((q - vec3(0, .035, 0)) / (r * r) * .02 + (vec3(n3(q * 90.), n3(q * 90. + 5.), n3(q * 90. + 9.)) - .5) * 1.1); }
  vec3 wn = normalize(n * spoonWay); float sun = max(dot(wn, normalize(vec3(-.7, .8, .5))), 0.);
  if (part == 3) hue = powder * (.5 + .65 * sun) * (.84 + .32 * n3(q * 130.));
  else if (wood > .5) hue = mix(vec3(.66, .45, .27), vec3(.8, .6, .4), n3(vec3(q.x * 3., q.yz * 46.))) * (.5 + .62 * sun) + .05 * room(reflect(d, wn));
  else if (part == 1) { vec3 r = reflect(d, wn); hue = mix(field, vec3(1), .25) * (.42 + .3 * r.y) + .2 + .75 * pow(max(dot(r, normalize(vec3(-.8, .42, .55))), 0.), 5.) + .35 * pow(max(dot(r, normalize(vec3(.96, .2, .22))), 0.), 14.); } // a soft shine, so the thin handle never flickers
  else { vec3 r = room(reflect(d, wn)); hue = mix(vec3(.16), r * vec3(.94, .95, .97), .86) + .12 * pow(1. - abs(dot(wn, d)), 3.); }
  return best;
}

/* How the powder sits in the drink at one point: x is the colour amount, y is the thickness */
vec2 swirl(vec3 p, float top, float R) {
  float r = length(p.xz) / R;
  vec2 q = rot(turn + twist * (1. - r * .8)) * p.xz;
  float a = fbm(vec3(q * 1.5, p.y * 1.25 + clock * .04)), b = fbm(vec3(q * 3.1 + a * 2.6, p.y * 1.7 - clock * .06 + 4.));
  float sink = smoothstep(.0, .5, p.y - top + drop * (shape.z * 1.15) + (a - .5) * 1.5 - r * (1. - drop) * .9);
  float streak = smoothstep(.4, .64, b) * sink * step(.01, drop);
  return vec2(mix(streak, .5, mixed), streak * (1. - mixed));
}
vec3 drink(float a) { return a < .5 ? mix(base, done, a * 2.) : mix(done, deep, a * 2. - 1.); }

/* ---------- The other stations. Each recipe builds only the ones it visits. ---------- */
const vec3 SUN = vec3(-.596, .681, .426);
float lamp(vec3 n) { return max(dot(n, SUN), 0.); }
vec3 bumps(vec3 p) { return vec3(n3(p), n3(p + 4.), n3(p + 8.)) - .5; }
vec3 timber(vec2 p, float seed) { float g = n3(vec3(p.x * 1.6, p.y * 13., seed)) * .6 + n3(vec3(p.x * 5., p.y * 40., seed + 3.)) * .4; return mix(vec3(.62, .43, .26), vec3(.88, .7, .49), g); }
vec3 dust(vec3 x, vec3 n, vec3 c) { n = normalize(n + bumps(x * 42.) * .95); return c * (.44 + .72 * lamp(n)) * (.78 + .44 * fbm(x * 9.)); } // fine powder
void ground(vec3 o, vec3 d, vec2 at, float from, float to, float a) { if (d.y < 0.) { vec3 p = o + d * (-o.y / d.y); put(ink, smoothstep(to, from, length(p.xz - at)) * a); } }

#ifdef ROUTE
/* A trail of spilled powder leads from one station to the next */
uniform float trailEnd, trailOn;
void trail(vec3 o, vec3 d) {
  if (d.y > -.05 || trailOn < .01) return; vec3 p = o + d * (-o.y / d.y); float far = abs(fract(p.z / 10. + .5) - .5) * 10.; if (p.z < 0. || p.z > trailEnd || far < 1.7) return;
  float side = abs(p.x - .55 * sin(p.z * .62 + .6)) / .62, a = n3(vec3(p.xz * 40., 1.)), b = n3(vec3(p.xz * 7., 5.)); put(powder * (.8 + .4 * a), smoothstep(.58, .74, a + .22 * b + .26 * (1. - side)) * smoothstep(1.15, .3, side) * smoothstep(1.7, 2.9, far) * trailOn);
}
#endif

#ifdef TRAY
/* A bamboo tray. The pieces fall in, then dry: they shrink, curl and change colour. */
uniform float trayZ, laid, dry; uniform vec3 fresh, dried;
const int PIECES = PIECE == 2 || PIECE == 4 ? 13 : 17;
uniform vec4 spot[PIECES]; // where each piece is, and which way it points
float h1(float n) { return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
/* Finds one piece. q is the point in the piece's own directions, e is above zero inside its outline. */
float piece(vec3 o, vec3 d, vec4 s, out vec3 q, out float e) {
  float ca = cos(s.w), sa = sin(s.w), own = fract(s.w * 7.31), age = clamp(dry * 1.35 - own * .35, 0., 1.), size_ = (1. - .16 * age) * (.88 + .24 * own); vec3 v = vec3(ca, 0, sa); e = 1.; q = vec3(0);
#if PIECE == 0 || PIECE == 6 || PIECE == 7
  vec3 n = normalize(vec3(sin(s.w * 9.) * .36, 1., cos(s.w * 13.) * .36)), u = normalize(v - n * dot(v, n)); float t = dot(s.xyz - o, n) / dot(d, n); vec3 x = o + d * t - s.xyz; q = vec3(dot(x, u), dot(x, cross(n, u)), age) / vec3(size_, size_, 1.);
#if PIECE == 0
  float al = q.x / .47, sd = q.y / (.2 - .05 * age); e = (1. - al * al) * (.95 + .07 * sin(al * 24. + s.w * 9.) * (.4 + age)) - abs(sd);
#elif PIECE == 6
  float an = atan(q.y, q.x); e = .36 * (1. - .05 * age * sin(an * 5. + s.w * 9.) - .03 * sin(an * 11.)) - length(q.xy);
#else
  float al = q.x / .36, sd = q.y / .3; e = 1. + .05 * sin(atan(sd, al) * 7. + s.w * 9.) * (1. + age) - length(vec2(al, sd)) * (1. - .1 * clamp(al, -1., 1.));
#endif
  return e < 0. ? -1. : t;
#elif PIECE == 1 || PIECE == 5
  float R = (PIECE == 5 ? .115 : .085) * size_, L = (PIECE == 5 ? .44 : .5) * (.8 + .4 * own); v = normalize(v + vec3(0, .11 * sin(s.w * 9.), 0)); vec3 c = s.xyz + vec3(0, .05 * own, 0); float t = stick(o, d, c - v * L, c + v * L, R); q = o + d * t - c; return t;
#else
  vec3 r = (PIECE == 3 ? vec3(.5, .085, .135) : PIECE == 4 ? vec3(.3, .22, .25) * (.8 + .5 * own) : PIECE == 8 ? vec3(.085, .06, .06) : vec3(.235, .215, .235)) * size_, lo = o - s.xyz - vec3(0, r.y * .75, 0), ld = d; mat2 m = mat2(ca, -sa, sa, ca); lo.xz = m * lo.xz; ld.xz = m * ld.xz; float t = egg(lo, ld, r); q = lo + ld * t; return t;
#endif
}
void tray(vec3 o, vec3 d) {
  float best = 1e5, edge = 1.; vec3 q; vec4 s;
  for (int i = 0; i < PIECES; i++) { vec3 q1; float e1, t = piece(o, d, spot[i], q1, e1); if (t > 0. && t < best) { best = t; q = q1; s = spot[i]; edge = e1; } }
  float leaves = .84 + .2 * smoothstep(.42, .62, n3(vec3((o + d * 5.).xz * .55 + 3., clock * .05))); // moving shade of a tree
  if (best < 1e4) {
    float ca = cos(s.w), sa = sin(s.w), own = fract(s.w * 7.31), age = clamp(dry * 1.35 - own * .35, 0., 1.), size_ = (1. - .16 * age) * (.88 + .24 * own), g = s.w * 9.; vec3 tone = mix(fresh, dried, age) * (.86 + .28 * fract(s.w * 3.7)), k, v = vec3(ca, 0, sa);
#if PIECE == 0 || PIECE == 6 || PIECE == 7
    vec3 n = normalize(vec3(sin(s.w * 9.) * .36, 1., cos(s.w * 13.) * .36)), u = normalize(v - n * dot(v, n)), w = cross(n, u), x = o + d * best - s.xyz;
#if PIECE == 0
    float al = q.x / .47, sd = q.y / (.2 - .05 * age); vec3 fold = normalize(n + w * sign(sd) * (.35 + .6 * age) * abs(sd) + u * al * (.3 + .5 * age)); k = tone * (.46 + .74 * lamp(fold)) * (.88 + .12 * sin((al + abs(sd) * .7) * 22.)) * (.85 + .3 * n3(x * 14.)); k = mix(k, k * 1.45 + .04, smoothstep(.1, .02, abs(sd)) * .6);
#elif PIECE == 6
    float r = length(q.xy) / .36, an = atan(q.y, q.x), ring = .5 + .5 * sin(r * 27. + .8 * sin(an * 2.)); k = mix(tone * .72, min(tone * 1.7 + .07, 1.), ring * (.55 - .35 * age)) * (.5 + .68 * lamp(normalize(n + x * (1.2 + 2.6 * age) * r))) * (.86 + .28 * n3(x * 18.)); edge *= 2.5;
#else
    float al = q.x / .36, sd = q.y / .3; vec3 cupn = normalize(n + (u * al + w * sd) * (.7 + .6 * age)); k = mix(tone, min(tone * 1.25 + .1, 1.), smoothstep(.2, -.8, al) * .6) * (.52 + .66 * lamp(cupn)) * (.95 + .05 * sin(sd * 24. + al * 4. + 3. * n3(x * 5.))) * (.88 + .24 * n3(x * 12.));
#endif
    edge = clamp(edge * 9., 0., 1.);
#elif PIECE == 1 || PIECE == 5
    float R = (PIECE == 5 ? .115 : .085) * size_, L = (PIECE == 5 ? .44 : .5) * (.8 + .4 * own); v = normalize(v + vec3(0, .11 * sin(s.w * 9.), 0));
    float al = dot(q, v), end = smoothstep(L - .02, L + R * .6, abs(al)); vec3 n = normalize(q - v * clamp(al, -L, L)), side = normalize(cross(v, vec3(0, 1, 0))); float round_ = atan(dot(n, side), n.y);
#if PIECE == 5
    k = mix(tone * .8, tone * 1.25, n3(vec3(al * 3., round_ * 5., g))) * (1. - .55 * smoothstep(.16, .0, abs(round_ - .35 + .1 * sin(al * 3.)))); k = mix(k, tone * .35, end);
#else
    k = tone * (.8 + .4 * n3(vec3(al * 15., round_ * 3., g))) * (1. - .3 * age * smoothstep(.5, .75, n3(vec3(al * 4., round_ * 7., g + 2.)))); k = mix(k, min(tone * 1.3 + .1, 1.), end); n = normalize(n + bumps(vec3(al * 16., round_ * 4., g)) * (.5 + .7 * age));
#endif
    k *= .42 + .76 * lamp(n);
#else
    vec3 r = PIECE == 3 ? vec3(.5, .085, .135) : vec3(.27, .22, .25), n = normalize(q / (r * r)); mat2 m = mat2(ca, -sa, sa, ca);
    n = PIECE == 3 ? normalize(n + vec3(cos(q.x * 21.) * .55, 0., 0.) + bumps(q * 9.) * (.5 + .7 * age)) : normalize(n + bumps(q * (PIECE == 4 ? 5. : 8.) + g) * (PIECE == 4 ? 2.3 : .25 + 1.9 * age));
    k = tone * (.82 + .36 * n3(q * 11. + g)); n.xz = n.xz * m; k *= .42 + .76 * lamp(n); if (PIECE == 2) k += .12 * (1. - age) * pow(max(dot(reflect(d, n), SUN), 0.), 14.);
#endif
    put(k * leaves, edge); if (left < .01) return;
  }
  vec2 h = cup(o, d, 1.78, 1.88, 0., .17);
  if (h.y > max(h.x, 0.)) {
    vec3 x = o + d * h.x; float r = length(x.xz) / 1.88; vec2 c = x.xz * 7.5, id = floor(c); float over = mod(id.x + id.y, 2.), sl = over < .5 ? fract(c.x) : fract(c.y);
    vec3 b = mix(vec3(.66, .5, .29), vec3(.86, .71, .46), n3(vec3(x.xz * (over < .5 ? vec2(30., 3.) : vec2(3., 30.)), 1.))) * (.62 + .46 * sin(3.1416 * sl)), rim = timber(vec2(atan(x.z, x.x) * 3., x.y < .168 ? x.y * 3. : r * 4.), 2.);
    if (x.y < .168) b = rim * (.45 + .6 * lamp(normalize(vec3(x.x, 0, x.z)))); else if (r > .93) b = rim * (.75 + .5 * sin((r - .93) / .07 * 3.1416)); else {
      float s1 = 0.; for (int i = 0; i < PIECES; i++) { float up = spot[i].y - .2; s1 = max(s1, smoothstep((PIECE == 8 ? .1 : .36) + up * .3, .05, length(x.xz - spot[i].xz - vec2(.12, -.08) - vec2(.5, -.35) * up)) / (1. + up * 2.)); } b *= (1. - .5 * s1) * (1. - .3 * smoothstep(.8, .93, r));
#if PIECE == 8
      // small seeds cover the tray
      vec2 p = x.xz * 9.; float n0 = 9.; vec2 own; for (int j = 0; j < 9; j++) { vec2 z = floor(p) + vec2(j % 3 - 1, j / 3 - 1); vec2 f = z + .5 + .36 * (vec2(h1(z.x * 3.1 + z.y * 7.7), h1(z.x * 5.3 - z.y * 2.9)) - .5) * 2. - p; f = rot(h1(z.x + z.y * 9.) * 3.) * f * vec2(1., 1.55); float l = length(f); if (l < n0 && length(z / 9.) < 1.5 * sqrt(clamp(laid, 0., 1.)) - .1 * h1(z.x * z.y)) { n0 = l; own = f; } }
      b = mix(b * (1. - .45 * smoothstep(.95, .5, n0)), mix(fresh, dried, dry) * (.5 + .7 * lamp(normalize(vec3(own.x, .42, own.y)))), smoothstep(.56, .46, n0));
#endif
    }
    put(b * leaves, 1.); return;
  }
  ground(o, d, vec2(.2, -.14), 1.3, 2.35, .42);
}
#endif

#ifdef MORTAR
/* A stone mortar. The dry pieces break down into powder. */
uniform float mortarZ, grind; uniform vec3 pestle, pestleTop;
vec3 stone(vec3 p) { return mix(vec3(.4, .39, .38), vec3(.6, .59, .56), n3(p * 3.)) + .2 * smoothstep(.6, .72, n3(p * 46.)) - .17 * smoothstep(.6, .72, n3(p * 39. + 3.)); }
void mortar(vec3 o, vec3 d) {
  const float H1 = 1.02; vec3 v = normalize(pestleTop - pestle); float s = stick(o, d, pestle + v * .2, pestleTop, .125), s2 = stick(o, d, pestle + v * .05, pestle + v * .3, .235); if (s2 > 0. && (s < 0. || s2 < s)) s = s2; if (s < 0.) s = 1e5;
  vec2 h = cup(o, d, .8, 1.3, 0., H1); float t = 1e5; vec3 k = vec3(0);
  if (h.y > max(h.x, 0.)) {
    t = h.x; vec3 p = o + d * t; float r = length(p.xz);
    if (p.y < H1 - .002) { vec3 n = normalize(vec3(p.x, -r * .46, p.z) + bumps(p * 20.) * .22); k = stone(p) * (.42 + .7 * lamp(n)) * (.8 + .2 * smoothstep(0., .5, p.y)); }
    else if (r > 1.08) k = stone(p) * (.95 + .12 * smoothstep(1.3, 1.1, r));
    else {
      vec2 in_ = cup(o, d, .56, 1.08, .28, H1 + .01); float lv = .62 - .1 * grind, tc = (lv - o.y) / d.y; vec3 x = o + d * tc; float rr = length(x.xz), R = mix(.56, 1.08, (lv - .28) / (H1 - .28));
      if (rr < R) {
        t = tc; float big = mix(7., 30., grind), chips = n3(x * big + 2.), near_ = length(x.xz - pestle.xz); vec3 raw = mix(dried * .62, min(dried * 1.3 + .03, 1.), smoothstep(.34, .66, chips));
        vec3 n = normalize(vec3(-x.x * .25, 1., -x.z * .25) + bumps(x * big) * mix(2.4, .9, grind)); k = mix(raw * (.42 + .78 * lamp(n)), dust(x, vec3(-x.x * .3, 1., -x.z * .3), powder), smoothstep(.2, .95, grind + (chips - .5) * .5));
        k *= (1. - .5 * smoothstep(.55, .12, near_)) * (1. - .3 * smoothstep(R - .22, R, rr));
      } else { t = in_.y; vec3 w = o + d * t; vec3 n = normalize(vec3(-w.x, .5, -w.z)); k = stone(w) * (.3 + .6 * lamp(n)) + powder * .1 * grind; }
    }
  }
  if (s < t) { vec3 x = o + d * s; float y = dot(x - pestle, v); vec3 n = normalize(x - pestle - v * y); k = mix(stone(x * 1.3 + 4.) * 1.08, powder * 1.05, (.25 + .5 * grind) * smoothstep(.55, .1, y + .3 * n3(x * 9.))) * (.42 + .72 * lamp(n)); put(k, 1.); return; }
  // a little dust rises while it is ground
  if (grind > .02 && grind < .98) { float q = dot(vec3(0, 1.2, 0) - o, d); vec3 x = o + d * q; put(powder * 1.15, .3 * smoothstep(.95, .2, length(x - vec3(0, 1.2, 0))) * smoothstep(.42, .75, fbm(x * 1.9 + vec3(0, -clock * .25, clock * .1)))); }
  if (t < 1e4) { put(k, 1.); return; }
  ground(o, d, vec2(.34, -.24), .55, 1.75, .46);
}
#endif

#ifdef SIEVE
/* Powder falls through a sieve and grows into a heap on a board. */
uniform float sieveZ, pile, rain; uniform vec3 sieveAt;
void sieve(vec3 o, vec3 d) {
  vec3 lo = o - sieveAt; vec2 h = cup(lo, d, .93, .97, 0., .27);
  if (h.y > max(h.x, 0.)) {
    vec3 p = lo + d * h.x; float r = length(p.xz);
    if (p.y < .268) { vec3 n = normalize(vec3(p.x, 0., p.z)); put(timber(vec2(atan(p.z, p.x) * 2.4, p.y * 2.), 2.) * (.45 + .68 * lamp(n)), 1.); return; }
    if (r > .9) { put(timber(vec2(atan(p.z, p.x) * 2.4, r * 3.), 4.) * 1.02, 1.); return; }
    vec3 x = lo + d * ((.04 - lo.y) / d.y); float q = length(x.xz);
    if (q > .9) { vec3 w = lo + d * h.y; put(timber(vec2(atan(w.z, w.x) * 2.4, w.y * 2.), 6.) * (.4 + .4 * lamp(normalize(vec3(-w.x, .2, -w.z)))), 1.); return; }
    float full = clamp(1.15 - pile, 0., 1.), lump = fbm(vec3(x.xz * 2.6, 2.)), cover = smoothstep(.62 - .5 * full, .8 - .4 * full, lump + .25 * (1. - q)); vec2 g = abs(fract(x.xz * 34.) - .5);
    put(dust(x + 3., vec3((lump - .5) * -x.x, 1., (lump - .5) * -x.z), powder), cover * .96); put(vec3(.56, .55, .52), .38 + .4 * smoothstep(.34, .48, max(g.x, g.y)));
    if (left < .02) return;
  }
  const vec3 B = vec3(0, 0, 0); float top = .15, sz = pow(clamp(pile, 0., 1.), .4);
  if (rain > .01) { // thin curtains of powder
    vec2 c = sieveAt.xz; float t = dot(c - o.xz, d.xz) / dot(d.xz, d.xz); vec3 p = o + d * t; float w = length(p.xz - c), side = dot(vec3(p.x - c.x, 0, p.z - c.y), normalize(vec3(-d.z, 0, d.x)));
    if (p.y < sieveAt.y && p.y > top) { float g = smoothstep(.56, .7, n3(vec3(side * 34., p.y * 5. + clock * 15., clock * .8))) * .75 + smoothstep(.55, .75, n3(vec3(side * 9., p.y * 1.5 + clock * 7., 5.))) * .3; put(powder * (.85 + .25 * n3(vec3(side * 50., p.y * 40., clock))), smoothstep(.86, .25, abs(side)) * g * rain * smoothstep(sieveAt.y, sieveAt.y - .12, p.y)); }
  }
  if (sz > .02) { vec2 c = cup(o, d, 1.12 * sz, .05, top, top + .74 * sz); if (c.y > max(c.x, 0.)) { vec3 x = o + d * c.x; float rim = length(x.xz) / (1.12 * sz); put(dust(x, vec3(x.x, .62, x.z), powder), smoothstep(1.03, .93, rim + (n3(x * 15.) - .5) * .2)); if (left < .02) return; } }
  vec2 b = cup(o, d, 1.5, 1.53, 0., top);
  if (b.y > max(b.x, 0.)) { vec3 x = o + d * b.x; float r = length(x.xz); vec3 k = timber(x.xz, 1.) * (x.y > top - .003 ? .95 : .55); k *= 1. - .4 * smoothstep(1.12 * sz + .35, 1.12 * sz - .1, length(x.xz - vec2(.14, -.1))); k = mix(k, powder * .9, smoothstep(.66, .8, n3(vec3(x.xz * 40., 2.))) * smoothstep(1.5, .5, r) * min(1., pile * 2.)); k *= 1. - .22 * smoothstep(1.05, .2, length(x.xz - sieveAt.xz - vec2(.6, -.42) * sieveAt.y)); put(k, 1.); return; }
  ground(o, d, vec2(.16, -.11), 1., 1.95, .42);
}
#endif

#ifdef STOVE
/* A gas ring under the pan */
uniform float flame;
void stove(vec3 o, vec3 d) {
  float s = stick(o, d, vec3(-1.1, .98, .1), vec3(-2.75, 1.15, .62), .085); if (s > 0.) { vec3 x = o + d * s; vec3 n = normalize(x - mix(vec3(-1.1, .98, .1), vec3(-2.75, 1.15, .62), clamp((x.x + 1.1) / -1.65, 0., 1.))); put(vec3(.1, .095, .09) + .45 * pow(max(dot(reflect(d, n), SUN), 0.), 6.) + .1 * lamp(n), 1.); return; }
  if (flame > .01) for (int i = 0; i < 2; i++) { vec2 h = cup(o, d, .82, 1.16, .1, .44); if (h.y <= max(h.x, 0.)) break; vec3 x = o + d * (i == 0 ? h.x : h.y); if (x.y > .43) continue; float y = (x.y - .1) / .34, a = atan(x.z, x.x), tongue = .5 + .5 * sin(a * 18.) + (n3(vec3(a * 6., clock * 2.2, x.y * 3. - clock * 3.)) - .5) * .5, v = smoothstep(y * 1.15, y * 1.15 - .5, tongue * .8 * flame) * smoothstep(0., .1, y); col += left * v * mix(vec3(.16, .42, 1.), vec3(.75, .82, 1.), pow(1. - y, 2.) * .55) * .95; left *= 1. - .42 * v; }
  for (int i = 0; i < 4; i++) { float a = float(i) * 1.5708 + .5; vec3 v = vec3(cos(a), 0, sin(a)); s = stick(o, d, v * .55 + vec3(0, .3, 0), v * 1.42 + vec3(0, .3, 0), .05); float s2 = stick(o, d, v * 1.42 + vec3(0, .3, 0), v * 1.42, .05); if (s < 0. || (s2 > 0. && s2 < s)) s = s2; if (s > 0.) { put(vec3(.09, .09, .095) + .16 * smoothstep(.2, .34, (o + d * s).y), 1.); return; } }
  vec2 b = cup(o, d, .9, .84, 0., .12); if (b.y > max(b.x, 0.)) { vec3 x = o + d * b.x; float r = length(x.xz); put(vec3(.13, .13, .135) * (x.y > .118 ? 1.3 : .8) + .1 * step(.118, x.y) * smoothstep(.05, .0, abs(r - .76)), 1.); return; }
  ground(o, d, vec2(.2, -.14), .8, 1.9, .46);
}
#endif

#ifdef HAIR
/* A lock of hair on a towel. The paste or lather goes on from the root, then water takes it off. */
uniform float hairZ, coat, rinse, foamy, oily, dye; uniform vec3 paste, dyed;
void hair(vec3 o, vec3 d) {
  vec3 r = vec3(2.5, .36, .92), lo = o - vec3(-.1, .1, 0); float t = egg(lo, d, r);
  if (t > 0.) {
    vec3 x = lo + d * t; float bend = .13 * sin(x.x * 1.6 + .5) + .035 * sin(x.x * 4.3), v = (x.z + bend) / sqrt(max(.08, 1. - x.x * x.x / 7.2)), fine = n3(vec3(x.x * .45, v * 62., 3.)), strand = n3(vec3(x.x * .35, v * 27., 1.)) * .6 + fine * .4, lock_ = n3(vec3(x.x * .28, v * 6.5, 9.));
    float wash = rinse > .001 ? smoothstep(-.25, .25, mix(-3.1, 3.1, rinse) - x.x + (lock_ - .5) * 1.6) : 0., on = smoothstep(-.12, .2, mix(-3., 3.2, coat) - x.x + (n3(vec3(x.x * 1.2, v * 13., 2.)) - .5) * 1.5) * step(.001, coat) * (1. - wash);
    vec3 n = normalize(normalize(x / (r * r)) + vec3(0., 0., (strand - .5) * 1.3 + (lock_ - .5) * 1.5)), T = normalize(vec3(1., -(x.x - .2) * .3 + (fine - .5) * .22, -.2 * cos(x.x * 1.6 + .5))), H = normalize(SUN - d); float along = sqrt(max(0., 1. - pow(dot(T, H), 2.)));
    float wet = max(oily * on, wash * .8 + .25 * smoothstep(0., .1, rinse)); vec3 dark = mix(vec3(.05, .036, .03), dyed * .3, wash * dye), light = mix(vec3(.24, .16, .115), dyed, wash * dye);
    vec3 k = mix(dark, light, strand * .75 + .25 * lock_) * (.35 + .85 * lamp(n)) + (pow(along, mix(60., 110., wet)) * .3 + pow(along, 12.) * .06) * mix(vec3(1., .86, .7), vec3(1), .5 * wet) * (.35 + strand) * (.7 + .6 * wet);
    float cover = on * (1. - oily); if (cover > .01) { vec3 b = foamy > .5 ? bumps(x * 15.) * 1.5 + bumps(x * 34.) : vec3(0., 0., (n3(vec3(x.x * 1.3, v * 15., 7.)) - .5) * 2.2) + bumps(x * 7.) * .6; vec3 m = normalize(vec3(0, .9, x.z * .9) + b); float gloss = pow(max(dot(reflect(d, m), SUN), 0.), 22.); k = mix(k, paste * (.5 + .62 * lamp(m)) + gloss * .22, cover * (foamy > .5 ? .93 : .96)); }
    if (rinse > .001 && rinse < .999) { float f = smoothstep(1.1, .0, abs(mix(-3.1, 3.1, rinse) - x.x)); k = mix(k, vec3(.93, .97, 1.), f * smoothstep(.55, .75, n3(vec3(x.x * 2.6 - clock * 5., v * 11., clock * .8))) * .75); }
    float ends = smoothstep(.0, .5, 2.42 - abs(x.x) + (strand - .5) * 1.1) * smoothstep(-.02, .2, -dot(normalize(x / (r * r)), d) + (strand - .5) * .16); put(k, ends); if (left < .02) return;
  }
  if (d.y >= 0.) return;
  vec3 p = o + d * (-o.y / d.y); vec2 q = abs(p.xz) - vec2(2.35, 1.45); float box = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .12, fold = .5 + .5 * sin(p.z * 5. + n3(p * .8) * 5.);
  if (box < .02) { vec2 g = fract(p.xz * 17.) - .5; vec3 k = mix(vec3(.96, .95, .92), field, .14) * (.84 + .12 * fold + .07 * smoothstep(.5, .1, length(g))); k *= 1. - .1 * step(abs(abs(p.x) - 2.05), .045); k *= 1. - .5 * smoothstep(1.25, .55, length((p.xz - vec2(.05, -.12)) / vec2(2.3, .86)) * 1.); put(k, smoothstep(.02, -.02, box)); }
  else put(ink, smoothstep(.45, 0., box) * .28);
}
#endif

#ifdef PLATE
/* A swatch of face pack on a white plate: brushed on, half dry, then rinsed off. */
uniform float plateZ, coat, rinse, harden; uniform vec3 paste, brushAt;
void plate(vec3 o, vec3 d) {
  vec3 v = normalize(vec3(.62, .62, .2)), lo = o - brushAt; float s = stick(o, d, brushAt + v * .62, brushAt + v * 2.5, .07), b = stick(o, d, brushAt + v * .1, brushAt + v * .55, .13);
  if (b > 0. && (s < 0. || b < s)) { vec3 x = lo + d * b; float y = dot(x, v); vec3 n = normalize(x - v * y); put(mix(paste, mix(vec3(.82, .74, .6), vec3(.95, .9, .8), n3(vec3(x.xz * 40., y * 4.))), smoothstep(.12, .3, y)) * (.45 + .7 * lamp(n)), 1.); return; }
  if (s > 0.) { vec3 x = lo + d * s; float y = dot(x, v); vec3 n = normalize(x - v * y); put((y < .85 ? vec3(.78, .72, .6) : mix(vec3(.55, .36, .2), vec3(.7, .5, .3), n3(vec3(y * 3., n.xz * 6.)))) * (.45 + .7 * lamp(n)) + .25 * pow(max(dot(reflect(d, n), SUN), 0.), 20.), 1.); return; }
  vec2 h = cup(o, d, 1.35, 1.82, 0., .17);
  if (h.y > max(h.x, 0.)) {
    vec3 x = o + d * h.x; float r = length(x.xz) / 1.82; vec3 cer = mix(vec3(.97, .96, .94), field, .08), n = vec3(0, 1, 0);
    if (x.y < .168) { put(cer * (.5 + .5 * lamp(normalize(vec3(x.x, -.6, x.z)))), 1.); return; }
    n = normalize(vec3(-x.x, 2.4, -x.z) * vec3(smoothstep(.72, .9, r), 1., smoothstep(.72, .9, r))); vec3 k = cer * (.62 + .42 * lamp(n)) + .3 * pow(max(dot(reflect(d, n), SUN), 0.), 30.);
    vec2 q = rot(-.3) * x.xz; float wob = n3(vec3(q.x * 1.6, 2., 3.)) - .5, stroke = n3(vec3(q.x * .8, q.y * 15. + wob, 1.)), body = min(.62 + .22 * wob - abs(q.y + .12 * wob), 1.18 + (stroke - .5) * .7 - abs(q.x)), on = smoothstep(0., .03, body) * smoothstep(-.03, .05, mix(-1.5, 1.7, coat) - q.x + (stroke - .5) * .3) * step(.001, coat);
    float wash = rinse > .001 ? smoothstep(-.1, .16, mix(-1.9, 1.9, rinse) - q.x + (n3(vec3(q * 3., 4.)) - .5) * .9) : 0.; on *= 1. - wash;
    vec3 m = normalize(vec3(0, 1, 0) + vec3(.1, 0., 1.) * (stroke - .5) * 2.1 + bumps(x * 24.) * .45); float crack = smoothstep(.025, .0, abs(n3(vec3(q * 7., 8.)) - .5)) * smoothstep(.55, 1., harden), dryness = harden * smoothstep(.15, .6, harden + (.35 - body) * .6);
    vec3 pk = mix(paste, min(paste * 1.12 + .1, 1.), dryness) * (.48 + .64 * lamp(m)) * (1. - .45 * crack) + (1. - dryness) * .28 * pow(max(dot(reflect(d, m), SUN), 0.), 16.);
    k *= 1. - .25 * smoothstep(-.14, .02, body) * on; k = mix(k, pk, on); if (rinse > .001 && rinse < .999) k = mix(k, mix(vec3(.95, .98, 1.), paste, .25), smoothstep(.75, 0., abs(mix(-1.9, 1.9, rinse) - q.x)) * smoothstep(.5, .72, n3(vec3(q.x * 3. - clock * 4., q.y * 5., clock))) * .7 * step(r, .9));
    k *= 1. - .28 * smoothstep(.55, .05, length(x.xz - brushAt.xz - vec2(.22, -.12) - vec2(.4, -.3) * brushAt.y)) / (1. + brushAt.y * 2.); put(k, 1.); return;
  }
  ground(o, d, vec2(.2, -.14), 1.1, 2.2, .4);
}
#endif

#ifdef KITCHEN
/* Roti only: a wooden board in front of the bowl, and a tawa further on, each one GAP away. The camera travels from one to the next. */
const float GAP = 7.;
vec2 ball(int i) { return i == 0 ? vec2(-.1, 1.72) : i == 1 ? vec2(.51, 1.64) : vec2(1.08, 1.34); }
vec3 doughHue(vec3 x, float toast) {
  vec3 k = mix(done * 1.04, deep, smoothstep(.56, .74, n3(x * 30.)) * .7);
  k = mix(k, k * .75 + vec3(.24, .2, .1), .4 * toast);
  k = mix(k, vec3(.6, .41, .18), smoothstep(.52, .64, fbm(vec3(x.xz * 3.6, 7.))) * .85 * toast);
  return mix(k, vec3(.33, .19, .08), smoothstep(.66, .76, n3(vec3(x.xz * 10., 3.))) * .7 * toast);
}
void kitchen(vec3 o, vec3 d) {
  // balls waiting for their turn
  for (int i = 0; i < 3; i++) {
    vec3 c = vec3(ball(i).x, .25, GAP + ball(i).y), r = vec3(.29, .25, .29); float t = egg(o - c, d, r);
    if (t > 0.) { vec3 x = o + d * t - c, n = normalize(x / (r * r) + (vec3(n3(x * 5.), n3(x * 5. + 4.), n3(x * 5. + 8.)) - .5) * 3.); put(doughHue(x + float(i), 0.) * (.45 + .65 * max(dot(n, SUN), 0.)) * (.72 + .28 * smoothstep(-.25, .1, x.y)), 1.); return; }
  }
  // the rolling pin
  if (pinAt.y < 4.) {
    vec3 v = vec3(.985, 0, .17); float t = stick(o, d, pinAt - v * .82, pinAt + v * .82, .14), h = stick(o, d, pinAt - v * 1.22, pinAt + v * 1.22, .06); if (t < 0. || (h > 0. && h < t)) t = h;
    if (t > 0.) { vec3 x = o + d * t - pinAt, n = normalize(x - v * dot(x, v)); float along = dot(x, v), round_ = atan(n.y, n.z) + pinAt.z * 7.;
      put(mix(vec3(.6, .38, .21), vec3(.78, .56, .35), n3(vec3(along * 2.5, sin(round_) * 5., cos(round_) * 5.))) * (.42 + .72 * max(dot(n, SUN), 0.)) + .1 * pow(max(dot(reflect(d, n), SUN), 0.), 8.), 1.); return; }
  }
  // the roti: first a ball, then thin, then cooked. One side cooks underneath and shows after the flip.
  vec3 size_ = mix(vec3(.4, .34, .4), vec3(1.08, .036, 1.08), rolled) + vec3(0, .15 * puff, 0), mid = rotiAt + vec3(0, size_.y, 0);
  mat2 m = rot(flip * 3.14159); vec3 lo = o - mid, ld = d; lo.yz = m * lo.yz; ld.yz = m * ld.yz;
  float t = egg(lo, ld, size_);
  if (t > 0.) {
    vec3 x = lo + ld * t, n = x / (size_ * size_), bump = vec3(n3(x * 6.), n3(x * 6. + 4.), n3(x * 6. + 8.)) - .5;
    n = normalize(normalize(n) + bump * (.28 + .35 * cook * rolled)); n.yz = n.yz * m; float sun = max(dot(n, SUN), 0.), edge = length(x.xz) / size_.x;
    put(doughHue(x, x.y < 0. ? cook : .75 * puff) * (.48 + .68 * sun) * (1. - .2 * smoothstep(.9, 1., edge) * rolled), 1.); return;
  }
  for (int i = 0; i < 2; i++) {
    bool iron = i == 1; vec3 c = vec3(0, 0, iron ? GAP * 2. : GAP); float R = iron ? 1.45 : 1.38, top = iron ? .1 : .16;
    if (iron) { float t = stick(o - c, d, vec3(-1.4, .09, .12), vec3(-3.4, .42, .75), .085);
      if (t > 0.) { vec3 x = o - c + d * t; float y = clamp((x.x + 1.4) / -2., 0., 1.); vec3 n = normalize(x - mix(vec3(-1.4, .09, .12), vec3(-3.4, .42, .75), y)); put(vec3(.07) + .3 * max(dot(n, SUN), 0.) * vec3(.6, .6, .63), 1.); return; } }
    vec2 h = cup(o - c, d, R * .98, R, 0., top);
    if (h.y > max(h.x, 0.)) {
      vec3 x = o - c + d * h.x; float r = length(x.xz) / R; bool face = x.y > top - .003; vec3 k;
      float up = rotiAt.y - top, far = length(x.xz + c.xz - rotiAt.xz - vec2(.5, -.35) * up), shade = smoothstep(size_.x + .14 + up * .35, size_.x - .12 - up * .3, far) * .5 / (1. + up * 1.4);
      if (iron) {
        vec3 n = normalize(vec3(-x.x * .16, 1., -x.z * .16)); vec3 w = reflect(d, n); float ring = n3(vec3(r * 34., 2., 5.)) * .6 + n3(x * 14.) * .4;
        k = face ? vec3(.085, .085, .092) * (.7 + .6 * ring) + .34 * pow(max(dot(w, normalize(vec3(-.55, .8, -.3))), 0.), 7.) * (.55 + .7 * ring) * mix(field, vec3(1), .6) : vec3(.05);
        k += .22 * smoothstep(.955, .975, r) * float(face);
      } else {
        float g = n3(vec3(x.x * 1.6, x.z * 13., 1.)) * .6 + n3(vec3(x.x * 5., x.z * 40., 4.)) * .4;
        k = mix(vec3(.66, .46, .28), vec3(.88, .7, .49), g) * (face ? .93 : .55); k *= 1. - .22 * smoothstep(.012, .0, abs(r - .93)) * float(face);
        if (face) k = mix(k, mix(vec3(1), base, .4), smoothstep(.5, .78, n3(vec3(x.xz * 22., 6.))) * smoothstep(1., .45, r) * .65);
      }
      put(k * (face ? 1. - shade : 1.), 1.); return;
    }
  }
  // their shadows on the table
  if (d.y < 0.) {
    vec3 p = o + d * (-o.y / d.y);
    for (int i = 0; i < 3; i++) put(ink, smoothstep(.42, .16, length(p.xz - vec2(.08, GAP - .05) - ball(i))) * .32);
    for (int i = 0; i < 2; i++) put(ink, smoothstep(.42, -.16, length(p.xz - vec2(.16, GAP * float(i + 1) - .12)) - 1.4) * .42);
    put(ink, smoothstep(size_.x + .35, size_.x - .45, length(p.xz - rotiAt.xz - vec2(.5, -.35) * rotiAt.y)) * .2);
  }
}
#endif

void main() {
  vec2 uv = (gl_FragCoord.xy * 2. - size) / size.y - shift;
  vec3 f = normalize(aim - eye), s = normalize(cross(f, vec3(0, 1, 0))), d = normalize(f * lens + uv.x * s + uv.y * cross(s, f)), o = eye;
  col = vec3(0); left = 1.;
  float H = shape.z, tone = mixed * .5 + .25 * drop;
#define VISIT(Z, WHAT) if (abs(aim.z - Z) < 6.6) { WHAT(o - vec3(0, 0, Z), d); if (left < .01) { pixel = vec4(col, 1.); return; } }
#ifdef TRAY
  VISIT(trayZ, tray)
#endif
#ifdef MORTAR
  VISIT(mortarZ, mortar)
#endif
#ifdef SIEVE
  VISIT(sieveZ, sieve)
#endif
#ifdef HAIR
  VISIT(hairZ, hair)
#endif
#ifdef PLATE
  VISIT(plateZ, plate)
#endif
#ifdef ROUTE
  { vec2 seen = cup(o - home, d, shape.x, shape.y, 0., H); if (shown < .5 || seen.y <= max(seen.x, 0.)) trail(o, d); }
#endif
  if (shown < .5) { pixel = vec4(col, 1. - left); return; }
  o -= home;
  vec3 all_ = mix(base, done, min(1., mixed + drop * .25));

  // steam, in front of everything
  if (steam > .01) {
    vec3 from = o - vec3(0, 0, aim.z - home.z); float t = -dot(from, vec3(f.x, 0, f.z)) / dot(d, vec3(f.x, 0, f.z)); vec3 p = from + d * t; float x = dot(p, s), y = p.y - H * fill;
    if (y > 0. && y < 2. && abs(x) < 1.1) {
      float w = fbm(vec3(x * 1.1, y * .8 - clock * .28, clock * .07)); x += (w - .5) * 1.1 * smoothstep(0., 1.2, y);
      float v = smoothstep(.43, .72, fbm(vec3(x * 2.6, y * 1.05 - clock * .42, 3. + clock * .05)));
      put(vec3(1), v * smoothstep(.52, .05, abs(x)) * smoothstep(.0, .4, y) * smoothstep(1.9, .5, y) * .34 * steam);
    }
  }

#ifdef KITCHEN
  if (aim.z > .01) { kitchen(o, d); if (left < .01) { pixel = vec4(col, 1.); return; } }
#endif
#ifdef GARNISH
  // a wheel of lime on the rim, and a sprig of mint
  if (mint > .01) {
    float high = (1. - mint) * 2.6; vec3 nl = normalize(vec3(.22, .05, 1.)), c = vec3(-.69, H + .1 + high, .05), ul = normalize(cross(vec3(0, 1, 0), nl)), vl = cross(nl, ul);
    for (int i = 0; i < 5; i++) {
      vec3 a = normalize(i == 0 ? vec3(-.3, .5, .8) : i == 1 ? vec3(.62, .72, .4) : i == 2 ? vec3(-.72, .72, .2) : i == 3 ? vec3(1., .32, -.05) : vec3(.08, 1., -.15));
      vec3 b = vec3(.24, H - .04 + high * 1.25, -.1) + a * .24, v = vec3(0, .4, 1.), n = normalize(v - a * dot(v, a)), w = cross(n, a); float t = dot(b - o, n) / dot(d, n); vec3 x = o + d * t - b;
      float along = dot(x, a) / .25, side = dot(x, w) / .135, edge = (1. - along * along) * (.94 + .06 * sin(along * 30.)) - abs(side);
      if (abs(along) < 1. && edge > -.05) { vec3 fold = normalize(n + w * sign(side) * .5 + a * along * .35); float sun = max(dot(fold, normalize(vec3(-.7, .8, .5))), 0.);
        vec3 k = mix(vec3(.13, .38, .13), vec3(.38, .66, .24), .35 + .5 * n3(x * 9.)) * (.5 + .7 * sun) * (.9 + .1 * sin((along + abs(side) * .7) * 24.)); put(mix(k, vec3(.6, .8, .42), smoothstep(.09, .02, abs(side)) * .55), smoothstep(-.05, .03, edge)); }
    }
    for (int i = 0; i < 2; i++) { // the cut face first, then its thickness behind it
      vec3 b = c - nl * (.07 * float(i)); float t = dot(b - o, nl) / dot(d, nl); vec3 x = o + d * t - b; vec2 g = vec2(dot(x, ul), dot(x, vl)) / .32; float r = length(g), a = atan(g.y, g.x);
      if (r < 1.03) { float cell = abs(fract(a * 1.4324 + .1) - .5) * 2.; // nine pieces
        float flesh = smoothstep(.8, .76, r) * smoothstep(.1, .16, r) * smoothstep(1., .9, cell + .05 / max(r, .05) * .4);
        vec3 k = mix(vec3(.93, .96, .78), mix(vec3(.62, .78, .24), vec3(.82, .9, .45), n3(vec3(r * 5., a * 9., 2.)) * .7 + .3 * r), flesh);
        k = mix(k, vec3(.33, .56, .12), smoothstep(.87, .92, r)); put(i == 0 ? k * 1.02 : vec3(.24, .43, .09), smoothstep(1.03, .99, r)); }
    }
  }
#endif

  vec2 outer = cup(o, d, shape.x, shape.y, 0., H); bool hit = outer.y > max(outer.x, 0.);
  float st = spoon(o, d);
  if (st > 0. && (!hit || st < outer.x)) { put(hue, 1.); pixel = vec4(col, 1. - left); return; }

  // powder falling from the spoon, outside the glass part
  float surface = FLOOR + (H - FLOOR) * fill;
  if (pour > .01) {
    vec2 c = spoonAt.xz; float t = dot(c - o.xz, d.xz) / dot(d.xz, d.xz); vec3 p = o + d * t; float w = length(p.xz - c), y = (spoonAt.y - p.y);
    if (y > 0. && p.y > surface) {
      float spread = .045 + .05 * y, side = dot(vec3(p.x - c.x, 0, p.z - c.y), s);
      float g = smoothstep(.5, .66, n3(vec3(side * 62., p.y * 15. + clock * 30., clock * 1.3))) * .85 + .22;
      put(powder * (.82 + .3 * n3(vec3(side * 60., p.y * 60., clock))), smoothstep(spread, spread * .2, w) * g * pour * 1.15);
    }
  }

  if (hit) {
    vec3 p = o + d * outer.x, n; float sl = (shape.y - shape.x) / H;
    bool over = p.y > H - .002; float r = length(p.xz);
    vec3 in_ = d;
    if (!over) {
      n = normalize(vec3(p.x, -r * sl, p.z)); float e = 1. - abs(dot(n, d));
      if (glass < .5) { // a ceramic bowl, seen from outside
        float sun = max(dot(n, normalize(vec3(-.7, .8, .5))), 0.);
        vec3 c = mix(vec3(.95, .93, .89), field, .12) * (.5 + .55 * sun + .1 * p.y) * (.97 + .06 * n3(p * 9.));
        if (metal > .5) { vec3 shine = room(reflect(d, n)); c = mix(vec3(.3), shine * vec3(.9, .91, .93), .62) * (.6 + .4 * sun) * (.9 + .1 * n3(vec3(p.y * 60., 1., 1.))); } 
        put(c, 1.); col += .05 * room(reflect(d, n)) + pow(e, 4.) * .08; pixel = vec4(col, 1.); return;
      }
      float F = .04 + .9 * pow(e, 5.);
      vec3 shine = room(reflect(d, n)); col += left * F * shine; left *= 1. - F; col += left * max(shine - .95, 0.) * .5;
      put(mix(ink, field, .35), pow(e, 3.2) * .34);
      in_ = refract(d, n, 1. / 1.1);
    } else if (r > shape.y - WALL) { // the rim
      float a = atan(p.z, p.x);
      if (glass < .5) { put(mix(metal > .5 ? vec3(.86, .87, .88) : vec3(.98, .96, .93), field, .08) * (.82 + .18 * sin(a * 1. + 2.4)), 1.); pixel = vec4(col, 1.); return; }
      put(mix(field * .8, vec3(1), .55 + .45 * sin(a * 2. + 1.)), .62);
    }
    vec3 q = over ? p : p; // continue from the front of the glass
    float R0 = shape.x - WALL, R1 = shape.y - WALL;

    // thick glass at the bottom
    if (glass > .5) { vec2 b = cup(q - in_ * .001, in_, shape.x, shape.x + sl * FLOOR, 0., FLOOR); float l = b.y - max(b.x, 0.);
      if (l > 0.) { vec3 bp = q + in_ * max(b.x, 0.); float g = n3(vec3(bp.x * 5., bp.y * 22., bp.z * 5.)); put(mix(mix(field, vec3(1), .5), all_, .45 * step(.05, fill)) * (.72 + .7 * g), 1. - exp(-l * 1.5)); } }

    vec2 cav = cup(q, in_, R0, R1, FLOOR, H + .01);
    if (cav.y > max(cav.x, 0.)) {
      cav.x = max(cav.x, 0.);
      float Rs = mix(R0, R1, fill), top = surface - whirl * Rs * Rs * .5;
      // the surface is a shallow dish when stirred, and a hill for dough
      float A = -whirl * dot(in_.xz, in_.xz), B = in_.y - 2. * whirl * dot(q.xz, in_.xz), C = q.y - top - whirl * dot(q.xz, q.xz);
      float at = A * cav.x * cav.x + B * cav.x + C, t0 = cav.x, t1 = cav.y; bool wet = at < 0., face = false;
      float ra = 1e5, rb_ = 1e5;
      if (abs(A) < 1e-4) { ra = -C / B; } else { float h = B * B - 4. * A * C; if (h > 0.) { h = sqrt(h); ra = (-B - h) / (2. * A); rb_ = (-B + h) / (2. * A); if (ra > rb_) { float k = ra; ra = rb_; rb_ = k; } } }
      if (!wet) { float h = ra > cav.x ? ra : rb_; if (h > cav.x && h < cav.y) { t0 = h; wet = face = true; if (h == ra && rb_ < cav.y) t1 = rb_; } }
      else { if (ra > t0 && ra < t1) t1 = ra; else if (rb_ > t0 && rb_ < t1) t1 = rb_; }
      float sp = spoon(q, in_); vec3 spoonHue = hue; bool spoonIn = sp > cav.x && sp < cav.y;

      // inside wall above the drink
      float wallT = wet ? t0 : cav.y;
      if (spoonIn && sp < wallT) { put(spoonHue, 1.); }
      else if (glass < .5 && !wet) { vec3 w = q + in_ * cav.y; vec3 wn = normalize(vec3(-w.x, .5, -w.z)); float sun = max(dot(wn, normalize(vec3(-.7, .8, .5))), 0.);
        vec3 c = metal > .5 ? mix(vec3(.5), room(reflect(in_, wn)), .45) : mix(vec3(.95, .93, .89), field, .1);
        put(c * (.48 + .42 * sun + .12 * smoothstep(surface, H, w.y)) + all_ * .05, 1.); }

#ifdef KITCHEN
      // the ball of dough
      if (dome > .01 && left > .02) {
        vec3 r = vec3(.84, .43, .84) * mix(.5, 1., dome), c = vec3(0, mix(-.1, FLOOR + .39, dome), 0); float b = egg(q - c, in_, r);
        if (b > 0. && b < cav.y && (!wet || b < t0 + .02)) {
          vec3 x = q + in_ * b - c, n = normalize(x / (r * r) + (vec3(fbm(x * 2.2), fbm(x * 2.2 + 5.), fbm(x * 2.2 + 9.)) - .5) * 1.5); float sun = max(dot(n, normalize(vec3(-.7, .8, .5))), 0.);
          vec3 k = mix(done * 1.04, deep, smoothstep(.56, .74, n3(x * 30.)) * .75); put(k * (.5 + .58 * sun) * (.7 + .3 * smoothstep(-.35, .3, x.y)), 1.);
        }
      }

#endif
#ifdef SPICE
      // a stick of cinnamon and a few peppercorns, floating
      if (spice > .01 && face && left > .02) {
        mat2 m = rot(turn * .5); vec3 a = vec3(-.5, surface + .03 + (1. - spice) * 2.5, .3), b = vec3(.25, surface + .05 + (1. - spice) * 3., .52); a.xz = m * a.xz; b.xz = m * b.xz; float t = stick(q, in_, a, b, .08);
        if (t > cav.x && t < t0 + .07) { vec3 x = q + in_ * t, v = normalize(b - a), n = normalize(x - a - v * dot(x - a, v)); put(stick_ * (.45 + .75 * max(dot(n, normalize(vec3(-.7, .8, .5))), 0.)) * (.8 + .4 * n3(x * vec3(9., 40., 9.))), 1.); }
        for (int i = 0; i < 5; i++) { float k = float(i) * 2.4; vec3 c = vec3(cos(k) * (.25 + .11 * float(i)), surface + .01 + (1. - spice) * (2. + k * .2), -sin(k) * (.2 + .1 * float(i)) - .1); c.xz = m * c.xz; t = egg(q - c, in_, vec3(.05)); if (t > cav.x && t < t0 + .05) put(vec3(.13, .1, .08) + .25 * pow(max(dot(normalize(q + in_ * t - c), normalize(vec3(-.7, .8, .5))), 0.), 6.), 1.); }
      }
#endif
#ifdef GARNISH
      // ice
      vec3 iceAt[3]; iceAt[0] = vec3(-.2, .02, .14); iceAt[1] = vec3(.24, -.06, .1); iceAt[2] = vec3(0., .05, -.26);
      if (ice > .01 && left > .02) for (int i = 0; i < 3; i++) {
        float fall = clamp(ice * 1.9 - float(i) * .4, 0., 1.); vec3 c = iceAt[i] + vec3(0, surface - .05 + (1. - fall * fall) * 2.6 + .018 * sin(clock * 1.2 + float(i) * 2.), 0);
        mat2 m = rot(.5 + float(i) * 1.3 + turn * .1), k = rot(.25 + float(i) * .2); vec3 lo = q - c, ld = in_; lo.xz = m * lo.xz; ld.xz = m * ld.xz; lo.xy = k * lo.xy; ld.xy = k * ld.xy;
        vec3 inv = 1. / ld, n1 = inv * lo, kk = abs(inv) * .185, a = -n1 - kk, b = -n1 + kk; float tn = max(max(a.x, a.y), a.z), tf = min(min(b.x, b.y), b.z);
        if (tn < tf && tf > 0. && tn < cav.y) { vec3 h = abs(lo + ld * tn) / .185; float e1 = max(min(h.x, h.y), max(min(h.y, h.z), min(h.x, h.z)));
          vec3 wn = step(a.yzx, a.xyz) * step(a.zxy, a.xyz) * -sign(ld); wn.xy = wn.xy * k; wn.xz = wn.xz * m; float under = smoothstep(.06, -.1, (q + in_ * tn).y - surface);
          put(mix(vec3(1), drink(tone) * 1.25 + .1, under * .7), (.1 + .55 * smoothstep(.8, .99, e1) + .16 * n3(lo * 7. + ld * tn * 7.)) * (1. - under * .45)); col += left * max(room(reflect(in_, wn)) - .9, 0.) * .3 * (1. - under * .7); }
      }

#endif
      // the drink itself
      if (wet && left > .02 && fill > .05) {
        vec3 e = q + in_ * t0;
        if (face) { // looking at the surface
          vec3 nn = normalize(vec3(-2. * whirl * e.x, 1., -2. * whirl * e.z) + (glass < .5 ? .3 : .025) * (vec3(swirl(e + vec3(.04, 0, 0), surface, Rs).x, 0, swirl(e + vec3(0, 0, .04), surface, Rs).x) - swirl(e, surface, Rs).x) * vec3(-9., 0, -9.) * (1. - .5 * mixed));
          float F = (.03 + .6 * pow(1. - abs(dot(nn, in_)), 5.)) * wet_; vec3 shine = room(reflect(in_, nn)); col += left * F * shine; left *= 1. - F;
          col += left * max(shine - 1., 0.) * (glass < .5 ? .16 : .3) * wet_;
          float rr = length(e.xz) / Rs; vec2 fq = rot(turn * .8) * e.xz;
          float bub = smoothstep(.5, .68, n3(vec3(fq * 24., clock * .1))) * .5 + smoothstep(.45, .7, fbm(vec3(fq * 4., 2.))) * .7;
          put(mix(all_, vec3(1), .72), foam * bub * (.35 + .65 * smoothstep(.55, 1., rr)) * .8);
        } else { float l = (e.y - surface) + whirl * (Rs * Rs * .5 - dot(e.xz, e.xz)); put(mix(all_, vec3(1), .6), smoothstep(-.035, -.005, l) * .4); }
        float end = t1; bool meet = spoonIn && sp > t0 && sp < t1; if (meet) end = sp;
        const float N = 15.; float dt = (end - t0) / N, t = t0 + dt * (.25 + .6 * grain(gl_FragCoord.xy));
        vec2 sunXZ = normalize(vec2(-.7, .5));
        for (float i = 0.; i < N; i++) {
          vec3 x = q + in_ * t; vec2 w = swirl(x, surface, Rs); float rr = length(x.xz) / Rs;
          float lit = glass > .5 ? (face ? .96 + .07 * dot(x.xz / Rs, sunXZ) : .82 + .24 * dot(x.xz / Rs, sunXZ) + .12 * smoothstep(0., surface, x.y)) : (.9 + .2 * dot(x.xz / Rs, -sunXZ) + (w.x - .5) * .12) * (1. - .22 * smoothstep(.82, 1., rr) );
          float thick = mix(thinBase, thinDone, min(1., mixed * 1.2)) + w.y * 9.;
          put(drink(w.x) * lit * mix(vec3(1.1, .97, .84), vec3(1), smoothstep(.55, .95, lit)), 1. - exp(-thick * dt)); // warm shadows, not grey ones
          if (left < .015) break; t += dt;
        }
        if (meet) put(spoonHue * mix(vec3(1), drink(tone), .6), 1.);
      }
      if (glass > .5) { vec3 b = q + in_ * cav.y; if (b.y < H) { vec3 bn = normalize(vec3(-b.x, 0, -b.z)); float e2 = 1. - abs(dot(bn, in_)); col += left * max(room(reflect(in_, bn)) - .9, 0.) * .2; put(mix(ink, field, .5), pow(e2, 4.) * .25); } }
    }
  }

#ifdef STOVE
  if (home.y > .01) { stove(o + vec3(0, home.y, 0), d); pixel = vec4(col, 1. - left); return; }
#endif
  // the table: shadow, coloured light through the drink, and a small heap of powder
  if (d.y < 0. && left > .01) {
    vec3 p = o + d * (-o.y / d.y);
    if (heap > .01) { vec3 hc = glass > .5 ? vec3(1.16, 0, .72) : vec3(.88, 0, 1.5); vec2 h = cup(o - hc, d, .44, .03, 0., .23 * heap);
      if (h.y > max(h.x, 0.)) { vec3 x = o - hc + d * h.x; float b = fbm(x * 9.); vec3 n = normalize(vec3(x.x, .3, x.z) + (vec3(n3(x * 42.), n3(x * 42. + 3.), n3(x * 42. + 7.)) - .5) * .75); float sun = max(dot(n, normalize(vec3(-.7, .8, .5))), 0.);
        float rim = length(x.xz) / .44; put(powder * (.44 + .72 * sun) * (.78 + .44 * b), smoothstep(1.02, .86, rim + (n3(x * 17.) - .5) * .3)); }
      else { float q = length(p.xz - hc.xz); put(powder * .8, step(.7 + .24 * smoothstep(.4, .8, q), n3(vec3(p.xz * 46., 1.))) * smoothstep(.82, .42, q) * heap); put(ink, smoothstep(.62, .3, length(p.xz - hc.xz - vec2(.1, -.05))) * .22 * heap); } }
    vec2 far = vec2(.88, -.6) * H * .8; float k = clamp(dot(p.xz, far) / dot(far, far), 0., 1.), dist = length(p.xz - far * k) - mix(shape.x, shape.y, k);
    float soft = smoothstep(.1 + .5 * k, -.3 - .25 * k, dist), near_ = smoothstep(.34, -.06, length(p.xz) - shape.x);
    float through = glass * smoothstep(.06, .5, fill) * smoothstep(.1, -.35, dist) * smoothstep(1.1, .25, k) * (1. - .55 * smoothstep(3., 14., thinDone * mixed + thinBase * (1. - mixed)));
    float wave = .75 + .5 * n3(vec3(p.xz * 2.4, clock * .12));
    put(mix(ink, all_ * 1.05, .85 * through), clamp(soft * .24 + near_ * .34 + through * .3 * wave, 0., .72));
  }
  pixel = vec4(col, 1. - left);
}`;

/* ---------- Small maths ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
const vec = { add: (a, b, k = 1) => a.map((x, i) => x + b[i] * k), dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit: (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); }, cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lerp: (a, b, t) => a.map((x, i) => lerp(x, b[i], t)) };
const colour = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** Reads the story at one moment and blends between its two nearest lines. */
function moment(story, at) {
  let from = { ...START }, start = 0;
  for (const [when, change] of story) {
    const to = { ...from, ...change };
    if (at <= when) { const t = when > start ? ease((at - start) / (when - start)) : 1; for (const key in to) to[key] = lerp(from[key], to[key], t); return to; }
    from = to; start = when;
  }
  return from;
}

/** Turns the spoon number (0 to 5) into a place and a direction. */
function spoonPose(n, spin, kit, level) {
  const H = kit.shape[2], r = kit.tall ? .27 : .5, c = Math.cos(spin), s = Math.sin(spin);
  const above = { at: [.02, H + .62, .05], way: [.78, .44, -.42], face: [0, 1, 0] };
  const upright = { at: [r * c, H + .75, r * s], way: [.24 + .12 * c, .95, .1 * s], face: [-s, .1, c] };
  const low = kit.tall ? Math.max(.34, level * .32) : level - .04;
  // In a glass the handle leans on a point inside the rim, so it never cuts through the side.
  const inside = { at: [r * c, low, r * s], way: kit.tall ? vec.unit([.24 + .2 * c - r * c, H - low, .2 * s - r * s]) : [.5 + .16 * c, .93, .14 * s], face: [-s, .1, c] };
  const blend = (a, b, t) => ({ at: vec.lerp(a.at, b.at, t), way: vec.lerp(a.way, b.way, t), face: vec.lerp(a.face, b.face, t) });
  let pose;
  if (n <= 1) { pose = blend(above, above, 0); pose.at = vec.add(pose.at, [(1 - ease(n)) * 4.2, (1 - ease(n)) * .8, 0]); }
  else if (n <= 2) pose = above;
  else if (n <= 3) { const t = n - 2; pose = t < .5 ? blend(above, upright, ease(t * 2)) : blend(upright, inside, ease(t * 2 - 1)); }
  else if (n <= 4) pose = inside;
  else pose = { ...inside, at: vec.add(inside.at, [(n - 4) * .6, ease(n - 4) * 4.4, 0]) };
  const x = vec.unit(pose.way); let y = vec.add(pose.face, x, -vec.dot(pose.face, x)); y = vec.unit(y);
  let z = vec.cross(x, y);
  const tip = clamp(n - 1) * (n <= 2 ? 1 : Math.max(0, 1 - (n - 2) * 3)) * 1.15, ct = Math.cos(tip), sn = Math.sin(tip); // tilt to pour
  const y2 = vec.add(y.map((v) => v * ct), z, sn), z2 = vec.add(z.map((v) => v * ct), y, -sn);
  return { at: pose.at, way: [x[0], y2[0], z2[0], x[1], y2[1], z2[1], x[2], y2[2], z2[2]] };
}

function noise() { // a small block of soft noise that repeats without a seam
  const n = 32, out = new Uint8Array(n ** 3); let seed = 7;
  for (let i = 0; i < out.length; i++) { seed = (seed * 16807) % 2147483647; out[i] = seed & 255; }
  const smooth = new Uint8Array(out.length), at = (x, y, z) => out[((z + n) % n) * n * n + ((y + n) % n) * n + (x + n) % n];
  for (let z = 0, i = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++, i++) smooth[i] = (at(x, y, z) * 2 + at(x + 1, y, z) + at(x, y + 1, z) + at(x, y, z + 1)) / 5;
  return smooth;
}

/* ---------- Where the camera goes ----------
   Every recipe is a row of stations, each one GAP further on. A station is a vessel, or a thing that lies flat.
   view: turn, height of the camera, distance, height it looks at, how much room it needs sideways */
const GAP = 10;
const at_ = (name, view) => ({ name, view }), vessel = (kit, more = {}) => ({ name: 'vessel', kit, view: [...kit.view, kit.tall ? .75 : 1.04], ...more });
const HAIR = at_('hair', [-.14, .84, 6.1, -.05, 1.42]), PLATE = at_('plate', [-.3, .8, 5.6, .05, 1.04]);
const ROUTES = {
  hot: () => [vessel(PAN), vessel(GLASS)], iced: () => [vessel(PAN), vessel(GLASS)], lassi: () => [vessel(BOWL), vessel(GLASS)],
  bowl: () => [vessel(BOWL), HAIR], pack: () => [vessel(BOWL), PLATE], wash: () => [vessel(BOWL), vessel(GLASS), HAIR], oil: () => [vessel(PAN), vessel(GLASS), HAIR],
  make: (scene) => [at_('tray', [-.35, .86, 5.9, 0, 1.06]), at_('mortar', [-.3, .66, 5.9, .72, 1]), at_('sieve', [-.28, .44, 6.9, 1.02, 1]), vessel(scene.use === 'bowl' ? BOWL : GLASS)],
};
const PARTS = { hot: 'STOVE STRAIN SPICE', iced: 'STOVE STRAIN GARNISH', lassi: 'STRAIN', bowl: 'HAIR', pack: 'PLATE', wash: 'STRAIN HAIR', oil: 'STOVE STRAIN HAIR', make: 'TRAY MORTAR SIEVE', menu: 'GARNISH', dough: 'KITCHEN' };
const PIECES = ['leaf', 'root', 'fruit', 'pod', 'lump', 'quill', 'slice', 'petal', 'seed'];

/* How fast a scene may play, in steps a second. However hard you scroll, it never goes faster than this,
   unless you are more than one step ahead. Then it catches up smoothly. */
const PACE = { menu: .3, dough: .42, make: .42 }, NORMAL = .42;

export async function start(section) {
  const stage = section.querySelector('.mix-stage'), list = section.querySelector('.mix-steps'), steps = [...list.children];
  const colours = ['base', 'done', 'deep', 'powder', 'ink', 'field', 'fresh', 'dried', 'dyed', 'sweet', 'stick'];
  const scenes = JSON.parse(section.dataset.scenes).map((s) => ({ ...s, ...Object.fromEntries(colours.filter((k) => s[k]).map((k) => [k, colour(s[k])])) }));
  const kind = section.dataset.kind, story = STORIES[kind], menu = kind === 'menu', route = ROUTES[kind]?.(scenes[0]), pace = PACE[kind] ?? NORMAL;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 820px)');
  const canvas = Object.assign(document.createElement('canvas'), { ariaHidden: 'true' });
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  if (!gl) throw new Error('No 3D on this device'); // app.js then shows the steps as a short list

  // Build the program without freezing the page.
  const quick = gl.getExtension('KHR_parallel_shader_compile'), program = gl.createProgram();
  const extra = ((route ? 'ROUTE ' : '') + PARTS[kind]).split(' ').map((part) => `#define ${part}\n`).join('') + `#define PIECE ${Math.max(0, PIECES.indexOf(scenes[0].piece))}\n`; // each recipe builds only the parts it needs
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT.replace('es\n', 'es\n' + extra)]]) { const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader); }
  gl.linkProgram(program);
  while (quick && !gl.getProgramParameter(program, quick.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 30));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(program).map((s) => gl.getShaderInfoLog(s)).join('\n'));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_3D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, 32, 32, 32, 0, gl.RED, gl.UNSIGNED_BYTE, noise());
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_WRAP_R, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_3D, k, v);
  const where = {}, set = (name, ...v) => { const at = name in where ? where[name] : (where[name] = gl.getUniformLocation(program, name)); if (!at) return; v = v.flat(); v.length === 9 ? gl.uniformMatrix3fv(at, false, v) : v.length > 9 ? gl.uniform4fv(at, v) : gl[`uniform${v.length}f`](at, ...v); };

  let sharp = clamp(devicePixelRatio, 1.25, innerWidth < 821 ? 1.5 : 2), slow = 0, frames = 0;
  let at = 0, speed = 0, last = 0, clock = 0, turn = 0, seen = false, going = false, fresh = true, now = -1, look = [0, 0], want = [0, 0];
  const resize = () => { const w = Math.round(canvas.clientWidth * sharp), h = Math.round(canvas.clientHeight * sharp); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); } };

  /** The camera on its way along the stations, and the vessel in front of it, if there is one. */
  function journey(m) {
    const leg = clamp(Math.floor(m.stop + 1e-6), 0, route.length - 1), next = Math.min(route.length - 1, leg + 1), part = m.stop - leg, here = route[part > .58 ? next : leg], spot = part > .58 ? next : leg;
    const between = ease(part / .3) * ease((1 - part) / .3), view = route[leg].view.map((v, i) => lerp(v, route[next].view[i], ease(part)));
    if (here.kit && route.slice(0, spot).some((r) => r.kit)) Object.assign(m, { fill: m.fill2, spoon: m.spoon2, spin: m.spin2, drop: 1, mix: 1, twist: 0, spice: 0 }); // the second vessel has its own level and spoon
    else Object.assign(m, { foam: here.name === 'vessel' && kind !== 'make' ? 0 : m.foam, flow: 0, strain: 0, ice: 0, mint: 0 });
    return { kit: here.kit, spot, between, view };
  }

  function draw() {
    const n = steps.length, i = clamp(Math.floor(at), 0, n - 1);
    const local = menu ? at - i : at, m = moment(story, local);
    let scene = scenes[menu ? i : 0];
    if (menu && i > 0 && local < .1) { const before = moment(story, 1); m.fill = lerp(before.fill, .04, ease(local / .08)); if (local < .08) { scene = { ...scenes[i - 1], field: scene.field, ink: scene.ink }; Object.assign(m, { mix: 1, drop: 1 }); } }
    if (menu) { // the iced tea gets its ice, lime and mint here too
      if (scenes[i].kind === 'iced') { m.ice = ease((local - .8) / .12); m.mint = ease((local - .88) / .1); }
      else if (scenes[i - 1]?.kind === 'iced' && local < .08) m.ice = m.mint = 1 - ease(local / .05);
    }
    if (scene.flameOff) m.flame *= 1 - ease((at - .95) / .15);
    const trip = route ? journey(m) : null, kit = trip ? trip.kit ?? GLASS : kind === 'dough' ? BOWL : GLASS;
    if (m.mint) scene = { ...scene, done: vec.lerp(scene.done, [.89, .12, .3], m.mint * .75), deep: vec.lerp(scene.deep, [.66, .05, .2], m.mint * .75) }; // lime turns hibiscus a brighter red
    const H = kit.shape[2], level = .13 + (H - .13) * m.fill, pose = spoonPose(m.spoon, turn * .9 + 1.2, kit, level);
    const wide = stage.clientWidth / stage.clientHeight, sway = calm.matches ? 0 : Math.sin(clock * .22) * .05, hop = Math.sin(Math.PI * clamp(m.stop - 1)) * .7 + Math.sin(Math.PI * m.flip) * .62;
    const [side, up, far, mid, room] = trip ? trip.view : [...kit.view, kit.tall ? .75 : 1.04], away = trip ? trip.between : Math.min(1, m.stop);
    const a = side + look[0] * .22 + sway + (at / n - .5) * (phone.matches ? .2 : .36), b = clamp((trip ? lerp(up, .9, away) : up + .16 * away) + look[1] * .1 + (menu ? 0 : m.spin * .06), .1, 1.2), zoom = far * (wide < room ? room / wide : 1) * (1 - .06 * ease(at / n));
    const lift = kit.lift ?? 0, base = trip ? trip.spot * GAP : 0;
    const aim = trip ? [0, lerp(mid + (trip.kit ? (kit.tall ? .22 : .18) + lift : 0), .12, away), m.stop * GAP] : [0, lerp(mid + (kit.tall ? .22 : .18), .12, away), m.stop * 7 + .2 * away];
    if (kind === 'dough') {
      const rolled = ease(m.pin - 1), gone = m.pin < 1 ? 1 - ease(m.pin) : ease(m.pin - 2);
      set('rotiAt', 0, lerp(.16, .1, clamp(m.stop - 1)) + hop, Math.max(1, m.stop) * 7); set('rolled', rolled); set('cook', m.cook); set('flip', m.flip); set('puff', m.puff);
      set('pinAt', gone * -.7, .3 + .68 * (1 - rolled) * (1 - Math.abs(Math.sin(rolled * Math.PI * 3)) * .6) + .07 + gone * 4.5, 7 + Math.sin(rolled * Math.PI * 4) * .62 - gone * .8);
    }
    if (kind === 'make') {
      const g = turn * 1.15, busy = clamp(m.spin * 2), down = .62 - .1 * m.grind + Math.abs(Math.sin(clock * 2.6)) * .16 * busy + (1 - ease(m.pestle)) * 3.6, r = .34;
      for (const [k, name] of ['tray', 'mortar', 'sieve'].entries()) set(name + 'Z', k * GAP);
      const many = ['fruit', 'lump'].includes(scene.piece) ? 13 : 17; // like the seeds of a sunflower, each one a little out of line
      set('spot', Array.from({ length: many }, (_, i) => { const out = Math.sqrt((i + .5) / many) * 1.28, way = (i + .5) * 2.39996, fell = clamp(m.laid * 1.7 - i * .7 / many); return [Math.cos(way) * out, .2 + .05 * (i * .37 % 1) + (1 - fell * fell) * 4.4, Math.sin(way) * out, .4 + i * 2.117]; }).flat());
      set('laid', m.laid); set('dry', m.dry); set('fresh', scene.fresh); set('dried', scene.dried); set('grind', m.grind);
      set('pestle', Math.cos(g) * r, down, Math.sin(g) * r); set('pestleTop', Math.cos(g) * .2 + .75, down + 2, Math.sin(g) * .2 - .35);
      set('pile', m.pile); set('rain', m.rain); set('sieveAt', Math.sin(clock * 8) * .07 * m.rain + (1 - ease(m.sieve)) * 4.4, 1.72 + (1 - ease(m.sieve)) * .6, Math.cos(clock * 6.3) * .03 * m.rain);
    }
    if (route?.at(-1).name === 'hair') {
      set('hairZ', (route.length - 1) * GAP); set('coat', m.coat); set('rinse', m.rinse); set('foamy', kind === 'wash' ? 1 : 0); set('oily', kind === 'oil' ? 1 : 0); set('dye', scene.dyed ? 1 : 0); set('dyed', scene.dyed ?? [0, 0, 0]);
      set('paste', kind === 'wash' ? vec.lerp(scene.done, [1, .98, .93], .82) : scene.done);
    }
    if (kind === 'pack') {
      const x = lerp(-1.5, 1.35, m.coat), y = Math.sin(m.coat * 22) * .2 * (m.coat < 1 ? 1 : 0), off = 1 - ease(m.brush);
      set('plateZ', GAP); set('coat', m.coat); set('rinse', m.rinse); set('harden', m.dry); set('paste', scene.done); set('brushAt', .955 * x + .296 * y + off * 1.6, .2 + off * 3.4, -.296 * x + .955 * y + off * .4);
    }
    // The picture is wider than its column, but the glass stays in the middle of the column.
    set('size', canvas.width, canvas.height); set('shift', (stage.clientWidth * sharp - canvas.width) / canvas.height, 0); set('lens', 2.75); set('clock', clock); set('turn', turn);
    set('aim', aim); set('eye', vec.add(aim, [Math.sin(a) * Math.cos(b) * zoom, Math.sin(b) * zoom, Math.cos(a) * Math.cos(b) * zoom]));
    set('home', 0, lift, base); set('shown', !trip || trip.kit ? 1 : 0); set('trailEnd', trip ? (route.length - 1) * GAP : 0); set('trailOn', ease((b - .5) / .22)); set('metal', kit.metal ?? 0); set('flame', m.flame); set('flow', m.flow); set('strain', m.strain); set('spice', m.spice); set('stick_', scene.stick ?? [.54, .29, .14]);
    set('shape', kit.shape); set('glass', kit.glass);
    for (const key of ['base', 'done', 'deep', 'ink', 'field', 'powder']) set(key, scene[key]);
    if (trip?.kit && trip.spot > 0 && kind !== 'make' && scene.sweet) set('powder', scene.sweet); // the second spoon brings honey, not powder
    set('fill', m.fill); set('whirl', m.spin * (kit.tall ? .5 : .1)); set('dome', m.dome); set('wet_', kind === 'dough' ? 0 : 1); set('mixed', m.mix); set('drop', m.drop); set('twist', m.twist * .6); set('foam', m.foam * scene.foam); set('steam', m.steam * scene.steam * (trip ? 1 - trip.between : 1)); set('ice', m.ice); set('mint', m.mint);
    set('spoonAt', pose.at); set('spoonWay', pose.way); set('mound', 1 - ease(clamp((m.spoon - 1.1) / .8))); set('pour', ease(clamp((m.spoon - 1.08) / .15)) * (1 - ease(clamp((m.spoon - 1.85) / .2))));
    set('wood', kit.tall ? 0 : 1); set('thinBase', scene.thin[0]); set('thinDone', scene.thin[1]); set('heap', lift ? 0 : 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (i !== now) { now = i; steps.forEach((step, k) => step.classList.toggle('now', k === i)); if (menu) { const s = JSON.parse(section.dataset.scenes)[i]; for (const key of ['field', 'ink']) section.style.setProperty('--' + key, s[key]); section.style.setProperty('--pigment', s.powder); } }
  }

  function frame(time) {
    if (!seen) { going = false; return; }
    const dt = clamp((time - last) / 1000, 0, .05); last = time;
    const box = list.getBoundingClientRect(), goal = clamp((innerHeight * (phone.matches ? .8 : .62) - box.top) / box.height) * steps.length;
    // With animations turned off, every step is shown finished, with no movement in between.
    if (calm.matches) at = clamp(Math.ceil(goal), 1, steps.length) - .001;
    else if (fresh) { at = goal; speed = 0; }
    else {
      const gap = goal - at, most = pace + Math.max(0, Math.abs(gap) - 1) * 1.2;
      speed += (clamp(gap * 2.6, -most, most) - speed) * (1 - Math.exp(-5 * dt)); at = clamp(at + speed * dt, 0, steps.length);
    }
    fresh = false;
    if (!calm.matches) { clock += dt; const n = menu ? at - Math.floor(Math.min(at, steps.length - .001)) : at, m = moment(story, n); turn -= dt * (.08 + Math.max(m.spin, m.spin2) * 2); look = look.map((v, i) => v + (want[i] - v) * (1 - Math.exp(-2.5 * dt))); }
    resize(); draw();
    // If this device struggles, draw fewer dots instead of fewer frames.
    if (++frames > 20 && time - frame.before > 24) slow++; else slow = Math.max(0, slow - .5);
    if (slow > 12 && sharp > .7) { sharp *= .8; slow = 0; frames = 0; }
    frame.before = time;
    requestAnimationFrame(frame);
  }
  const run = () => { if (!going) { going = fresh = true; last = frame.before = performance.now(); frames = 0; requestAnimationFrame(frame); } };
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) run(); }).observe(stage); // also pauses while the short list is showing
  if (matchMedia('(hover: hover)').matches) section.addEventListener('pointermove', (e) => { want = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
  canvas.addEventListener('webglcontextlost', () => { seen = false; section.classList.remove('live'); section.classList.add('plain'); canvas.remove(); });
  stage.append(canvas); resize(); draw(); section.classList.add('live');
}
