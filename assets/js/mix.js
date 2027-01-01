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
   The person: lift: the hand comes up   sip   drunk: how much is gone   bite: how much roti is left   chew   hands: in the hair   brush: on the face   coat: the paste goes on   dry   rinse: water takes it off   shine   joy: from tired to a wide smile   warm: rosy cheeks and a soft light
   From plant to powder: laid: pieces fall on the tray   dry   pestle: arrives   grind   sieve: arrives   rain: powder falls   pile: the heap grows */
const START = { fill: .04, drop: 0, mix: 0, spin: 0, twist: 0, spoon: 0, foam: 0, steam: 0, ice: 0, dome: 0, mint: 0, stop: 0, pin: 0, cook: 0, flip: 0, puff: 0, fill2: .03, spoon2: 0, spin2: 0, strain: 0, flow: 0, flame: 0, spice: 0, coat: 0, rinse: 0, brush: 0, lift: 0, sip: 0, drunk: 0, bite: 1, chew: 0, hands: 0, shine: 0, joy: 0, warm: 0, laid: 0, dry: 0, pestle: 0, grind: 0, sieve: 0, rain: 0, pile: 0 };
// Most recipes begin in a pan or a bowl: the powder goes in and is stirred until the colour is even.
const PAN_STORY = [[0, { flame: 1, fill: .05 }], [.1, {}], [.5, { fill: .72 }], [.62, { spice: 1 }], [.95, { steam: .7, spoon: 0 }], [1.15, { spoon: 1 }], [1.35, { spoon: 2, drop: .8 }], [1.5, { spoon: 3, drop: 1, twist: 1.5 }], [1.62, { spoon: 4, spin: .7, twist: 3 }], [1.92, { mix: 1, twist: 6, spin: .6 }], [2.02, { spoon: 5, spin: .1, flame: 0 }], [2.08, {}]];
const BOWL_STORY = [[0, { fill: .62 }], [.12, { spoon: 1 }], [.35, { spoon: 2, drop: 1 }], [.5, { spoon: 3, twist: 1 }], [.65, { spoon: 4, spin: .55, twist: 3 }], [1, { mix: .8, twist: 6, spin: .5 }]];
const INTO_GLASS = (from, fill = .74) => [[from + .4, { stop: 1, steam: 0 }], [from + .5, { strain: 1 }], [from + .54, { flow: 1 }], [from + .86, { fill2: fill, steam: .4 }], [from + .89, { flow: 0 }]];
// The person takes the glass, drinks, and feels good. stop is the station where they wait.
const DRINKS = (from, stop) => [[from + .34, { stop }], [from + .46, { lift: 1 }], [from + .53, { sip: 1 }], [from + .74, { drunk: 1 }], [from + .8, { sip: 0, warm: .8 }], [from + .9, { lift: 0, joy: .7 }], [from + .97, { joy: 1, warm: 1 }]];
const STORIES = {
  hot: [...PAN_STORY, ...INTO_GLASS(2.08), [3.1, { strain: 0 }], [3.18, { spoon2: 1 }], [3.34, { spoon2: 2 }], [3.48, { spoon2: 3 }], [3.58, { spoon2: 4, spin2: .6 }], [3.78, { foam: .8 }], [3.9, { spoon2: 5, spin2: .05, foam: 1, steam: 1 }], ...DRINKS(4, 2)],
  iced: [...PAN_STORY, ...INTO_GLASS(2.08, .66), [3.1, { strain: 0, steam: 0 }], [3.5, { ice: 1, fill2: .76 }], [3.85, { mint: 1 }], ...DRINKS(4, 2)],
  lassi: [[0, { fill: .34 }], [.15, { spoon: 1 }], [.45, { spoon: 2, drop: 1 }], [.65, { spoon: 3, twist: 1 }], [.95, { spoon: 4, spin: .5, twist: 3, mix: .35 }], [1.2, {}], [1.7, { fill: .74, spin: .3 }], [2, {}], [2.15, { spin: .9 }], [2.75, { mix: 1, twist: 8, spin: .9 }], [2.9, { spoon: 5, spin: .1 }], [3.28, { stop: 1 }], [3.36, { flow: 1 }], [3.72, { fill2: .8, foam: .6 }], [3.76, { flow: 0 }], [3.9, { foam: 1 }], ...DRINKS(4, 2)],
  bowl: [...BOWL_STORY, [1.5, { mix: 1, twist: 8, spin: .3 }], [1.7, { spoon: 5, spin: .04 }], [1.8, {}], [2.15, { stop: 1 }], [2.27, { hands: 1 }], [2.85, { coat: 1 }], [2.97, { hands: 0, joy: .2 }], [3.25, {}], [3.85, { rinse: 1 }], [4.1, {}], [4.5, { shine: 1, joy: .6 }], [4.85, { joy: 1, warm: .5 }]],
  pack: [...BOWL_STORY, [1.3, { mix: 1, twist: 8, spin: .3 }], [1.5, { spoon: 5, spin: .04 }], [1.8, {}], [2.15, { stop: 1 }], [2.27, { brush: 1 }], [2.84, { coat: 1 }], [2.96, { brush: 0, joy: .2 }], [3.35, { dry: 1 }], [3.45, {}], [3.9, { rinse: 1 }], [4.1, {}], [4.5, { shine: 1, joy: .6 }], [4.85, { joy: 1, warm: .6 }]],
  wash: [...BOWL_STORY, [1.1, { mix: 1, spoon: 5, spin: .05 }], ...INTO_GLASS(1.1, .7), [2.02, { strain: 0, foam: 1 }], [2.1, {}], [2.42, { stop: 2 }], [2.54, { hands: 1 }], [2.9, { coat: 1, joy: .25 }], [3.15, {}], [3.28, { hands: 0 }], [3.88, { rinse: 1 }], [4.1, {}], [4.5, { shine: 1, joy: .6 }], [4.85, { joy: 1, warm: .5 }]],
  oil: [...PAN_STORY, ...INTO_GLASS(2.08, .8), [3.02, { strain: 0 }], [3.08, {}], [3.4, { stop: 2 }], [3.5, { hands: 1 }], [3.95, { coat: 1, joy: .4 }], [4.2, {}], [4.4, { hands: 0, shine: .6 }], [4.6, { shine: 1, joy: .7 }], [4.88, { joy: 1, warm: .6 }]],
  // Every herb page: from the plant on the tray to the powder in your glass or bowl, and to the person who uses it
  make: [[0, { laid: .16 }], [.45, { laid: 1 }], [.95, { dry: 1 }], [1.02, {}], [1.3, { stop: 1 }], [1.4, { pestle: 1 }], [1.48, { spin: .8 }], [1.9, { grind: 1 }], [1.97, { spin: 0 }], [2.02, { pestle: .999 }], [2.3, { stop: 2 }], [2.38, { sieve: 1 }], [2.44, { rain: 1 }], [2.88, { pile: 1 }], [2.94, { rain: 0 }], [3.02, { fill: .62 }], [3.3, { stop: 3 }], [3.38, { spoon: 1 }], [3.52, { spoon: 2, drop: .85 }], [3.62, { spoon: 3, drop: 1, twist: 1 }], [3.7, { spoon: 4, spin: .7, twist: 3 }], [3.92, { mix: 1, twist: 6, foam: .6, steam: 1 }], [4.01, { spin: .1, dry: 0 }],
    [4.27, { stop: 4 }], [4.36, { lift: 1, hands: 1, brush: 1 }], [4.41, { sip: 1, bite: .55 }], [4.6, { drunk: 1, coat: 1 }], [4.65, { sip: 0, hands: 0, brush: 0, warm: .7 }], [4.82, { rinse: 1, lift: 0 }], [4.92, { shine: 1, joy: .7 }], [4.98, { joy: 1, warm: 1 }]],
  dough: [[0, { fill: .5 }], [.15, { spoon: 1 }], [.45, { spoon: 2, drop: 1 }], [.65, { spoon: 3, twist: 1 }], [1, { spoon: 4, spin: .5, twist: 5, mix: .5 }], [1.35, { mix: .9, twist: 8, spin: .4 }], [1.5, { spoon: 5, spin: .1, mix: 1, fill: .42, dome: .3 }], [1.8, { dome: 1, fill: .05, spin: 0 }], [1.95, {}],
    [2.3, { stop: 1 }], [2.42, { pin: 1 }], [2.85, { pin: 2 }], [2.98, { pin: 3 }], [3.25, { stop: 2 }], [3.42, { cook: 1 }], [3.62, { flip: 1 }], [3.8, { puff: 1, steam: 1 }], [4.02, {}], [4.34, { stop: 3, steam: 0 }], [4.45, { lift: 1 }], [4.52, { bite: .6 }], [4.58, { chew: 1, lift: .5 }], [4.72, { joy: .4, warm: .5 }], [4.78, { lift: 1, chew: 0 }], [4.83, { bite: .2 }], [4.88, { lift: 0, chew: 1 }], [4.95, { joy: 1, warm: 1 }], [5, { chew: 0 }]],
  // The home page: one glass, a new drink for every step.
  menu: [[0, {}], [.07, {}], [.17, { fill: .74 }], [.21, { spoon: 1 }], [.3, { spoon: 2, drop: 1 }], [.36, { spoon: 3, twist: 1.5 }], [.47, { spoon: 4, spin: .9, twist: 6, mix: .8 }], [.52, { mix: 1, spin: .6, foam: .5 }], [.56, { spoon: 5, spin: .1 }], [.6, {}], [.7, { stop: 1 }], [.75, { lift: 1 }], [.78, { sip: 1 }], [.87, { drunk: 1 }], [.9, { sip: 0, warm: .7 }], [.94, { lift: 0, joy: .8 }], [.97, { joy: 1, warm: 1 }]],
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

#ifdef PERSON
/* ---------- A person ----------
   Built from soft shapes that melt into each other. A ray walks towards them in small steps until it touches one.
   Sizes: the head is about 1.3 high, its middle is at 2.1, and the table is at 0. */
uniform vec3 personAt; uniform float man, joy, shut, warmth, nod, swing, shine, frizz, both, coat, rinse, harden, foamy, oily, dye, chew, left_, tip, held;
uniform vec3 skin, tress, cloth, trim, dyed, paste, hand, elbow, way, across, glassAt; uniform int most;
float sm(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float ell(vec3 p, vec3 r) { float k = length(p / r); return k * (k - 1.) / length(p / (r * r)); }
float limb(vec3 p, vec3 a, vec3 b, float r1, float r2) { vec3 q = p - a, c = b - a; float h = clamp(dot(q, c) / dot(c, c), 0., 1.); return length(q - c * h) - mix(r1, r2, h); }
/* The head tips back to drink, and the hair swings */
vec3 headOf(vec3 p) { float k = smoothstep(1.1, 1.8, p.y); vec3 q = p - vec3(0, 1.5, 0); q.yz = rot(-nod * k) * q.yz; q.xz = rot(swing * k) * q.xz; return q + vec3(0, 1.5, 0); }
vec3 inGlass(vec3 p) { vec3 q = p - glassAt; float c = cos(tip), s = sin(tip); return vec3(q.x, q.y * c - q.z * s, q.y * s + q.z * c); }

float skinAt(vec3 p, vec3 h) {
  vec3 a = vec3(abs(h.x), h.yz), m = both > .5 ? vec3(abs(p.x), p.yz) : p;
  float d = sm(ell(h - vec3(0, 2.14, 0), vec3(.54, .63, .56)), ell(h - vec3(0, 1.82, .1), vec3(.36, .35, .4)), .24);
  d = sm(d, ell(a - vec3(.25, 1.92, .31), vec3(.19, .16 + .02 * joy, .2)), .16);
  d = sm(d, limb(h, vec3(0, 2.1, .53), vec3(0, 1.975, .625), .036, .062), .08);
  d = min(d, ell(a - vec3(.54, 2.04, -.03), vec3(.06, .13, .09)));
  d = sm(d, limb(p, vec3(0, 1., -.06), vec3(0, 1.72, -.02), .23, .19), .14);
  d = sm(d, ell(p - vec3(0, .8, -.03), vec3(.62, .42, .32)), .12);
  d = min(d, limb(m, elbow, hand, .13, .088));
#ifdef DRINK
  vec3 g = inGlass(p); float r = length(g.xz), an = atan(g.z, g.x), R = .16 + .09 * g.y; d = sm(d, ell(g - vec3(.27, .27, -.02), vec3(.085, .2, .15)), .1);
  float k = clamp(floor((g.y - .086) / .088), 0., 3.); d = sm(d, length(vec3(r - R - .035, g.y - .13 - .088 * k, max(max(an - 2. + .16 * k, -.5 - an), 0.) * r)) - .043, .03);
#else
  vec3 v = m - hand, x = vec3(dot(v, across), dot(v, way), dot(v, cross(across, way))); d = sm(d, limb(x, vec3(0), vec3(0, .17, 0), .1, .1), .08);
  float k = clamp(floor(x.x / .072 + 2.), 0., 3.) - 1.5; d = sm(d, limb(x, vec3(k * .068, .2, 0), vec3(k * .088, .4 - .025 * abs(k), .02), .042, .034), .04); d = sm(d, limb(x, vec3(.1, .05, 0), vec3(.21, .2, .02), .044, .036), .05);
#endif
  return d;
}
float dressAt(vec3 p) {
  vec3 m = both > .5 ? vec3(abs(p.x), p.yz) : p;
  float d = sm(limb(vec3(abs(p.x), p.yz), vec3(0., .9, -.05), vec3(.6, .84, -.05), .3, .31), ell(p - vec3(0, .1, 0), vec3(.82, 1.02, .43)), .25);
  d = sm(d, limb(m, vec3(.72, .86, -.05), elbow, .27, .18), .14); if (both < .5) d = sm(d, limb(p, vec3(-.72, .86, -.05), vec3(-.98, -.1, .05), .27, .19), .14);
  d = sm(d, limb(m, elbow, mix(elbow, hand, .42), .18, .165), .06);
  return -sm(-d, length((p - vec3(0, 1.36, .1)) * vec3(1., .82, 1.)) - .43, .05);   // a round neck
}
float hairAt(vec3 p, vec3 h) {
  vec3 a = vec3(abs(h.x), h.yz); float d, face;
  if (man > .5) { // short, with some height in front
    d = sm(ell(h - vec3(0, 2.27, -.07), vec3(.6, .6, .61)), ell(h - vec3(.06, 2.7, .2), vec3(.44, .22, .38)), .16);
    face = ell(h - vec3(0, 1.86, .5), vec3(.5, .69, .6));
  } else { // long, parted in the middle, falling over the shoulders
    float y = h.y, wave = .035 * sin(y * 5.2 + 1.) * smoothstep(2.1, 1.2, y); a.x += wave; a.z -= wave * .8; a.x += swing * .5 * sign(h.x) * pow(max(2. - y, 0.), 1.4) * .5;
    d = ell(h - vec3(0, 2.25, -.08), vec3(.63, .68, .65)); d = sm(d, ell(h - vec3(0, 1.5, -.4), vec3(.66, 1.08, .29)), .25);
    d = sm(d, limb(a, vec3(.53, 2.3, .06), vec3(.6, 1.5, .16), .17, .2), .14); d = sm(d, limb(a, vec3(.6, 1.5, .16), vec3(.56, .62, .34), .2, .13), .1);
    d += .035 * exp(-abs(h.x) * 26.) * smoothstep(2.4, 2.75, y);
    face = ell(h - vec3(0, 1.93, .58), vec3(.44 - .1 * smoothstep(2.2, 2.55, h.y), .655, .5));
  }
  d = -sm(-d, face, .07);
  d += frizz * .006 * sin(h.x * 46. + h.z * 38.) * sin(h.y * 9.);
  if (foamy > .01) d -= foamy * .05 * (.5 + .5 * sin(h.x * 23. + 1.) * sin(h.y * 21.) * sin(h.z * 22.));
  return d;
}
/* What is held: a brush, or a piece of roti */
float heldAt(vec3 p) {
#ifdef FACE
  return held < .5 ? 9. : min(limb(p, hand - way * .25, hand + way * .5, .032, .036), limb(p, hand + way * .52, hand + way * .72, .062, .1));
#elif defined(EAT)
  vec3 g = p - hand - way * .3; float along = dot(g, way); vec3 x = normalize(cross(way, vec3(0, 0, 1))); g = vec3(dot(g, x), along, dot(g, cross(x, way)));
  float d = ell(g - vec3(0, .02, 0), vec3(.3, .33, .05)); d = max(d, abs(g.x) * .8 - .02 - .55 * max(g.y + .3, 0.)); return max(d, -(length(g.xy - vec2(0., .36)) - .62 * (1. - left_))) * .8; // left_: how much has been bitten off
#else
  return 9.;
#endif
}
float jewelAt(vec3 h) { vec3 a = vec3(abs(h.x) - .56, h.y - 1.84, h.z - .05); return man > .5 ? 9. : min(length(a) - .045, length(a - vec3(0, -.075, 0)) - .028); }
float dSkin, dHair, dDress, dHeld, dJewel; vec3 headP; // the last answers, so the colour does not have to ask again
float person(vec3 p) { vec3 h = headP = headOf(p); dSkin = skinAt(p, h); dHair = hairAt(p, h); dDress = dressAt(p); dHeld = heldAt(p); dJewel = jewelAt(h); return max(min(min(dSkin, dHair), min(dDress, min(dHeld, dJewel))), -p.y); }

/* Eyes, brows, mouth and cheeks are painted on the front of the head */
bool onFace(vec3 h) { vec3 q = (h - vec3(0, 2., .05)) / vec3(.57, .76, .68); return dot(q, q) < 1.08; } // a hand in front of the mouth is not the face
vec3 faceOn(vec3 h, vec3 k, vec3 light) {
  if (!onFace(h)) return k;
  float front = smoothstep(.12, .25, h.z), aa = .006; if (front < .01 || h.y < 1.4) return k;
  vec2 e = vec2(abs(h.x) - .205, h.y - 2.12); float ex = e.x * sign(h.x), arc = max(0., 1. - e.x * e.x / .0135);
  float open_ = 1. - shut, top = .078 * arc * open_ * (1. - .18 * joy) - .034 * arc * shut, low = -.058 * arc * (1. - .45 * joy) * open_ - .034 * arc * shut;
  k = mix(k, k * .78, smoothstep(.05, .0, abs(e.y - .1 + .9 * e.x * e.x)) * step(abs(e.x), .12) * .5 * front);                     // eyelid
  float in_ = smoothstep(-aa, aa, top - e.y) * smoothstep(-aa, aa, e.y - low) * step(abs(e.x), .116); vec2 iris = vec2(ex - .012, e.y - .006);
  vec3 eye = vec3(.97, .96, .94) * (.78 + .22 * smoothstep(.07, -.01, e.y)); float r = length(iris);
  eye = mix(eye, mix(vec3(.34, .18, .09), vec3(.16, .08, .05), smoothstep(.02, .05, r)), smoothstep(.056, .049, r)); eye = mix(eye, vec3(.03), smoothstep(.03, .024, r)); eye = mix(eye, vec3(1), smoothstep(.017, .011, length(iris - vec2(-.018, .024))));
  k = mix(k, eye, in_ * front * step(.05, open_));
  float lash = (man > .5 ? .0085 : .0125) * (.6 + .6 * smoothstep(-.1, .1, e.x)); k = mix(k, vec3(.06, .035, .03), smoothstep(aa, -aa, abs(e.y - top) - lash) * step(abs(e.x), man > .5 ? .116 : .13) * front);
  float brow = .175 + .03 * joy - 1.7 * (e.x - .02) * (e.x - .02) - (1. - joy) * e.x * .22; k = mix(k, tress * .9 + .02, smoothstep(aa * 1.6, -aa, abs(e.y - brow) - (man > .5 ? .025 : .016) * smoothstep(.15, .06, abs(e.x))) * step(abs(e.x), .145) * front * .92);
  // mouth: from tired to a wide smile
  float x = h.x + chew * .018 * sin(clock * 9.), wide = .115 + .085 * joy, curve = 1.74 + (joy * 2.6 - .7) * x * x - .035 * joy + chew * .012 * sin(clock * 9. + 1.5), part = max(0., 1. - x * x / (wide * wide)), gap = smoothstep(.45, 1., joy) * (1. - chew) * .125 * part, up = curve, down = curve - gap;
  vec3 lips = mix(k * vec3(.86, .55, .52), vec3(.66, .2, .2) * (.6 + .5 * light), man > .5 ? .15 : .55);
  float lip = smoothstep(aa, -aa, max(h.y - up - .026 * sqrt(part) * (1. - .35 * smoothstep(.04, .0, abs(x))), down - .034 * sqrt(part) - h.y)) * step(.001, part); k = mix(k, lips, lip * front);
  if (gap > .004) { float m = smoothstep(-aa, aa, up - h.y) * smoothstep(-aa, aa, h.y - down); vec3 mouth = mix(vec3(.34, .06, .07), vec3(.72, .3, .3), smoothstep(.03, .0, h.y - down - .01)); mouth = mix(mouth, vec3(.98, .97, .94) * (.75 + .25 * light), smoothstep(-aa, aa, h.y - up + .05 * part + .004)); k = mix(k, mouth, m * front * step(.01, part)); }
  else k = mix(k, vec3(.22, .07, .06), smoothstep(aa, -aa, abs(h.y - curve) - .0055) * step(.02, part) * front * .8);
  if (man > .5) { float hairs = n3(vec3(h.x * 70., h.y * 22., 2.)); float mo = smoothstep(.03, .0, abs(h.y - 1.838 + .9 * h.x * h.x) - .012) * smoothstep(.19, .14, abs(h.x)); k = mix(k, tress, mo * (.55 + .45 * hairs) * front); k = mix(k, k * .72, smoothstep(1.86, 1.7, h.y + .55 * (abs(h.x) - .2)) * (.35 + .4 * hairs) * front * (1. - lip)); }
  else k = mix(k, vec3(.55, .05, .1), smoothstep(.026, .018, length(vec2(h.x, h.y - 2.36))) * front);
  k = mix(k, k * vec3(1.12, .66, .6), exp(-dot(vec2(abs(h.x) - .31, (h.y - 1.94) * 1.2), vec2(abs(h.x) - .31, (h.y - 1.94) * 1.2)) * 60.) * (.14 + .46 * warmth) * front * (1. - in_)); // rosy cheeks
  return k;
}
vec3 tressOn(vec3 p, vec3 h, vec3 n, vec3 d) {
  float around = atan(h.x, h.z + .25), s = (2.95 - h.y) / 2.35, flow_ = man > .5 ? h.x * 7. + h.z * 2. : around * 5. + h.x * 3., fine = n3(vec3(flow_ * 7., h.y * 1.1, 3.)), lock_ = n3(vec3(flow_ * 1.6, h.y * .7, 9.)), strand = .55 * n3(vec3(flow_ * 3.4, h.y * .9, 1.)) + .45 * fine;
  float wash = 0., on = 0., gleam = .25;
#ifdef HAIRDO
  gleam = shine; wash = rinse > .001 ? smoothstep(-.08, .08, mix(-.25, 1.25, rinse) - s + (lock_ - .5) * .3) : 0.; on = smoothstep(-.03, .05, mix(-.2, 1.25, coat) - s + (strand - .5) * .3) * step(.001, coat) * (1. - wash);
#endif
  vec3 m = normalize(n + normalize(cross(n, vec3(0, 1, 0)) + 1e-4) * ((strand - .5) * 1.1 + (lock_ - .5) * 1.2)), T = normalize(vec3(0, 1, 0) - n * n.y + vec3((fine - .5) * .3, 0, 0)), H = normalize(SUN - d); float along = sqrt(max(0., 1. - pow(dot(T, H), 2.))), gloss = clamp(gleam + .8 * oily * on + .5 * wash * (1. - gleam), 0., 1.);
  float tint = dye * max(wash, step(.999, rinse)); vec3 low = mix(tress * .55, dyed * .32, tint), high = mix(mix(tress * 2.1 + .055 * frizz, tress * 2.7 + .015, gleam), dyed * 1.12, tint);
  vec3 k = mix(low, high, .7 * strand + .3 * lock_) * (.36 + .8 * lamp(m)) + (pow(along, mix(16., 60., gloss)) * mix(.05, .36, gloss) + pow(along, 220.) * .3 * gloss) * (.3 + strand) * mix(vec3(1., .9, .8), high * 3., .35) * smoothstep(-.3, .5, m.y + .5 * m.z);
  float cover = on * (1. - oily);
  if (cover > .01) { vec3 b = foamy > .01 ? bumps(h * 13.) * 1.5 + bumps(h * 29.) : bumps(vec3(flow_ * 3., h.y * 2.5, 2.)) * 1.3 + bumps(h * 8.) * .5; vec3 w = normalize(n + b * .8); k = mix(k, paste * (.46 + .64 * lamp(w)) + .2 * pow(max(dot(reflect(d, w), SUN), 0.), 18.), cover * .95); }
  return k;
}
/* What the ray touched: colour, with its light */
vec3 shade(vec3 p, vec3 d, vec3 n, float cave, int what, vec3 h) {
  float sun = lamp(n), wrap = clamp(.5 + .5 * dot(n, SUN), 0., 1.), edge = pow(1. - max(0., -dot(n, d)), 3.); vec3 k;
  if (what == 4) return vec3(.86, .6, .2) * (.5 + .7 * sun) + .6 * pow(max(dot(reflect(d, n), SUN), 0.), 20.);
  if (what == 3) {
#ifdef EAT
    k = mix(done * 1.04, deep, smoothstep(.56, .74, n3(p * 30.)) * .7); k = mix(k, vec3(.5, .32, .14), smoothstep(.56, .68, fbm(p * 6.)) * .75);
#else
    float y = dot(p - hand, way); k = y > .66 ? paste : y > .52 ? vec3(.93, .88, .78) : y > .42 ? vec3(.75, .72, .68) : timber(vec2(y * 3., n.x * 2.), 3.);
#endif
    return k * (.42 + .72 * sun) * (.6 + .4 * cave);
  }
  if (what == 1) return tressOn(p, h, n, d) * (.45 + .55 * cave) + .1 * edge * field;
  if (what == 2) { // kurta, with a border at the neck and a fine weave
    float neck = length((p - vec3(0, 1.36, .1)) * vec3(1., .82, 1.)) - .43, seam = smoothstep(.1, .085, neck) + smoothstep(.013, .0, abs(neck - .135)); float dots = smoothstep(.03, .02, length(fract(vec2(atan(p.x, p.z) * 9., neck * 11.)) - .5) * .09); vec2 w = p.xy * 46.;
    float fold = n3(vec3(p.x * 2.6, p.y * 1.1, 4.)) * .6 + n3(vec3(p.x * 7., p.y * 2., 8.)) * .4; k = cloth * (.86 + .28 * fold) * (.95 + .05 * sin(w.x) * sin(w.y)); k = mix(k, trim, clamp(seam, 0., 1.) * .9); k = mix(k, cloth * .7, dots * smoothstep(.09, .07, neck) * .8);
    k *= (.42 + .36 * wrap + .36 * sun) * (.5 + .5 * cave); return mix(k, k * 1.25 + field * .12, edge * .5);
  }
  // skin: the light goes in a little, so the shadows are warm
  k = skin * (.93 + .1 * n3(p * 7.)); vec3 lightness = vec3(.34) + vec3(.36, .31, .27) * wrap + vec3(.42, .41, .39) * sun; k = faceOn(h, k, lightness);
  float dewy = 0.;
#ifdef FACE
  float q = h.x * .8 + .12 * sin(h.y * 9.) + (n3(h * 5.) - .5) * .3, rim = min(min(length(vec2(abs(h.x) - .205, (h.y - 2.11) * 1.3)) - .155, length(vec2(h.x * .6, h.y - 1.73)) - .1), min(.985 - length(vec2(h.x / .43, (h.y - 2.) / .5)), h.z - .1)) + (n3(h * 9.) - .5) * .05, zone = onFace(h) ? smoothstep(.0, .025, rim) : 0.;
  float wash = rinse > .001 ? smoothstep(-.1, .1, mix(2.9, 1.2, rinse) - h.y + (n3(h * 6.) - .5) * .35) : 0.; wash = rinse > .001 ? 1. - wash : 0.; float on = zone * smoothstep(-.05, .06, mix(-.75, .8, coat) - q) * step(.001, coat) * (1. - wash), line = fbm(vec3(h.x * 2., h.y * 9. + h.x * 3., 2.));
  vec3 m = normalize(n + bumps(vec3(h.x * 4., h.y * 16., 3.)) * .7 * on); float crack = smoothstep(.03, .0, abs(n3(h * 9. + 2.) - .5)) * smoothstep(.5, 1., harden); vec3 pk = mix(paste, min(paste * 1.08 + .07, 1.), harden * .8) * (.9 + .2 * line) * (.72 + .28 * smoothstep(.0, .07, rim));
  k = mix(k, pk * (1. - .38 * crack), on); dewy = smoothstep(.0, .5, wash) * .35 + shine * .4; lightness = mix(lightness, vec3(.4 + .7 * lamp(m)), on); if (rinse > .001 && rinse < .999) dewy += .8 * smoothstep(.55, .75, n3(vec3(h.x * 9., h.y * 2. + clock * 3., 1.)));
#endif
  k *= lightness * (.5 + .5 * cave); k += skin * vec3(.5, .2, .12) * .22 * (1. - sun) * edge; vec3 rl = reflect(d, n); k += (.05 + .03 * dewy) * pow(max(dot(rl, SUN), 0.), 10.) + .16 * dewy * pow(max(dot(rl, SUN), 0.), 60.); k *= mix(vec3(1), vec3(1.03, .99, .96), warmth * smoothstep(.6, 1.6, p.y)); // a warmer look, but never a lighter skin
  return mix(k, k * 1.1 + field * .1, edge * .6);
}

void people(vec3 o, vec3 d) {
  // small bright specks drift around a happy person, in the colour of the herb
  float glad = smoothstep(.35, 1., joy);
  if (glad > .01) for (int i = 0; i < 9; i++) { float k = float(i), a = k * 2.4 + clock * (.16 + .03 * mod(k, 3.)), y = .9 + mod(k * .43 + clock * .1, 2.); vec3 c = vec3(cos(a) * (1.05 + .25 * sin(k * 5.)), y, sin(a) * .8 + .2); float t = dot(c - o, d), l = length(o + d * t - c), s = .03 + .018 * sin(k * 7.); float fade = glad * smoothstep(.9, 1.2, y) * smoothstep(2.9, 2.5, y); put(mix(powder, vec3(1), .35), smoothstep(s, s * .25, l) * fade * .85); put(vec3(1, .98, .9), smoothstep(s * 4., 0., l) * fade * .16); }
  float from = egg(o - vec3(0, 1.45, .1), d, vec3(2., 1.95, 1.75)), t = max(from, 0.), hit = 1e5, near_ = 1e3, at = 0., px = 1.3 / (size.y * lens), a = 0., cave = 1.; int after = 0, what = 0; vec3 n = vec3(0), spot_, head_;
  if (from > 0.) for (int i = 0; i < most; i++) {
    vec3 e = after < 2 ? vec3(0) : after < 6 ? .5773 * (2. * vec3((((after + 1) >> 1) & 1), (((after - 2) >> 1) & 1), ((after - 2) & 1)) - 1.) : n, p = after == 0 ? o + d * t : spot_ + e * (after < 6 ? .004 : after == 6 ? .05 : .16); float h = person(p);
    if (after == 0) {
      float soft = h / (t * px); if (soft < near_) { near_ = soft; at = t; }
      if (h < .0012) { hit = t; a = 1.; after = 1; } else { t += h * .88; if (t > from + 4.2 || i > most - 9) { a = clamp(1.3 - near_ * .5, 0., 1.); if (a < .01) break; hit = at; after = 1; } } // a soft edge instead of a jagged one
      spot_ = o + d * hit;
    } else {
      if (after == 1) { float b = min(min(dSkin, dHair), min(dDress, min(dHeld, dJewel))) + 1e-5; what = dJewel <= b ? 4 : dHeld <= b ? 3 : dHair <= b ? 1 : dDress <= b ? 2 : 0; head_ = headP; }
      else if (after < 6) { n += e * h; if (after == 5) n = normalize(n); }
      else if (after == 6) cave *= clamp(.6 + .4 * h / .05, 0., 1.); else { cave *= clamp(.5 + .5 * h / .16, 0., 1.); break; }
      after++;
    }
  }
#ifdef DRINK
  // the glass in the hand. The drink stays level when the glass tips.
  vec3 lo = inGlass(o), ld = inGlass(o + d) - lo, flat_ = vec3(0, cos(tip), sin(tip)); const float HG = .58; vec2 g = cup(lo, ld, .155, .212, 0., HG);
  if (g.y > max(g.x, 0.) && g.x < hit) {
    vec3 p = lo + ld * g.x, back = lo + ld * min(g.y, hit); float lv = .46 * left_ - .0, plane = dot(vec3(0, lv * .5 + .5 * lv * cos(tip), 0), flat_) , under = plane - dot(p, flat_), r = length(p.xz); bool over = p.y > HG - .003; vec3 n = over ? vec3(0, 1, 0) : normalize(vec3(p.x, -.02, p.z));
    float e = pow(1. - abs(dot(n, normalize(ld))), 3.); put(vec3(1), (over ? smoothstep(.19, .205, r) * .6 : .05 + .5 * e + .5 * smoothstep(.975, .99, p.y / HG)) + .5 * smoothstep(.82, .93, dot(n, normalize(vec3(-.75, .1, .6)))) * float(!over));
    vec3 w = mix(done, deep, .18) * (.74 + .4 * clamp(dot(n, normalize(vec3(-.6, .2, .7))), 0., 1.)); if (under > 0. && !over) put(mix(w, vec3(1), .5 * smoothstep(.03, .01, under)), smoothstep(0., .008, under) * .97); else { float s = (plane - dot(lo, flat_)) / dot(ld, flat_); if (s > g.x && s < g.y) put(mix(done, vec3(1), .25), .95); else if (plane - dot(back, flat_) > 0.) put(w, .9); }
  }
  if (steam > .01) { vec3 c = glassAt + vec3(0, .5, -.1); float q = dot(c - o, d); vec3 p = o + d * q - c; float y = p.y; if (y > 0. && y < 1.3) { float x = p.x + (fbm(vec3(p.x, y * .9 - clock * .3, clock * .07)) - .5) * .7 * y; put(vec3(1), smoothstep(.45, .74, fbm(vec3(x * 3., y * 1.3 - clock * .45, 3.))) * smoothstep(.3, .03, abs(x)) * smoothstep(0., .2, y) * smoothstep(1.3, .3, y) * .5 * steam); } }
#endif
#if defined(HAIRDO) || defined(FACE)
  if (rinse > .001 && rinse < .999) { float q = dot(vec3(0, 2., .5) - o, d); vec3 p = o + d * q; float run = n3(vec3(p.x * 13., p.y * 1.6 + clock * 5., clock * .4)); put(vec3(.9, .96, 1.), smoothstep(.56, .74, run) * smoothstep(.72, .4, abs(p.x)) * smoothstep(3.6, 3., p.y) * smoothstep(.4, 1.3, p.y) * .55 * smoothstep(0., .1, rinse) * smoothstep(1., .9, rinse)); }
#endif
  if (a > .01) { vec3 p = spot_; put(shade(p, d, n, cave, what, head_), a); if (left < .01) return; }
  // a soft light behind, and the shadow on the table
  float q = dot(vec3(0, 1.9, -.6) - o, d); vec2 b = (o + d * q - vec3(0, 1.9, -.6)).xy; put(mix(vec3(1, .97, .86), field, .25), exp(-dot(b, b) * .75) * (.16 + .6 * max(glad, warmth * .8)) + (grain(gl_FragCoord.xy) - .5) * .012);
  ground(o, d, vec2(.25, -.3), .5, 1.9, .34);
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
#ifdef PERSON // a program of its own, painted over the other one
  people(o - personAt, d); pixel = vec4(col, 1. - left); return;
#else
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
#endif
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

/* ---------- The person at the end of every story ---------- */
const PEOPLE = { she: { man: 0, skin: '#B97B50', tress: '#1E1310' }, he: { man: 1, skin: '#9C6540', tress: '#17100D' } };

/** Bends an arm: where the elbow goes when the hand is at h. out is the side the elbow points to. */
function bend(s, h, out) {
  const line = vec.add(h, s, -1), far = Math.hypot(...line), long = Math.max(.74, far / 2 + .015), dir = vec.unit(line), side = vec.unit(vec.add(out, dir, -vec.dot(out, dir)));
  return vec.add(vec.add(s, dir, far / 2), side, Math.sqrt(Math.max(0, long * long - far * far / 4)));
}

/** Everything the scene needs to know about the person at one moment. act: drink, eat, hair or face */
function personPose(act, scene, m, clock) {
  const who = PEOPLE[scene.who] ?? PEOPLE.she, busy = Math.sin(clock * 5.2), S = [.72, .86, -.05], up = ease(m.lift);
  const out = { man: who.man, skin: colour(who.skin), tress: colour(who.tress), cloth: vec.lerp(scene.wear ?? scene.ink, scene.powder, .42), trim: vec.lerp(scene.field, [1, .93, .75], .5), joy: m.joy, warmth: m.warm, shine: m.shine, frizz: act === 'hair' ? 1 - Math.max(m.shine, m.coat) : .0, both: 0, coat: m.coat, rinse: m.rinse, harden: m.dry, foamy: 0, oily: 0, dye: 0, dyed: scene.dyed ?? [0, 0, 0], paste: scene.done, chew: 0, left_: 1, tip: 0, held: 0, nod: 0, shut: 0, way: [0, 1, 0], glassAt: [0, 9, 0], swing: Math.sin(clock * .5) * .05 };
  const blink = Math.max(0, 1 - Math.abs((clock % 4.3) - 4.1) * 9);
  if (act === 'drink') {
    const sip = ease(m.sip), tip = up * (.16 + sip * (.5 + .55 * m.drunk)), c = Math.cos(tip), s = Math.sin(tip), nod = sip * .17, mouth = [0, 1.5 + .24 * Math.cos(nod) + .5 * Math.sin(nod), .5 * Math.cos(nod) - .24 * Math.sin(nod) + .07];
    const rim = vec.add(mouth, [0, s * .2, c * .2]), at = vec.add(rim, [0, c, -s], -.58), rest = [.34 + .2, .66, .78];
    Object.assign(out, { tip, nod, glassAt: vec.lerp(rest, at, up), left_: 1 - .8 * m.drunk, shut: Math.max(clamp(sip * 2.5), blink) });
    out.hand = vec.add(vec.add(out.glassAt, [0, c, -s], .25), [.33, -.04, -.06]); out.elbow = bend(S, out.hand, [.8, -1, .1]);
  } else if (act === 'eat') {
    const mouth = [.06, 1.71, .62], rest = [.52, .98, .78]; out.way = vec.unit(vec.lerp([-.25, .9, .1], [-.72, .5, -.35], up));
    const tipAt = vec.lerp(vec.add(rest, out.way, .6), mouth, up); out.hand = vec.add(tipAt, out.way, -.62); out.elbow = bend(S, out.hand, [.8, -1, .1]); Object.assign(out, { left_: m.bite, chew: m.chew, shut: blink });
  } else if (act === 'hair') {
    const on = ease(m.hands), style = scene.style, y = lerp(2.55, 1.35, m.coat), crown = style === 'oil' || style === 'foam' ? .55 : .15;
    const work = [lerp(.66, .6, crown) + .05 * Math.cos(clock * 5.2), lerp(y, 2.45, crown) + .06 * busy, lerp(.42, .46, crown)], rest = [.99, -.72, .12];
    Object.assign(out, { both: 1, hand: vec.lerp(rest, work, on), way: vec.unit(vec.lerp([0, -1, .1], [-.5, .5, -.42], on)), shut: Math.max(blink, style === 'foam' && m.rinse < 1 ? ease(m.coat * 3) : 0, m.rinse > 0 && m.rinse < 1 ? 1 : 0), foamy: style === 'foam' ? Math.min(1, m.coat * 1.5) * (1 - m.rinse) : 0, oily: style === 'oil' ? 1 : 0, dye: scene.dyed ? 1 : 0, paste: style === 'foam' ? vec.lerp(scene.done, [1, .98, .93], .82) : scene.done });
    out.elbow = bend(S, out.hand, [1, -.25, .25]); out.swing += m.joy * Math.sin(clock * 1.3) * .2;
  } else {
    const on = ease(m.brush), x = lerp(-.42, .44, m.coat), y = 1.98 + .22 * Math.sin(m.coat * 20) * (m.coat < 1 ? 1 : 0), touch = [x, y, .5 + .13 * Math.cos(x * 2.4)], rest = [.99, -.72, .15];
    out.way = vec.unit([-.62, .3, -.62]); out.hand = vec.lerp(rest, vec.add(touch, out.way, -.78), on); out.elbow = bend(S, out.hand, [1, -.7, .1]);
    Object.assign(out, { held: 1, paste: vec.lerp(scene.done, scene.deep, .4), shut: Math.max(blink, m.rinse > 0 && m.rinse < 1 ? 1 : 0) });
  }
  out.across = vec.unit(vec.cross(out.way, [.2, .3, 1]));
  return out;
}

/* ---------- Where the camera goes ----------
   Every recipe is a row of stations, each one GAP further on. A station is a vessel, or a thing that lies flat.
   The person is always last, and stands to the side: the camera glides over from the glass, ASIDE to the right.
   view: turn, height of the camera, distance, height it looks at, how much room it needs sideways */
const GAP = 10, ASIDE = 5.6;
const at_ = (name, view) => ({ name, view }), vessel = (kit, more = {}) => ({ name: 'vessel', kit, view: [...kit.view, kit.tall ? .75 : 1.04], ...more });
const PERSON = (side) => at_('person', [side, .07, 5.15, 1.72, .84]);
const ROUTES = {
  hot: () => [vessel(PAN), vessel(GLASS), PERSON(-.5)], iced: () => [vessel(PAN), vessel(GLASS), PERSON(-.5)], lassi: () => [vessel(BOWL), vessel(GLASS), PERSON(-.5)],
  bowl: () => [vessel(BOWL), PERSON(-.28)], pack: () => [vessel(BOWL), PERSON(-.3)], wash: () => [vessel(BOWL), vessel(GLASS), PERSON(-.28)], oil: () => [vessel(PAN), vessel(GLASS), PERSON(-.28)], menu: () => [vessel(GLASS), PERSON(-.5)],
  make: (scene) => [at_('tray', [-.35, .86, 5.9, 0, 1.06]), at_('mortar', [-.3, .66, 5.9, .72, 1]), at_('sieve', [-.28, .44, 6.9, 1.02, 1]), vessel(scene.use === 'bowl' ? BOWL : GLASS), PERSON(['hair', 'face'].includes(scene.act) ? -.28 : -.5)],
};
// What the person does, and the parts of the program that needs
const ACTS = { hot: 'drink', iced: 'drink', lassi: 'drink', menu: 'drink', bowl: 'hair', wash: 'hair', oil: 'hair', pack: 'face', dough: 'eat' }, ACT_PARTS = { drink: 'DRINK', hair: 'HAIRDO', face: 'FACE', eat: 'EAT' };
const PARTS = { hot: 'STOVE STRAIN SPICE', iced: 'STOVE STRAIN GARNISH', lassi: 'STRAIN', bowl: '', pack: '', wash: 'STRAIN', oil: 'STOVE STRAIN', make: 'TRAY MORTAR SIEVE', menu: 'GARNISH', dough: 'KITCHEN' };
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
  const quick = gl.getExtension('KHR_parallel_shader_compile'), act = ACTS[kind] ?? scenes[0].act ?? 'drink';
  const build = async (parts) => {
  const program = gl.createProgram(), extra = parts.trim().split(/ +/).map((part) => `#define ${part}\n`).join('') + `#define PIECE ${Math.max(0, PIECES.indexOf(scenes[0].piece))}\n`; // each recipe builds only the parts it needs
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT.replace('es\n', 'es\n' + extra)]]) { const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader); }
  gl.bindAttribLocation(program, 0, 'p'); gl.linkProgram(program);
  while (quick && !gl.getProgramParameter(program, quick.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 30));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(program).map((s) => gl.getShaderInfoLog(s)).join('\n'));
  return { program, where: {} };
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_3D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, 32, 32, 32, 0, gl.RED, gl.UNSIGNED_BYTE, noise());
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_WRAP_R, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_3D, k, v);
  // Two programs. The first makes the recipe. The second is the person, and it loads while you watch the first steps.
  const maker = await build((route ? 'ROUTE ' : '') + PARTS[kind]); let person = null;
  const values = {}, set = (name, ...v) => { values[name] = v.flat(); };
  function paint({ program, where }) {
    gl.useProgram(program);
    for (const name in values) { const v = values[name], at = name in where ? where[name] : (where[name] = gl.getUniformLocation(program, name)); if (at) v.length === 9 ? gl.uniformMatrix3fv(at, false, v) : v.length > 9 ? gl.uniform4fv(at, v) : name === 'most' ? gl.uniform1i(at, v[0]) : gl[`uniform${v.length}f`](at, ...v); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  let sharp = clamp(devicePixelRatio, 1.25, innerWidth < 821 ? 1.5 : 2), slow = 0, frames = 0;
  let at = 0, speed = 0, last = 0, clock = 0, turn = 0, seen = false, going = false, fresh = true, now = -1, look = [0, 0], want = [0, 0];
  const resize = () => { const w = Math.round(canvas.clientWidth * sharp), h = Math.round(canvas.clientHeight * sharp); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); } };

  /** The camera on its way along the stations, and the vessel in front of it, if there is one. */
  function journey(m) {
    const leg = clamp(Math.floor(m.stop + 1e-6), 0, route.length - 1), aside = leg >= route.length - 2, next = Math.min(route.length - 1, leg + 1), part = m.stop - leg, here = route[part > .58 ? next : leg], spot = part > .58 ? next : leg;
    const between = aside ? 0 : ease(part / .3) * ease((1 - part) / .3), view = route[leg].view.map((v, i) => lerp(v, route[next].view[i], ease(part)));
    if (here.kit && route.slice(0, spot).some((r) => r.kit)) Object.assign(m, { fill: m.fill2, spoon: m.spoon2, spin: m.spin2, drop: 1, mix: 1, twist: 0, spice: 0 }); // the second vessel has its own level and spoon
    else if (!menu) Object.assign(m, { foam: here.name === 'vessel' && kind !== 'make' ? 0 : m.foam, flow: 0, strain: 0, ice: 0, mint: 0 });
    return { kit: here.kit, spot, between, view };
  }

  function draw() {
    const n = steps.length, i = clamp(Math.floor(at), 0, n - 1);
    const local = menu ? at - i : at, m = moment(story, local);
    let scene = scenes[menu ? i : 0];
    if (menu && i > 0 && local < .09) { // the camera goes back from the person to a new, empty glass
      const before = moment(story, 1), back = 1 - ease(local / .09); m.stop = back;
      if (back > .42) { scene = { ...scenes[i - 1], field: scene.field, ink: scene.ink, wear: scenes[i - 1].ink }; for (const k of ['joy', 'warm', 'drunk', 'lift', 'sip']) m[k] = before[k]; }
    }
    if (menu) { // the iced tea gets its ice, lime and mint here too
      if (scenes[i].kind === 'iced') { m.ice = ease((local - .5) / .05); m.mint = ease((local - .55) / .05); }
    }
    if (scene.flameOff) m.flame *= 1 - ease((at - .95) / .15);
    const trip = route ? journey(m) : null, kit = trip ? trip.kit ?? GLASS : kind === 'dough' ? BOWL : GLASS;
    if (m.mint) scene = { ...scene, done: vec.lerp(scene.done, [.89, .12, .3], m.mint * .75), deep: vec.lerp(scene.deep, [.66, .05, .2], m.mint * .75) }; // lime turns hibiscus a brighter red
    const H = kit.shape[2], level = .13 + (H - .13) * m.fill, pose = spoonPose(m.spoon, turn * .9 + 1.2, kit, level);
    const wide = stage.clientWidth / stage.clientHeight, sway = calm.matches ? 0 : Math.sin(clock * .22) * .05, hop = Math.sin(Math.PI * clamp(Math.min(m.stop, 2) - 1)) * .7 + Math.sin(Math.PI * m.flip) * .62;
    const last = clamp(m.stop - 2), own = [...kit.view, kit.tall ? .75 : 1.04], [side, up, far, mid, room] = trip ? trip.view : last ? own.map((v, k) => lerp(v, PERSON(-.5).view[k], ease(last))) : own, away = trip ? trip.between : Math.min(1, m.stop) * (1 - ease(last));
    const a = side + look[0] * .22 + sway + (at / n - .5) * (phone.matches ? .2 : .36), b = clamp((trip ? lerp(up, .9, away) : up + .16 * away) + look[1] * .1 + (menu ? 0 : m.spin * .06), .1, 1.2), zoom = far * (wide < room ? room / wide : 1) * (1 - .06 * ease(at / n));
    const lift = kit.lift ?? 0, base = trip ? trip.spot * GAP : 0;
    const ends = route ? route.length - 2 : 2, over = clamp(m.stop - ends), reach = ease(over), low = 1 - reach; // over: how far the camera has come from the last station to the person
    const aim = trip ? [reach * ASIDE, lerp(mid + (route[Math.min(ends, trip.spot)].kit ? ((route[Math.min(ends, trip.spot)].kit.tall ? .22 : .18) + (route[Math.min(ends, trip.spot)].kit.lift ?? 0)) * low : 0), .12, away), Math.min(m.stop, ends) * GAP] : [reach * ASIDE, lerp(mid + (last ? 0 : kit.tall ? .22 : .18), .12, away), Math.min(m.stop, 2) * 7 + .2 * away];
    if (kind === 'dough') {
      const rolled = ease(m.pin - 1), gone = m.pin < 1 ? 1 - ease(m.pin) : ease(m.pin - 2);
      set('rotiAt', 0, lerp(.16, .1, clamp(m.stop - 1)) + hop, clamp(m.stop, 1, 2) * 7); set('rolled', rolled); set('cook', m.cook); set('flip', m.flip); set('puff', m.puff);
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
    if (over > 0) {
      set('personAt', ASIDE, 0, aim[2] - (route ? 0 : .0)); set('most', 84);
      for (const [name, value] of Object.entries(personPose(act, scene, m, clock))) set(name, value);
    }
    // The picture is wider than its column, but the glass stays in the middle of the column.
    set('size', canvas.width, canvas.height); set('shift', (stage.clientWidth * sharp - canvas.width) / canvas.height, 0); set('lens', 2.75); set('clock', clock); set('turn', turn);
    set('aim', aim); set('eye', vec.add(aim, [Math.sin(a) * Math.cos(b) * zoom, Math.sin(b) * zoom, Math.cos(a) * Math.cos(b) * zoom]));
    set('home', 0, lift, base); set('shown', !trip || trip.kit ? 1 : 0); set('trailEnd', trip ? (route.length - 2) * GAP : 0); set('trailOn', ease((b - .5) / .22)); set('metal', kit.metal ?? 0); set('flame', m.flame); set('flow', m.flow); set('strain', m.strain); set('spice', m.spice); set('stick_', scene.stick ?? [.54, .29, .14]);
    set('shape', kit.shape); set('glass', kit.glass);
    for (const key of ['base', 'done', 'deep', 'ink', 'field', 'powder']) set(key, scene[key]);
    if (trip?.kit && trip.spot === 1 && scene.sweet) set('powder', scene.sweet); // the second spoon brings honey, not powder
    set('fill', m.fill); set('whirl', m.spin * (kit.tall ? .5 : .1)); set('dome', m.dome); set('wet_', kind === 'dough' ? 0 : 1); set('mixed', m.mix); set('drop', m.drop); set('twist', m.twist * .6); set('foam', m.foam * scene.foam); set('steam', m.steam * scene.steam * (trip ? 1 - trip.between : 1)); set('ice', m.ice); set('mint', m.mint);
    set('spoonAt', pose.at); set('spoonWay', pose.way); set('mound', 1 - ease(clamp((m.spoon - 1.1) / .8))); set('pour', ease(clamp((m.spoon - 1.08) / .15)) * (1 - ease(clamp((m.spoon - 1.85) / .2))));
    set('wood', kit.tall ? 0 : 1); set('thinBase', scene.thin[0]); set('thinDone', scene.thin[1]); set('heap', lift ? 0 : 1);
    gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (over < .75) paint(maker);
    if (over > .2 && person) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); paint(person); }
    if (i !== now) { now = i; steps.forEach((step, k) => step.classList.toggle('now', k === i)); if (menu) { const s = JSON.parse(section.dataset.scenes)[i]; for (const key of ['field', 'ink']) section.style.setProperty('--' + key, s[key]); section.style.setProperty('--pigment', s.powder); } }
  }

  function frame(time) {
    if (!seen) { going = false; return; }
    const dt = clamp((time - last) / 1000, 0, .05); last = time;
    // Which step is at the reading line, and how far through it. Steps can have different heights.
    const line = innerHeight * (phone.matches ? .8 : .62); let goal = 0; for (const step of steps) { const box = step.getBoundingClientRect(); goal += clamp((line - box.top) / box.height); }
    // With animations turned off, every step is shown finished, with no movement in between.
    if (calm.matches) at = clamp(Math.ceil(goal), 1, steps.length) - .001;
    else if (fresh) { at = person ? goal : Math.min(goal, wait(goal)); speed = 0; }
    else {
      if (!person) goal = Math.min(goal, wait(at)); // the person is still getting ready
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
  // Until the person is there, the scene waits just before they are needed.
  const first = story.find(([, change]) => change.stop === (route ? route.length - 1 : 3))[0], before = story[story.findIndex(([when]) => when === first) - 1][0];
  const wait = (now) => menu ? Math.floor(now) + before : before;
  const run = () => { if (!going) { going = fresh = true; last = frame.before = performance.now(); frames = 0; requestAnimationFrame(frame); } };
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) run(); }).observe(stage); // also pauses while the short list is showing
  if (matchMedia('(hover: hover)').matches) section.addEventListener('pointermove', (e) => { want = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
  canvas.addEventListener('webglcontextlost', () => { seen = false; section.classList.remove('live'); section.classList.add('plain'); canvas.remove(); });
  stage.append(canvas); resize(); draw(); section.classList.add('live');
  person = await build(`PERSON ${ACT_PARTS[act]}`); // if this fails, app.js shows the short list
  section.classList.add('met');
}
