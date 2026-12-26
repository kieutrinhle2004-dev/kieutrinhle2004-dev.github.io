// Bút cảm ứng trên iPad (Apple Pencil hoặc bút thường, máy coi như ngón tay): đầu bút hay trượt nhẹ nên Safari bỏ qua cú bấm. Tự bấm giúp.
(() => {
  let s = null, made = null, scrolled = 0;
  addEventListener('scroll', () => { scrolled = Date.now(); }, { capture: true, passive: true });   // đang cuộn thì không bấm giúp
  const skip = 'input,textarea,select,.wcell,.kwpad,[contenteditable]';   // ô gõ chữ và ô tập viết giữ nguyên
  addEventListener('touchstart', e => {
    const t = e.changedTouches[0]; s = null;
    if (e.touches.length > 1 || Date.now() - scrolled < 250 || e.target.closest?.(skip)) return;
    s = { el: e.target, x: t.clientX, y: t.clientY, sy: scrollY, at: Date.now(), clicked: false };
  }, { capture: true, passive: true });
  addEventListener('touchend', e => {
    const a = s, t = e.changedTouches[0]; s = null;
    if (!a || Date.now() - a.at > 700 || Math.hypot(t.clientX - a.x, t.clientY - a.y) > 22 || scrolled >= a.at || Math.abs(scrollY - a.sy) > 2) return;
    s = a;
    setTimeout(() => {
      if (s === a) s = null;
      if (a.clicked || !a.el.isConnected) return;
      made = { el: a.el, at: Date.now() };
      a.el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: a.x, clientY: a.y }));
    }, 120);
  }, { capture: true, passive: true });
  addEventListener('click', e => {
    if (s) s.clicked = true;
    // Safari bấm trễ sau khi đã bấm giúp → bỏ cú thứ hai
    if (e.isTrusted && made && Date.now() - made.at < 500 && (made.el.contains(e.target) || e.target.contains?.(made.el))) { made = null; e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
})();
