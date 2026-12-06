// Classic (non-module) script loaded first by harness.html. Wraps the global side-effect APIs so the harness can ask,
// after a demo's signal aborts: "is anything it started still alive?". Kit-mediated calls are tracked too — the kit
// must clean up, and term code that bypassed the kit gets caught here.
(() => {
  const L = (window.__leaks = { timers: new Set(), frames: new Set(), listeners: new Set() });
  window.__errors = [];
  window.__current = null;
  const sT = setTimeout, cT = clearTimeout, sI = setInterval, cI = clearInterval, rAF = requestAnimationFrame, cAF = cancelAnimationFrame;
  window.setTimeout = function (fn, ms, ...a) {
    const id = sT.call(window, (...x) => { L.timers.delete(id); if (typeof fn === 'function') fn(...x); }, ms, ...a);
    L.timers.add(id); return id;
  };
  window.clearTimeout = (id) => { L.timers.delete(id); cT.call(window, id); };
  window.setInterval = function (fn, ms, ...a) { const id = sI.call(window, fn, ms, ...a); L.timers.add(id); return id; };
  window.clearInterval = (id) => { L.timers.delete(id); cI.call(window, id); };
  window.requestAnimationFrame = (fn) => { const id = rAF.call(window, (t) => { L.frames.delete(id); fn(t); }); L.frames.add(id); return id; };
  window.cancelAnimationFrame = (id) => { L.frames.delete(id); cAF.call(window, id); };
  const add = EventTarget.prototype.addEventListener, rem = EventTarget.prototype.removeEventListener;
  const isGlobal = (t) => t === window || t === document || t === document.body || t === document.documentElement;
  EventTarget.prototype.addEventListener = function (type, fn, opts) {
    if (isGlobal(this) && window.__current) {
      const rec = { target: this, type, fn, slug: window.__current };
      L.listeners.add(rec);
      if (opts && typeof opts === 'object' && opts.signal) opts.signal.addEventListener('abort', () => L.listeners.delete(rec));
    }
    return add.call(this, type, fn, opts);
  };
  EventTarget.prototype.removeEventListener = function (type, fn, opts) {
    if (isGlobal(this)) for (const r of L.listeners) if (r.target === this && r.type === type && r.fn === fn) L.listeners.delete(r);
    return rem.call(this, type, fn, opts);
  };
  window.__leaks.snapshot = () => ({ timers: L.timers.size, frames: L.frames.size, listeners: L.listeners.size });
  addEventListener('error', (e) => window.__errors.push({ slug: window.__current, message: e.message }));
  addEventListener('unhandledrejection', (e) => window.__errors.push({ slug: window.__current, message: String(e.reason?.message ?? e.reason) }));
})();
