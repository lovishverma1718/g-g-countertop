/* G & G Countertop: small page behaviours. No libraries. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const press = (group, on) => group.forEach(b => b.setAttribute('aria-pressed', b === on));

  /* Home: the picture follows the service you point at */
  const offer = $('.offer');
  if (offer) {
    const pics = $$('.offer-pic img', offer);
    const show = link => pics.forEach(p => p.classList.toggle('on', p.dataset.pic === link.dataset.pic));
    $$('.offer-list a', offer).forEach(a => {
      a.addEventListener('pointerenter', () => show(a));
      a.addEventListener('focus', () => show(a));
    });
  }

  /* Home: counter pieces laid out on one 126 x 63 inch slab.
     Every number below is in inches. h = cutouts (sinks, cooktops). */
  const sheet = $('.sheet');
  if (sheet) {
    const rect = (x, y, w, h, r = 0) => r
      ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`
      : `M${x} ${y}h${w}v${h}h${-w}Z`;
    const oval = (x, y, w, h) => `M${x} ${y + h / 2}a${w / 2} ${h / 2} 0 1 0 ${w} 0a${w / 2} ${h / 2} 0 1 0 ${-w} 0Z`;
    const layouts = {
      corner: {
        note: 'A corner kitchen: the sink run, the range run and a low backsplash for both.',
        parts: [
          { n: 'Sink run', x: 2, y: 2, w: 110, d: 25.5, cut: [rect(42, 6, 30, 17, 1.2)], lx: 6 },
          { n: 'Range run', x: 2, y: 28.5, w: 78, d: 25.5, cut: [rect(26, 31.5, 29, 19.5, .6)], lx: 6 },
          { n: 'Backsplash, sink side', x: 2, y: 55.5, w: 110, d: 4 },
          { n: 'Backsplash, range side', x: 81.5, y: 28.5, w: 39, d: 4 },
          { n: 'Backsplash, range side', x: 81.5, y: 34, w: 39, d: 4 }
        ]
      },
      island: {
        note: 'An island with one waterfall side, cut next to each other so the veins run over the corner. Two vanities fit underneath.',
        parts: [
          { n: 'Island top', x: 2, y: 1.5, w: 84, d: 38, cut: [] },
          { n: 'Waterfall side', x: 86.3, y: 1.5, w: 36, d: 38, cut: [] },
          { n: 'Vanity', x: 2, y: 40.3, w: 61, d: 22, cut: [oval(24, 44.5, 17, 13)], lx: 5 },
          { n: 'Vanity', x: 64, y: 40.3, w: 37, d: 22, cut: [oval(79, 44.5, 17, 13)], lx: 66 }
        ]
      },
      baths: {
        note: 'Two bathrooms from one slab, down to the shower curb and the window sills.',
        parts: [
          { n: 'Double vanity', x: 2, y: 2, w: 73, d: 22, cut: [oval(12, 6, 17, 13), oval(48, 6, 17, 13)], lx: 30.5 },
          { n: 'Single vanity', x: 76, y: 2, w: 37, d: 22, cut: [oval(94, 6, 17, 13)], lx: 78 },
          { n: 'Vanity splash', x: 2, y: 25, w: 73, d: 4 },
          { n: 'Vanity splash', x: 76, y: 25, w: 37, d: 4 },
          { n: 'Shower bench', x: 2, y: 30.5, w: 48, d: 16 },
          { n: 'Shower curb', x: 51.5, y: 30.5, w: 60, d: 5 },
          { n: 'Window sill', x: 51.5, y: 36.5, w: 40, d: 5 },
          { n: 'Window sill', x: 51.5, y: 42.5, w: 40, d: 5 }
        ]
      }
    };
    const inches = v => `${Math.floor(v)}${v % 1 ? '½' : ''}`;
    const size = p => `${inches(p.w)} × ${inches(p.d)} in`;
    const draw = key => {
      const { note, parts } = layouts[key];
      const pieces = parts.map(p => rect(p.x, p.y, p.w, p.d) + (p.cut || []).join('')).join('');
      $('.sheet-cuts', sheet).innerHTML =
        `<path fill="#191c1b" fill-opacity=".74" fill-rule="evenodd" d="M0 0H126V63H0Z${pieces}"/>` +
        parts.map(p => `<path class="cut" pathLength="1" d="${rect(p.x, p.y, p.w, p.d)}"/>` +
          (p.cut || []).map(c => `<path class="cut" pathLength="1" d="${c}"/>`).join('') +
          `<text class="cut-text" x="${p.lx || p.x + 2}" y="${p.d > 6 ? p.y + p.d - 2.4 : p.y + p.d / 2 + .75}">${p.n}</text>`).join('');
      const area = parts.reduce((s, p) => s + p.w * p.d, 0) / 144;
      $('.sheet-note').textContent = `${note} About ${Math.round(area)} square feet of stone from a ${Math.round(126 * 63 / 144)} square foot slab.`;
      $('.sheet-list').replaceChildren(...parts.map(p => {
        const li = document.createElement('li'), s = document.createElement('span');
        s.textContent = size(p);
        li.append(p.n, s);
        return li;
      }));
    };
    const plans = $$('[data-layout]'), stones = $$('[data-stone]');
    plans.forEach(b => b.addEventListener('click', () => { press(plans, b); draw(b.dataset.layout); }));
    stones.forEach(b => b.addEventListener('click', () => { press(stones, b); $('image', sheet).setAttribute('href', `assets/img/stone-${b.dataset.stone}.webp`); }));
    draw('corner');
  }

  /* Stone: pull a slab out of the rack */
  const slabs = $$('.rack button');
  if (slabs.length) {
    const pick = b => {
      press(slabs, b);
      $('.rack-name').textContent = $('span', b).textContent;
      $('.rack-about').textContent = b.dataset.about;
    };
    slabs.forEach(b => b.addEventListener('click', () => pick(b)));
  }

  /* Stone: edge profiles, drawn in section. Top of slab at y=90, 120 units = 1 1/4 inch. */
  const edge = $('#edge-shape');
  if (edge) {
    const L = 'M-10 90';
    const shapes = {
      eased: [`${L}H632Q640 90 640 98V202Q640 210 632 210H-10Z`, 'Square, with the sharp corner taken off so it is kind to hips and glassware. The quiet choice, and it suits almost any kitchen.', 210],
      bevel: [`${L}H596L640 134V210H-10Z`, 'A flat 45 degree cut along the top. It catches a line of light, which shows best on dark stone.', 210],
      half: [`${L}H580A60 60 0 0 1 640 150V210H-10Z`, 'Rounded on top, flat underneath. Spills drip to the floor instead of running back under the counter.', 210],
      full: [`${L}H580A60 60 0 0 1 580 210H-10Z`, 'A complete half circle. Soft in the hand, and a good pick for an overhang where people sit.', 210],
      ogee: [`${L}H556V104C592 104 590 150 618 152C636 154 640 166 640 180V210H-10Z`, 'An S curve with a small step. Traditional, and at its best with panelled cabinets.', 210],
      mitre: [`${L}H640V330H562V168H-10Z`, 'Two pieces cut at 45 degrees and joined, so a thinner slab reads as a thick block. This is also how a waterfall corner is made.', 330]
    };
    const buttons = $$('[data-edge]');
    const set = b => {
      const [d, text, bottom] = shapes[b.dataset.edge];
      press(buttons, b);
      $$('.edge-d').forEach(p => p.setAttribute('d', d));
      $('#edge-text').textContent = text;
      $('#edge-mitre').style.display = b.dataset.edge === 'mitre' ? '' : 'none';
      $('#edge-dim').setAttribute('d', `M676 90H700M676 ${bottom}H700M688 90V${bottom}`);
      const label = $('#edge-size');
      label.setAttribute('y', (90 + bottom) / 2 + 6);
      label.textContent = b.dataset.edge === 'mitre' ? '2½ in' : '1¼ in';
    };
    buttons.forEach(b => b.addEventListener('click', () => set(b)));
    set(buttons[0]);
  }

  /* Contact: there is no server, so the form writes the email for the visitor */
  const form = $('#quote');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(form), v = k => (f.get(k) || '').toString().trim();
    const body = [
      `Name: ${v('name')}`, `Phone: ${v('phone')}`, `City: ${v('city') || 'Not given'}`,
      `Project: ${v('project')}`, `Stone: ${v('stone')}`, '', v('details')
    ].join('\r\n');
    location.href = `mailto:gandgcountertop@gmail.com?subject=${encodeURIComponent(`Quote request: ${v('project')}`)}&body=${encodeURIComponent(body)}`;
    $('#sent').hidden = false;
  });
})();
