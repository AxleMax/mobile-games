/**
 * Game factory: createEngine(host, level) -> engine.
 * host: { canvas, report(score, meta), sound(type), announce(text), end({win, score, detail}) }.
 * engine: { update(dtMilliseconds), input(action), pointer(x, y, phase), draw(), dispose() }.
 * The shell owns animation, pause, routing, audio and session records.
 * Game engines own rules and state; they must not install global listeners.
 */
function base(host, w, h) {
  host.canvas.width = w; host.canvas.height = h;
  return { c: host.canvas.getContext('2d'), w, h, done: false, points: 0,
    report(meta) { host.report(this.points, meta); },
    finish(win, detail) { if (this.done) return; this.done = true; host.end({ win, score: this.points, detail }); },
    clear(color) { this.c.fillStyle = color; this.c.fillRect(0, 0, w, h); },
    update() {}, input() {}, pointer() {}, draw() {}, dispose() {} };
}

export { base };
