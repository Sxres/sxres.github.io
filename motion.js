// Moving plates. Each plate is a function of time: draw(svg) returns a function that sets the picture at t seconds.
// Previews on the contents page loop, starting from lead, when the plate first moves.
// A chapter plays its plate once and stops at rest, when the drawing is complete.
// From fade on, a preview is clearing itself to start again.
// Plates without an entry here, and every plate under prefers-reduced-motion, stay as the still drawings in script.js.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const span = (t, from, to) => ease((t - from) / (to - from));

// Types out a label. The rest of the text stays in place but invisible, so centred lines don't shift.
// Calling the result with a character count shows that many, and returns where the caret goes.
function typed(label) {
  const full = label.textContent;
  label.innerHTML = '<tspan></tspan><tspan fill-opacity="0"></tspan>';
  const [shown, hidden] = label.children;
  let last;
  const type = count => {
    const n = Math.floor(clamp(count, 0, full.length));
    if (n !== last) { shown.textContent = full.slice(0, n); hidden.textContent = full.slice(n); last = n; }
    if (!label.getNumberOfChars()) return 0; // not laid out yet, on the first frame of a direct link
    return n ? label.getEndPositionOfChar(n - 1).x : label.getStartPositionOfChar(0).x;
  };
  type.size = full.length;
  return type;
}

// A pen sketch is redrawn five times a second while it plays, so its lines never quite sit still.
// It comes to rest on take 0, the one drawn in script.js. Lines marked live are left for the plate to draw.
const redraw = (line, take, part = 1) => {
  if (line.take === take && line.part === part) return;
  line.take = take;
  line.part = part;
  const again = +line.dataset.again; line.setAttribute('d', rough(line.dataset.shape, take + again * 97, 1 + again * .7, part));
};
function sketched(svg, rest) {
  const lines = [...svg.querySelectorAll('.rough:not(.live)')], takeAt = t => Math.floor(t * 5 + .01);
  let drawn = 0;
  return t => {
    const take = takeAt(t) - takeAt(rest);
    if (take !== drawn) lines.forEach(line => redraw(line, take));
    return drawn = take;
  };
}

// Changes the ink of part of a sketch.
const tint = (group, red) => group.querySelectorAll('.rough').forEach(line => { line.classList.toggle('s-r', red); line.classList.toggle('s-i', !red); });
// Makes something bigger or smaller where it stands.
const swell = (e, size) => e.setAttribute('transform', `translate(${e.dataset.x} ${e.dataset.y}) scale(${size.toFixed(3)}) translate(${-e.dataset.x} ${-e.dataset.y})`);

const moving = {
  // The path glides down the loss surface once, each step growing in as the line reaches it, then rests as the original drawing.
  contents: {
    length: 3.6,
    draw(svg) {
      const from = .45, to = 3.2, all = s => [...svg.querySelectorAll(s)], lines = all('.descent'), mesh = all('.mesh'), sketch = sketched(svg, this.length);
      const points = lines[0].dataset.shape.slice(2).split(' ').map(Number).reduce((p, v, i, a) => i % 2 ? [...p, [a[i - 1], v]] : p, []);
      const far = [0];
      points.slice(1).forEach(([x, y], i) => far.push(far[i] + Math.hypot(x - points[i][0], y - points[i][1])));
      const steps = all('.step').map(g => {
        const k = +g.dataset.k, share = clamp((far[k * (points.length - 1) / 10] - 4) / far.at(-1));
        // When the line touches this step: ease() run backwards.
        return {g, at: k ? from + (to - from) * (.5 - Math.sin(Math.asin(1 - 2 * share) / 3)) : -1};
      });
      let drawn = 0;
      return t => {
        const take = sketch(t), run = span(t, from, to);
        if (take !== drawn) loss.grid(take).flatMap(s => [s.hatch, s.first, s.second]).forEach((d, i) => mesh[i].setAttribute('d', d));
        drawn = take;
        lines.forEach(line => { redraw(line, take, run); line.style.opacity = run > 0 ? 1 : 0; });
        steps.forEach(({g, at}) => { const on = span(t, at, at + .32); swell(g, on); g.style.opacity = on; });
      };
    }
  },

  // Real durations, played in real time.
  experience: {
    length: 10.8, lead: .7, rest: 8.8,
    draw(svg) {
      const runs = [...svg.querySelectorAll('.run')].map(g => {
        const text = g.querySelector('text'), [, name, n] = text.textContent.match(/^(.*?)([\d.]+) s$/);
        return {text, name, total: +n, digits: n.split('.')[1].length, width: +g.dataset.w, lines: g.querySelectorAll('.live'), stop: g.querySelector('.stop')};
      });
      svg.insertAdjacentHTML('beforeend', T(210, 62, 'played in real time', 'sm'));
      const result = svg.querySelectorAll('.result'), calls = [...svg.querySelectorAll('.call')], sketch = sketched(svg, this.rest);
      return t => {
        const now = Math.max(0, t - .7), take = sketch(t);
        runs.forEach(r => {
          const v = Math.min(now, r.total);
          // The filling keeps behind the end of the bar.
          r.lines.forEach((line, i) => { const back = i > 3 ? Math.min(10, r.width * .4) : 0; redraw(line, take, clamp((r.width * v / r.total - back) / (r.width - back))); });
          r.stop.setAttribute('transform', `translate(${(r.width * (v / r.total - 1)).toFixed(1)} 0)`);
          r.text.textContent = r.name + v.toFixed(r.digits) + ' s';
        });
        // Each call to the classifier is named once the bar has passed it.
        const reached = 40 + runs[0].width * Math.min(1, now / runs[0].total);
        calls.forEach(c => { c.style.opacity = clamp((reached - c.dataset.x - 34) / 20); });
        result.forEach(e => { e.style.opacity = span(now, 3.8, 4.2); });
      };
    }
  },

  // The route lights up hold by hold: both start holds, then straight to the top.
  about: {
    length: 4.4, lead: .25, rest: 2.3, fade: 4.1,
    draw(svg) {
      svg.insertAdjacentHTML('beforeend', '<g class="ring">' + K('O 0 0 58', 's-r', 3) + '</g>');
      const ring = svg.querySelector('.ring'), length = this.length, sketch = sketched(svg, this.rest);
      const holds = [...svg.querySelectorAll('.hold')].map((g, i) => ({g, fill: g.querySelector('.lit'), base: g.getAttribute('transform'), at: .25 + Math.max(0, i - 1) * .17}));
      const top = holds.at(-1).at;
      return t => {
        sketch(t);
        holds.forEach(h => {
          const on = t >= h.at && t < length - .3, pop = on ? Math.max(0, 1 - (t - h.at) / .28) : 0;
          if (on !== h.on) tint(h.g, h.on = on);
          h.fill.style.opacity = on ? 1 : 0;
          h.g.style.opacity = on ? 1 : .5;
          h.g.setAttribute('transform', `${h.base} scale(${1 + .45 * pop * pop})`);
        });
        const u = clamp((t - top) / .7);
        ring.setAttribute('transform', `translate(230 122) scale(${((24 + 34 * (1 - (1 - u) ** 2)) / 58).toFixed(3)})`);
        ring.style.opacity = u > 0 ? 1 - u : 0;
      };
    }
  },

  // A forward pass: each layer fires, its edges carry the signal, and the last node comes out red.
  education: {
    length: 6.2, lead: .3, rest: 3.4, fade: 5.75,
    draw(svg) {
      const all = s => [...svg.querySelectorAll(s)], edges = all('.edges'), signals = all('.signal'), stages = all('.stage');
      const layers = all('.layer').map(g => [...g.querySelectorAll('.node')]), wires = [edges, signals].map(l => l.map(g => [...g.children]));
      const degree = all('.degree')[0], length = this.length, sketch = sketched(svg, this.rest);
      wires.flat(2).forEach(e => { e.style.strokeDasharray = 1; });
      return t => {
        sketch(t);
        const end = 1 - span(t, length - .45, length - .05);
        layers.forEach((layer, k) => {
          const at = .3 + k * .8, on = span(t, at, at + .18) * end, pop = t > at ? Math.max(0, 1 - (t - at) / .45) : 0;
          layer.forEach(node => { node.style.opacity = .2 + .8 * on; swell(node, 1 + .28 * pop * pop); });
          stages[k].style.opacity = .3 + .7 * on;
          if (k === 3) { degree.style.opacity = on; return; }
          const run = span(t, at + .12, at + .82);
          wires.forEach(l => l[k].forEach(e => { e.style.strokeDashoffset = 1 - run; }));
          edges[k].style.opacity = run > 0 ? .5 * end : 0;
          signals[k].style.opacity = run > 0 ? end : 0;
        });
      };
    }
  },

  // The tools snap out of the handle one at a time, then fold away.
  technologies: {
    length: 6.6, lead: .35, rest: 2.6, fade: 5.5,
    draw(svg) {
      const tags = [...svg.querySelectorAll('.tag')], sketch = sketched(svg, this.rest);
      const tools = [...svg.querySelectorAll('.tool')].map(g => {
        const x = +g.dataset.x, open = +g.dataset.r;
        return {g, x, open, shut: x < 210 ? 0 : Math.sign(open) * 180};
      });
      return t => {
        sketch(t);
        tools.forEach((tool, i) => {
          const at = .35 + i * .55, u = clamp((t - at) / .45), fold = span(t, 5.5 + i * .1, 5.95 + i * .1);
          const k = u ? (1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2) * (1 - fold) : 0;
          tool.g.setAttribute('transform', `translate(${tool.x} 290) rotate(${(tool.shut + (tool.open - tool.shut) * k).toFixed(2)}) scale(${.9 + .1 * clamp(k * 2)})`);
          tags[i].style.opacity = span(t, at + .15, at + .45) * (1 - fold);
        });
      };
    }
  },

  // Someone types to BMO. The base model answers like any assistant; after tuning, BMO answers as BMO.
  'bmo-inkling': {
    length: 10, lead: .55, rest: 8.2, fade: 9.6,
    draw(svg) {
      const $ = s => svg.querySelector(s), all = s => [...svg.querySelectorAll(s)];
      svg.insertAdjacentHTML('beforeend', '<rect class="caret f-i" y="197" width="2.4" height="18"/><g class="think">' + [97,106,115].map(x => B(x,242,5,5,'f-i')).join('') + '</g>');
      const ask = typed($('.ask')), says = all('.say').map(typed), eyes = all('.eye'), tune = all('.tune'), dots = [...$('.think').children];
      const mouth = $('.mouth'), feeds = all('.feed'), sketch = sketched(svg, this.rest), caret = $('.caret'), length = this.length;
      const show = (s, v) => { $(s).style.opacity = v; };
      return t => {
        const take = sketch(t);
        const end = 1 - span(t, length - .4, length - .05);
        caret.setAttribute('x', ask(t > length - .1 ? 0 : (t - .5) / .1) + 2);
        caret.style.opacity = t < 1.6 && (t % .7 < .4 || t > .5 && t < 1.3) ? 1 : 0;
        $('.ask').style.opacity = end;
        // Untuned: a stock answer, crossed out.
        const cross = span(t, 3, 3.25);
        show('.generic', span(t, 2.1, 2.4) * (1 - .55 * cross) * end);
        show('.cross', .9 * cross * end);
        // Tuned: LoRA, then DPO, then into BMO.
        tune.forEach((g, i) => { g.style.opacity = .16 + .84 * span(t, 3.5 + i * .5, 3.8 + i * .5) * end; });
        const fed = span(t, 4.5, 5.1);
        feeds.forEach(e => { redraw(e, take, fed); e.style.opacity = fed > 0 ? end : 0; });
        show('.tip', fed > .97 ? end : 0);
        // The answer, with BMO's mouth moving as it types.
        const typing = (t - 5.8) / .045, spoken = says.reduce((n, say) => { say(t > length - .05 ? 0 : typing - n); return n + say.size; }, 0);
        show('.reply', span(t, 5.5, 5.75) * end);
        const thinking = t > 1.6 && t < 2.1 || t > 5.1 && t < 5.7, talking = typing > 0 && typing < spoken, happy = t > 5.7 && t < length - .3;
        const gape = talking ? 5 + 11 * Math.abs(Math.sin(t * 13)) : 0;
        mouth.setAttribute('d', talking ? `M97 240Q108 ${241 + gape * 1.6} 119 240Z` : rough(happy ? 'S 97 241 102 245.5 108 247.5 114 245.5 119 241' : 'S 99 244 108 245 117 244', take));
        mouth.style.fill = talking ? 'var(--ink)' : 'none';
        mouth.style.opacity = thinking ? 0 : 1;
        show('.think', thinking ? 1 : 0);
        dots.forEach((d, i) => d.setAttribute('y', 242 - 4 * Math.max(0, Math.sin(t * 11 - i * .9))));
        const shut = [.9, 2.75, 5.4, 7.6, 8.9].some(b => t > b && t < b + .12);
        eyes.forEach(e => e.setAttribute('transform', shut ? 'translate(0 212.4) scale(1 .1)' : ''));
      };
    }
  },

  // The glass comes up to the lesion, which is then read in patches, once per model.
  'vision-transformer-research': {
    length: 8.4, lead: .4, rest: 5.2, fade: 7.3,
    markup() {
      const spots = [[-300,-190,7],[-210,-250,5],[-120,-170,6],[40,-240,7],[180,-200,5],[300,-150,7],[-330,20,5],[-190,90,7],[210,30,6],[340,90,5],[-250,250,6],[-60,190,5],[90,150,7],[250,230,6],[60,300,5],[-150,-60,4],[140,-80,4]];
      // The same skin twice: small, as it is, and as the glass shows it.
      const arm = (w, gap) => '<g opacity=".45">' + spots.map(([x,y,r]) => K(`O ${190 + x} ${190 + y} ${r}`,'s-i',w)).join('') + '</g>' + skin(w, gap);
      const cells = Array.from({length: 64}, (_, n) => '<g class="cell-on">' + shade(sides(78 + n % 8 * 28, 78 + (n >> 3) * 28, 28, 28),7,'s-i',2) + '</g>').join('');
      return T(210,36,'models are tested until one can be trusted','lr') + `<g transform="translate(114 114) scale(.4)">${arm(4.4, 19)}</g>` +
        '<g class="glass">' + glass(`<g class="seen">${arm()}</g><g class="pixels" shape-rendering="crispEdges"></g><g class="patches">${cells}${patches()}</g>`) + '</g>' +
        T(210,412,['DINOv2','ViT','SwinV2','ResNet','YOLO'].map((m, i) => `<tspan class="model">${m}${i < 4 ? ',' : ''}</tspan>`).join(' '),'models') + '<g class="found">' + findings() + '</g>';
    },
    draw(svg) {
      const $ = s => svg.querySelector(s), models = [...svg.querySelectorAll('.model')], cells = [...svg.querySelectorAll('.cell-on')], length = this.length, sketch = sketched(svg, this.rest);
      // The lesion as flat 14px blocks, four to a patch, the one thing here that isn't sketched.
      // Each block is the average of what it covers; blank ones round the edge cover the ends of pen strokes.
      const pen = document.createElement('canvas').getContext('2d'), size = 14, blocks = [];
      const [whole, dark] = [lesion, core].map(d => new Path2D(d));
      for (let y = 106; y < 274; y += size) for (let x = 106; x < 274; x += size) {
        const share = (shape, past = 0) => { let hits = 0; for (let k = 0; k < 25; k++) hits += pen.isPointInPath(shape, x - past + (k % 5 + .5) * (size + 2 * past) / 5, y - past + (Math.floor(k / 5) + .5) * (size + 2 * past) / 5); return hits * 4; };
        if (share(whole, 5)) blocks.push({at: (x + y + size - 156) / 448, markup: `<rect x="${x}" y="${y}" width="${size}" height="${size}" style="fill:color-mix(in srgb,var(--ink) ${share(dark)}%,color-mix(in srgb,var(--red) ${share(whole)}%,var(--paper)))"/>`});
      }
      $('.pixels').innerHTML = blocks.map(b => b.markup).join('');
      blocks.forEach((b, i) => { b.rect = $('.pixels').children[i]; });
      return t => {
        sketch(t);
        // The glass magnifies 2.5 times, so what it shows slides the other way, 2.5 times as far.
        const away = 1 - span(t, .3, 1.4) + span(t, length - .8, length - .05), dx = 62 * away, dy = 152 * away;
        $('.glass').setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
        $('.seen').setAttribute('transform', `translate(${(-2.5 * dx).toFixed(1)} ${(-2.5 * dy).toFixed(1)})`);
        const end = 1 - span(t, length - 1.1, length - .8);
        $('.patches').style.opacity = span(t, 1.45, 1.75) * end;
        $('.models').style.opacity = span(t, 1.45, 1.75) * end;
        const run = (t - 1.9) / .5, m = Math.floor(run), sweep = (run - m) * 1.5;
        cells.forEach((c, n) => {
          const d = (n % 8 + (n >> 3)) / 14, near = m >= 0 && m < 5 ? Math.max(0, 1 - Math.abs(sweep - .25 - d) / .2) : 0;
          c.style.opacity = .8 * near;
        });
        // The first sweep turns the lesion into blocks; it clears again as the result comes in.
        blocks.forEach(b => { b.rect.style.opacity = run * 1.5 - .25 > b.at && (t - 4.45) / .5 < b.at ? 1 : 0; });
        models.forEach((e, i) => { e.style.fill = i === m ? 'var(--red)' : ''; e.style.opacity = i <= m ? 1 : .3; });
        $('.found').style.opacity = span(t, 4.5, 4.9) * end;
      };
    }
  },

  // The question is typed, then the four sources fill in one after another.
  'financial-news-agent': {
    length: 7.8, lead: .3, rest: 4.6, fade: 7.4,
    draw(svg) {
      const $ = s => svg.querySelector(s), all = s => [...svg.querySelectorAll(s)];
      svg.insertAdjacentHTML('beforeend', '<rect class="caret f-i" y="93" width="2.6" height="23"/>');
      const ask = typed($('.ask')), caret = $('.caret'), quotes = all('.quote'), men = all('.man'), sources = all('.source'), length = this.length, sketch = sketched(svg, this.rest);
      const wires = all('.wire'), bars = all('.bar').map(g => ({g, h: +g.dataset.h, lines: g.querySelectorAll('.live'), lid: g.querySelector('.lid')}));
      const at = [1.7, 2.4, 3.1, 3.8];
      return t => {
        const take = sketch(t);
        const end = 1 - span(t, length - .4, length - .05);
        caret.setAttribute('x', ask(t > length - .05 ? 0 : (t - .3) / .055) + 3);
        caret.style.opacity = t < 1.7 && (t % .6 < .35 || t > .3 && t < 1.45) ? 1 : 0;
        $('.ask').style.opacity = end;
        // The labels come out of the drawing as price, news, financials, insiders.
        sources.forEach((e, i) => { e.style.opacity = .22 + .78 * span(t, at[i], at[i] + .2) * end; });
        const drawn = span(t, at[0], at[0] + .65);
        quotes.forEach(e => { redraw(e, take, drawn); e.style.opacity = drawn > 0 ? end : 0; });
        // Each line of news is two strokes of the pen.
        wires.forEach((e, i) => { const from = at[1] + (i >> 1) * .08, part = span(t, from, from + .25); redraw(e, take, part); e.style.opacity = part > 0 ? end : 0; });
        bars.forEach(({g, h, lines, lid}, i) => {
          const v = span(t, at[2] + i * .07, at[2] + .35 + i * .07);
          lines.forEach(e => redraw(e, take, v));
          lid.setAttribute('transform', `translate(0 ${(h * (1 - v)).toFixed(1)})`);
          g.style.opacity = v > 0 ? end : 0;
        });
        men.forEach((e, i) => { const v = span(t, at[3] + i * .2, at[3] + .3 + i * .2); e.style.opacity = v * end; e.setAttribute('transform', `translate(0 ${(16 * (1 - v)).toFixed(1)})`); });
      };
    }
  },

  // Cars come and go; the edge view and the answers below follow them.
  lotwatch: {
    length: 8, lead: .45, rest: 5.4, fade: 7,
    markup() {
      const each = f => spaces.map(f).join('');
      return '<defs><clipPath id="lot"><rect x="50" y="89" width="320" height="112"/></clipPath><clipPath id="edges"><rect x="50" y="245" width="320" height="110"/></clipPath></defs>' +
        T(210,36,'every spot is converted into a yes or no','lr') + T(50,76,'the lot','','start') + '<g clip-path="url(#lot)">' + each(x => `<g class="car">${car(x + 32, 106, true)}</g>`) + '</g>' + lotLines() +
        T(50,232,'just the edges','','start') + K(box(50,244,320,112),'s-i',2.3) + '<g clip-path="url(#edges)">' + each(x => `<g class="edge">${car(x + 32, 265)}</g>`) + '</g>' +
        T(50,392,'taken?','','start') + each(x => answer(x)) + T(210,486,'0 of 5 spaces taken','tally');
    },
    draw(svg) {
      const all = s => [...svg.querySelectorAll(s)], cars = all('.car'), edges = all('.edge'), words = all('.reading'), boxes = all('.answer'), sketch = sketched(svg, this.rest), tally = all('.tally')[0];
      // When each space's car arrives and leaves.
      const stay = [[.3, 7], [3.1, 7.15], [.75, 4.5], [1.2, 7.1], null];
      return t => {
        sketch(t);
        let taken = 0;
        stay.forEach((s, i) => {
          const inside = s ? span(t, s[0], s[0] + .8) * (1 - span(t, s[1], s[1] + .7)) : 0, yes = inside > .8;
          const move = `translate(0 ${(115 * (1 - inside)).toFixed(1)})`;
          cars[i].setAttribute('transform', move);
          edges[i].setAttribute('transform', move);
          cars[i].style.opacity = edges[i].style.opacity = s ? 1 : 0;
          words[i].textContent = yes ? 'yes' : 'no';
          words[i].setAttribute('class', 'lb reading' + (yes ? ' lr' : ''));
          tint(boxes[i], yes);
          taken += yes;
        });
        tally.textContent = taken + ' of 5 spaces taken';
      };
    }
  },

  // The mercury follows the line: up and down through the history, then on to the predicted value.
  'temperature-modelling': {
    length: 6.6, lead: .3, rest: 4.1, fade: 6,
    draw(svg) {
      const $ = s => svg.querySelector(s), length = this.length, before = $('.past'), after = $('.future'), sketch = sketched(svg, this.rest);
      const points = [past, forecast].flatMap(d => along(d, 80)).map(([x, y]) => ({x, y}));
      svg.insertAdjacentHTML('beforeend', '<defs><clipPath id="so-far"><rect x="30" y="160" height="200"/></clipPath></defs><g class="head">' + dot(0, 0, 6.5) + '</g>');
      before.setAttribute('clip-path', 'url(#so-far)');
      after.setAttribute('clip-path', 'url(#so-far)');
      const sofar = $('#so-far rect'), head = $('.head'), mercury = svg.querySelectorAll('.mercury .live'), level = $('.level');
      return t => {
        const take = sketch(t), x = 44 + 182 * clamp((t - .3) / 2.1) + 47 * span(t, 2.75, 3.4), end = 1 - span(t, length - .6, length - .1);
        const p = points.find(q => q.x >= x - .01) || points.at(-1), y = p.y + (points[0].y - p.y) * (1 - end);
        sofar.setAttribute('width', (x - 30 + (x > 272.9 ? 9 : 0)).toFixed(1));
        head.setAttribute('transform', `translate(${x.toFixed(1)} ${p.y.toFixed(1)})`);
        tint(head, t > 2.7);
        mercury.forEach(e => redraw(e, take, (381 - y) / 191));
        level.setAttribute('transform', `translate(0 ${(y - 190).toFixed(1)})`);
        [before, after, head].forEach(e => { e.style.opacity = end; });
        $('.guess').style.opacity = span(t, 2.7, 3) * end;
        $('.score').style.opacity = span(t, 3.5, 3.9) * end;
      };
    }
  },

  // Swipe, recognize, charge. The blurred can is still charged, but its frame goes to the manager,
  // whose answer goes back into training. Same flow as backend/app/streams.py and the review queue.
  'auto-checkout': {
    length: 10.6, lead: .2, rest: 8.5, fade: 10.1,
    markup() {
      const item = (...spec) => `<g class="item">${spotted(...spec)}</g>`, at = (x, ...spec) => `<g transform="translate(${x} 0)">${spotted(...spec)}</g>`;
      return '<defs><clipPath id="swipe-view"><rect x="42" y="68" width="336" height="168"/></clipPath></defs>' +
        T(210,36,'every item in frame is converted into a total','lr') + checkoutFrame() +
        '<g clip-path="url(#swipe-view)">' + item('carton','carton',110,54) + item('bottle','bottle',106,52) + item('can','can?',138,44,true) + '<g class="settled">' + at(100,'carton','carton',110,54) + at(210,'bottle','bottle',106,52) + at(320,'can','can',138,40) + '</g></g>' +
        checkoutPanels() +
        [['carton','$3.50',380],['bottle','$2.25',410],['can','$1.75',440]].map(([k,v,y]) => `<g class="row">${T(54,y,k,'','start')}${T(186,y,v,'','end')}</g>`).join('') +
        T(54,486,'live total','','start') + T(186,486,'$0.00','total','end') +
        '<g class="sales">' + checkoutSales() + '</g>' +
        '<g class="review">' + T(234,378,'what was this?','','start') + '<g class="button">' + K(box(292,400,74,34),'s-r',2.4) + T(329,422,'can','lr answer') + '</g></g>' +
        '<g class="frame">' + B(-27,146,54,65,'f-p') + goods('can',2.7) + '</g>' +
        T(234,486,'to review','','start') + T(366,486,'0','count','end') +
        K('L 383 417 402 417 402 281 387 281','s-r back-line live',2.4) + '<g class="back-tip">' + K('L 394 275.5 387 281 394 286.5','s-r',2.4) + '</g>' +
        T(210,532,'deployed on GCP with Docker and Terraform','note') + T(210,532,'corrections help train the next version','lr lesson');
    },
    draw(svg) {
      const $ = s => svg.querySelector(s), show = (s, v) => { $(s).style.opacity = v; };
      const items = [...svg.querySelectorAll('.item')], boxes = [...svg.querySelectorAll('.item .box')], rows = [...svg.querySelectorAll('.row')];
      const start = [.2, 1.8, 3.4], prices = [3.5, 2.25, 1.75], length = this.length;
      const sketch = sketched(svg, this.rest), back = [...svg.querySelectorAll('.back-line')];
      return t => {
        const take = sketch(t);
        const end = 1 - span(t, length - .5, length - .05);
        let total = 0;
        items.forEach((g, i) => {
          const u = clamp((t - start[i]) / 1.7), v = 2 * u - 1, charged = start[i] + .95;
          // Slow through the middle of the frame, quick at the edges, like a hand swipe.
          g.setAttribute('transform', `translate(${(210 + 225 * (.32 * v + .68 * v ** 3)).toFixed(1)} 0)`);
          g.style.opacity = u > 0 && u < 1 ? 1 : 0;
          boxes[i].style.opacity = u > .2 && u < .86 ? 1 : 0;
          const r = span(t, charged, charged + .3);
          rows[i].style.opacity = r * end;
          rows[i].setAttribute('transform', `translate(0 ${(-10 * (1 - r)).toFixed(1)})`);
          total += prices[i] * r;
        });
        $('.total').textContent = '$' + (t > length - .2 ? 0 : total).toFixed(2);
        const sent = span(t, 4.4, 5.3), open = span(t, 5.1, 5.4), done = t >= 6.7, away = span(t, 7.1, 7.4);
        $('.frame').setAttribute('transform', `translate(${223 + 34 * sent} ${61 + 238 * sent}) scale(.66)`);
        // The frame travels from the camera to the review card.
        show('.frame', span(t, 4.3, 4.5) * (1 - away));
        show('.review', open * (1 - away));
        show('.sales', 1 - span(t, 4.6, 4.9) + span(t, 7.4, 7.7));
        $('.button').setAttribute('transform', done && t < 6.85 ? 'translate(329 417) scale(.92) translate(-329 -417)' : '');
        $('.answer').textContent = done ? 'saved' : 'can';
        $('.count').textContent = t >= 5.2 && !done ? '1' : '0';
        back.forEach(e => { redraw(e, take, span(t, 6.9, 7.7)); e.style.opacity = t > 6.9 ? end : 0; });
        show('.back-tip', span(t, 7.6, 7.8) * end);
        const lesson = span(t, 6.9, 7.3) * end;
        show('.settled', span(t, 7.9, 8.3) * end); // the next version knows the can
        show('.lesson', lesson);
        show('.note', 1 - lesson);
      };
    }
  }
};

// Where each preview was when it stopped. Pointing at it again within a few seconds, or opening its chapter,
// carries on from there. Later than that, or once it was clearing itself, it starts from the beginning.
const left = {}, remember = 5000;
function resume(id) {
  const spot = left[id];
  delete left[id];
  if (spot && performance.now() - spot.at < remember && spot.clock < (moving[id].fade ?? moving[id].length)) return spot.clock;
}

// One plate plays at a time. Starting another, or leaving the page, stops it.
let stopPlate = () => {};
function playPlate(holder, id, preview = false) {
  stopPlate();
  const plate = moving[id];
  if (!plate || reducedMotion.matches) return;
  const svg = holder.querySelector('svg');
  const draw = svg.drawPlate ||= plate.draw(svg);
  const last = preview ? plate.length : plate.rest ?? plate.length;
  let clock = Math.min(last, resume(id) ?? (preview ? plate.lead - .08 : 0)), before, frame;
  const tick = now => {
    clock += Math.min(.1, (now - (before ?? now)) / 1000);
    before = now;
    clock = preview ? clock % last : Math.min(clock, last);
    draw(clock);
    if (clock < last) frame = requestAnimationFrame(tick);
  };
  draw(clock);
  frame = requestAnimationFrame(tick);
  stopPlate = () => {
    stopPlate = () => {};
    cancelAnimationFrame(frame);
    if (preview) left[id] = {clock, at: performance.now()};
    else draw(last);
  };
}
