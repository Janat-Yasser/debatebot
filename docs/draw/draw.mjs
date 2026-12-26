// Copyright (c) 2026 Janat Yasser. All rights reserved.
/*
 * Draws the pictures of the README (docs/pictures/*.svg), each for wide screens and for phones.
 *
 *     cd docs/draw && npm install && node draw.mjs
 *
 * Colours and typefaces are the app's own (public/css/style.css). The match scores in "evidence" are what
 * scoreChunks() in models/rag.js returns for the argument quoted in the README.
 */
import { Picture, font, g, rect, circle, path, line, width, wrap, random, n } from './kit.mjs';

font('b', 'big-shoulders-display', 900);
font('s', 'instrument-sans', 500);
font('m', 'instrument-sans', 700);
font('i', 'instrument-serif', 400, 'italic');

const INK = '#0c0c0d',
  PAPER = '#efece4',
  FOR = '#c8f53a',
  AGAINST = '#ff4128',
  MUTE = '#a5a198';
const EASE = 'cubic-bezier(.76,0,.24,1)';

/** One line of capitals stretched to fill a box exactly. */
function banner(p, str, x, y, w, h, fill) {
  const size = 100,
    cap = 0.8 * size; // the capitals of Big Shoulders are 0.8 of the size
  const sx = w / (width(str, size, 'b') - 4),
    sy = h / cap;
  return g(p.text(str, -2, 0, size, 'b', fill), {
    transform: `translate(${n(x)} ${n(y + h)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)})`,
  });
}

// ---------- two sentences pull on the same line ----------

function hero(phone) {
  const [w, h] = phone ? [640, 1000] : [880, 480];
  const p = new Picture(phone ? 'hero-phone' : 'hero', w, h, {
    bg: INK,
    radius: phone ? 28 : 22,
    title:
      'DebateBot. Pick a side, and an AI argues the other one. Two sentences, AI destroys more jobs and AI creates more jobs, stretch and squash as each side gains ground over six rounds. Then a judge scores you both.',
  });
  const m = phone ? 36 : 36,
    top = phone ? 150 : 74,
    foot = phone ? 170 : 74,
    mid = h - top - foot,
    half = mid / 2;
  const pad = phone ? 26 : 22;
  const side = (lines, y, bg, cls) => {
    const inner = half - pad * 2,
      gap = phone ? 18 : 0,
      each = (inner - gap * (lines.length - 1)) / lines.length;
    return g(
      [
        rect(0, y, w, half + 0.5, bg),
        ...lines.map((s, i) => banner(p, s, m, y + pad + i * (each + gap), w - 2 * m, each, INK)),
      ],
      {
        class: cls,
        style: `transform-origin:0 ${n(cls === 'up' ? y : y + half)}px`,
      },
    );
  };
  // how much of the floor the upper side holds: the verdict, an even start, then after each of the six rounds
  const share = [0.33, 0.5, 0.68, 0.45, 0.61, 0.38, 0.55, 0.33],
    stops = [22, 27, 36, 46, 56, 66, 76, 86];
  const frames = (f) =>
    `0%,${stops[0]}%{transform:scaleY(${n(f(share[0]))})}` +
    share
      .slice(1)
      .map((v, i) => `${stops[i + 1]}%{transform:scaleY(${n(f(v))})}`)
      .join('') +
    `100%{transform:scaleY(${n(f(share[0]))})}`;
  p.css = `.up{transform:scaleY(${n(share[0] * 2)});animation:up 16s ${EASE} infinite}.down{transform:scaleY(${n(2 - share[0] * 2)});animation:down 16s ${EASE} infinite}
    @keyframes up{${frames((v) => v * 2)}}@keyframes down{${frames((v) => 2 - v * 2)}}
    .r{animation:r 16s linear infinite}${stops
      .slice(1, 7)
      .map(
        (s, i) =>
          `.r${i + 1}{animation-name:r${i + 1}}@keyframes r${i + 1}{0%,22%{opacity:1}26%,${s - 1}%{opacity:.22}${s + 1}%,100%{opacity:1}}`,
      )
      .join('')}`;
  const words = phone
    ? [
        ['AI DESTROYS', 'MORE JOBS'],
        ['AI CREATES', 'MORE JOBS'],
      ]
    : [['AI DESTROYS MORE JOBS'], ['AI CREATES MORE JOBS']];
  const body = [
    rect(0, top, w, mid, AGAINST),
    side(words[1], top + half, AGAINST, 'down'),
    side(words[0], top, FOR, 'up'),
  ];
  body.push(rect(0, 0, w, top, INK), rect(0, h - foot, w, foot, INK));
  const dots = (x, y, r, gap) =>
    g(
      [0, 1, 2, 3, 4, 5].map((i) =>
        g(
          [
            circle(x + i * gap, y, r, i % 2 ? AGAINST : FOR),
            p.text(String(i + 1), x + i * gap, y + r * 0.38, r * 1.05, 'm', INK, { anchor: 'middle' }),
          ],
          { class: `r r${i + 1}` },
        ),
      ),
    );
  if (phone) {
    body.push(
      p.text('DEBATEBOT', m, 84, 62, 'b', PAPER),
      p.text('Pick a side. An AI argues the other one.', m, 122, 27, 's', PAPER),
    );
    body.push(
      p.text('Six rounds,', m, h - 104, 27, 's', PAPER),
      p.text('then a judge scores you both.', m, h - 48, 27, 's', PAPER),
      dots(m + 178, h - 113, 19, 48),
    );
  } else {
    body.push(
      p.text('DEBATEBOT', m, 52, 42, 'b', PAPER),
      p.text('Pick a side. An AI argues the other one.', w - m, 47, 21, 's', PAPER, { anchor: 'end' }),
    );
    body.push(
      p.text('Six rounds', m, h - 30, 21, 's', PAPER),
      dots(m + 134, h - 37, 14, 36),
      p.text('then a judge scores you both.', m + 134 + 5 * 36 + 32, h - 30, 21, 's', PAPER),
    );
  }
  p.save(body);
}

// ---------- who speaks when ----------

function debate(phone) {
  const [w, h] = phone ? [640, 1010] : [880, 440];
  const p = new Picture(phone ? 'debate-phone' : 'debate', w, h, {
    bg: INK,
    radius: phone ? 28 : 22,
    title:
      'The AI opens, then you answer five times and it rebuts each one. Eleven turns drawn as sound waves, the AI on one side and you on the other. Then a judge reads every turn and scores each side out of 100.',
  });
  const r = random(7),
    body = [];
  const wave = () => [0.5, 0.8, 1, 0.75, 0.9, 0.45].map((v) => v * (0.55 + 0.45 * r()));
  const turn = (i, bars) => {
    const a = 24 + i * 5.2;
    p.css += `.t${i}{animation:t${i} 12s linear infinite}@keyframes t${i}{0%,18%{opacity:1}21%,${n(a)}%{opacity:.15}${n(a + 2.5)}%,100%{opacity:1}}`;
    return g(bars, { class: 't' + i });
  };
  if (!phone) {
    body.push(
      p.text('THE AI OPENS.', 36, 82, 55, 'b', FOR),
      p.text('YOU ANSWER FIVE TIMES.', 36 + width('THE AI OPENS. ', 55, 'b'), 82, 55, 'b', AGAINST),
    );
    const x0 = 100,
      step = 49,
      cy = 252,
      bar = 4.8,
      gap = 7.4,
      amp = 112;
    body.push(p.text('AI', 36, cy - 28, 21, 'm', FOR), p.text('You', 36, cy + 42, 21, 'm', AGAINST));
    for (let i = 0; i < 11; i++) {
      const ai = i % 2 === 0,
        x = x0 + i * step;
      body.push(
        turn(
          i,
          wave().map((v, k) =>
            rect(x + k * gap, ai ? cy - 10 - amp * v : cy + 10, bar, amp * v, ai ? FOR : AGAINST, { rx: 2.4 }),
          ),
        ),
      );
    }
    for (let r = 0; r < 6; r++) {
      const x = x0 + r * 2 * step - (r ? step : 0),
        len = (r ? 2 : 1) * step - 8;
      body.push(p.text(r ? 'Round ' + r : 'Start', x, h - 34, 15.5, 's', MUTE), rect(x, h - 58, len, 2, '#4a4841'));
    }
    const jx = 752,
      jy = 226,
      jr = 68;
    body.push(
      line(`M${x0 + 11 * step + 2} ${cy}H${jx - jr - 12}`, PAPER, 2.5),
      path(`M${jx} ${jy - jr}A${jr} ${jr} 0 0 0 ${jx} ${jy + jr}Z`, FOR),
      path(`M${jx} ${jy - jr}A${jr} ${jr} 0 0 1 ${jx} ${jy + jr}Z`, AGAINST),
    );
    body.push(
      p.text('THE', jx, jy - 5, 34, 'b', INK, { anchor: 'middle' }),
      p.text('JUDGE', jx, jy + 26, 34, 'b', INK, { anchor: 'middle' }),
    );
    body.push(
      p.lines(
        ['reads all eleven turns', 'and scores each side', 'out of 100.'],
        jx,
        jy + jr + 30,
        16.5,
        's',
        PAPER,
        22,
        { anchor: 'middle' },
      ),
    );
  } else {
    body.push(
      p.text('THE AI OPENS. YOU', 36, 92, 72, 'b', FOR),
      p.text('ANSWER FIVE TIMES.', 36, 164, 72, 'b', AGAINST),
    );
    const y0 = 236,
      step = 47,
      cx = 330,
      bar = 5,
      gap = 7,
      amp = 190;
    body.push(
      p.text('AI', cx - 26, y0 - 6, 28, 'm', FOR, { anchor: 'end' }),
      p.text('You', cx + 26, y0 - 6, 28, 'm', AGAINST),
    );
    for (let i = 0; i < 11; i++) {
      const ai = i % 2 === 0,
        y = y0 + 14 + i * step;
      body.push(
        turn(
          i,
          wave().map((v, k) =>
            rect(ai ? cx - 12 - amp * v : cx + 12, y + k * gap, amp * v, bar, ai ? FOR : AGAINST, { rx: 2.5 }),
          ),
        ),
      );
    }
    for (let r = 0; r < 6; r++)
      body.push(p.text(r ? 'Round ' + r : 'Start', 36, y0 + 42 + (r ? (r * 2 - 0.5) * step : 0), 21, 's', MUTE));
    const jx = 118,
      jy = 880,
      jr = 80;
    body.push(
      path(`M${jx} ${jy - jr}A${jr} ${jr} 0 0 0 ${jx} ${jy + jr}Z`, FOR),
      path(`M${jx} ${jy - jr}A${jr} ${jr} 0 0 1 ${jx} ${jy + jr}Z`, AGAINST),
    );
    body.push(
      p.text('THE', jx, jy - 6, 42, 'b', INK, { anchor: 'middle' }),
      p.text('JUDGE', jx, jy + 32, 42, 'b', INK, { anchor: 'middle' }),
      p.lines(['reads all eleven turns and', 'scores each side out of 100.'], jx + jr + 28, jy - 4, 27, 's', PAPER, 36),
    );
  }
  p.save(body);
}

// ---------- the evidence behind one reply ----------

const QUOTE =
  'New technology has always created more jobs than it destroyed. The ATM did not eliminate bank tellers, and the internet created whole industries.';
const NOTES = [
  ['Past automation hit low-income', 'workers hardest', 2.61],
  ['Oxford researchers: 47% of US jobs', 'at high risk of automation', 1.92],
  ['Goldman Sachs: 300 million', 'full-time jobs exposed', 1.92],
  ['McKinsey: 375 million workers', 'may have to switch occupation', 0],
  ['Amazon, Klarna and IBM', 'cutting jobs already', 0],
];

function evidence(phone) {
  const [w, h] = phone ? [640, 1270] : [880, 500];
  const p = new Picture(phone ? 'evidence-phone' : 'evidence', w, h, {
    bg: PAPER,
    radius: phone ? 28 : 22,
    title: `It looks things up before it answers. You write: ${QUOTE} The AI scores its own five notes for this motion against your words: 2.61 for the note on how past automation hit low-income workers, 1.92 each for the Oxford and Goldman Sachs figures, and 0 for the other two. The top three go into its reply.`,
  });
  const m = 36,
    body = [],
    grow = [];
  const ts = phone ? 66 : 52,
    title = phone ? ['IT LOOKS THINGS UP', 'BEFORE IT ANSWERS.'] : ['IT LOOKS THINGS UP BEFORE IT ANSWERS.'];
  body.push(p.lines(title, m, phone ? 88 : 84, ts, 'b', INK, phone ? 66 : 0));
  const qx = m,
    qy = phone ? 204 : 122,
    qw = phone ? w - 2 * m : 286,
    qs = phone ? 36 : 25,
    ql = wrap(QUOTE, qs, 'i', qw - (phone ? 56 : 48)),
    lead = qs * 1.16;
  const qh = (phone ? 84 : 66) + ql.length * lead + (phone ? 8 : 6);
  body.push(
    path(phone ? `M${qx + 60} ${qy + qh - 2}l0 34l40 -34z` : `M${qx + qw - 2} ${qy + 60}l26 16l-26 16z`, AGAINST),
    rect(qx, qy, qw, qh, AGAINST, { rx: 16 }),
    p.text('You write', qx + (phone ? 28 : 24), qy + (phone ? 48 : 38), phone ? 26 : 17, 'm', INK),
    p.lines(ql, qx + (phone ? 28 : 24), qy + (phone ? 96 : 74), qs, 'i', INK, lead),
  );
  const x = phone ? m : 366,
    y0 = phone ? qy + qh + 98 : 146,
    rowH = phone ? 118 : 61,
    bw = w - m - x;
  body.push(
    p.text(
      phone ? 'The AI ranks its own five notes' : 'The AI ranks its own five notes for this motion',
      x,
      y0 - (phone ? 24 : 12),
      phone ? 27 : 17,
      'm',
      INK,
    ),
  );
  NOTES.forEach(([a, b, v], i) => {
    const y = y0 + i * rowH,
      on = v > 0,
      H = rowH - (phone ? 12 : 8),
      len = (bw * v) / 2.61;
    const inner = [
      rect(x, y, bw, H, on ? '#dcd8cb' : 'none', {
        rx: 10,
        stroke: on ? null : '#c5c0b2',
        strokeWidth: on ? null : 1.5,
      }),
    ];
    if (on)
      inner.push(
        g(rect(x, y, len, H, FOR, { rx: 10 }), {
          class: 'grow',
          style: `transform-origin:${n(x)}px 0;animation-delay:${n(i * 0.25)}s`,
        }),
      );
    const fs = phone ? 26 : 16.5,
      L = phone ? 32 : 21;
    inner.push(
      p.text(a, x + 18, y + (phone ? 44 : 23), fs, 's', on ? INK : '#8a867b'),
      p.text(b, x + 18, y + (phone ? 44 : 23) + L, fs, 's', on ? INK : '#8a867b'),
      p.text(
        on ? v.toFixed(2) : '0',
        x + bw - 16,
        y + H / 2 + (phone ? 14 : 9),
        phone ? 40 : 27,
        'b',
        on ? INK : '#8a867b',
        { anchor: 'end' },
      ),
    );
    body.push(g(inner));
  });
  p.css = `.grow{animation:grow 9s ${EASE} infinite}@keyframes grow{0%,40%{transform:none}48%,52%{transform:scaleX(0)}66%,100%{transform:none}}`;
  const fy = y0 + 5 * rowH + (phone ? 40 : 16);
  body.push(
    phone
      ? p.lines(['The top three go into its prompt,', 'and it has to argue from them.'], x, fy, 26, 's', INK, 34)
      : p.text('The top three go into its prompt, and it has to argue from them.', x, fy, 16, 's', INK),
  );
  p.save(body);
}

for (const phone of [false, true]) {
  hero(phone);
  debate(phone);
  evidence(phone);
}
