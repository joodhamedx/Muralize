/* Mix — the MURALIZE paint-tin magician, as a dependency-free script.
   Same character as the website component: independent body, rim, eyes, pupils,
   lid, temporary arm and wand. No mouth, no cape, no permanent limbs.

   const mix = MixKit.mount(element, { lid: 'peek', arm: 'none', look: 'pointer' });
   mix.lid('closed' | 'peek' | 'open')
   mix.arm('none' | 'raise' | 'wave')
   mix.look({ x, y })      // -1..1 each axis
   mix.lookAt(clientX, clientY)
   mix.follow(true|false)  // follow the pointer
   mix.eyes(true|false)    // eyes up above the rim, or hidden inside the tin
   mix.burst()             // sparkle burst from the wand tip
   mix.squash()            // a small surprised hop
*/
(function () {
  var SPARKLE = 'M0 -10 C1.2 -2.4 2.4 -1.2 10 0 C2.4 1.2 1.2 2.4 0 10 C-1.2 2.4 -2.4 1.2 -10 0 C-2.4 -1.2 -1.2 -2.4 0 -10 Z';
  var SPARKS = [[0, -34, 1, 0], [28, -18, .7, 60], [-26, -14, .6, 90], [20, 22, .55, 140], [-18, 20, .45, 170], [40, 6, .4, 110]];
  var n = 0;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function svg(id) {
    var sparks = SPARKS.map(function (s) {
      return '<path d="' + SPARKLE + '" fill="#fff" stroke="#8FB0E0" stroke-width=".8" style="--sx:' + s[0] + 'px;--sy:' + s[1] + 'px;--ss:' + s[2] + ';--sd:' + s[3] + 'ms"/>';
    }).join('');
    return '' +
    '<svg class="mix" viewBox="-24 -40 316 328" aria-hidden="true" focusable="false">' +
    '<defs>' +
      '<clipPath id="mb' + id + '"><path d="M38 120 L44 252 A76 15 0 0 0 196 252 L202 120 Z"/></clipPath>' +
      '<clipPath id="me' + id + '"><path d="M-30 -60 H300 V121 H188 A68 12.5 0 0 1 52 121 H-30 Z"/></clipPath>' +
      '<radialGradient id="mg' + id + '"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#DCE7FA" stop-opacity=".9"/><stop offset="1" stop-color="#8FB0E0" stop-opacity="0"/></radialGradient>' +
    '</defs>' +
    '<g class="mix__hop"><g class="mix__float">' +
      '<ellipse class="mix__shadow" cx="120" cy="271" rx="84" ry="9"/>' +
      '<ellipse cx="120" cy="254" rx="78" ry="15" fill="#CDD2DA" stroke="#1C2033" stroke-width="5"/>' +
      '<path d="M50 256 A72 11 0 0 0 190 256" fill="none" stroke="#AEB6BF" stroke-width="2.5"/>' +
      '<path d="M38 120 L44 252 A76 15 0 0 0 196 252 L202 120 Z" fill="#B9BEC8"/>' +
      '<g clip-path="url(#mb' + id + ')"><path d="M172 110 L210 110 L210 260 L168 260 Z" fill="#AEB6BF"/><path d="M58 110 L71 110 L73 260 L60 260 Z" fill="#CDD2DA"/></g>' +
      '<path d="M38 120 L44 252 A76 15 0 0 0 196 252 L202 120" fill="none" stroke="#1C2033" stroke-width="5" stroke-linejoin="round"/>' +
      '<g stroke="#1C2033" stroke-width="3.5" stroke-linecap="round"><path d="M54 150 V164"/><path d="M57 210 V224"/><path d="M184 216 V228"/></g>' +
      '<ellipse cx="120" cy="120" rx="84" ry="20" fill="#CDD2DA" stroke="#1C2033" stroke-width="5"/>' +
      '<ellipse cx="120" cy="120.5" rx="76" ry="16" fill="none" stroke="#AEB6BF" stroke-width="2.5"/>' +
      '<ellipse cx="120" cy="121" rx="68" ry="12.5" fill="#1C2033"/>' +
      '<g clip-path="url(#me' + id + ')"><g class="mix__eyes">' +
        '<g class="mix__eye"><circle cx="97" cy="100" r="22" fill="#F6F3EC" stroke="#1C2033" stroke-width="5"/><g class="mix__pupil"><circle cx="99" cy="102" r="11.5" fill="#1C2033"/><circle cx="95" cy="97.5" r="3.6" fill="#fff"/></g></g>' +
        '<g class="mix__eye"><circle cx="143" cy="98" r="22.5" fill="#F6F3EC" stroke="#1C2033" stroke-width="5"/><g class="mix__pupil"><circle cx="145" cy="100" r="11.5" fill="#1C2033"/><circle cx="141" cy="95.5" r="3.6" fill="#fff"/></g></g>' +
      '</g></g>' +
      '<path d="M36 120 A84 20 0 0 0 204 120 L188 121 A68 12.5 0 0 1 52 121 Z" fill="#CDD2DA"/>' +
      '<path d="M44 121 A76 16 0 0 0 196 121" fill="none" stroke="#AEB6BF" stroke-width="2.5"/>' +
      '<path d="M112 133.4 C140 133.5 170 131 192 124.5 C198 127 201 131 199 135 C185 139.5 150 141 112 140 Z" fill="#8FB0E0"/>' +
      '<path d="M36 120 A84 20 0 0 0 204 120" fill="none" stroke="#1C2033" stroke-width="5"/>' +
      '<path d="M52 121 A68 12.5 0 0 0 188 121" fill="none" stroke="#1C2033" stroke-width="4"/>' +
      '<path class="mix__drips" d="M112 140.5 C138 141.5 168 139.5 197 133 L196 150 C196 159 184 159 184 150 L184 147 C183 143 177 143 176 147 L176 186 C176 199 158 199 158 186 L158 150 C157 146 151 146 150 150 L150 165 C150 175 138 175 138 165 L138 150 C137 146 131 146 130 150 L130 155 C130 163 119 163 119 155 L119 146 C117 143 114 142 112 140.5 Z" fill="#8FB0E0" stroke="#1C2033" stroke-width="4.5" stroke-linejoin="round"/>' +
      '<path d="M43 154 C58 238 182 238 197 154" fill="none" stroke="#1C2033" stroke-width="4.5" stroke-linecap="round"/>' +
      '<circle cx="42" cy="152" r="7.5" fill="#CDD2DA" stroke="#1C2033" stroke-width="4"/><circle cx="198" cy="152" r="7.5" fill="#CDD2DA" stroke="#1C2033" stroke-width="4"/>' +
      '<rect x="81" y="200" width="78" height="19" rx="9.5" fill="#8FB0E0" stroke="#1C2033" stroke-width="4.5"/>' +
      '<g class="mix__arm">' +
        '<path d="M199 178 L240 174 L230 118" fill="none" stroke="#1C2033" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<g class="mix__wand"><path d="M226 108 L252 30" stroke="#1C2033" stroke-width="7" stroke-linecap="round"/><path d="M249.6 37 L253 27" stroke="#F6F3EC" stroke-width="4.5" stroke-linecap="round"/>' +
          '<g transform="translate(254 24)"><circle class="mix__glow" r="26" fill="url(#mg' + id + ')"/><path class="mix__tip" d="' + SPARKLE + '" fill="#fff" transform="scale(1.05)"/></g></g>' +
        '<rect x="216" y="116" width="26" height="12" rx="5" fill="#F6F3EC" stroke="#1C2033" stroke-width="4" transform="rotate(-8 229 122)"/>' +
        '<circle cx="228" cy="104" r="15" fill="#F6F3EC" stroke="#1C2033" stroke-width="4.5"/>' +
        '<path d="M220 99 C224 95 230 95 233 99 M222 107 C226 104 231 105 234 108" fill="none" stroke="#1C2033" stroke-width="2.8" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="mix__burst" transform="translate(254 24)">' + sparks + '</g>' +
      '<g class="mix__lid">' +
        '<ellipse cx="120" cy="124" rx="90" ry="20" fill="#AEB6BF" stroke="#1C2033" stroke-width="5"/>' +
        '<ellipse cx="120" cy="117" rx="90" ry="20" fill="#CDD2DA" stroke="#1C2033" stroke-width="5"/>' +
        '<ellipse cx="114" cy="117" rx="66" ry="12" fill="#C3C8D1" stroke="#AEB6BF" stroke-width="2.5"/>' +
        '<path d="M178 101 C190 99 202 102 209 110 C211 114 211 120 208 124 L208 132 C208 139 199 139 199 132 L199 127 C190 125 178 121 172 115 C168 109 171 103 178 101 Z" fill="#8FB0E0" stroke="#1C2033" stroke-width="4" stroke-linejoin="round"/>' +
      '</g>' +
    '</g></g></svg>';
  }

  function mount(el, opts) {
    opts = opts || {};
    var id = 'mx' + (++n);
    el.innerHTML = svg(id);
    var root = el.firstChild;
    var pupils = root.querySelectorAll('.mix__pupil');
    var burstG = root.querySelector('.mix__burst');
    var following = false, raf = 0, lastEv = null;

    function setClass(prefix, v) {
      root.className.baseVal = root.className.baseVal.replace(new RegExp('\\s?' + prefix + '-\\S+', 'g'), '') + ' ' + prefix + '-' + v;
    }
    var api = {
      el: root,
      lid: function (v) { setClass('mix--lid', v); return api; },
      arm: function (v) { setClass('mix--arm', v); return api; },
      eyes: function (on) { root.classList.toggle('mix--hidden-eyes', !on); return api; },
      look: function (d) {
        var x = Math.max(-1, Math.min(1, d.x)), y = Math.max(-1, Math.min(1, d.y));
        for (var i = 0; i < pupils.length; i++) pupils[i].style.transform = 'translate(' + (x * 6.5) + 'px,' + (y * 5) + 'px)';
        return api;
      },
      lookAt: function (cx, cy) {
        var r = root.getBoundingClientRect();
        var ox = r.left + r.width * 0.45, oy = r.top + r.height * 0.4;
        var dx = cx - ox, dy = cy - oy, k = 1.4 / Math.max(160, Math.hypot(dx, dy));
        return api.look({ x: dx * k, y: dy * k });
      },
      follow: function (on) { following = on; return api; },
      burst: function () {
        burstG.classList.remove('is-on'); void burstG.getBoundingClientRect(); burstG.classList.add('is-on');
        return api;
      },
      squash: function () {
        root.classList.remove('mix--hop'); void root.getBoundingClientRect(); root.classList.add('mix--hop');
        return api;
      },
    };
    window.addEventListener('pointermove', function (e) {
      lastEv = e;
      if (!following || raf) return;
      raf = requestAnimationFrame(function () { raf = 0; if (following && lastEv) api.lookAt(lastEv.clientX, lastEv.clientY); });
    }, { passive: true });

    root.classList.add('mix--alive');
    if (reduce) root.classList.add('mix--still');
    api.lid(opts.lid || 'peek').arm(opts.arm || 'none');
    if (opts.shadow === false) root.classList.add('mix--no-shadow');
    if (opts.look === 'pointer') api.follow(true).look({ x: .25, y: .2 });
    else api.look(opts.look || { x: .25, y: .2 });
    return api;
  }

  window.MixKit = { mount: mount, SPARKLE: SPARKLE };
})();
