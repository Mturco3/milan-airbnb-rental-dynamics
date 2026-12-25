// ============================================================
//  receipt.js — "The Receipt"
//  Slider-controlled receipt unrolling. Clean version.
// ============================================================

(function () {

  var WIDTH = 32;
  var LINES = [];
  var TOTAL = 0;
  var YEAR_MARKERS = [];
  var YEAR_COLORS = { '2018': '#D4C4A8', '2020': '#2980B9', '2022': '#E8B4A0', '2024': '#C0392B', 'The bill': '#E8B4B8' };

  // ── Formatting helpers ────────────────────────────────────
  function fmtInt(value) {
    return Math.round(value).toLocaleString('en-US');
  }

  function fmtPct(value) {
    return (value > 0 ? '+' : '') + value.toFixed(1) + '%';
  }

  function fmtGrowth(value) {
    return '↑' + Math.round(value) + '%';
  }

  function fmtRent(value) {
    return value.toFixed(2) + ' €/m²';
  }

  // Label on the left, value on the right, dots in between (receipt style).
  function row(label, value, cls) {
    var text = '  ' + label;
    var dots = Math.max(1, WIDTH - text.length - value.length);
    return { text: text + new Array(dots + 1).join('.') + value, cls: cls || 'r-line' };
  }

  function line(text, cls, marker) {
    return { text: text, cls: cls, marker: marker };
  }

  function gap() {
    return line('', 'r-gap');
  }

  function interlude() {
    return [
      line('--------------------------------', 'r-divider'),
      line('       * TWO YEARS LATER *      ', 'r-interlude'),
      line('--------------------------------', 'r-divider'),
      gap()
    ];
  }

  function yearHeader(year) {
    return [line('           [ ' + year + ' ]             ', 'r-year', year), gap()];
  }

  // ── Receipt content, built from docs/assets/metrics.json ──
  function buildLines(metrics) {
    var r = metrics.receipt;
    var y18 = r.years['2018'];
    var y20 = r.years['2020'];
    var y22 = r.years['2022'];
    var y24 = r.years['2024'];

    return [].concat(
      [
        line('================================', 'r-border'),
        line('      WELCOME TO MILAN          ', 'r-title'),
        line('      A City for Everyone?      ', 'r-title'),
        line('      Est. forever. For now.    ', 'r-sub'),
        line('================================', 'r-border'),
        gap()
      ],
      yearHeader('2018'),
      [
        line('HOUSING MARKET                  ', 'r-section'),
        row('Avg. rent (city)', fmtRent(y18.city_rent)),
        row('Avg. rent (Brera)', fmtRent(y18.brera_rent)),
        row('Avg. rent (Duomo)', fmtRent(y18.duomo_rent)),
        row('Avg. rent (periphery)', fmtRent(y18.periphery_rent)),
        gap(),
        line('AIRBNB REVIEW SIGNAL           ', 'r-section'),
        row('Reviewed listings', fmtInt(y18.reviewed_listings)),
        row('Reviews', fmtInt(y18.review_count)),
        gap()
      ],
      interlude(),
      yearHeader('2020'),
      [
        line('   !! COVID-19 SURCHARGE !!     ', 'r-alert'),
        gap(),
        line('AIRBNB REVIEW SIGNAL           ', 'r-section'),
        row('Reviews vs 2019', fmtPct(y20.review_change_vs_previous_year_pct), 'r-down'),
        row('Reviews dropped to', fmtInt(y20.review_count), 'r-down'),
        row('Reviewed listings', fmtInt(y20.reviewed_listings)),
        gap(),
        line('HOUSING MARKET                  ', 'r-section'),
        row('City rent vs 2019', fmtPct(y20.city_rent_change_vs_previous_year_pct), 'r-up'),
        gap(),
        line('  Note: the city breathed.      ', 'r-note'),
        line('  Locals reclaimed their streets', 'r-note'),
        line('  It did not last.              ', 'r-note'),
        gap()
      ],
      interlude(),
      yearHeader('2022'),
      [
        line('AIRBNB REVIEW SIGNAL           ', 'r-section'),
        row('Reviewed listings', fmtInt(y22.reviewed_listings), 'r-up'),
        row('Reviews', fmtInt(y22.review_count), 'r-up'),
        row('Avg. rent (Brera)', fmtRent(y22.brera_rent)),
        gap(),
        line('HOUSING MARKET                  ', 'r-section'),
        row('Avg. rent (city)', fmtRent(y22.city_rent)),
        row('Rent growth since 2018', fmtPct(y22.city_rent_growth_since_2018_pct), 'r-up'),
        gap(),
        line('LISTINGS TODAY (SNAPSHOT)       ', 'r-section'),
        row('Entire homes', r.entire_home_share_pct.toFixed(1) + '%'),
        row('Professional hosts (5+)', r.professional_host_share_pct.toFixed(1) + '%'),
        row('Licence code declared', r.license_share_pct.toFixed(1) + '%'),
        gap()
      ],
      interlude(),
      yearHeader('2024'),
      [
        line('AIRBNB REVIEW SIGNAL           ', 'r-section'),
        row('Reviewed listings', fmtInt(y24.reviewed_listings), 'r-up'),
        row('Growth since 2018', fmtGrowth(y24.reviewed_listings_growth_since_2018_pct), 'r-up'),
        row('Reviews', fmtInt(y24.review_count), 'r-up'),
        row('Growth since 2018', fmtGrowth(y24.review_growth_since_2018_pct), 'r-up'),
        row('Avg. rent (Brera)', fmtRent(y24.brera_rent), 'r-up'),
        row('Growth since 2018', fmtGrowth(y24.brera_rent_growth_since_2018_pct), 'r-up'),
        row('Avg. rent (Duomo)', fmtRent(y24.duomo_rent), 'r-up'),
        gap(),
        line('HOUSING MARKET                  ', 'r-section'),
        row('Avg. rent (city)', fmtRent(y24.city_rent)),
        row('Rent growth since 2018', fmtPct(y24.city_rent_growth_since_2018_pct), 'r-up'),
        gap(),
        line('CONCENTRATION                   ', 'r-section'),
        line('  Listings are concentrated     ', 'r-line'),
        row('Top 5 neighbourhoods', metrics.findings.top5_share_pct.toFixed(1) + '%'),
        gap(),
        line('================================', 'r-border', 'The bill'),
        gap(),
        line('SUBTOTAL (tourism revenue).. +++', 'r-line'),
        line('SUBTOTAL (resident costs)... +++', 'r-line'),
        line('DISPLACEMENT TAX.........  ?????', 'r-line'),
        line('AFFORDABILITY......  not found  ', 'r-line'),
        gap(),
        line('--------------------------------', 'r-divider'),
        line('TOTAL: GENTRIFICATION           ', 'r-total'),
        line('       ...still computing       ', 'r-cursor'),
        line('--------------------------------', 'r-divider'),
        gap(),
        line('  Keep this receipt.            ', 'r-note'),
        line('  Your neighbours may not       ', 'r-note'),
        line('  be here next time.            ', 'r-note'),
        gap(),
        line('================================', 'r-border')
      ]
    );
  }

  // Which line index marks each year block (for the year indicator)
  function buildYearMarkers(lines) {
    var markers = [];
    lines.forEach(function (l, i) {
      if (l.marker) markers.push({ idx: i, label: l.marker, color: YEAR_COLORS[l.marker] });
    });
    return markers;
  }

  // ── CSS ────────────────────────────────────────────────────
  function injectStyles() {
    var css = `
      #receipt {
        background: linear-gradient(180deg, #fffdf9 0%, #f7f1e8 100%);
        padding: 60px 0 80px;
      }
      #receipt > .container {
        max-width: 960px;
        margin: 0 auto;
        padding: 0 24px;
        display: flex;
        gap: 40px;
        align-items: flex-start;
      }

      /* ── Left explainer ── */
      .receipt-explainer {
        flex: 0 0 210px;
        position: sticky;
        top: 80px;
        color: #4f4841;
      }
      .receipt-explainer h2 {
        font-family: 'Playfair Display', Georgia, serif;
        font-size: 1.9rem;
        color: #8B3A2F;
        line-height: 1.2;
        margin-bottom: 16px;
      }
      .receipt-explainer p {
        font-size: 0.86rem;
        line-height: 1.75;
        opacity: 0.72;
        margin-bottom: 12px;
      }

      /* Year indicator */
      .receipt-year-badge {
        margin-top: 28px;
        display: inline-block;
        font-family: 'Courier New', monospace;
        font-size: 1.1rem;
        font-weight: bold;
        padding: 6px 14px;
        border-radius: 4px;
        background: rgba(255,90,95,0.08);
        border: 1px solid rgba(255,90,95,0.22);
        transition: color 0.4s, border-color 0.4s;
        color: #8B3A2F;
      }
      .receipt-hint {
        margin-top: 14px;
        font-family: 'Courier New', monospace;
        font-size: 0.72rem;
        color: #C0392B;
        opacity: 0.72;
        line-height: 1.6;
      }

      /* ── Center receipt ── */
      .receipt-center {
        flex: 1;
        min-width: 0;
        position: sticky;
        top: 40px;
      }
      .receipt-paper {
        background: #fff;
        box-shadow: 0 18px 44px rgba(139,58,47,0.16);
        position: relative;
      }
      .receipt-inner {
        padding: 10px 22px 16px;
        max-height: calc(100vh - 150px);
        overflow: hidden;
        scroll-behavior: smooth;
        position: relative;
      }
      /* Fade at bottom — looks like paper still rolling */
      .receipt-inner::after {
        content: '';
        position: absolute;
        bottom: 0; left: 0; right: 0;
        height: 55px;
        background: linear-gradient(transparent, #fff);
        pointer-events: none;
      }
      /* Jagged top edge (CSS-only zigzag) */
      .receipt-edge-top {
        height: 18px;
        background:
          linear-gradient(135deg, #f7f1e8 25%, transparent 25%) -10px 0,
          linear-gradient(225deg, #f7f1e8 25%, transparent 25%) -10px 0,
          linear-gradient(315deg, #f7f1e8 25%, transparent 25%),
          linear-gradient(45deg,  #f7f1e8 25%, transparent 25%);
        background-size: 20px 20px;
        background-color: #fff;
      }
      .receipt-edge-bottom {
        height: 18px;
        background:
          linear-gradient(315deg, #f7f1e8 25%, transparent 25%) -10px 0,
          linear-gradient(45deg,  #f7f1e8 25%, transparent 25%) -10px 0,
          linear-gradient(135deg, #f7f1e8 25%, transparent 25%),
          linear-gradient(225deg, #f7f1e8 25%, transparent 25%);
        background-size: 20px 20px;
        background-color: #fff;
      }

      /* ── Lines ── */
      .r-line-wrap {
        display: block;
        overflow: hidden;
        max-height: 0;
        opacity: 0;
        transition: max-height 0.22s ease, opacity 0.22s ease;
      }
      .r-line-wrap.visible {
        max-height: 2.2em;
        opacity: 1;
      }
      .receipt-line {
        font-family: 'Courier New', monospace;
        font-size: 0.79rem;
        line-height: 1.58;
        white-space: pre;
        display: block;
        min-height: 1.1em;
      }
      .r-border    { color: #AAA; }
      .r-divider   { color: #CCC; }
      .r-title     { color: #111; font-weight: bold; text-align: center; }
      .r-sub       { color: #666; text-align: center; }
      .r-year      { color: #111; font-weight: bold; font-size: 0.9rem; text-align: center; }
      .r-section   { color: #222; font-weight: bold; }
      .r-line      { color: #444; }
      .r-up        { color: #C0392B; }
      .r-down      { color: #2980B9; }
      .r-alert     { color: #2980B9; font-weight: bold; text-align: center; }
      .r-interlude { color: #999; font-style: italic; text-align: center; }
      .r-note      { color: #888; font-style: italic; }
      .r-gap       { min-height: 0.4em; }
      .r-total     { color: #C0392B; font-weight: bold; font-size: 0.9rem; }
      .r-total.shake { animation: rshake 0.45s ease-in-out; }
      .r-cursor::after {
        content: '\u258c';
        animation: rblink 1s step-end infinite;
        color: #C0392B;
      }
      @keyframes rshake {
        0%,100%{ transform:translateX(0); }
        20%    { transform:translateX(-5px); }
        40%    { transform:translateX(5px); }
        60%    { transform:translateX(-4px); }
        80%    { transform:translateX(3px); }
      }
      @keyframes rblink {
        0%,100%{ opacity:1; } 50%{ opacity:0; }
      }

      /* ── Right slider ── */
      .receipt-slider-col {
        flex: 0 0 44px;
        position: sticky;
        top: 40px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        height: calc(100vh - 80px);
      }
      .r-slbl {
        font-family: 'Courier New', monospace;
        font-size: 0.60rem;
        color: #8B3A2F;
        opacity: 0.72;
        writing-mode: vertical-rl;
        letter-spacing: 0.1em;
        user-select: none;
      }
      .r-slbl.btm { transform: rotate(180deg); }
      #receipt-slider {
        -webkit-appearance: slider-vertical;
        appearance: slider-vertical;
        writing-mode: vertical-lr;
        direction: ltr;
        flex: 1;
        width: 6px;
        cursor: ns-resize;
        accent-color: #FF5A5F;
      }
      #receipt-slider::-webkit-slider-runnable-track {
        width: 4px; background: #d7c7b8; border-radius: 2px;
      }
      #receipt-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 20px; height: 20px; border-radius: 50%;
        background: #FF5A5F; border: 3px solid #fff;
        box-shadow: 0 4px 12px rgba(139,58,47,0.28);
        margin-left: -8px; cursor: ns-resize;
      }
      #receipt-slider::-moz-range-track {
        width: 4px; background: #d7c7b8; border-radius: 2px;
      }
      #receipt-slider::-moz-range-thumb {
        width: 18px; height: 18px; border-radius: 50%;
        background: #FF5A5F; border: 3px solid #fff;
        box-shadow: 0 4px 12px rgba(139,58,47,0.28); cursor: ns-resize;
      }
    `;
    var el = document.createElement('style');
    el.textContent = css;
    document.head.appendChild(el);
  }

  // ── Build DOM ─────────────────────────────────────────────
  var lineWraps = [];
  var shookTotal = false;

  function buildDOM(metrics) {
    var hats = document.getElementById('hats');
    if (!hats) return;

    var section = document.createElement('section');
    section.id = 'receipt';
    section.className = 'section';

    var linesHTML = LINES.map(function(l, i) {
      return '<span class="r-line-wrap" data-idx="' + i + '">'
        + '<span class="receipt-line ' + l.cls + '">'
        + (l.text || '\u00a0')
        + '</span></span>';
    }).join('');

    section.innerHTML = [
      '<div class="container">',

      // ── Left explainer ──
      '<div class="receipt-explainer">',
      '  <h2>The Receipt</h2>',

      '  <p>Between 2018 and 2024, Milan\'s',
      '  review activity grew by',
      '  <strong style="color:#E8B4B8">' + Math.round(metrics.findings.review_growth_2018_2024_pct) + '%</strong>.</p>',

      '  <p>This receipt itemises what that',
      '  growth cost - in rents, in reviews,',
      '  and in the neighbourhoods that',
      '  changed beyond recognition.</p>',

      '  <p>Each section covers two years.',
      '  Red figures are rising costs.',
      '  Blue figures mark the COVID pause',
      '  — the only moment the city slowed.</p>',

      '  <p>Pull the slider down to read',
      '  the full bill.</p>',

      '  <div class="receipt-year-badge" id="receipt-year-badge">2018</div>',
      '  <div class="receipt-hint" id="receipt-hint">\u25bc drag to reveal \u25bc</div>',
      '</div>',

      // ── Center receipt ──
      '<div class="receipt-center">',
      '  <div class="receipt-edge-top"></div>',
      '  <div class="receipt-paper">',
      '    <div class="receipt-inner" id="receipt-inner">',
      linesHTML,
      '    </div>',
      '  </div>',
      '  <div class="receipt-edge-bottom"></div>',
      '</div>',

      // ── Right slider ──
      '<div class="receipt-slider-col">',
      '  <span class="r-slbl">TOP</span>',
      '  <input type="range" id="receipt-slider"',
      '    min="0" max="' + TOTAL + '" value="0" step="1"',
      '    orient="vertical" />',
      '  <span class="r-slbl btm">BOTTOM</span>',
      '</div>',

      '</div>',
    ].join('\n');

    hats.parentNode.insertBefore(section, hats);

    lineWraps = Array.prototype.slice.call(
      document.querySelectorAll('.r-line-wrap')
    );

    // Navbar
    var navLinks = document.querySelector('.nav-links');
    if (navLinks) {
      var li = document.createElement('li');
      li.innerHTML = '<a href="#receipt">The Receipt</a>';
      var hatsLink = navLinks.querySelector('a[href="#hats"]');
      if (hatsLink) navLinks.insertBefore(li, hatsLink.parentElement);
      else navLinks.appendChild(li);
    }
  }

  // ── Render lines ──────────────────────────────────────────
  function renderTo(count, shouldScroll) {
    var badge = document.getElementById('receipt-year-badge');
    var hint  = document.getElementById('receipt-hint');

    // Update year badge
    var currentYear = '2018';
    var currentColor = '#D4C4A8';
    YEAR_MARKERS.forEach(function(m) {
      if (count >= m.idx) { currentYear = m.label; currentColor = m.color; }
    });
    if (badge) { badge.textContent = currentYear; badge.style.color = currentColor; badge.style.borderColor = currentColor; }

    // Hide hint once user starts dragging
    if (count > 3 && hint) hint.style.opacity = '0';

    lineWraps.forEach(function(wrap, i) {
      if (i < count) {
        if (!wrap.classList.contains('visible')) {
          wrap.classList.add('visible');
          // Shake the TOTAL line
          if (LINES[i] && LINES[i].cls === 'r-total' && !shookTotal) {
            shookTotal = true;
            var inner = wrap.querySelector('.receipt-line');
            if (inner) {
              inner.classList.add('shake');
              setTimeout(function() { inner.classList.remove('shake'); }, 500);
            }
          }
        }
      } else {
        wrap.classList.remove('visible');
        if (LINES[i] && LINES[i].cls === 'r-total') shookTotal = false;
      }
    });

    // Keep the motion inside the receipt instead of moving the whole page.
    var inner = document.getElementById('receipt-inner');
    if (inner && shouldScroll) {
      requestAnimationFrame(function() {
        inner.scrollTo({ top: inner.scrollHeight, behavior: 'smooth' });
      });
    }
  }

  // ── Init ──────────────────────────────────────────────────
  function init(metrics) {
    LINES = buildLines(metrics);
    TOTAL = LINES.length;
    YEAR_MARKERS = buildYearMarkers(LINES);
    injectStyles();
    buildDOM(metrics);

    var slider = document.getElementById('receipt-slider');
    if (!slider) return;

    slider.addEventListener('input', function() {
      renderTo(parseInt(slider.value, 10), true);
    });

    slider.value = 0;
    renderTo(0, false);
  }

  function start() {
    fetch('assets/metrics.json')
      .then(function (response) { return response.json(); })
      .then(init)
      .catch(function (error) {
        console.error('Could not load receipt data.', error);
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }

})();
