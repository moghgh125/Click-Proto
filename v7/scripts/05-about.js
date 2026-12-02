/* 05 About: the logo's C is a mask that grows around its own stroke until it covers the screen */
(() => {
  const { $, motion, clamp, lerp, smooth, pinP, seen, onScroll } = window.CM4, ab = $('#about'); if (!ab || !motion) return;
  const pic = $('.ab-pic', ab), st = $('.ab-stage', ab), K = 327 / 326;
  onScroll.push(() => {
    if (!seen(ab)) return;
    const p = pinP(ab), W = st.clientWidth, H = st.clientHeight, mob = W <= 900 && H > W, q = smooth(clamp(p / .55)); // mob: an upright phone. Sideways it uses the wide composition
    const s0 = mob ? W * .74 : Math.min(H * .7, W * .44), s1 = Math.hypot(W, H) / 2 / .105, S = s0 * Math.pow(s1 / s0, q), open = q > .985;
    // the point of the mark that stays under the camera: centre first, then the middle of the stroke
    const fx = lerp(163, 45, smooth(clamp(q * 1.6))) / 326, fy = .5, cx = lerp(mob ? .5 : .3, .5, q) * W, cy = lerp(mob ? .33 : .5, mob ? .31 : .5, q) * H;
    pic.classList.toggle('cut', !open);
    pic.style.setProperty('--ms', S.toFixed(1) + 'px'); pic.style.setProperty('--px', (cx - fx * S).toFixed(1) + 'px'); pic.style.setProperty('--py', (cy - fy * S * K).toFixed(1) + 'px');
    pic.style.setProperty('--z', lerp(1.18, 1, q).toFixed(4));
    const o2 = smooth(clamp((p - .58) / .16)); ab.style.setProperty('--o1', (1 - smooth(clamp((p - .06) / .16))).toFixed(3)); ab.style.setProperty('--o2', o2.toFixed(3)); ab.style.setProperty('--vis', o2 > 0 ? 'visible' : 'hidden');
  });
})();
