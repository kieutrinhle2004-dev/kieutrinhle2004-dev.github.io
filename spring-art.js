// Tranh nhỏ của mẫu Xuân hoa đào: bìa sách ở Luyện đọc, 6 cấp ở Luyện dịch tiếng Hàn.
// Khung 320×200. Bìa sách chỉ hiện x 55–265, thẻ dịch hiện x 70–250, nên hình chính nằm trong khoảng đó.
// Hoa chỉ ở hai góc trên, không được che mặt người hay công trình.
BKART_TH.spring = (() => {
  const PINK = ['#f9c3d1', '#f4a3b8', '#fbd9e1'];
  const at = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const bg = c => `<rect width="320" height="200" fill="${c}"/>`;
  const flower = (x, y, r, c) => {
    let petals = '';
    for (let i = 0; i < 5; i++) {
      const a = (i * 72 - 90) * Math.PI / 180;
      petals += `<circle cx="${(x + Math.cos(a) * r * .62).toFixed(1)}" cy="${(y + Math.sin(a) * r * .62).toFixed(1)}" r="${(r * .5).toFixed(1)}"/>`;
    }
    return `<g fill="${c}">${petals}</g><circle cx="${x}" cy="${y}" r="${(r * .26).toFixed(1)}" fill="#d85a78"/>`;
  };
  // cành hoa rủ từ góc trên bên trái, dài tới khoảng x 118, y 46
  const SPRAY = [[8, 8, 13], [28, 4, 11], [16, 26, 11], [38, 18, 13], [58, 8, 11], [56, 26, 10], [76, 16, 12], [94, 8, 9], [96, 24, 9], [112, 17, 7], [30, 38, 9], [4, 42, 9], [70, 36, 7]];
  const spray = line('M-6 6 Q50 10 112 16 M20 8 Q22 24 32 38 M54 10 Q62 22 70 34', '#8a5f50', 3)
    + SPRAY.map(([x, y, r], i) => flower(x, y, r, PINK[i % 3])).join('');
  const left = (x, y, s) => at(x, y, s, spray);
  const right = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${-s} ${s})">${spray}</g>`;
  const corners = left(48, -4, .62) + right(272, -4, .62);
  const petals = pts => pts.map(([x, y, a]) => `<path d="M0-4 Q5 0 0 5 Q-5 0 0-4Z" transform="translate(${x} ${y}) rotate(${a})" fill="#f29bb4"/>`).join('');
  const cloud = (x, y, s) => at(x, y, s, '<path d="M-34 10 a11 11 0 0 1 4-21 a18 18 0 0 1 33-5 a14 14 0 0 1 24 9 a9 9 0 0 1 5 17Z" fill="#fff"/>');
  const tree = (x, y, s) => at(x, y, s, line('M0 60 Q-3 30 0 4 M0 34 L-20 12 M0 26 L20 6', '#8a5f50', 7)
    + '<g fill="#f4a3b8"><circle cx="-26" cy="0" r="21"/><circle cx="24" cy="-4" r="23"/><circle cx="0" cy="-20" r="25"/></g><g fill="#f9c3d1"><circle cx="-18" cy="-10" r="15"/><circle cx="16" cy="-16" r="16"/><circle cx="0" cy="2" r="14"/></g>'
    + [[-30, 4], [-12, -26], [10, -30], [30, -8], [2, -6], [18, 6]].map(([a, b]) => flower(a, b, 6, '#fdeaf0')).join(''));

  // cô gái mặc hanbok nhìn thẳng, tâm mặt ở (0,0), cao khoảng 150
  const girl = ({ skirt, shade, collar, hem }) =>
    '<ellipse cx="0" cy="136" rx="58" ry="7" fill="#4a3240" opacity=".13"/>'
    // tóc sau và bím tóc có nơ đỏ
    + '<path d="M-25 2 Q-28-27 0-28 Q28-27 25 2 Q25 18 14 24 H-14 Q-25 18-25 2Z" fill="#553830"/>'
    // váy
    + `<path d="M-19 48 Q-34 78-56 126 Q-30 138 0 137 Q30 138 56 126 Q34 78 19 48Z" fill="${skirt}"/>`
    + line('M-13 56 Q-24 92-34 130 M-4 56 Q-8 96-11 135 M6 56 Q10 96 13 135 M14 56 Q26 92 35 130', shade, 2)
    + line('M-51 119 Q-26 130 0 129 Q26 130 51 119', hem, 4)
    + [[-36, 118], [-13, 122], [13, 122], [36, 118]].map(([x, y]) => flower(x, y, 5, '#fff6f8')).join('')
    // cổ, áo, tay áo
    + '<rect x="-6" y="18" width="12" height="13" fill="#f3cdb0"/>'
    + '<path d="M-17 30 Q-39 40-36 64 Q-28 74-13 70 L-10 60 L-15 50Z M17 30 Q39 40 36 64 Q28 74 13 70 L10 60 L15 50Z" fill="#fffaf2" stroke="#eadccd" stroke-width="1"/>'
    + '<path d="M-19 30 Q-10 25-6 25 L0 33 L6 25 Q10 25 19 30 L21 53 Q0 58-21 53Z" fill="#fffaf2"/>'
    + line('M-7 25 L3 40 M7 25 L-3 40', collar, 4)
    + '<circle cx="-8" cy="67" r="5" fill="#f3cdb0"/><circle cx="8" cy="67" r="5" fill="#f3cdb0"/>'
    + line('M-15 61 L-12 71 M15 61 L12 71', collar, 4)
    + '<path d="M1 39 Q-9 32-12 40 Q-9 47 1 42Z" fill="#d9525f"/><path d="M0 41 Q-6 66-12 88 L-4 90 Q2 66 4 42Z" fill="#d9525f"/><path d="M3 41 Q10 60 9 78 L16 77 Q15 56 7 40Z" fill="#c9404a"/>'
    // mặt
    + '<circle cx="-21" cy="4" r="4" fill="#f3cdb0"/><circle cx="21" cy="4" r="4" fill="#f3cdb0"/>'
    + '<path d="M-20-3 Q-20-20 0-20 Q20-20 20-3 Q20 21 0 23 Q-20 21-20-3Z" fill="#fbdcc4"/>'
    + '<path d="M0-22 Q-4-8-21 3 Q-26-24 0-26 Q26-24 21 3 Q4-8 0-22Z" fill="#553830"/>'
    + line('M-12.5 3 q3.5-4 7 0 M5.5 3 q3.5-4 7 0', '#553830', 2)
    + '<ellipse cx="-12" cy="9.5" rx="4" ry="2.6" fill="#f7a9b4"/><ellipse cx="12" cy="9.5" rx="4" ry="2.6" fill="#f7a9b4"/>'
    + line('M-4 12 Q0 16 4 12', '#c9505f', 2)
    // hoa cài tóc nhỏ, nằm hẳn trên tóc
    + flower(19, -17, 6, '#f9c3d1');
  const BLUE = { skirt: '#aed6e8', shade: '#8dc0d8', collar: '#f29bb4', hem: '#f7e3b0' };
  const ROSE = { skirt: '#f7b7c6', shade: '#ea9bb0', collar: '#8dc0d8', hem: '#fdf0cf' };

  const PAVILION = `<ellipse cx="0" cy="66" rx="92" ry="14" fill="#c9c3b4"/><rect x="-52" y="52" width="104" height="14" rx="2" fill="#d8d2c4"/><rect x="-46" y="12" width="92" height="38" fill="#5f9a72"/><rect x="-40" y="17" width="12" height="28" rx="1" fill="#dcebd6"/><path d="M-34 17 v28 M-40 31 h12" fill="none" stroke="#5f9a72" stroke-width="1.5" stroke-linecap="round"/><rect x="-17.3" y="17" width="12" height="28" rx="1" fill="#dcebd6"/><path d="M-11.3 17 v28 M-17.3 31 h12" fill="none" stroke="#5f9a72" stroke-width="1.5" stroke-linecap="round"/><rect x="5.3" y="17" width="12" height="28" rx="1" fill="#dcebd6"/><path d="M11.3 17 v28 M5.3 31 h12" fill="none" stroke="#5f9a72" stroke-width="1.5" stroke-linecap="round"/><rect x="28" y="17" width="12" height="28" rx="1" fill="#dcebd6"/><path d="M34 17 v28 M28 31 h12" fill="none" stroke="#5f9a72" stroke-width="1.5" stroke-linecap="round"/><rect x="-46" y="12" width="5" height="40" fill="#b8453a"/><rect x="-19.3" y="12" width="5" height="40" fill="#b8453a"/><rect x="14.3" y="12" width="5" height="40" fill="#b8453a"/><rect x="41" y="12" width="5" height="40" fill="#b8453a"/><rect x="-52" y="50" width="104" height="6" rx="2" fill="#b8453a"/><rect x="-38" y="-32" width="76" height="38" fill="#5f9a72"/><rect x="-32" y="-27" width="12" height="28" rx="1" fill="#dcebd6"/><path d="M-26 -27 v28 M-32 -13 h12" fill="none" stroke="#5f9a72" stroke-width="1.5" stroke-linecap="round"/><rect x="-14.6" y="-27" width="12" height="28" rx="1" fill="#dcebd6"/><path d="M-8.6 -27 v28 M-14.6 -13 h12" fill="none" stroke="#5f9a72" stroke-width="1.5" stroke-linecap="round"/><rect x="2.6" y="-27" width="12" height="28" rx="1" fill="#dcebd6"/><path d="M8.6 -27 v28 M2.6 -13 h12" fill="none" stroke="#5f9a72" stroke-width="1.5" stroke-linecap="round"/><rect x="20" y="-27" width="12" height="28" rx="1" fill="#dcebd6"/><path d="M26 -27 v28 M20 -13 h12" fill="none" stroke="#5f9a72" stroke-width="1.5" stroke-linecap="round"/><rect x="-38" y="-32" width="5" height="40" fill="#b8453a"/><rect x="-16.6" y="-32" width="5" height="40" fill="#b8453a"/><rect x="11.6" y="-32" width="5" height="40" fill="#b8453a"/><rect x="33" y="-32" width="5" height="40" fill="#b8453a"/><rect x="-44" y="6" width="88" height="6" rx="2" fill="#b8453a"/><path d="M-66 14 Q-48 8-38-6 H38 Q48 8 66 14 Q30 10 0 11 Q-30 10-66 14Z" fill="#4a5266"/><path d="M-64-30 Q-40-38-12-66 H12 Q40-38 64-30 Q30-34 0-33 Q-30-34-64-30Z" fill="#4a5266"/><path d="M-30-42 L-10-64 M0-34 V-66 M30-42 L10-64" fill="none" stroke="#69728a" stroke-width="2" stroke-linecap="round"/><rect x="-5" y="-78" width="10" height="13" rx="3" fill="#5f9a72"/><circle cx="0" cy="-82" r="5" fill="#5f9a72"/>`;
  const TOWER = `<path d="M-11-92 H11 L16 30 H-16Z" fill="#f4f0e8"/><path d="M3-92 H11 L16 30 H5Z" fill="#d8d0c4"/><path d="M-12-92 L-48-122 H48 L12-92Z" fill="#6f6470"/><path d="M-36-118 L-9-95 M-18-118 L-4-95 M0-120 V-95 M18-118 L4-95 M36-118 L9-95" fill="none" stroke="#a89ca4" stroke-width="2" stroke-linecap="round"/><ellipse cx="0" cy="-122" rx="50" ry="6" fill="#efeae0"/><path d="M-50-124 Q-54-150-46-168 H46 Q54-150 50-124Z" fill="#e9e4da"/><rect x="-40" y="-166" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="-28" y="-166" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="-16" y="-166" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="-4" y="-166" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="8" y="-166" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="20" y="-166" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="32" y="-166" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="-40" y="-153" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="-28" y="-153" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="-16" y="-153" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="-4" y="-153" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="8" y="-153" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="20" y="-153" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="32" y="-153" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="-40" y="-140" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="-28" y="-140" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="-16" y="-140" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="-4" y="-140" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="8" y="-140" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="20" y="-140" width="9" height="9" rx="1" fill="#5f8ea6"/><rect x="32" y="-140" width="9" height="9" rx="1" fill="#5f8ea6"/><ellipse cx="0" cy="-170" rx="46" ry="6" fill="#c9c2b6"/><rect x="-30" y="-184" width="60" height="13" rx="3" fill="#e9e4da"/><rect x="-20" y="-194" width="40" height="11" rx="3" fill="#c9c2b6"/><path d="M-9-194 H9 L5-228 H-5Z" fill="#c2453f"/><rect x="-7" y="-212" width="14" height="6" fill="#f9f4ea"/><rect x="-4" y="-258" width="8" height="32" fill="#f9f4ea"/><rect x="-4" y="-252" width="8" height="6" fill="#c2453f"/><rect x="-4" y="-240" width="8" height="6" fill="#c2453f"/><rect x="-4" y="-228" width="8" height="6" fill="#c2453f"/><path d="M0-258 V-276" fill="none" stroke="#c2453f" stroke-width="3" stroke-linecap="round"/><path d="M-12-228 H12 M-9-240 H9" fill="none" stroke="#8a3a38" stroke-width="2" stroke-linecap="round"/>`;
  const AZALEA = `<ellipse cx="0" cy="0" rx="34" ry="20" fill="#e57ba3"/><ellipse cx="-24" cy="6" rx="22" ry="14" fill="#d9648f"/><ellipse cx="24" cy="7" rx="22" ry="13" fill="#ee92b4"/><circle cx="-34" cy="-12" r="3.2" fill="#f8c3d6"/><circle cx="-5" cy="5" r="3.2" fill="#f8c3d6"/><circle cx="24" cy="-2" r="3.2" fill="#f8c3d6"/><circle cx="-17" cy="-9" r="3.2" fill="#f8c3d6"/><circle cx="12" cy="8" r="3.2" fill="#f8c3d6"/><circle cx="-29" cy="1" r="3.2" fill="#f8c3d6"/><circle cx="0" cy="-6" r="3.2" fill="#f8c3d6"/><circle cx="29" cy="11" r="3.2" fill="#f8c3d6"/><circle cx="-12" cy="4" r="3.2" fill="#f8c3d6"/><circle cx="17" cy="-3" r="3.2" fill="#f8c3d6"/><circle cx="-24" cy="-10" r="3.2" fill="#f8c3d6"/><circle cx="5" cy="7" r="3.2" fill="#f8c3d6"/><circle cx="34" cy="0" r="3.2" fill="#f8c3d6"/><circle cx="-7" cy="-7" r="3.2" fill="#f8c3d6"/>`;
  const lotus = (x, y, s) => at(x, y, s, '<ellipse cx="0" cy="8" rx="26" ry="7" fill="#8fbf8a"/><path d="M0 6 Q-22 4-20-8 Q-8-6 0 6 Q8-6 20-8 Q22 4 0 6Z" fill="#f4a3b8"/><path d="M0 7 Q-13-4-8-16 Q0-10 0 7 Q0-10 8-16 Q13-4 0 7Z" fill="#f9c3d1"/><path d="M0 7 Q-8-8 0-20 Q8-8 0 7Z" fill="#fde3ea"/>');
  const rabbit = '<path d="M-10-22 Q-20-56-9-58 Q1-54-2-24Z M10-22 Q20-56 9-58 Q-1-54 2-24Z" fill="#fffdfa"/><path d="M-8-28 Q-13-50-8-51 Q-3-48-5-28Z M8-28 Q13-50 8-51 Q3-48 5-28Z" fill="#f9c3d1"/>'
    + '<ellipse cx="0" cy="34" rx="28" ry="26" fill="#fffdfa"/><path d="M-26 26 Q0 14 26 26 L30 48 Q0 66-30 48Z" fill="#f7b7c6"/>' + line('M-9 20 L2 32 M9 20 L-2 32', '#fffaf2', 5)
    + '<path d="M0 31 Q-10 24-13 32 Q-9 39 0 34 Q9 39 13 32 Q10 24 0 31Z" fill="#d9525f"/>'
    + '<ellipse cx="0" cy="-3" rx="25" ry="22" fill="#fffdfa"/><circle cx="-9" cy="-4" r="2.6" fill="#553830"/><circle cx="9" cy="-4" r="2.6" fill="#553830"/><ellipse cx="-15" cy="4" rx="4.5" ry="3" fill="#f9b6c2"/><ellipse cx="15" cy="4" rx="4.5" ry="3" fill="#f9b6c2"/><path d="M-3 2 H3 L0 5Z" fill="#e2708c"/>'
    + line('M0 5 Q-1 9-5 8 M0 5 Q1 9 5 8', '#a77a6c', 1.6) + '<ellipse cx="-13" cy="58" rx="10" ry="5" fill="#fffdfa"/><ellipse cx="13" cy="58" rx="10" ry="5" fill="#fffdfa"/>';
  const lantern = (x, y, top, low) => line(`M${x} 30 V${y}`, '#b98a68', 1.5) + at(x, y, 1,
    `<rect x="-9" y="0" width="18" height="5" rx="2" fill="#c79a63"/><path d="M-15 5 H15 Q21 24 15 26 H-15 Q-21 24-15 5Z" fill="${top}"/><path d="M-17 26 H17 Q19 46 13 50 H-13 Q-19 46-17 26Z" fill="${low}"/><rect x="-9" y="50" width="18" height="5" rx="2" fill="#c79a63"/>`
    + line('M-6 7 V48 M6 7 V48', '#fff', 1) + line('M0 55 V72 M-4 57 V68 M4 57 V68', '#e2708c', 2));

  return {
    // TOPIK 1: lầu bên hồ
    hanok: bg('#dcf0f7') + cloud(98, 66, .5) + cloud(236, 78, .4) + '<path d="M0 134 Q80 98 160 134 T320 130 V200 H0Z" fill="#b5cbd0"/><rect y="146" width="320" height="54" fill="#a5d0d2"/>'
      + line('M78 166 h28 M136 184 h40 M212 170 h30', '#e8f6f6', 3) + at(160, 102, .8, PAVILION) + corners + petals([[88, 182, 30], [196, 176, 70], [120, 176, 110]]),
    // TOPIK 2: cầu vồng đá trên hồ sen
    sen: bg('#fdeef0') + '<path d="M0 124 Q80 96 160 122 T320 116 V200 H0Z" fill="#c3d9a8"/><rect y="130" width="320" height="70" fill="#a5d0d2"/>'
      + '<path d="M52 142 Q160 34 268 142 H222 Q214 104 160 104 Q106 104 98 142Z" fill="#d9cfc0"/><path d="M98 142 Q106 104 160 104 Q214 104 222 142 H210 Q202 114 160 114 Q118 114 110 142Z" fill="#bfb3a2"/>'
      + line('M56 128 Q160 28 264 128', '#c65a50', 5) + line('M80 107 V122 M106 89 V104 M133 78 V95 M160 75 V92 M187 78 V95 M214 89 V104 M240 107 V122', '#c65a50', 4)
      + line('M118 156 h84 M134 166 h52', '#e8f6f6', 3) + lotus(96, 172, .9) + lotus(160, 184, .8) + lotus(222, 170, .95) + corners,
    // TOPIK 3: thả diều trên đồi đỗ quyên
    nui: bg('#e3f3f9') + cloud(96, 62, .55) + cloud(232, 44, .5) + '<path d="M0 122 Q80 80 160 122 T320 114 V200 H0Z" fill="#b5cbd0"/><path d="M0 150 Q80 122 160 146 T320 142 V200 H0Z" fill="#c3d9a8"/>'
      + '<path d="M138 200 Q180 176 160 146 L172 145 Q212 172 196 200Z" fill="#f0e0c2"/>' + line('M166 88 Q150 118 166 146', '#b98a68', 1.2)
      + `<g transform="rotate(-8 162 56)"><path d="M140 28 H184 V86 H140Z" fill="#fffaf2" stroke="#c79a63" stroke-width="2"/><rect x="140" y="28" width="44" height="13" fill="#8dc0d8"/><rect x="140" y="73" width="44" height="13" fill="#f29bb4"/><circle cx="162" cy="57" r="10" fill="#e2708c"/><circle cx="162" cy="57" r="4" fill="#fffaf2"/>${line('M142 86 q-6 12 0 22 M182 86 q6 12 0 22', '#f29bb4', 3)}</g>`
      + at(92, 172, .95, AZALEA) + at(232, 174, 1.05, AZALEA) + at(276, 150, .7, AZALEA) + at(46, 152, .7, AZALEA),
    // TOPIK 4: tháp Namsan
    phong: bg('#dcebf8') + cloud(96, 88, .6) + cloud(232, 112, .5) + '<path d="M0 176 Q60 140 160 158 Q260 140 320 172 V200 H0Z" fill="#c3d9a8"/>' + at(160, 158, .52, TOWER)
      + tree(100, 162, .55) + tree(222, 162, .58) + tree(134, 180, .42) + tree(188, 181, .42) + corners,
    // TOPIK 5: cô gái áo hồng dạo xuân
    hac: bg('#e8f5f9') + cloud(100, 70, .5) + '<path d="M0 158 Q80 132 160 156 T320 150 V200 H0Z" fill="#c3d9a8"/>' + tree(236, 122, .85) + at(88, 178, .75, AZALEA)
      + at(156, 47, 1.05, girl(ROSE)) + left(40, -6, .55) + petals([[226, 184, 20], [84, 112, 70], [204, 58, 40]]),
    // TOPIK 6: hai cô gái dưới hoa đào
    binh: bg('#fdeef0') + '<circle cx="160" cy="70" r="56" fill="#fff8ee"/><path d="M0 164 Q80 146 160 162 T320 158 V200 H0Z" fill="#c3d9a8"/>'
      + at(118, 62, .9, girl(BLUE)) + at(202, 62, .9, girl(ROSE)) + left(34, -10, .5) + right(286, -10, .5) + petals([[160, 44, 30], [82, 60, 10], [240, 64, 60]]),
    // Sách đọc: bình trăng cắm hoa đào
    binhhoa: bg('#eaf3ee') + '<rect y="140" width="320" height="60" fill="#ecd8bd"/><path d="M96 26 H224 V122 H96Z" fill="#fffaf2" stroke="#d3b48c" stroke-width="4"/>' + line('M160 26 V122 M96 74 H224', '#e3cba8', 2)
      + line('M158 96 Q150 60 118 40 M160 96 Q170 56 206 34 M160 92 Q160 58 162 30 M136 56 L118 62 M182 58 L204 62', '#8a5f50', 3.5)
      + [[118, 40, 10], [132, 52, 9], [112, 62, 8], [206, 34, 10], [190, 48, 9], [208, 62, 8], [162, 30, 10], [161, 54, 9], [146, 72, 8], [174, 74, 8]].map(([x, y, r], i) => flower(x, y, r, PINK[i % 2])).join('')
      + '<ellipse cx="160" cy="178" rx="52" ry="7" fill="#4a3240" opacity=".12"/><path d="M144 90 H176 L174 98 Q206 108 206 138 Q206 168 176 176 H144 Q114 168 114 138 Q114 108 146 98Z" fill="#fffdfa" stroke="#e2d8cc" stroke-width="1.5"/><path d="M190 114 Q200 142 178 170 Q202 164 203 138 Q203 122 190 114Z" fill="#eee6dc"/>' + petals([[226, 176, 40], [98, 180, 100], [218, 160, 10]]),
    // Sách đọc: đường hoa đào
    duonghoa: bg('#e3f3f9') + cloud(160, 46, .6) + '<path d="M0 120 Q160 92 320 120 V200 H0Z" fill="#c3d9a8"/><path d="M96 200 L152 106 H168 L224 200Z" fill="#f6e7d2"/>'
      + tree(134, 96, .36) + tree(186, 96, .36) + tree(112, 104, .66) + tree(208, 104, .66) + tree(74, 112, 1.05) + tree(246, 112, 1.05) + petals([[136, 176, 20], [180, 160, 70], [150, 142, 110], [196, 186, 40]]),
    // Sách đọc: đèn lồng cheongsachorong
    denlong: bg('#fdf1e6') + '<path d="M0 176 Q80 160 160 174 T320 170 V200 H0Z" fill="#c3d9a8"/>' + tree(82, 144, .7) + tree(238, 144, .7) + line('M40 22 Q160 46 280 22', '#b98a68', 3)
      + lantern(104, 44, '#e98a94', '#9ccbe0') + lantern(160, 62, '#f29bb4', '#a9d3b4') + lantern(216, 44, '#e98a94', '#9ccbe0') + petals([[132, 150, 20], [188, 160, 70], [160, 170, 110]]),
    // Sách đọc: thỏ mặc hanbok dưới trăng
    tho: bg('#e6eef9') + '<circle cx="160" cy="86" r="66" fill="#fff6dc"/>' + cloud(92, 120, .6) + cloud(236, 104, .55) + '<path d="M0 166 Q80 148 160 164 T320 160 V200 H0Z" fill="#c3d9a8"/>' + at(160, 104, 1.15, rabbit)
      + at(84, 182, .7, AZALEA) + at(238, 182, .7, AZALEA) + left(44, -8, .5) + right(276, -8, .5),
    // Sách đọc: bàn trà và bánh hoa
    tra: bg('#fdeef0') + '<circle cx="160" cy="78" r="58" fill="#fff8ee"/><rect y="150" width="320" height="50" fill="#ecd8bd"/><path d="M72 140 H248 Q246 156 232 156 H88 Q74 156 72 140Z" fill="#b98a68"/><path d="M96 156 H112 L106 184 H94Z M208 156 H224 L226 184 H214Z" fill="#a67857"/>'
      + line('M126 92 Q100 88 104 112 Q106 124 124 122', '#9cc4b2', 6) + '<path d="M120 94 Q112 138 128 140 H164 Q180 138 172 94Z" fill="#b5d8c7"/><path d="M170 118 Q188 116 190 98 L198 100 Q198 126 172 130Z" fill="#b5d8c7"/><ellipse cx="146" cy="94" rx="27" ry="6" fill="#9cc4b2"/><circle cx="146" cy="85" r="5" fill="#9cc4b2"/>'
      + flower(146, 116, 11, '#fde3ea') + line('M136 72 q-6-8 0-16 M154 70 q-6-8 0-16', '#e8cfc2', 3)
      + '<path d="M196 134 H240 Q238 141 228 141 H208 Q198 141 196 134Z" fill="#fffdfa"/>' + ['#fbd9e1', '#dcebc8', '#fff0c8'].map((c, i) => `<ellipse cx="${[207, 229, 218][i]}" cy="${[129, 129, 119][i]}" rx="12" ry="7" fill="${c}"/>`).join('') + flower(218, 119, 5, '#f29bb4') + '<path d="M84 122 H108 Q106 140 96 140 Q86 140 84 122Z" fill="#fffdfa"/><ellipse cx="96" cy="122" rx="12" ry="3" fill="#e9c98f"/>' + corners,
  };
})();
// Mỗi quyển ở Luyện đọc một tranh: TOPIK 1–6 trùng tranh với cấp đó ở Luyện dịch, sách Yonsei lấy năm tranh sau
const SPRING_READ = [...KT_ART, 'binhhoa', 'duonghoa', 'denlong', 'tho', 'tra'];
