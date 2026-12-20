// Regenerate from template/astro with node scripts/console/build.mjs --audit.
import { load } from 'cheerio';
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const kit = process.env.ANATOMY_KIT || join(homedir(), '.agents/skills/anatomy/kit');
const [k, G, A] = await Promise.all(
  ['iso-kit', 'lathe', 'audit'].map((n) => import(pathToFileURL(join(kit, n + '.mjs')).href)),
);
const W = 620,
  H = 352;
const plan = (x, y, w, d, r = 1) => ({ x, y, w, d, r });
const base = plan(-218, -76, 436, 148, 12);
const travel = [270, 0, 0];
const start = -158;
const P = k.fitProjection(
  [
    ...k.boxCorners(base, -27, 0),
    ...k.boxCorners(plan(-127, -44, 168, 13), 28, 146),
    ...k.boxCorners(plan(-206, -68, 66, 64), 0, 110),
    ...k.boxCorners(plan(55, -39, 148, 12), 0, 133),
  ],
  W,
  H,
  { azimuth: 63, elevation: 24, pad: 17 },
);
const R = A.recorder(P);
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const line = (d, tone = 'lo') => k.lineSvg(d, { tone });
const face = (x, y, z, body) => `<g transform="${k.sideMatrix([x, y], z, P, 'left')}">${body}</g>`;
const top = (x, y, z, body) => `<g transform="${k.topMatrix([x, y], z, P)}">${body}</g>`;
const rect = (x, y, w, h, r = 0, cls = 'slot') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${cls}"/>`;
const dot = (x, y, r, cls = 'slot') => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
const screw = (x, y, r = 1.8) => dot(x, y, r, 'rim') + dot(x, y, r * 0.44, 'socket');
const screws = (w, h, inset = 4, r) =>
  repeat(4, (i) => screw(i % 2 ? w - inset : inset, i < 2 ? inset : h - inset, r));
function put(
  id,
  at,
  paths,
  shape,
  { tone = 'mid', inner = '', skin = '', crease = 'lo', moving = false, lit = false } = {},
) {
  const name = R.nameFor(id);
  R.put({
    name,
    at,
    piece: moving ? 'shuttle' : 'fixed',
    move: moving ? travel : [0, 0, 0],
    shapes: [R.solid({ ...shape, name })],
    svg: k.solidSvg(paths, { tone, crease, inner, className: skin, lit }),
  });
}
function slab(id, b, z, h, opts = {}) {
  const { x, y, w, d } = b;
  const steps = 4;
  put(
    id,
    [x + w / 2, y + d / 2, z + h / 2],
    k.slabOf(b, z, h, P, steps, opts.bevel ?? Math.min(0.6, h * 0.2)),
    A.slab(b, z, h, {}, steps),
    opts,
  );
}
function disc(id, x, y, r, z, h, opts = {}) {
  put(id, [x, y, z + h / 2], k.cylinder(x, y, r, z, h, P, 32), A.cylinder(x, y, r, z, h), opts);
}
// Rounded enclosures with the extrusion axis normal to the screen.
function panel(id, x, y, z, w, d, h, r, opts = {}) {
  const F = G.frameOf([x, y, z], [0, 1, 0], [1, 0, 0], [0, 0, -1]);
  const poly = k.roundedPlan(plan(0, -h, w, h, r), 5);
  put(id, [x + w / 2, y + d / 2, z + h / 2], G.prismOf(F, poly, 0, d, P), A.prism(F, poly, 0, d), opts);
}
const chassis = () => {
  for (const [x, y] of k.corners(base, 19)) {
    disc('stand.foot', x, y, 10, -27, 4, { tone: 'lo', skin: 'graphite' });
    disc('mount', x, y, 8, -23, 4);
  }
  const front = face(
    -205,
    72,
    -3,
    repeat(2, (j) => repeat(21, (i) => rect(6 + j * 299 + i * 5, 1, 2.2, 8, 1.1))) +
      rect(133, 0, 142, 11, 2, 'rim') +
      screw(138, 5.5, 1.35) +
      screw(270, 5.5, 1.35) +
      '<text x="204" y="8.2" font-size="7.8" text-anchor="middle" letter-spacing="2.4" font-weight="700" class="letter">KLOZON</text>',
  );
  slab('pan', k.insetPlan(base, 2), -19, 4, { skin: 'graphite', tone: 'lo' });
  slab('gasket', k.insetPlan(base, 1), -15, 2, { skin: 'rim-metal' });
  slab('deck', base, -13, 13, {
    bevel: 1.55,
    inner:
      line(k.sideSeam(base, -2, P, 4)) +
      front +
      line(k.planOutline(k.insetPlan(base, 4), 0, P, 5)) +
      top(
        -218,
        -76,
        0,
        screws(436, 148, 10, 2.4) +
          // Panel access grilles behind the stand and between the docks.
          repeat(2, (j) => repeat(9, (i) => rect(113 + j * 93 + i * 4, 15, 2, 29, 1.0))) +
          repeat(2, (j) => repeat(8, (i) => rect(282 + j * 78 + i * 6, 15, 3, 7, 1.5))) +
          repeat(12, (i) => rect(420, 30 + i * 4, 7, 1.8, 0.9)),
      ),
  });
  for (const [x, y] of k.corners(base, 10))
    disc('deck.screw', x, y, 1.45, 0, 0.55, { inner: top(x, y, 0.55, dot(0, 0, 0.7, 'socket')) });
};
const server = () => {
  slab('array.mount', plan(-207, -69, 68, 66, 5), 0, 4, { skin: 'graphite' });
  const tower = plan(-206, -68, 66, 64, 5);
  slab('array', tower, 4, 95, {
    bevel: 1,
    inner:
      line(k.sideSeam(tower, 94, P, 4)) +
      `<g transform="${k.sideMatrix([-140, -10], 90, P, 'right')}">${repeat(12, (i) => rect(2 + 4 * i, 2, 1.9, 62, 1))}${repeat(9, (i) => rect(3 + 5 * i, 70, 3, 5, 0.8))}</g>`,
  });
  slab('array.lid', plan(-205, -67, 64, 62, 4), 99, 3, { inner: top(-205, -67, 102, screws(64, 62)) });
  for (let i = 0; i < 6; i++)
    slab('array.fin', plan(-197 + i * 9, -59, 4, 46, 1), 102, 6, { bevel: 0.7 });
  panel('array.panel', -201, -4, 8, 56, 1.5, 84, 3, {
    skin: 'graphite',
    inner: face(
      -201,
      -2.5,
      92,
      screws(56, 84, 3, 1.1) +
        repeat(4, (i) => rect(6, 60 + i * 4, 31, 2, 1)) +
        rect(7, 6, 28, 1.3, 0.6, 'rail-mark') +
        rect(7, 9, 18, 1.3, 0.6, 'rail-mark'),
    ),
  });
  panel('server.clock', -198, -2.5, 67, 50, 2, 19, 2, {
    inner: face(
      -198,
      -0.5,
      86,
      '<clipPath id="kz-clock"><rect x="1" y="1" width="48" height="17" rx="2"/></clipPath>' +
        '<g clip-path="url(#kz-clock)">' +
        rect(1, 1, 48, 17, 2, 'clock-glass') +
        '<text x="25" y="14.4" font-weight="700" font-size="13.4" text-anchor="middle" class="clock-digits" data-source="">18:00</text></g>',
    ),
  });
  for (let i = 0; i < 2; i++) {
    const z = 36 + i * 15;
    panel('drive', -198, -2.5, z, 50, 3, 12, 1.8, {
      inner: face(
        -198,
        0.5,
        z + 12,
        dot(43, 6, 1.5, 'signal lamp-' + i) + rect(7, 5, 22, 2, 1) + screw(3, 6, 1),
      ),
    });
    panel('catch', -166, 0.5, z + 1.5, 5, 2, 9, 0.7, { skin: 'rim-metal' });
  }
  panel('power', -161, -2.5, 15, 11, 2, 11, 4, {
    inner: face(-155.5, -0.5, 20.5, dot(0, 0, 2.9, 'socket') + dot(0, 0, 1.4, 'signal')),
  });
};

// All three clients read the same published time. The server clock can preview a revision.
function glass(x, y, z, w, h, index) {
  const wide = index === 0,
    cx = wide ? 38 : w / 2,
    cy = wide ? 54 : 40;
  const size = wide ? 1.12 : 0.84;
  const bloom = `<g transform="translate(${cx} ${cy}) scale(${size})">
 ${repeat(9, (i) => `<ellipse transform="rotate(${i * 40})" cy="-13" rx="5.4" ry="10.5" class="petal"/>`)}
 ${dot(0, 0, 7, 'screen')}${dot(0, 0, 5, 'petal')}</g>`;
  const controls = wide
    ? rect(0, 0, w, 13, 0, 'bar') +
      repeat(3, (i) => dot(7 + i * 5, 6.5, 1.35, 'soft-pixel')) +
      rect(36, 4, 82, 5, 2, 'screen') +
      rect(139, 5, 9, 3, 1, 'soft-pixel') +
      rect(9, 23, 58, 62, 5, 'bar') +
      rect(78, 27, 34, 3, 1, 'soft-pixel') +
      rect(78, 34, 53, 2, 1, 'bar') +
      rect(78, 71, 49, 9, 3, 'button-pixel') +
      repeat(3, (i) => rect(9 + i * 47, 92, 41, 3, 1.5, 'bar'))
    : rect(w / 2 - 8, 3, 16, 3, 1.5, 'socket') +
      (index === 1
        ? rect(5, 10, 18, 2, 1, 'soft-pixel') + rect(w - 14, 10, 9, 2, 1, 'soft-pixel')
        : rect(w - 21, 8, 17, 6, 3, 'bar') +
          repeat(3, (i) => dot(w - 18 + i * 2.3, 11, 0.6, 'letter')) +
          dot(w - 8, 11, 1.45, 'socket')) +
      rect(6, 65, w - 12, 2, 1, 'soft-pixel') +
      rect(6, 92, w - 12, 7, 2, 'button-pixel') +
      rect(w / 2 - 9, h - 5, 18, 1.7, 0.85, 'soft-pixel');
  return face(
    x,
    y,
    z + h,
    `<clipPath id="kz-glass-${index}"><rect width="${w}" height="${h}" rx="${wide ? 4 : 6}"/></clipPath>
 <g clip-path="url(#kz-glass-${index})">
 ${rect(0, 0, w, h, 0, 'screen')}${controls}${bloom}
 <text data-time="" x="${wide ? 110 : w / 2}" y="${wide ? 62 : 85}" text-anchor="middle" font-size="${wide ? 23 : 16}" font-weight="700" class="letter">18:00</text>
 <rect class="scan" data-stroke="${h - 3}" width="${w}" height="3" rx="1.5" y="0" opacity="0"/>
 <g class="verified" opacity="0" transform="translate(${wide ? 132 : 45} ${wide ? 77 : 53})">
 <circle r="10" class="screen"/><circle r="8.6" class="petal"/><path d="M-4 0l3 3 5-6" class="tick-mark" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-width="2.4"/></g>
 </g>`,
  );
}
function monitor() {
  slab('monitor.shoe', plan(-91, -57, 96, 45, 6), 0, 4, { inner: top(-91, -57, 4, screws(96, 45)) });
  disc('monitor.pivot', -43, -35, 16, 4, 4, {
    skin: 'rim-metal',
    inner: line(k.ring(-43, -35, 13.5, 8, P, 38)),
  });
  slab('monitor.post', plan(-54, -40, 22, 10, 2), 8, 14, {
    inner: face(
      -54,
      -30,
      22,
      repeat(3, (i) => rect(5 + i * 5, 2, 2, 9, 1)),
    ),
  });
  slab('monitor.collar', plan(-61, -43, 36, 14, 2), 22, 6, { skin: 'graphite' });
  panel('monitor.shell', -127, -44, 28, 168, 16, 118, 8, {
    inner: top(
      -116,
      -44,
      146,
      repeat(2, (j) => repeat(20, (i) => rect(3 + i * 3.2 + 78 * j, 4, 1.6, 7, 0.8))),
    ),
  });
  panel('monitor.trim', -126, -28, 29, 166, 2, 116, 7, {
    skin: 'graphite',
    inner: face(
      -126,
      -26,
      145,
      dot(83, 3.2, 1.6, 'slot') +
        dot(83, 3.2, 0.7, 'rail-mark') +
        dot(156, 111, 1, 'signal') +
        rect(73, 110, 20, 1.7, 0.8, 'rail-mark'),
    ),
  });
  panel('monitor.glass', -120, -26, 38, 154, 1, 101, 4, { inner: glass(-120, -25, 38, 154, 101, 0) });
}
function phone(x, i) {
  const dock = plan(x - 36, -55, 72, 48, 6);
  slab('dock.base', dock, 0, 5, { inner: top(x - 36, -55, 5, screws(72, 48, 4, 1.45)) });
  slab('dock.pad', plan(x - 32, -42, 64, 18, 2), 5, 7, { skin: 'graphite' });
  for (const y of [-45, -24])
    slab('dock.guide', plan(x - 27, y, 54, 3, 1), 5, 12, {
      inner: face(x - 27, y + 3, 17, screw(4, 6, 1.4) + screw(50, 6, 1.4) + rect(16, 5, 22, 2, 1)),
    });
  for (let j = 0; j < 5; j++)
    slab('dock.contact', plan(x - 10 + j * 4.5, -17, 2, 6, 0.45), 5, 0.9, {
      skin: 'rim-metal',
      crease: 'none',
    });
  panel('mobile.case', x - 31, -39, 12, 62, 9, 119, 9);
  panel('mobile.trim', x - 30.5, -30, 12.5, 61, 1.6, 118, 8.5, { skin: 'graphite' });
  panel('mobile.display', x - 28, -28.4, 16, 56, 0.6, 111, 6, {
    inner: glass(x - 28, -27.8, 16, 56, 111, i),
  });
  for (const z of [69, 86]) slab('mobile.button', plan(x + 31, -36, 1.4, 3, 0.5), z, 12);
}
function track() {
  const rail = plan(-199, 10, 350, 48, 4);
  slab('transport.bed', rail, 0, 3, {
    inner: top(
      rail.x,
      rail.y,
      3,
      screws(350, 48, 4, 1.35) +
        rect(10, 17, 330, 14, 3, 'slot') +
        repeat(4, (i) => rect(32 + i * 90, 20, 18, 8, 2, 'index index-' + i)),
    ),
  });
  for (const y of [15, 47]) {
    slab('runner', plan(-189, y, 330, 6, 0.8), 3, 5, {
      skin: 'rim-metal',
      inner: line(k.planOutline(plan(-187, y + 1, 326, 4, 0.6), 8, P)),
    });
  }
  for (const x of [-198, 142])
    slab('transport.stop', plan(x, 17, 8, 34, 1), 3, 9, {
      inner: top(
        x,
        17,
        12,
        screw(4, 4) + screw(4, 30) + repeat(4, (j) => rect(1.5, 10 + j * 4, 5, 1, 0.4)),
      ),
    });
  const scale = plan(-189, 60, 330, 6, 1);
  const ticks = k.topTicks(-186, 138, 3, 5, 60, 1, [2, 4], P);
  slab('transport.scale', scale, 0, 1, { inner: line(ticks.minor) + line(ticks.major, 'hi') });
  for (let i = 0; i < 4; i++) {
    const x = start + i * 90;
    slab('station', plan(x - 13, 1, 26, 6, 2), 0, 1.5, {
      inner: top(x, 4, 1.5, rect(-10, -1.4, 20, 2.8, 1.4, 'index index-' + i)),
    });
  }
}
function controls() {
  const x = 181,
    y = 34;
  const ticks = k.radialTicks(x, y, 19, 36, 6, 3, [1.6, 3], P);
  disc('encoder.base', x, y, 21, 0, 3, {
    skin: 'rim-metal',
    inner: line(k.ring(x, y, 19, 3, P, 48)) + line(ticks.minor) + line(ticks.major, 'hi'),
  });
  disc('encoder.boss', x, y, 14, 3, 4, { skin: 'graphite' });
  disc('encoder.cap', x, y, 15, 7, 12, {
    inner:
      line(k.knurl(x, y, 15, 7, 19, 36, P, 0)) +
      line(k.ring(x, y, 12, 19, P, 40)) +
      top(
        x,
        y,
        19,
        '<g data-dial="" transform="rotate(-120)">' + rect(-1, -11, 2, 7, 1, 'socket') + '</g>',
      ),
  });
  for (let i = 0; i < 3; i++) {
    const x = -135 + i * 18;
    slab('key.socket', plan(x, -2, 15, 10, 2), 0, 2, { skin: 'graphite' });
    slab('key', plan(x + 1, -1, 13, 8, 1.8), 2, 3, { inner: top(x + 1, -1, 5, rect(4, 3, 5, 2, 1)) });
  }
}
function processorMark() {
  const source = readFileSync(new URL('../../public/Klozon-icon.svg', import.meta.url), 'utf8');
  const $ = load(source, { xml: true });
  const [x, y, w, h] = $('svg').attr('viewBox').split(' ').map(Number);
  const scale = 24 / Math.max(w, h);
  const dx = -(x + w / 2) * scale;
  const dy = -(y + h / 2) * scale;
  $('path').removeAttr('fill').addClass('mark');
  return `<g transform="matrix(${scale} 0 0 ${scale} ${dx} ${dy})">${$('svg').html().trim()}</g>`;
}
function carriage() {
  const x = start;
  for (const y of [15, 47])
    for (const dx of [-21, 10])
      slab('slide', plan(x + dx, y, 11, 6, 1), 8, 3, { moving: true, skin: 'graphite' });
  slab('carrier', plan(x - 25, 12, 50, 44, 4), 11, 4, {
    moving: true,
    inner: top(x - 25, 12, 15, screws(50, 44, 4, 1.6)),
    bevel: 1,
  });
  for (const dx of [-24, 20])
    slab('latch', plan(x + dx, 22, 4, 24, 1), 15, 4, {
      moving: true,
      inner: top(
        x + dx,
        22,
        19,
        repeat(6, (i) => rect(1, 3 + i * 3, 2, 1, 0.3)),
      ),
    });
  slab('socket', plan(x - 18, 16, 36, 36, 3), 15, 3, {
    moving: true,
    skin: 'graphite',
    inner: top(
      x,
      34,
      18,
      repeat(
        4,
        (i) =>
          `<g transform="rotate(${i * 90})">${repeat(10, (j) => rect(-13 + j * 2.7, 15, 1.5, 3, 0.3, 'rail-mark'))}</g>`,
      ),
    ),
  });
  slab('processor', plan(x - 15, 19, 30, 30, 2), 18, 6, {
    moving: true,
    lit: true,
    skin: 'processor',
    bevel: 1,
    inner: top(x, 34, 24, processorMark()),
  });
}
chassis();
server();
monitor();
phone(86, 1);
phone(166, 2);
track();
controls();
carriage();
const states = A.uniformStates(60);
const { items, overlaps } = A.settle(R, P, { states });
// Solve a single back-to-front order valid over the entire stroke. With continuous
// guides no moving part ever needs to exchange its drawing slot with another.
const draw = items.map((item) => ({ ...item, move: [0, 0, 0] }));
const order = A.orderKeys(draw, overlaps);
if (order.dropped.length || order.cycles.length) throw Error('Split interlocking parts before export');
const content = draw
  .map((item, i) => ({ ...item, key: order.keys[i] }))
  .sort((a, b) => a.key - b.key)
  .map((item) => (item.piece === 'shuttle' ? `<g data-shuttle="">${item.svg}</g>` : item.svg))
  .join('');
const [dx, dy] = k.axisVector(P, travel);
const svg = `<svg class="iso-svg" viewBox="0 0 ${W} ${H}" data-dx="${dx}" data-dy="${dy}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><path class="iso-halo" d="${k.haloOf(base, -27, 4, P)}"/>${content}</svg>`;
A.auditOrExit(R, P, { frames: states, apart: true });
if (!process.exitCode) writeFileSync(new URL('../../src/art/console.svg', import.meta.url), svg + '\n');
