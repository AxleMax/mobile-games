function round(c, x, y, w, h, color, r = 5) { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function text(c, str, x, y, size = 14, color = '#243350', align = 'left') { c.fillStyle = color; c.font = `600 ${size}px "Noto Sans SC", sans-serif`; c.textAlign = align; c.fillText(str, x, y); }

export { round, text };
