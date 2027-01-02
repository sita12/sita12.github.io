/* One scroll, one item. Inside a pinned section the page rests on fixed stops: it stays still until the visitor scrolls,
   and then glides to the next stop, however hard the swipe was. Before the first stop and after the last one it scrolls freely. */
const GLIDE = 900, NEAR = 0.02, AGAIN = 380;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2), easeOut = (t) => 1 - (1 - t) ** 3;
const all = new Map();

/* Tells a new swipe from the fading tail that a trackpad keeps sending after the fingers have left. Shared by every section. */
const hand = { last: -1e4, list: [], peak: 0, valley: Infinity, way: 0, fresh: false };
function feel(t, d) {
  const gap = t - hand.last, way = Math.sign(d);
  hand.last = t;
  hand.list = hand.list.filter((e) => t - e.t < 80);
  hand.list.push({ t, d: Math.abs(d) });
  // Speed over a short moment, because a busy browser can hand over two movements as one.
  const speed = hand.list.reduce((sum, e) => sum + e.d, 0) / 80;
  const start = () => { hand.peak = speed; hand.valley = Infinity; hand.way = way; if (gap > 150) hand.list = [{ t, d: Math.abs(d) }]; return true; };
  if (gap > 150 || way !== hand.way) return start();
  hand.peak = Math.max(hand.peak, speed);
  if (speed < hand.peak * 0.6) hand.valley = Math.min(hand.valley, speed); // it is fading...
  return speed > Math.max(hand.valley * 2, hand.valley + 0.2) ? start() : false; // ...and now picks up again
}
let busy = 0, began = 0, goal = null, used = false, steady = 0, heard = null, isNew = false;

/** `stops` are in screens from the top of the section. */
export function stepScroll(host, stops) {
  const low = stops[0], high = stops[stops.length - 1];
  let way = 1, was = scrollY, idle = 0, touch = null;
  all.set(host, stops);
  const now = () => performance.now();
  const at = (y = scrollY) => (y - scrollY - host.getBoundingClientRect().top) / innerHeight;
  const off = () => !window.__lenis || window.__lenis.isStopped || document.querySelector('[role="dialog"]');
  const go = (n, el = host) => {
    const moving = now() < busy, far = el === host ? 1 : 1.3;
    began = now(); busy = began + GLIDE * far; used = true; goal = { el, n };
    window.__lenis.scrollTo(el.getBoundingClientRect().top + scrollY + all.get(el)[n] * innerHeight, { duration: (GLIDE * far) / 1000, easing: moving ? easeOut : ease, lock: true, force: true });
  };
  /** One item on from `s`; straight into the neighbouring section when that one works the same way. False where the page is free. */
  const step = (s, d) => {
    const n = d > 0 ? stops.findIndex((x) => x > s + NEAR) : stops.findLastIndex((x) => x < s - NEAR);
    if (n >= 0) { go(n); return true; }
    const beside = d > 0 ? host.nextElementSibling : host.previousElementSibling;
    if (!all.has(beside)) return false;
    go(d > 0 ? 0 : all.get(beside).length - 1, beside);
    return true;
  };

  const onWheel = (e) => {
    if (e.ctrlKey || off() || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const d = e.deltaY * (e.deltaMode === 1 ? 33 : 1), t = e.timeStamp;
    if (heard !== e) { heard = e; isNew = feel(t, d); if (isNew) { steady = t; if (now() > began + AGAIN) used = false; } else if (Math.abs(d) < 50 || hand.valley < Infinity) steady = t; }
    const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (now() < busy) {
      // Already on the way: a new swipe goes on to the item after that, anything else belongs to the first one.
      if (goal.el !== host) return;
      stop();
      if (isNew && !used) step(stops[goal.n], d);
      return;
    }
    const s = at();
    if (s > high + NEAR || s < low - NEAR) {
      // Coming in from outside: the first scroll that reaches the section brings it into place.
      const aim = at(window.__lenis.targetScroll + d);
      if (d > 0 && s < low && (aim > low || s > -0.45)) { stop(); go(0); }
      else if (d < 0 && s > high && (aim < high || s < high + 0.8)) { stop(); go(stops.length - 1); }
      return;
    }
    // A mouse wheel that keeps turning does not fade: on to the next item after a pause.
    if (used && t - steady > 500 && now() > busy + 450) { used = false; steady = t; }
    if (used) return stop();
    if (step(s, d)) stop();
  };

  // Keys, the scroll bar and a phone's own glide can end between two stops: finish the movement in the same direction.
  const onScroll = () => {
    if (scrollY !== was) way = Math.sign(scrollY - was);
    was = scrollY;
    clearTimeout(idle);
    idle = setTimeout(() => {
      const s = at();
      if (off() || touch || now() < busy || s <= low || s >= high || stops.some((x) => Math.abs(x - s) < NEAR)) return;
      step(s, way);
    }, 180);
  };

  const onStart = (e) => { const s = at(); touch = !off() && e.touches.length === 1 && s > -0.35 && s < high + 0.8 ? { y: e.touches[0].clientY } : null; };
  const onMove = (e) => {
    if (!touch || touch.free) return;
    const d = touch.y - e.touches[0].clientY;
    if (!d) return;
    const s = now() < busy && goal.el === host ? stops[goal.n] : at(), beside = d > 0 ? host.nextElementSibling : host.previousElementSibling;
    if (!touch.done && (d > 0 ? s > high - NEAR : s < low + NEAR) && !(all.has(beside) && s > low - NEAR && s < high + NEAR)) { touch.free = true; return; }
    if (e.cancelable) e.preventDefault();
    if (!touch.done && Math.abs(d) > 24) { touch.done = true; step(s, d); }
  };
  const onEnd = () => { touch = null; };

  addEventListener("wheel", onWheel, { passive: false, capture: true });
  addEventListener("scroll", onScroll, { passive: true });
  host.addEventListener("touchstart", onStart, { passive: true });
  host.addEventListener("touchmove", onMove, { passive: false });
  host.addEventListener("touchend", onEnd); host.addEventListener("touchcancel", onEnd);
  return () => {
    clearTimeout(idle); all.delete(host);
    removeEventListener("wheel", onWheel, { capture: true }); removeEventListener("scroll", onScroll);
    host.removeEventListener("touchstart", onStart); host.removeEventListener("touchmove", onMove);
    host.removeEventListener("touchend", onEnd); host.removeEventListener("touchcancel", onEnd);
  };
}
