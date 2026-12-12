/* Đọc file Excel .xlsx (không cần thư viện ngoài): giải nén ZIP bằng DecompressionStream rồi đọc XML */
const XLSX = {
  async unzip(buf) {
    const dv = new DataView(buf), u8 = new Uint8Array(buf), files = {};
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('Không phải file .xlsx');
    const n = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true);
    const dec = new TextDecoder();
    for (let k = 0; k < n; k++) {
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
      const nlen = dv.getUint16(p + 28, true), elen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true);
      const off = dv.getUint32(p + 42, true);
      const name = dec.decode(u8.subarray(p + 46, p + 46 + nlen));
      p += 46 + nlen + elen + clen;
      if (!/^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/[^/]+\.xml)$/.test(name)) continue;
      const lstart = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
      const data = u8.subarray(lstart, lstart + csize);
      files[name] = method === 0 ? data : await this.inflate(data);
    }
    const out = {}; for (const [k, v] of Object.entries(files)) out[k] = dec.decode(v);
    return out;
  },
  async inflate(data) {
    const ds = new DecompressionStream('deflate-raw');
    const stream = new Blob([data]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(stream).arrayBuffer());
  },
  xml(s) { return new DOMParser().parseFromString(s, 'application/xml'); },
  col(ref) { let n = 0; for (const ch of ref.replace(/\d+/g, '')) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; },
  text(el) { return [...el.getElementsByTagName('t')].map(t => t.textContent).join(''); },
  // Trả về [{ name, rows: [[ô, ô, ...], ...] }] cho từng trang tính
  async read(buf) {
    const F = await this.unzip(buf);
    const ss = F['xl/sharedStrings.xml'] ? [...this.xml(F['xl/sharedStrings.xml']).getElementsByTagName('si')].map(si => this.text(si)) : [];
    const rels = {};
    if (F['xl/_rels/workbook.xml.rels']) for (const r of this.xml(F['xl/_rels/workbook.xml.rels']).getElementsByTagName('Relationship')) rels[r.getAttribute('Id')] = r.getAttribute('Target').replace(/^\/?(xl\/)?/, 'xl/');
    let sheets = [];
    if (F['xl/workbook.xml']) for (const s of this.xml(F['xl/workbook.xml']).getElementsByTagName('sheet')) {
      const rid = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
      sheets.push({ name: s.getAttribute('name'), path: rels[rid] });
    }
    if (!sheets.length) sheets = Object.keys(F).filter(k => k.startsWith('xl/worksheets/')).sort().map((p, i) => ({ name: 'Sheet' + (i + 1), path: p }));
    return sheets.filter(s => F[s.path]).map(s => {
      const rows = [];
      for (const r of this.xml(F[s.path]).getElementsByTagName('row')) {
        const row = [];
        for (const c of r.getElementsByTagName('c')) {
          const t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0];
          let val = '';
          if (t === 's') val = ss[+(v && v.textContent)] || '';
          else if (t === 'inlineStr') val = this.text(c);
          else val = v ? v.textContent : '';
          row[c.getAttribute('r') ? this.col(c.getAttribute('r')) : row.length] = val;
        }
        rows.push([...row].map(x => x ?? ''));
      }
      return { name: s.name, rows };
    });
  }
};
