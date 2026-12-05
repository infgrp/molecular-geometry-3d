
// ═════════════════════════ 원소와 분자 그리기 도구 ═════════════════════════
// 원소: 이름, 색, 그릴 때 반지름, 전기 음성도(폴링)
const ELM = {
  H: { n: "수소", c: "#eef2f8", r: 0.55, en: 2.1 },
  Li: { n: "리튬", c: "#c58cff", r: 0.95, en: 1.0 }, Be: { n: "베릴륨", c: "#c9e86a", r: 0.82, en: 1.5 }, B: { n: "붕소", c: "#ffb0a0", r: 0.8, en: 2.0 },
  C: { n: "탄소", c: "#8f98ab", r: 0.82, en: 2.5 }, N: { n: "질소", c: "#4a7dff", r: 0.8, en: 3.0 }, O: { n: "산소", c: "#ff4d4d", r: 0.78, en: 3.5 }, F: { n: "플루오린", c: "#9be36b", r: 0.72, en: 4.0 },
  Na: { n: "나트륨", c: "#b07cff", r: 1.1, en: 0.9 }, Mg: { n: "마그네슘", c: "#8fe08f", r: 1.05, en: 1.2 }, Al: { n: "알루미늄", c: "#c0c8d8", r: 1.0, en: 1.5 }, Si: { n: "규소", c: "#e0c080", r: 1.0, en: 1.8 },
  P: { n: "인", c: "#ff9f40", r: 1.0, en: 2.1 }, S: { n: "황", c: "#ffd84a", r: 1.0, en: 2.5 }, Cl: { n: "염소", c: "#3fd77a", r: 0.98, en: 3.0 },
  K: { n: "칼륨", c: "#9a6cff", r: 1.2, en: 0.8 }, Ca: { n: "칼슘", c: "#7fd0a0", r: 1.12, en: 1.0 }, Ga: { n: "갈륨", c: "#c8b8a8", r: 1.0, en: 1.6 }, Ge: { n: "저마늄", c: "#a8b0a0", r: 1.0, en: 1.8 },
  As: { n: "비소", c: "#c890e0", r: 1.0, en: 2.0 }, Se: { n: "셀레늄", c: "#ffb070", r: 1.0, en: 2.4 }, Br: { n: "브로민", c: "#c0603a", r: 1.05, en: 2.8 }, I: { n: "아이오딘", c: "#a070ff", r: 1.15, en: 2.5 },
  Xe: { n: "제논", c: "#5fd0e0", r: 1.12, en: 2.6 },
  A: { n: "중심 원자", c: "#ffcf6b", r: 0.9, en: 2.5 }, X: { n: "주변 원자", c: "#9fb3c8", r: 0.72, en: 3.5 },
};
const atomMat = (s) => M(ELM[s].c, { s: 0.7, e: 0.14 });
const bondMat = (s) => M(ELM[s].c, { s: 0.45, e: 0.08 });
const DEG = Math.PI / 180;
const sph = (th, ph) => new V(Math.sin(th) * Math.cos(ph * DEG), -Math.cos(th), Math.sin(th) * Math.sin(ph * DEG));   // θ: 아래(−y)에서 잰 각, φ: 방위(도)
const pyr = (a) => Math.asin(Math.sqrt((1 - Math.cos(a * DEG)) / 1.5));   // 세 결합이 서로 a°를 이루게 하는 θ
const TET = pyr(109.47);
const angOf = (a, b) => Math.acos(clamp(V.Dot(a.normalizeToNew(), b.normalizeToNew()), -1, 1)) / DEG;
const perpOf = (d) => { const p = V.Cross(d, new V(0, 0, 1)); if (p.lengthSquared() < 1e-4) V.CrossToRef(d, new V(1, 0, 0), p); return p.normalize(); };
const perpView = (u) => { const v = camera.position.subtract(camera.target).normalize(), p = V.Cross(u, v); return p.lengthSquared() < 1e-4 ? perpOf(u) : p.normalize(); };
const nlerp = (a, b, t) => V.Lerp(a, b, t).normalize();
const sub = (s) => s.replace(/(\d)/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[+d]);
let LPE_M = null;
const lpeMat = () => LPE_M || (LPE_M = (() => { const m = new B.StandardMaterial("lpe", scene); m.disableLighting = true; m.emissiveColor = C3.FromHexString("#f3e8ff"); return m; })());

// 고칠 수 있는 관(호)
function wtube(n, radius, mat) {
  const path = []; for (let i = 0; i < n; i++) path.push(new V(i * 0.01, Math.sin(i) * 0.001, 0));
  const m = B.MeshBuilder.CreateTube("wt", { path, radius, tessellation: 10, updatable: true, cap: B.Mesh.NO_CAP }, scene);
  m.material = mat; m.isPickable = false; m.alwaysSelectAsActiveMesh = true; m._path = path; m._r = radius; return m;
}
function setTube(m, fn) { const p = m._path; for (let i = 0; i < p.length; i++) fn(i, p[i], p.length); B.MeshBuilder.CreateTube("wt", { path: p, radius: m._r, instance: m }); }

// 분자 하나: 원자(공) + 결합(막대, 반씩 원자 색) + 비공유 전자쌍(반투명 풍선)
class MolView {
  constructor(maxA = 8, maxB = 8, maxL = 4) {
    this.root = new B.TransformNode("mv", scene);
    this.A = []; for (let i = 0; i < maxA; i++) { const m = B.MeshBuilder.CreateSphere("at", { diameter: 1, segments: 48 }, scene); m.parent = this.root; m.setEnabled(false); m.metadata = { info: "" }; this.A.push(m); }
    this.Bd = []; for (let i = 0; i < maxB; i++) { const parts = []; for (let k = 0; k < 6; k++) { const c = B.MeshBuilder.CreateCylinder("bd", { height: 1, diameter: 1, tessellation: 36 }, scene); c.parent = this.root; c.rotationQuaternion = new B.Quaternion(); c.setEnabled(false); c.metadata = { info: "" }; parts.push(c); } this.Bd.push(parts); }
    this.L = []; for (let i = 0; i < maxL; i++) {
      const m = B.MeshBuilder.CreateSphere("lp", { diameter: 1, segments: 44 }, scene); m.parent = this.root; m.rotationQuaternion = new B.Quaternion(); m.material = memMat("#b98cff", 0.5, "#efe0ff"); m.metadata = { info: INFO.lp }; m.setEnabled(false);
      const e = [0, 1].map(() => { const d = B.MeshBuilder.CreateSphere("le", { diameter: 0.15, segments: 16 }, scene); d.parent = this.root; d.material = lpeMat(); d.isPickable = false; d.setEnabled(false); return d; });
      this.L.push({ m, e });
    }
    this.spec = null;
  }
  world(p) { return V.TransformCoordinates(p, this.root.computeWorldMatrix(true)); }
  hide() { this.root.setEnabled(false); }
  set(spec, al = 1) {
    this.root.setEnabled(true); this.spec = spec;
    const { atoms, bonds = [], lps = [] } = spec;
    this.A.forEach((m, i) => {
      const a = atoms[i], k = a ? a.k ?? 1 : 0; if (k < 0.01) { m.setEnabled(false); return; }
      const d = 2 * ELM[a.s].r * k * (a.rs ?? 1); m.setEnabled(true); m.position.copyFrom(a.p); m.scaling.set(d, d, d); m.material = atomMat(a.s); m.visibility = al;
      if (m._s !== a.s) { m._s = a.s; m.metadata.info = atomInfo(a.s); }
    });
    this.Bd.forEach((parts, i) => { const b = bonds[i]; if (!b) { parts.forEach((c) => c.setEnabled(false)); return; } this.bond(parts, atoms[b.a], atoms[b.b], b.o || 1, b.k ?? 1, b.pp, al); });
    this.L.forEach((o, i) => {
      const l = lps[i], k = l ? l.k ?? 1 : 0; if (k < 0.02) { o.m.setEnabled(false); o.e.forEach((e) => e.setEnabled(false)); return; }
      const s = l.s ?? 1, d = l.d.normalizeToNew(), c = l.c || V.Zero(); upTo(d, o.m.rotationQuaternion);
      const len = 1.8 * s * k, w = 1.1 * s * Math.sqrt(k); o.m.scaling.set(w, len, w); o.m.position.copyFrom(c.add(d.scale(0.3 * s + len / 2))); o.m.setEnabled(true); o.m.visibility = al;
      const pp = perpOf(d).scale(0.13 * s); o.e.forEach((e, j) => { e.position.copyFrom(c.add(d.scale(0.3 * s + len * 0.62)).add(j ? pp : pp.scale(-1))); e.scaling.setAll(s); e.setEnabled(k > 0.5); e.visibility = al; });
    });
  }
  bond(parts, A, Bb, o, k, pp, al) {
    const d = Bb.p.subtract(A.p), L = d.length(), u = d.scale(1 / L);
    let p = pp ? pp.subtract(u.scale(V.Dot(pp, u))) : V.Cross(u, new V(0, 0, 1)); if (p.lengthSquared() < 1e-4) p = V.Cross(u, new V(1, 0, 0)); p.normalize();
    const r = (o === 1 ? 0.34 : 0.22) * k, sp = 0.34, mid = V.Center(A.p, Bb.p), info = INFO["bond" + o];
    for (let j = 0; j < 3; j++) for (let h = 0; h < 2; h++) {
      const c = parts[j * 2 + h]; if (j >= o || k < 0.02) { c.setEnabled(false); continue; }
      const off = p.scale((j - (o - 1) / 2) * sp), s0 = h ? mid : A.p, s1 = h ? Bb.p : mid;
      c.position.copyFrom(V.Center(s0, s1).add(off)); upTo(u, c.rotationQuaternion); c.scaling.set(r, V.Distance(s0, s1), r);
      c.material = bondMat(h ? Bb.s : A.s); c.setEnabled(true); c.visibility = al; c.metadata.info = info;
    }
  }
}
// 중심 원자 하나 + 주변 원자들로 된 분자: ligs = [{s, d(방향), o(결합 차수), k}], lps = [{d, k}]
function central(cs, ligs, lps = [], o = {}) {
  const atoms = [{ s: cs, p: V.Zero(), k: o.ck ?? 1 }], bonds = [];
  ligs.forEach((l, i) => { const L = l.len ?? 1.5 + (ELM[cs].r + ELM[l.s].r) * 0.75; atoms.push({ s: l.s, p: l.d.normalizeToNew().scale(L), k: l.k ?? 1 }); bonds.push({ a: 0, b: i + 1, o: l.o || 1, k: l.k ?? 1, pp: l.pp }); });
  return { atoms, bonds, lps: lps.map((l) => ({ d: l.d, k: l.k ?? 1, s: l.s ?? 1 })) };
}

// 각도 호 + 값 이름표
class Arc {
  constructor(hex, r = 0.05, cls = "val") { this.m = wtube(64, r, emat(hex)); this.m.setEnabled(false); this.on = false; this.lp = null; this.t = tag("", () => (this.on ? this.lp : null), cls); }
  place(c, a, b, R, txt) {
    a = a.normalizeToNew(); b = b.normalizeToNew();
    const ang = Math.acos(clamp(V.Dot(a, b), -1, 1)); let n = null;
    if (Math.sin(ang) < 1e-3) { n = new V(0, 1, 0).subtract(a.scale(a.y)); if (n.lengthSquared() < 1e-4) n = perpOf(a); n.normalize(); }
    const at = (u) => { if (n) { const q = Math.PI * u; return a.scale(Math.cos(q)).add(n.scale(Math.sin(q))); } const s = Math.sin(ang); return a.scale(Math.sin((1 - u) * ang) / s).add(b.scale(Math.sin(u * ang) / s)); };
    setTube(this.m, (i, p, N) => { const q = at(i / (N - 1)); p.set(c.x + q.x * R, c.y + q.y * R, c.z + q.z * R); });
    this.m.setEnabled(true); this.on = true; this.lp = c.add(at(0.5).scale(R + (R > 2.5 ? 0.45 : 0.8)));
    const s = txt ?? (ang / DEG).toFixed(1) + "°"; if (this.t.el.textContent !== s) this.t.el.textContent = s;
  }
  hide() { this.m.setEnabled(false); this.on = false; }
}
// 쌍극자 화살표(꼬리에 + 표시): 전기 음성도가 큰 쪽(δ−)을 가리킨다
class Arrow {
  constructor(hex, r = 0.085, cross = true) {
    const mat = emat(hex); this.r = r; this.cross = cross;
    const mk = (o) => { const m = B.MeshBuilder.CreateCylinder("ar", o, scene); m.material = mat; m.rotationQuaternion = new B.Quaternion(); m.isPickable = false; m.setEnabled(false); m.renderingGroupId = 1; return m; };   // 원자에 가리지 않게 맨 위에 그린다
    this.sh = mk({ height: 1, diameter: 1, tessellation: 20 }); this.hd = mk({ height: 1, diameterTop: 0, diameterBottom: 1, tessellation: 28 }); this.cr = mk({ height: 1, diameter: 1, tessellation: 16 });
  }
  place(a, b, w = 1) {
    const d = b.subtract(a), L = d.length(); if (L < 0.05 || w < 0.01) { this.hide(); return; }
    const u = d.scale(1 / L), hl = Math.min(0.6, L * 0.4), r = this.r * w, s1 = a.add(u.scale(L - hl));
    this.sh.position.copyFrom(V.Center(a, s1)); upTo(u, this.sh.rotationQuaternion); this.sh.scaling.set(2 * r, L - hl, 2 * r);
    this.hd.position.copyFrom(s1.add(u.scale(hl / 2))); upTo(u, this.hd.rotationQuaternion); this.hd.scaling.set(r * 5.5, hl, r * 5.5);
    this.sh.setEnabled(true); this.hd.setEnabled(true);
    if (this.cross) { const p = perpView(u); this.cr.position.copyFrom(a.add(u.scale(Math.min(0.32, L * 0.22)))); upTo(p, this.cr.rotationQuaternion); this.cr.scaling.set(2 * r, 0.55 * Math.min(1, w), 2 * r); this.cr.setEnabled(true); }
  }
  hide() { this.sh.setEnabled(false); this.hd.setEnabled(false); this.cr.setEnabled(false); }
}
// 전자쌍 풍선(① 탭)
function balloon(hex) { const m = B.MeshBuilder.CreateSphere("bl", { diameter: 1, segments: 48 }, scene); m.material = memMat(hex, 0.72, "#ffffff"); m.rotationQuaternion = new B.Quaternion(); m.metadata = { info: INFO.balloon }; return m; }
function placeBalloon(m, c, d, s = 1) { upTo(d, m.rotationQuaternion); m.scaling.set(1.35 * s, 2.7 * s, 1.35 * s); m.position.copyFrom(c.add(d.normalizeToNew().scale(1.45 * s))); }
