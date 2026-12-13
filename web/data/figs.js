// Thư viện hình vẽ (SVG) dùng cho các câu hỏi có hình.
// Mỗi hàm trả về một chuỗi <svg> khung 100x100.
(function () {
  const S = (body) => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const LINE = 'fill="none" stroke="#222" stroke-width="2"';
  const GRAY = 'fill="#c9cdd3" stroke="#555" stroke-width="1.5"';
  const DARK = 'fill="#555" stroke="#333" stroke-width="1"';
  const lbl = (x, y, t) => `<text x="${x}" y="${y}" font-size="9" font-family="Arial" fill="#333" text-anchor="middle">${t}</text>`;

  function starPoints(cx, cy, R, r, n) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const rad = i % 2 === 0 ? R : r;
      const a = -Math.PI / 2 + (i * Math.PI) / n;
      pts.push((cx + rad * Math.cos(a)).toFixed(1) + ',' + (cy + rad * Math.sin(a)).toFixed(1));
    }
    return pts.join(' ');
  }
  const rot = (deg, inner) => `<g transform="rotate(${deg} 50 50)">${inner}</g>`;

  window.FIG = {
    // ----- Hình phẳng cơ bản (có tên đỉnh) -----
    binhHanh: () => S(`<polygon points="28,28 92,28 72,72 8,72" ${LINE}/>` +
      lbl(28, 23, 'A') + lbl(92, 23, 'B') + lbl(72, 84, 'C') + lbl(8, 84, 'D')),
    binhHanhEFGH: () => S(`<polygon points="28,28 92,28 72,72 8,72" ${LINE}/>` +
      lbl(28, 23, 'E') + lbl(92, 23, 'F') + lbl(72, 84, 'G') + lbl(8, 84, 'H')),
    tamGiacDeu: () => S(`<polygon points="50,14 90,82 10,82" ${LINE}/>` +
      lbl(50, 10, 'M') + lbl(95, 92, 'N') + lbl(5, 92, 'P')),
    chuNhat: () => S(`<polygon points="12,28 88,28 88,72 12,72" ${LINE}/>` +
      lbl(10, 22, 'E') + lbl(90, 22, 'F') + lbl(90, 84, 'G') + lbl(10, 84, 'H')),
    hinhTron: () => S(`<circle cx="50" cy="50" r="38" ${LINE}/><circle cx="50" cy="50" r="2" fill="#222"/>` + lbl(57, 48, 'O')),
    thangCan: () => S(`<polygon points="30,28 70,28 92,72 8,72" ${LINE}/>` +
      lbl(30, 22, 'A') + lbl(70, 22, 'B') + lbl(94, 84, 'C') + lbl(6, 84, 'D')),
    hinhThoi: () => S(`<polygon points="50,8 88,50 50,92 12,50" ${LINE}/>` +
      lbl(50, 6, 'M') + lbl(95, 53, 'N') + lbl(50, 100, 'P') + lbl(5, 53, 'Q')),
    lucGiacDeu: () => S(`<polygon points="${[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (Math.PI / 3) * i; return (50 + 40 * Math.cos(a)).toFixed(1) + ',' + (50 + 40 * Math.sin(a)).toFixed(1); }).join(' ')}" ${LINE}/>`),
    hinhVuong: () => S(`<polygon points="18,18 82,18 82,82 18,82" ${LINE}/>` +
      lbl(14, 14, 'I') + lbl(86, 14, 'J') + lbl(86, 92, 'K') + lbl(14, 92, 'L')),

    // ----- Chữ cái in hoa trong khung -----
    chu: (c) => S(`<rect x="6" y="6" width="88" height="88" rx="12" fill="#fff" stroke="#888" stroke-width="2"/>` +
      `<text x="50" y="68" font-size="52" font-family="Arial, Helvetica, sans-serif" fill="#444" text-anchor="middle">${c}</text>`),
    chuZ: () => S(`<path d="M18 14 H82 V30 L42 70 H82 V86 H18 V70 L58 30 H18 Z" fill="#555"/>`),

    // ----- Họa tiết, hình ảnh thực tế -----
    chongChong: () => S([0, 90, 180, 270].map((d) =>
      rot(d, `<polygon points="50,50 50,6 74,26" ${DARK}/>`)).join('') +
      `<circle cx="50" cy="50" r="4" fill="#fff" stroke="#333"/>`),
    bongHoa: () => S([0, 60, 120, 180, 240, 300].map((d) =>
      rot(d, `<ellipse cx="50" cy="27" rx="9" ry="21" ${GRAY}/>`)).join('') +
      `<circle cx="50" cy="50" r="8" fill="#e8e8e8" stroke="#555"/>`),
    ngoiSao: () => S(`<polygon points="${starPoints(50, 54, 44, 18, 5)}" ${GRAY}/>`),
    quat3Canh: () => S([0, 120, 240].map((d) =>
      rot(d, `<polygon points="56,40 62,8 82,18 66,46" ${DARK}/>`)).join('')),
    vuongThoiTron: () => S(`<rect x="8" y="8" width="84" height="84" fill="#fff" stroke="#666" stroke-width="2"/>` +
      `<polygon points="50,12 88,50 50,88 12,50" ${GRAY}/>` +
      `<circle cx="50" cy="50" r="11" fill="#fff" stroke="#555"/>`),

    // ----- Biển báo giao thông -----
    bienCamNguocChieu: () => S(`<circle cx="50" cy="50" r="42" fill="#c0392b"/><rect x="20" y="42" width="60" height="16" fill="#fff"/>`),
    bienNguyHiem: () => S(`<polygon points="50,10 93,86 7,86" fill="#f5c518" stroke="#c0392b" stroke-width="6" stroke-linejoin="round"/>` +
      `<rect x="46" y="38" width="8" height="26" fill="#222"/><circle cx="50" cy="73" r="4.5" fill="#222"/>`),
    bienRe: () => S(`<circle cx="50" cy="50" r="42" fill="#1e6fd9"/>` +
      `<path d="M60 78 V42 H40" fill="none" stroke="#fff" stroke-width="9"/>` +
      `<polygon points="42,28 22,42 42,56" fill="#fff"/>`),
    bienMotChieu: () => S(`<rect x="8" y="8" width="84" height="84" rx="8" fill="#1e6fd9"/>` +
      `<rect x="45" y="38" width="10" height="44" fill="#fff"/><polygon points="32,40 50,16 68,40" fill="#fff"/>`),
    bienTronDac: () => S(`<circle cx="50" cy="50" r="42" fill="#1e6fd9"/>`),
  };
})();
