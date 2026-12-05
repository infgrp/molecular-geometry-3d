// ═════════════════════════ 분자 구조와 극성 실험실 ═════════════════════════
const H = String.raw;   // 수식(KaTeX)의 역슬래시를 그대로 둔다
const v3 = (x, y, z = 0) => new V(x, y, z);
camera.lowerRadiusLimit = 1; camera.upperRadiusLimit = 170;
// 무대가 좁아 세로로 길어지면(창 너비 약 1100px 이하) 좌우가 잘리지 않게 가로 시야를 고정한다
const FOV_V = camera.fov, FOV_ASP = 1.4, FOV_H = 2 * Math.atan(Math.tan(FOV_V / 2) * FOV_ASP);
scene.onBeforeRenderObservable.add(() => {
  const asp = engine.getRenderWidth() / Math.max(1, engine.getRenderHeight()), narrow = asp < FOV_ASP;
  camera.fovMode = narrow ? B.Camera.FOVMODE_HORIZONTAL_FIXED : B.Camera.FOVMODE_VERTICAL_FIXED; camera.fov = narrow ? FOV_H : FOV_V;
});
let WT = 0;   // 멈춰 있어도 흐르는 시계

// ───────── KaTeX: 설명판·자막·이름표의 $…$ 를 수식으로 ─────────
const KX = { ok: false };
const MATH_OPT = { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false };
function math(el) { if (KX.ok && el && el.textContent.indexOf("$") >= 0) { try { renderMathInElement(el, MATH_OPT); } catch (e) { /* 무시 */ } } }
(function loadKatex() {
  const base = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/";
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = base + "katex.min.css"; document.head.appendChild(l);
  const s1 = document.createElement("script"); s1.src = base + "katex.min.js";
  s1.onload = () => { const s2 = document.createElement("script"); s2.src = base + "contrib/auto-render.min.js"; s2.onload = () => { KX.ok = true; ["panel", "cap", "tags"].forEach((id) => math($(id))); }; document.head.appendChild(s2); };
  document.head.appendChild(s1);
})();
const mathObs = new MutationObserver((ms) => { if (!KX.ok) return; const seen = new Set(); for (const m of ms) { const el = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (el && !seen.has(el)) { seen.add(el); math(el); } } });
["panel", "cap", "tags"].forEach((id) => mathObs.observe($(id), { childList: true, subtree: true }));

// ───────── 공용 도구 ─────────
const lg = (a) => `<div class="legend">${a.map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}</div>`;
function hlRows(id, i, map) { const el = $(id); if (!el) return; el.querySelectorAll("tr[data-s]").forEach((r) => { const m = map(+r.dataset.s); r.classList.toggle("hl", m === i || (m instanceof Array && m.includes(i))); }); }
const hsh = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 0.5) * 43758.5453; return s - Math.floor(s); };
const fx = (x, d = 2) => x.toFixed(d).replace("-", "−");
let TRASH = [];
const keep = (x) => { TRASH.push(x); return x; };
function sweep() { TRASH.forEach((x) => { try { x.dispose(); } catch (e) { /* 무시 */ } }); TRASH = []; PTS.length = 0; stars(); }
function emat(hex, a = 1) { const m = keep(new B.StandardMaterial("em", scene)); m.disableLighting = true; m.emissiveColor = C3.FromHexString(hex); m.diffuseColor = C3.Black(); m.specularColor = C3.Black(); if (a < 1) m.alpha = a; m.backFaceCulling = false; return m; }
function metal(hex, e = 0.1) { const m = keep(new B.StandardMaterial("mt", scene)); m.diffuseColor = C3.FromHexString(hex); m.emissiveColor = C3.FromHexString(hex).scale(e); m.specularColor = new C3(0.85, 0.85, 0.85); m.specularPower = 48; m._base = C3.FromHexString(hex); m._e = e; return m; }
function ball(d, pos, mat, info, seg = 20) { const m = B.MeshBuilder.CreateSphere("b", { diameter: d, segments: seg }, scene); m.material = mat; m.position.copyFrom(pos); if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function box(w, h, d, pos, mat, info) { const m = B.MeshBuilder.CreateBox("bx", { width: w, height: h, depth: d }, scene); m.position.copyFrom(pos); m.material = mat; if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function cyl(d, h, pos, mat, info, o = {}) { const m = B.MeshBuilder.CreateCylinder("cy", { diameter: d, height: h, tessellation: o.tess ?? 40, diameterTop: o.dt, diameterBottom: o.db }, scene); m.position.copyFrom(pos); m.material = mat; if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz; if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function vcMat(e = 0.25) { const m = keep(new B.StandardMaterial("vc", scene)); m.diffuseColor = C3.White(); m.emissiveColor = new C3(e, e, e); m.specularColor = new C3(0.25, 0.25, 0.25); return m; }   // 색 = 인스턴스 색(빛을 받는 재질)
function glassMat() { const m = keep(new B.StandardMaterial("gls", scene)); m.diffuseColor = C3.FromHexString("#9fc8e8"); m.emissiveColor = C3.FromHexString("#0b1a2a"); m.specularColor = new C3(0.9, 0.9, 0.9); m.specularPower = 90; m.alpha = 0.1; m.backFaceCulling = false; m.disableDepthWrite = true;
  const ef = new B.FresnelParameters(); ef.bias = 0.1; ef.power = 2.5; ef.leftColor = C3.FromHexString("#5d8fb8"); ef.rightColor = C3.Black(); m.emissiveFresnelParameters = ef;
  const of = new B.FresnelParameters(); of.bias = 0.15; of.power = 2.2; of.leftColor = new C3(0.75, 0.75, 0.75); of.rightColor = new C3(0.08, 0.08, 0.08); m.opacityFresnelParameters = of; return m; }
const noGlow = (m) => { if (glow) glow.addExcludedMesh(m); return m; };
function setGlow() { if (glow) { glow.intensity = 0.55; } }
const wire = (path, r, mat, info) => tube(path, () => r, mat, info, 10);
function orient(m, dir) { m.rotationQuaternion = upTo(dir, new B.Quaternion()); return m; }   // 메시의 위(+y)를 dir 쪽으로
function texPlane(w, h, pw, ph, pos, info) {   // 글씨·눈금을 그리는 판(DynamicTexture)
  const dt = keep(new B.DynamicTexture("dt", { width: pw, height: ph }, scene, true)); dt.hasAlpha = true;
  const mat = keep(new B.StandardMaterial("dtm", scene)); mat.diffuseTexture = dt; mat.useAlphaFromDiffuseTexture = true; mat.emissiveColor = C3.White(); mat.disableLighting = true; mat.backFaceCulling = false;
  const m = B.MeshBuilder.CreatePlane("tp", { width: w, height: h }, scene); m.material = mat; m.position.copyFrom(pos);
  if (info) m.metadata = { info }; else m.isPickable = false; if (glow) glow.addExcludedMesh(m);
  m.g = dt.getContext(); m.dt = dt; m.W = pw; m.H = ph; return m;
}
// 점 구름: 더해지며 빛나는 둥근 점
B.Effect.ShadersStore.ptsVertexShader = `precision highp float;
attribute vec3 position; attribute vec4 color;
uniform mat4 worldViewProjection; uniform float ps, size, alpha;
varying vec4 vC;
void main() { gl_Position = worldViewProjection * vec4(position, 1.0); gl_PointSize = clamp(size * ps / gl_Position.w, 1.5, 40.0); vC = vec4(color.rgb, color.a * alpha); }`;
B.Effect.ShadersStore.ptsFragmentShader = `precision highp float;
varying vec4 vC;
void main() { vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; float k = 1.0 - r; gl_FragColor = vec4(vC.rgb, vC.a * k * k); }`;
const PTS = [];
scene.onBeforeRenderObservable.add(() => { const pm = camera.getProjectionMatrix(); if (!pm) return; const ps = pm.m[5] * engine.getRenderHeight() * 0.5; for (const m of PTS) m.setFloat("ps", ps); });
function pts(pos, col, size, alpha = 1) {
  const n = pos.length / 3, m = new B.Mesh("pts", scene), idx = new Uint32Array(n); for (let i = 0; i < n; i++) idx[i] = i;
  m.setVerticesData(B.VertexBuffer.PositionKind, pos, false); m.setVerticesData(B.VertexBuffer.ColorKind, col, false, 4); m.setIndices(idx);
  const mat = new B.ShaderMaterial("ptsM", scene, "pts", { attributes: ["position", "color"], uniforms: ["worldViewProjection", "ps", "size", "alpha"], needAlphaBlending: true });
  mat.pointsCloud = true; mat.alphaMode = B.Engine.ALPHA_ADD; mat.backFaceCulling = false; mat.disableDepthWrite = true;
  mat.setFloat("size", size); mat.setFloat("alpha", alpha); mat.setFloat("ps", 500);
  m.material = mat; m.isPickable = false; m.alwaysSelectAsActiveMesh = true; PTS.push(mat); keep(mat);
  if (glow) glow.addExcludedMesh(m);
  return m;
}
function stars() {   // 먼 별빛 배경
  const N = 2200, P = new Float32Array(N * 3), C = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const z = hsh(i, 1) * 2 - 1, a = hsh(i, 5) * 2 * Math.PI, q = Math.sqrt(1 - z * z), r = 300 + 120 * hsh(i, 2), w = hsh(i, 3), c = w < 0.15 ? [1, 0.85, 0.7] : w < 0.3 ? [0.7, 0.85, 1] : [0.9, 0.93, 1];
    P.set([q * Math.cos(a) * r, z * r, q * Math.sin(a) * r], i * 3); C.set([c[0], c[1], c[2], 0.3 + 0.6 * hsh(i, 4) ** 3], i * 4);
  }
  return pts(P, C, 1.3, 0.8);
}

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

// ═════════════════════════ ① 전자쌍 반발 ═════════════════════════
const NE = {};
const BCOL = ["#ff6b8a", "#ffb347", "#6be38a", "#5fb8ff", "#c77dff", "#ffe066"];
const GEO = [
  { n: 2, name: "직선형", ang: "180°" }, { n: 3, name: "평면 삼각형", ang: "120°" }, { n: 4, name: "사면체", ang: "109.5°" },
  { n: 5, name: "삼각쌍뿔", ang: "90°, 120°" }, { n: 6, name: "팔면체", ang: "90°" }];
const ST_E = [
  { n: "전자쌍 2개: 직선형", t0: 0, d: H`풍선 두 개를 한 점에 묶으면 서로 밀어내 <b>정반대</b>를 향한다. 중심 원자 둘레의 전자쌍도 (−) 전하끼리 밀어내 가능한 한 멀리 떨어진다. 전자쌍 2개는 <b>180°</b>로 벌어진다.` },
  { n: "전자쌍 3개: 평면 삼각형", t0: 8, d: H`처음에는 한쪽에 몰려 있던 전자쌍 3개가 서로 밀어내며 퍼진다. 셋이 한 평면에서 <b>120°</b>씩 벌어질 때 반발이 가장 작다.` },
  { n: "전자쌍 4개: 사면체", t0: 16, d: H`전자쌍 4개는 평면(90°)보다 입체로 퍼질 때 더 멀어진다. 정사면체의 꼭짓점을 향하며 사이각은 <b>109.5°</b>이다. 메테인, 암모니아, 물이 모두 이 배치에서 출발한다.` },
  { n: "전자쌍 5개: 삼각쌍뿔", t0: 24, d: H`(심화) 위아래 두 개(축)와 가운데 평면의 세 개(적도)로 나뉜다. 축과 적도 사이는 <b>90°</b>, 적도끼리는 <b>120°</b>이다. 다섯 자리가 모두 같지는 않다.` },
  { n: "전자쌍 6개: 팔면체", t0: 32, d: H`(심화) 위·아래·앞·뒤·왼쪽·오른쪽, 정팔면체의 꼭짓점을 향한다. 이웃한 전자쌍 사이는 모두 <b>90°</b>이다.` },
  { n: "한눈에 보기", t0: 40, d: H`중심 원자 둘레의 <b>전자쌍 수</b>만 알면 전자쌍의 배치가 정해진다. 이것이 <b>전자쌍 반발 이론</b>(VSEPR)이다. 이제 전자쌍 중 몇 개가 비공유 전자쌍인지에 따라 분자의 모양이 달라진다 — 다음 탭.` }];
const CAM_E = [[v3(0, 0.5, 0), 14, -Math.PI / 2 - 0.25, 1.3], [v3(0, 0.4, 0), 14, -Math.PI / 2 - 0.2, 1.25], [v3(0, 0.4, 0), 14.5, -Math.PI / 2 - 0.35, 1.2], [v3(0, 0.4, 0), 15, -Math.PI / 2 - 0.35, 1.15], [v3(0, 0.4, 0), 15, -Math.PI / 2 - 0.45, 1.15], [v3(0, -0.5, 0), 34, -Math.PI / 2, 1.3]];
const NSTEP = 300;
// 반발 이완: 한쪽에 몰린 점들이 서로 밀어내며 구 위로 퍼진다. 마지막 모양을 보기 좋은 방향으로 돌려 둔다.
const RELAX = (() => {
  const out = {};
  for (let N = 2; N <= 6; N++) {
    seed = 77 + N * 13; const ax = new V(0.35, 0.8, -0.5).normalize(), P = [];
    for (let i = 0; i < N; i++) { const r = randDir(); P.push(ax.add(r.scale(0.55)).normalize()); }
    const F = []; const minA = []; let snapLater = false;
    const snap = () => { F.push(P.map((p) => p.clone())); let m = 180; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) m = Math.min(m, angOf(P[i], P[j])); minA.push(m); };
    snap();
    for (let s = 1; s <= NSTEP; s++) for (let sub = 0; sub < (s > 40 ? 14 : 2); sub++) {
      if (sub === (s > 40 ? 13 : 1)) snapLater = true;
      const G = P.map(() => new V());
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (i !== j) { const d = P[i].subtract(P[j]), l = d.length(); G[i].addInPlace(d.scale(1 / (l * l * l + 1e-3))); }
      for (let i = 0; i < N; i++) { const g = G[i].subtract(P[i].scale(V.Dot(G[i], P[i]))), l = g.length(), step = Math.min(0.05, 0.02 * l); if (l > 1e-6) P[i].addInPlace(g.scale(step / l)); P[i].normalize(); }
      if (snapLater) { snap(); snapLater = false; }
    }
    // 방향 맞추기: a1 → b1, (a1,a2) 평면 → (b1,b2) 평면
    const fin = F[F.length - 1]; let i1 = 0, i2 = 1, ax5 = null;
    if (N === 5) { let best = -1; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) { const a = angOf(fin[i], fin[j]); if (a > best) { best = a; ax5 = [i, j]; } } i1 = ax5[0]; i2 = [0, 1, 2, 3, 4].find((k) => !ax5.includes(k)); }
    if (N === 6) { i1 = 0; let best = 999; for (let j = 1; j < 6; j++) { const a = Math.abs(angOf(fin[0], fin[j]) - 90); if (a < best) { best = a; i2 = j; } } }
    const b1 = N === 2 ? new V(1, 0, 0) : new V(0, 1, 0), b2 = N === 2 ? new V(0, 1, 0) : new V(1, 0, 0);
    const a1 = fin[i1].clone(); let a2 = N === 2 ? perpOf(a1) : fin[i2].subtract(a1.scale(V.Dot(fin[i2], a1))); a2.normalize(); const a3 = V.Cross(a1, a2);
    const c3 = V.Cross(b1, b2);
    const rot = (p) => { const x = V.Dot(p, a1), y = V.Dot(p, a2), z = V.Dot(p, a3); return b1.scale(x).add(b2.scale(y)).add(c3.scale(z)); };
    const FR = F.map((fr) => fr.map(rot));
    // 각을 보여 줄 짝
    let pairs = [[0, 1]];
    if (N === 3) pairs = [[0, 1]];
    if (N === 4) pairs = [[i1, i2]];
    if (N === 5) { const eq = [0, 1, 2, 3, 4].filter((k) => !ax5.includes(k)); pairs = [[ax5[0], eq[0]], [eq[0], eq[1]]]; }
    if (N === 6) pairs = [[i1, i2]];
    out[N] = { F: FR, minA, pairs };
  }
  return out;
})();
const relaxStep = (t, t0) => { const u = clamp((t - t0 - 0.8) / 4.6); return Math.round(NSTEP * (1 - (1 - u) ** 2.2)); };
function buildRepel() {
  sweep(); setGlow(); for (const k in NE) delete NE[k]; if (glow) glow.intensity = 0.35;
  NE.c = ball(0.9, V.Zero(), atomMat("A"), INFO.knot, 40);
  NE.b = BCOL.map((c) => balloon(c));
  NE.arcs = [new Arc("#ffe066", 0.05), new Arc("#7fe7ff", 0.05)];
  // 한눈에 보기: 다섯 모양
  NE.sum = GEO.map((g, k) => {
    const o = new V(-14 + 7 * k, 0, 0), fin = RELAX[g.n].F[NSTEP], bs = fin.map((d, i) => { const m = balloon(BCOL[i]); placeBalloon(m, o, d, 0.62); return m; });
    const c = ball(0.6, o, atomMat("A"), INFO.knot, 32);
    tag(`${g.name}<br>${g.ang}`, win(40, 99, () => o.add(v3(0, -3.2, 0))), "dim");
    tag(`전자쌍 ${g.n}개`, win(40, 99, () => o.add(v3(0, 2.9, 0))), "hot");
    return { bs, c };
  });
  NE.cnt = tag("", () => (TL.t < 40 ? v3(0, -3.7, 0) : null), "dim");
}
function updRepel(t, dt) {
  WT += dt;
  const si = stageIdx(t), sumOn = si >= 5;
  NE.sum.forEach((s) => { s.bs.forEach((m) => m.setEnabled(sumOn)); s.c.setEnabled(sumOn); });
  NE.c.setEnabled(!sumOn);
  if (sumOn) { NE.b.forEach((m) => m.setEnabled(false)); NE.arcs.forEach((a) => a.hide()); return; }
  const N = GEO[si].n, R = RELAX[N], st = relaxStep(t, ST_E[si].t0), fr = R.F[st];
  NE.b.forEach((m, i) => { if (i >= N) { m.setEnabled(false); return; } m.setEnabled(true); placeBalloon(m, V.Zero(), fr[i]); });
  R.pairs.forEach(([i, j], k) => NE.arcs[k].place(V.Zero(), fr[i], fr[j], 3.4));
  for (let k = R.pairs.length; k < 2; k++) NE.arcs[k].hide();
  NE.st = st; NE.N = N;
  const ct = st < NSTEP ? "풍선(전자쌍)이 서로 밀어내는 중…" : `${GEO[si].name} — ${GEO[si].ang}`; if (NE.cnt.el.textContent !== ct) NE.cnt.el.textContent = ct;
}
function graphRepel(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height, F = "'Noto Sans KR', sans-serif"; g.clearRect(0, 0, W, Hh);
  const L = 70, R = W - 18, T = 70, Bm = Hh - 64;
  if (i >= 5) {
    const A = axes(g, W, Hh, L, R, T, Bm, 0, 5, 0, 190, [], [[0, "0°"], [90, "90°"], [180, "180°"]], null, null);
    const v = [[180], [120], [109.5], [90, 120], [90]];
    GEO.forEach((ge, k) => { v[k].forEach((a, j) => { const w = v[k].length > 1 ? 22 : 44, x = A.X(k + 0.5) - (v[k].length > 1 ? 24 - j * 26 : 22); g.fillStyle = BCOL[k]; g.fillRect(x, A.Y(a), w, A.Y(0) - A.Y(a)); g.fillStyle = "#dfe8f5"; g.font = `19px ${F}`; g.textAlign = "center"; g.fillText(a + "°", x + w / 2, A.Y(a) - 8); });
      g.fillStyle = "#a9b9cc"; g.font = `19px ${F}`; g.textAlign = "center"; g.fillText(ge.name, A.X(k + 0.5), Bm + 26); g.fillText(ge.n + "개", A.X(k + 0.5), Bm + 50); });
    g.textAlign = "left"; g.font = `22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("전자쌍의 수와 사이각", 14, 28); return;
  }
  const N = GEO[i].n, Rx = RELAX[N], target = [180, 120, 109.47, 90, 90][i];
  const A = axes(g, W, Hh, L, R, T, Bm, 0, NSTEP, 0, 190, [[0, "0"], [150, "150"], [300, "300"]], [[0, "0°"], [60, "60°"], [120, "120°"], [180, "180°"]], "밀어낸 횟수", null);
  g.setLineDash([8, 6]); g.strokeStyle = "#ffe066"; g.lineWidth = 2; g.beginPath(); g.moveTo(L, A.Y(target)); g.lineTo(R, A.Y(target)); g.stroke(); g.setLineDash([]);
  const st = NE.st ?? 0; g.strokeStyle = "#7fe7ff"; g.lineWidth = 4; g.beginPath(); for (let s = 0; s <= st; s++) { const x = A.X(s), y = A.Y(Rx.minA[s]); s ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.fillStyle = "#fff"; g.beginPath(); g.arc(A.X(st), A.Y(Rx.minA[st]), 6, 0, 2 * Math.PI); g.fill();
  g.font = `22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("가장 가까운 두 전자쌍 사이의 각", 14, 28);
  g.font = `19px ${F}`; g.fillStyle = "#7fe7ff"; g.fillText("━ 지금 " + Rx.minA[st].toFixed(1) + "°", 14, 52); g.fillStyle = "#ffe066"; g.fillText(`┅ 다 퍼졌을 때 ${target === 109.47 ? "109.5" : target}°`, 205, 52);
}

// ═════════════════════════ ② 비공유 전자쌍의 영향 ═════════════════════════
const NL = {};
const ST_L = [
  { n: "메테인 CH₄: 109.5°", t0: 0, d: H`탄소 둘레의 전자쌍 4개가 모두 수소와 나눈 <b>공유 전자쌍</b>이다. 네 결합이 똑같이 밀어내 <b>정사면체</b>를 이루고, 결합각은 <b>109.5°</b>이다.` },
  { n: "암모니아 NH₃: 107°", t0: 8, d: H`질소 둘레의 전자쌍 4개 중 하나는 결합에 쓰이지 않는 <b>비공유 전자쌍</b>(보라 풍선)이다. 비공유 전자쌍은 원자핵 하나에만 붙들려 더 넓게 퍼져 있어 공유 전자쌍을 더 세게 밀어낸다. 결합각이 <b>107°</b>로 줄고, 모양은 <b>삼각뿔</b>이다.` },
  { n: "물 H₂O: 104.5°", t0: 16, d: H`산소 둘레에는 비공유 전자쌍이 <b>2개</b>이다. 두 결합이 더 눌려 결합각이 <b>104.5°</b>가 되고, 모양은 <b>굽은 형</b>이다. 전자쌍의 배치는 셋 다 사면체이지만 <b>분자 모양</b>은 원자만 보고 정한다.` },
  { n: "반발의 세기 순서", t0: 24, d: H`전자쌍 사이의 반발: <b>비공유–비공유 &gt; 비공유–공유 &gt; 공유–공유</b>. 비공유 전자쌍이 많을수록 결합각이 작아진다. CH₄ 109.5° → NH₃ 107° → H₂O 104.5°.` },
  { n: "다중 결합은 전자쌍 1개처럼", t0: 32, d: H`2중 결합, 3중 결합은 같은 방향을 향하므로 <b>전자 영역 하나</b>로 센다. CO₂와 HCN은 영역이 2개라 <b>직선형(180°)</b>, HCHO와 C₂H₄의 탄소는 영역이 3개라 <b>평면 삼각형(약 120°)</b>이다.` }];
const CAM_L = [[v3(0, 0, 0), 13, -Math.PI / 2 - 0.35, 1.32], [v3(0, 0.3, 0), 13, -Math.PI / 2 - 0.35, 1.3], [v3(0, 0, 0), 13, -Math.PI / 2 - 0.55, 1.08], [v3(0, 0, 0), 14, -Math.PI / 2 - 0.5, 1.1], [v3(0, -0.4, 0), 34, -Math.PI / 2, 1.4]];
const LP_UP = new V(0, 1, 0), LP_F = new V(0, 0.537, -0.843), LP_B = new V(0, 0.537, 0.843);
const H2O_B = [new V(-Math.sin(52.25 * DEG), -Math.cos(52.25 * DEG), 0), new V(Math.sin(52.25 * DEG), -Math.cos(52.25 * DEG), 0)];
function loneSpec(t) {
  const u1 = smooth(8.4, 10.6, t), u2 = smooth(16.4, 18.6, t);
  const th = lerp(TET, pyr(107), u1);
  let b1 = sph(th, 210), b2 = sph(th, 330), b3 = sph(th, 90), lp1 = LP_UP;
  b1 = nlerp(b1, H2O_B[0], u2); b2 = nlerp(b2, H2O_B[1], u2); const lp2 = nlerp(b3, LP_B, u2); lp1 = nlerp(LP_UP, LP_F, u2);
  const cs = u2 > 0.5 ? "O" : u1 > 0.5 ? "N" : "C";
  const spec = central(cs, [{ s: "H", d: b1 }, { s: "H", d: b2 }, { s: "H", d: b3, k: 1 - u2 }, { s: "H", d: LP_UP, k: 1 - u1 }], [{ d: lp1, k: u1 }, { d: lp2, k: u2 }]);
  return { spec, b1, b2, b3, lp1, lp2, u1, u2 };
}
// 다중 결합 분자: 실제 결합각(HCHO의 H–C–H 116.5°, C₂H₄의 H–C–H 117.4°). arc = [꼭짓점 원자, 원자, 원자]
const MULTI = [
  { o: v3(-7, 4.4, 0), name: "CO₂", note: "전자 영역 2개 → 직선형", top: 2.6, spec: () => central("C", [{ s: "O", d: v3(-1, 0, 0), o: 2 }, { s: "O", d: v3(1, 0, 0), o: 2 }]), arc: [0, 1, 2] },
  { o: v3(7, 4.4, 0), name: "HCN", note: "전자 영역 2개 → 직선형", top: 2.6, spec: () => central("C", [{ s: "H", d: v3(-1, 0, 0) }, { s: "N", d: v3(1, 0, 0), o: 3 }]), arc: [0, 1, 2] },
  { o: v3(-7, -5.2, 0), name: "HCHO (폼알데하이드)", note: "전자 영역 3개 → 평면 삼각형", top: 4.4, spec: () => central("C", [{ s: "O", d: v3(0, 1, 0), o: 2 }, { s: "H", d: dXY(-58.25) }, { s: "H", d: dXY(58.25) }]), arc: [0, 2, 3] },
  { o: v3(7, -5.2, 0), name: "C₂H₄ (에텐)", note: "탄소마다 전자 영역 3개 → 평면", top: 3.2, spec: () => {
    const c1 = v3(-1.3, 0, 0), c2 = v3(1.3, 0, 0), h = (c, a) => c.add(v3(Math.cos(a * DEG), Math.sin(a * DEG), 0).scale(2.0));
    return { atoms: [{ s: "C", p: c1 }, { s: "C", p: c2 }, { s: "H", p: h(c1, 121.3) }, { s: "H", p: h(c1, 238.7) }, { s: "H", p: h(c2, 58.7) }, { s: "H", p: h(c2, -58.7) }], bonds: [{ a: 0, b: 1, o: 2 }, { a: 0, b: 2 }, { a: 0, b: 3 }, { a: 1, b: 4 }, { a: 1, b: 5 }], lps: [] };
  }, arc: [1, 4, 5] }];
function buildLone() {
  sweep(); setGlow(); for (const k in NL) delete NL[k]; if (glow) glow.intensity = 0.35;
  NL.mv = new MolView(5, 4, 2);
  NL.arc = new Arc("#ffe066", 0.05, "val big");
  NL.rep = [new Arc("#ff5a5a", 0.11, "dim"), new Arc("#ffb347", 0.075, "dim"), new Arc("#ffe066", 0.045, "dim")];
  NL.sym = [0, 1, 2, 3, 4].map((k) => tag("", () => { const s = NL.mv.spec; if (!s || stageIdx(TL.t) >= 4) return null; const a = s.atoms[k]; if (!a || (a.k ?? 1) < 0.5) return null; return NL.mv.world(a.p.scale(1.3)); }, "dim"));
  NL.lpTag = tag("비공유 전자쌍", () => { const s = NL.mv.spec; if (!s || stageIdx(TL.t) >= 3 || TL.t < 10) return null; return s.lps[0].d.scale(3.2); }, "k");
  NL.multi = MULTI.map((m) => { const v = new MolView(6, 5, 0); v.root.position.copyFrom(m.o); v.set(m.spec()); const a = new Arc("#ffe066", 0.045);
    tag(m.name, win(32, 99, () => m.o.add(v3(0, m.top, 0))), "hot"); tag(m.note, win(32, 99, () => m.o.add(v3(0, -3.3, 0))), "dim"); return { v, a, m }; });
}
function updLone(t, dt) {
  WT += dt;
  const si = stageIdx(t), multi = si >= 4;
  NL.multi.forEach(({ v, a, m }) => { if (!multi) { v.hide(); a.hide(); return; } v.root.setEnabled(true); const s = v.spec, P = (k) => s.atoms[k].p, c = v.world(P(m.arc[0])); a.place(c, P(m.arc[1]).subtract(P(m.arc[0])), P(m.arc[2]).subtract(P(m.arc[0])), 1.2, angTxt(angOf(P(m.arc[1]).subtract(P(m.arc[0])), P(m.arc[2]).subtract(P(m.arc[0]))))); });
  if (multi) { NL.mv.hide(); NL.arc.hide(); NL.rep.forEach((r) => r.hide()); return; }
  const L = loneSpec(t); NL.mv.set(L.spec); NL.cur = L;
  NL.arc.place(V.Zero(), L.b1, L.b2, 1.7);
  NL.sym.forEach((tg, k) => { const s = L.spec.atoms[k]; if (s && tg.el.textContent !== s.s) tg.el.textContent = s.s; });
  if (si === 3) { NL.rep[0].place(V.Zero(), L.lp1, L.lp2, 3.0, "비공유–비공유 (가장 세다)"); NL.rep[1].place(V.Zero(), L.lp1, L.b2, 2.6, "비공유–공유"); NL.rep[2].place(V.Zero(), L.b1, L.b2, 2.6, "공유–공유 (가장 약하다)"); NL.arc.hide(); }
  else NL.rep.forEach((r) => r.hide());
}
function graphLone(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height, F = "'Noto Sans KR', sans-serif"; g.clearRect(0, 0, W, Hh);
  const L = 70, R = W - 18, T = 70, Bm = Hh - 70;
  const rows = i >= 4 ? [["CO₂", 180, 2, 0], ["HCN", 180, 2, 0], ["HCHO", 116.5, 3, 0], ["C₂H₄", 117.4, 3, 0]] : [["CH₄", 109.5, 4, 0], ["NH₃", 107, 3, 1], ["H₂O", 104.5, 2, 2]];
  const y0 = i >= 4 ? 0 : 100, y1 = i >= 4 ? 190 : 112;
  const A = axes(g, W, Hh, L, R, T, Bm, 0, rows.length, y0, y1, [], i >= 4 ? [[0, "0°"], [90, "90°"], [180, "180°"]] : [[100, "100°"], [104, "104°"], [108, "108°"], [112, "112°"]], null, null);
  const cur = i >= 4 ? -1 : i >= 3 ? 2 : i;
  rows.forEach(([n, a, bp, lp], k) => {
    const x = A.X(k + 0.5) - 30; g.fillStyle = k === cur ? "#ffe066" : i >= 4 ? "#7fe7ff" : "rgba(127,231,255,.45)"; g.fillRect(x, A.Y(a), 60, A.Y(y0) - A.Y(a));
    g.fillStyle = "#fff"; g.font = `bold 19px ${F}`; g.textAlign = "center"; g.fillText(a + "°", x + 30, A.Y(a) - 9);
    g.fillStyle = "#dfe8f5"; g.font = `19px ${F}`; g.fillText(n, A.X(k + 0.5), Bm + 24);
    g.fillStyle = "#a9b9cc"; g.font = `19px ${F}`; g.fillText(i >= 4 ? `영역 ${bp}개` : `비공유 ${lp}개`, A.X(k + 0.5), Bm + 48);
  });
  if (i < 4 && NL.cur) { const a = angOf(NL.cur.b1, NL.cur.b2); g.strokeStyle = "#fff"; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(L, A.Y(a)); g.lineTo(R, A.Y(a)); g.stroke(); g.setLineDash([]); g.fillStyle = "#fff"; g.textAlign = "left"; g.font = `19px ${F}`; g.fillText(`지금 ${a.toFixed(1)}°`, L + 6, A.Y(a) - 6); }
  g.textAlign = "left"; g.font = `22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText(i >= 4 ? "다중 결합이 있는 분자의 결합각" : "비공유 전자쌍이 늘면 결합각이 줄어든다", 14, 28);
  if (i >= 4) { g.font = `19px ${F}`; g.fillStyle = "#a9b9cc"; g.fillText("HCHO·C₂H₄는 H–C–H 각 (실제 측정값)", 14, 54); }
}

// ═════════════════════════ ③ 분자 모양 만들기 ═════════════════════════
const NB = {};
// 전자쌍 배치와 분자 모양: 비공유 전자쌍이 결합을 밀어낸 실제 결합각(측정값)에 맞춘 방향
const PAIRN = { 2: "직선형", 3: "평면 삼각형", 4: "사면체", 5: "삼각쌍뿔", 6: "팔면체" };
const SHAPE = { "2,0": ["직선형", "180°"], "3,0": ["평면 삼각형", "120°"], "2,1": ["굽은 형", "120°보다 조금 작다 (SO₂ 약 119°)"], "4,0": ["정사면체", "109.5°"], "3,1": ["삼각뿔", "109.5°보다 작다 (NH₃ 107°)"], "2,2": ["굽은 형", "삼각뿔보다 더 작다 (H₂O 104.5°)"],
  "5,0": ["삼각쌍뿔", "축–적도 90°, 적도끼리 120°"], "4,1": ["시소형", "축–적도 약 87.8°, 적도끼리 약 102°"], "3,2": ["T자형", "약 87.5°"], "2,3": ["직선형", "180°"], "6,0": ["정팔면체", "90°"], "5,1": ["사각뿔", "약 85°"], "4,2": ["평면 사각형", "90°"] };
const dXY = (deg) => v3(Math.sin(deg * DEG), -Math.cos(deg * DEG), 0);   // −y에서 잰 각(xy 평면)
function geomOf(bp, lp, key) {
  const n = bp + lp, X = (a) => v3(Math.cos(a * DEG), 0, Math.sin(a * DEG)), tilt = (d, t) => v3(-Math.sin(t * DEG), d * Math.cos(t * DEG), 0);
  if (n === 2) return { b: [v3(-1, 0, 0), v3(1, 0, 0)], l: [] };
  if (n === 3) {
    if (lp === 0) { if (key === "CH2O") return { b: [v3(0, 1, 0), dXY(-58.25), dXY(58.25)], l: [] }; return { b: [v3(0, 1, 0), dXY(-60), dXY(60)], l: [] }; }
    return { b: [dXY(-59.5), dXY(59.5)], l: [v3(0, 1, 0)] };   // AX₂E: SO₂ 약 119°
  }
  if (n === 4) {
    if (lp === 0) return { b: [v3(0, 1, 0), sph(TET, 90), sph(TET, 210), sph(TET, 330)], l: [] };
    if (lp === 1) return { b: [90, 210, 330].map((p) => sph(pyr(107), p)), l: [v3(0, 1, 0)] };
    return { b: [dXY(-52.25), dXY(52.25)], l: [LP_F, LP_B] };   // 104.5°
  }
  if (n === 5) {
    if (lp === 0) return { b: [v3(0, 1, 0), v3(0, -1, 0), X(180), X(60), X(300)], l: [] };
    if (lp === 1) return { b: [tilt(1, 3.5), tilt(-1, 3.5), X(180 - 51), X(180 + 51)], l: [v3(1, 0, 0)] };   // SF₄: 축 173°, 적도 102°
    if (lp === 2) return { b: [tilt(1, 2.5), tilt(-1, 2.5), X(180)], l: [X(60), X(300)] };   // ClF₃: 87.5°
    return { b: [v3(0, 1, 0), v3(0, -1, 0)], l: [X(180), X(60), X(300)] };
  }
  if (lp === 0) return { b: [v3(0, 1, 0), v3(0, -1, 0), v3(1, 0, 0), v3(-1, 0, 0), v3(0, 0, 1), v3(0, 0, -1)], l: [] };
  if (lp === 1) { const t = 84.8 * DEG; return { b: [v3(0, -1, 0), ...[0, 90, 180, 270].map((a) => v3(Math.sin(t) * Math.cos(a * DEG), -Math.cos(t), Math.sin(t) * Math.sin(a * DEG)))], l: [v3(0, 1, 0)] }; }   // BrF₅
  return { b: [v3(1, 0, 0), v3(-1, 0, 0), v3(0, 0, 1), v3(0, 0, -1)], l: [v3(0, 1, 0), v3(0, -1, 0)] };
}
const PRE = {
  BeCl2: { f: "BeCl₂", c: "Be", l: [["Cl"], ["Cl"]], lp: 0 }, CO2: { f: "CO₂", c: "C", l: [["O", 2], ["O", 2]], lp: 0 }, HCN: { f: "HCN", c: "C", l: [["H"], ["N", 3]], lp: 0 },
  BF3: { f: "BF₃", c: "B", l: [["F"], ["F"], ["F"]], lp: 0 }, CH2O: { f: "HCHO", c: "C", l: [["O", 2], ["H"], ["H"]], lp: 0, ang: "H–C–H 116.5°, O=C–H 약 122°" },
  CH4: { f: "CH₄", c: "C", l: [["H"], ["H"], ["H"], ["H"]], lp: 0 }, NH3: { f: "NH₃", c: "N", l: [["H"], ["H"], ["H"]], lp: 1, ang: "107°" }, H2O: { f: "H₂O", c: "O", l: [["H"], ["H"]], lp: 2, ang: "104.5°" },
  PCl5: { f: "PCl₅", c: "P", l: [["Cl"], ["Cl"], ["Cl"], ["Cl"], ["Cl"]], lp: 0 }, SF4: { f: "SF₄", c: "S", l: [["F"], ["F"], ["F"], ["F"]], lp: 1 }, ClF3: { f: "ClF₃", c: "Cl", l: [["F"], ["F"], ["F"]], lp: 2 },
  XeF2: { f: "XeF₂", c: "Xe", l: [["F"], ["F"]], lp: 3 }, SF6: { f: "SF₆", c: "S", l: [["F"], ["F"], ["F"], ["F"], ["F"], ["F"]], lp: 0 }, XeF4: { f: "XeF₄", c: "Xe", l: [["F"], ["F"], ["F"], ["F"]], lp: 2 },
};
const PB = { key: "CH4", bp: 4, lp: 0 };
const ST_B = [
  { n: "과제 1: BeCl₂와 CO₂", t0: 0, p: "BeCl2", d: H`중심 원자 둘레의 전자 영역이 2개이면 <b>직선형</b>이다. CO₂의 2중 결합도 영역 하나로 센다. 오른쪽에서 CO₂, HCN도 눌러 보자.` },
  { n: "과제 2: BF₃", t0: 6, p: "BF3", d: H`붕소는 전자쌍 3개만 가진다(옥텟보다 적다). 셋이 한 평면에서 120°씩 벌어진 <b>평면 삼각형</b>이다.` },
  { n: "과제 3: CH₄", t0: 12, p: "CH4", d: H`공유 전자쌍 4개 → <b>정사면체</b>, 109.5°. 오른쪽의 <b>비공유 전자쌍 +</b> 단추로 하나를 비공유로 바꾸면 무엇이 될까?` },
  { n: "과제 4: NH₃", t0: 18, p: "NH3", d: H`공유 3 + 비공유 1. 전자쌍 배치는 사면체이지만, 원자만 보면 <b>삼각뿔</b>이다. 비공유 전자쌍이 결합을 눌러 107°가 된다.` },
  { n: "과제 5: H₂O", t0: 24, p: "H2O", d: H`공유 2 + 비공유 2 → <b>굽은 형</b>, 104.5°. 같은 굽은 형이라도 전자쌍 3개(공유 2 + 비공유 1)인 경우와 결합각이 다르다.` },
  { n: "과제 6: 확장 옥텟 (심화)", t0: 30, p: "SF4", d: H`(심화) 3주기 이후 원소는 전자쌍을 5~6개 가질 수 있다. 삼각쌍뿔에서 비공유 전자쌍은 자리가 넓은 <b>적도</b>에 먼저 앉는다: SF₄ 시소형, ClF₃ T자형, XeF₂ 직선형.` },
  { n: "과제 7: 팔면체 (심화)", t0: 36, p: "XeF4", d: H`(심화) 전자쌍 6개. 비공유 전자쌍 2개는 서로 가장 먼 <b>정반대</b>에 앉아 XeF₄는 <b>평면 사각형</b>이 된다. SF₆도 눌러 보자.` }];
const CAM_B = [[v3(0, 0, 0), 15, -Math.PI / 2 + 0.55, 1.22]];
function applyB(i) { setPreset(ST_B[i].p); }
function setPreset(k) { const p = PRE[k]; PB.key = k; PB.bp = p.l.length; PB.lp = p.lp; NB.gkey = ""; syncB(); }
function curMol() {
  const bp = PB.bp, lp = PB.lp, n = bp + lp, pre = PB.key ? PRE[PB.key] : null, G = geomOf(bp, lp, PB.key);
  const cs = pre ? pre.c : "A", ligs = G.b.map((d, j) => ({ s: pre ? pre.l[j][0] : "X", d: d.normalizeToNew(), o: pre ? pre.l[j][1] || 1 : 1 }));
  return { n, bp, lp, cs, ligs, lpD: G.l, pre, spec: central(cs, ligs, G.l.map((d) => ({ d }))) };
}
const angTxt = (a, approx) => { const r = Math.round(a), s = Math.abs(a - r) < 0.05 ? String(r) : a.toFixed(1); return (approx ? "약 " : "") + s + "°"; };
function polarOf(m) {
  let s = new V(); const ec = ELM[m.cs].en;
  m.ligs.forEach((l) => { s.addInPlace(l.d.scale(ELM[l.s].en - ec)); }); m.lpD.forEach((d) => s.addInPlace(d.scale(0.6)));
  return s.length();
}
function buildB() {
  sweep(); setGlow(); for (const k in NB) delete NB[k]; if (glow) glow.intensity = 0.35;
  NB.mv = new MolView(7, 6, 3); NB.arcs = [new Arc("#ffe066", 0.05, "val big"), new Arc("#7fe7ff", 0.05, "val big")];
  NB.sym = [0, 1, 2, 3, 4, 5, 6].map((k) => tag("", () => { const s = NB.mv.spec; if (!s || !s.atoms[k]) return null; return NB.mv.world(s.atoms[k].p.scale(1.3)); }, "dim"));
  NB.gkey = "";
}
function updB(t, dt) {
  WT += dt; NB.mv.root.rotation.y = Math.sin(WT * 0.35) * 0.5;
  const m = curMol(); NB.m = m; NB.mv.set(m.spec);
  m.spec.atoms.forEach((a, k) => { if (NB.sym[k].el.textContent !== a.s) NB.sym[k].el.textContent = a.s; });
  for (let k = m.spec.atoms.length; k < 7; k++) NB.sym[k].el.textContent = "";
  // 결합각 호: 가장 작은 각, 그리고 (다섯 자리 이상이면) 다른 크기의 각
  const D = m.ligs.map((l) => l.d), pr = [];
  for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) pr.push([i, j, angOf(D[i], D[j])]);
  pr.sort((a, b) => a[2] - b[2]);
  const c = NB.mv.world(V.Zero()), W = (d) => NB.mv.world(d).subtract(c), apx0 = m.lp > 0 && (!m.pre || m.n >= 5), apx = (x) => apx0 && Math.abs(x - 90) > 0.05 && Math.abs(x - 180) > 0.05;
  if (pr.length) { const p0 = pr[0]; NB.arcs[0].place(c, W(D[p0[0]]), W(D[p0[1]]), 1.6, angTxt(p0[2], apx(p0[2]))); } else NB.arcs[0].hide();
  const p1 = pr.find((p) => p[2] > pr[0][2] + 8 && p[2] < 165);
  if (p1) NB.arcs[1].place(c, W(D[p1[0]]), W(D[p1[1]]), 2.0, angTxt(p1[2], apx(p1[2]))); else NB.arcs[1].hide();
  const shn = SHAPE[`${m.bp},${m.lp}`][0]; if ($("meterV").textContent !== shn) $("meterV").textContent = shn;
  const key = `${PB.key}|${PB.bp}|${PB.lp}`; if (key !== NB.gkey) { NB.gkey = key; graphB(); syncB(); }
}
function syncB() {
  if (!$("bOut")) return; const m = curMol(), sh = SHAPE[`${m.bp},${m.lp}`], pol = polarOf(m) > 0.05;
  $("bpN").textContent = m.bp; $("lpN").textContent = m.lp;
  document.querySelectorAll("#preB button").forEach((b) => b.classList.toggle("on", b.dataset.p === PB.key));
  $("bOut").innerHTML = `<table class="cmp pt"><tr><th>분자</th><td>${m.pre ? m.pre.f : `AX${sub(String(m.bp))}E${sub(String(m.lp))} (일반형)`}${m.n >= 5 ? ' <span class="adv">심화</span>' : ""}</td></tr>
    <tr><th>전자쌍 수</th><td>공유 ${m.bp} + 비공유 ${m.lp} = <b>${m.n}개</b></td></tr>
    <tr><th>전자쌍 배치</th><td><b>${PAIRN[m.n]}</b></td></tr>
    <tr><th>분자 모양</th><td><b style="color:#ffe066">${sh[0]}</b></td></tr>
    <tr><th>결합각</th><td>${m.pre && m.pre.ang ? m.pre.ang : sh[1]}</td></tr>
    <tr><th>분자의 극성</th><td>${pol ? '<b style="color:#ff9a5a">극성 분자</b>' : '<b style="color:#7fe7ff">무극성 분자</b>'}${m.pre ? "" : " (X가 A보다 전기 음성도가 크다고 볼 때)"}</td></tr></table>`;
}
function graphB() {   // 루이스 구조
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height, F = "'Noto Sans KR', sans-serif"; g.clearRect(0, 0, W, Hh);
  const m = curMol(), cx = W / 2, cy = Hh / 2 + 10, Rb = 105, n = m.n;
  const ang0 = { 2: [180, 0], 3: [180, 0, 270], 4: [180, 0, 270, 90], 5: [180, 0, 270, 90, 315], 6: [180, 0, 270, 90, 315, 135] }[n];
  // 결합을 먼저, 비공유 전자쌍을 남은 자리에
  const angs = n === 3 && m.lp === 1 ? [210, 330, 90] : n === 4 && m.lp === 2 ? [180, 0, 270, 90] : ang0;
  const dot = (x, y) => { g.beginPath(); g.arc(x, y, 4.2, 0, 2 * Math.PI); g.fill(); };
  const pairDots = (x, y, a, r) => { const ux = Math.cos(a * DEG), uy = Math.sin(a * DEG), px = -uy, py = ux; g.fillStyle = "#c9a8ff"; dot(x + ux * r + px * 7, y + uy * r + py * 7); dot(x + ux * r - px * 7, y + uy * r - py * 7); };
  g.font = `bold 34px ${F}`; g.textAlign = "center"; g.textBaseline = "middle";
  m.ligs.forEach((l, j) => {
    const a = angs[j], ux = Math.cos(a * DEG), uy = Math.sin(a * DEG), x = cx + ux * Rb, y = cy + uy * Rb, px = -uy, py = ux;
    g.strokeStyle = "#dfe8f5"; g.lineWidth = 3;
    for (let k = 0; k < l.o; k++) { const o = (k - (l.o - 1) / 2) * 9; g.beginPath(); g.moveTo(cx + ux * 30 + px * o, cy + uy * 30 + py * o); g.lineTo(x - ux * 28 + px * o, y - uy * 28 + py * o); g.stroke(); }
    g.fillStyle = ELM[l.s].c; g.fillText(l.s, x, y);
    if (l.s !== "H" && l.s !== "X") { const nl = (8 - 2 * l.o) / 2, outs = nl === 3 ? [a, a + 90, a - 90] : nl === 2 ? [a + 90, a - 90] : [a]; outs.forEach((b) => pairDots(x, y, b, 28)); }
  });
  for (let k = 0; k < m.lp; k++) pairDots(cx, cy, angs[m.bp + k] ?? 45 + k * 90, n >= 5 && (angs[m.bp + k] % 90) ? 40 : 32);
  g.fillStyle = ELM[m.cs].c; g.fillText(m.cs, cx, cy);
  g.textBaseline = "alphabetic"; g.textAlign = "left"; g.font = `22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("루이스 구조", 14, 28);
  g.font = `19px ${F}`; g.fillStyle = "#c9a8ff"; g.fillText("● ● 비공유 전자쌍", 14, 54); g.fillStyle = "#a9b9cc"; g.fillText("— 공유 전자쌍(결합)", 190, 54);
  if (!m.pre) { g.fillStyle = "#7c8ea4"; g.fillText("주변 원자 X의 비공유 전자쌍은 생략", 14, Hh - 14); }
}
function bindB() {
  document.querySelectorAll("#preB button").forEach((b) => (b.onclick = () => { setPlay(false); setPreset(b.dataset.p); }));
  const fix = () => { PB.key = null; NB.gkey = ""; syncB(); };
  const step = (db, dl) => { setPlay(false); if (SHAPE[`${PB.bp + db},${PB.lp + dl}`]) { PB.bp += db; PB.lp += dl; fix(); } };
  $("bpM").onclick = () => step(-1, 0); $("bpP").onclick = () => step(1, 0); $("lpM").onclick = () => step(0, -1); $("lpP").onclick = () => step(0, 1);
  syncB(); NB.gkey = ""; setPlay(false);
}

// ═════════════════════════ ④ 결합의 극성 ═════════════════════════
const NP = {};
const ENT = [["H", 1, 0], ["Li", 2, 0], ["Be", 2, 1], ["B", 2, 2], ["C", 2, 3], ["N", 2, 4], ["O", 2, 5], ["F", 2, 6], ["Na", 3, 0], ["Mg", 3, 1], ["Al", 3, 2], ["Si", 3, 3], ["P", 3, 4], ["S", 3, 5], ["Cl", 3, 6],
  ["K", 4, 0], ["Ca", 4, 1], ["Ga", 4, 2], ["Ge", 4, 3], ["As", 4, 4], ["Se", 4, 5], ["Br", 4, 6]];
const enCol = (en) => { const t = clamp((en - 0.8) / 3.2), S = [[0, [0.25, 0.42, 1]], [0.35, [0.3, 0.85, 1]], [0.6, [1, 0.88, 0.35]], [1, [1, 0.3, 0.25]]]; for (let i = 1; i < S.length; i++) if (t <= S[i][0]) { const [a, ca] = S[i - 1], [b, cb] = S[i], u = (t - a) / (b - a); return "#" + [0, 1, 2].map((k) => Math.round(lerp(ca[k], cb[k], u) * 255).toString(16).padStart(2, "0")).join(""); } return "#ff4d40"; };
const BMOL = [null,
  { f: "H₂", a: "H", b: "H", d: 1.5, sa: 1.0, sb: 1.0, wa: 1, wb: 1, sa1: 1.0, ra: 0.42, rb: 0.42 },
  { f: "HCl", a: "H", b: "Cl", d: 2.6, sa: 1.0, sb: 1.45, wa: 0.78, wb: 1.22, sa1: 1.0, ra: 0.42, rb: 0.72 },
  { f: "HF", a: "H", b: "F", d: 1.9, sa: 1.0, sb: 1.2, wa: 0.58, wb: 1.42, sa1: 1.0, ra: 0.42, rb: 0.6 },
  { f: "NaCl", a: "Na", b: "Cl", d: 4.4, sa: 1.5, sb: 1.5, wa: 0.55, wb: 1.6, sa1: 0.85, ra: 0.75, rb: 0.72, ion: true }];
const ST_P = [
  { n: "전기 음성도", t0: 0, d: H`<b>전기 음성도</b>는 공유 전자쌍을 끌어당기는 힘을 수로 나타낸 것이다(폴링, 플루오린 4.0). 같은 주기에서는 <b>오른쪽으로 갈수록</b>, 같은 족에서는 <b>위로 갈수록</b>(주기가 작을수록) 크다. 막대가 높을수록 크다. 18족은 넣지 않았다.` },
  { n: "H₂: 무극성 공유 결합", t0: 8, d: H`같은 원자끼리는 공유 전자쌍을 똑같이 당긴다. 전자 구름이 <b>대칭</b>이고 부분 전하가 없다 — <b>무극성 공유 결합</b>. 구름의 색이 전하를 나타낸다(빨강: −, 파랑: +, 초록: 0).` },
  { n: "HCl: 극성 공유 결합", t0: 16, d: H`염소(3.0)가 수소(2.1)보다 공유 전자쌍을 세게 당긴다. 전자 구름이 염소 쪽으로 치우쳐 Cl은 부분적인 음전하 $\delta^-$, H는 $\delta^+$를 띤다 — <b>극성 공유 결합</b>.` },
  { n: "HF: 더 큰 극성", t0: 24, d: H`플루오린(4.0)과 수소의 전기 음성도 차는 1.9로 HCl(0.9)보다 크다. 전자 구름이 더 많이 치우치고 부분 전하도 더 크다. 전기 음성도 차가 클수록 결합의 극성이 크다.` },
  { n: "NaCl: 이온 결합", t0: 32, d: H`나트륨(0.9)과 염소(3.0)처럼 차이가 아주 크면 전자가 한쪽으로 <b>완전히 옮겨 가</b> $\text{Na}^+$와 $\text{Cl}^-$ 이온이 된다 — <b>이온 결합</b>. 무극성 공유 → 극성 공유 → 이온 결합은 끊어지지 않고 이어진다.` }];
const CAM_P = [[v3(0, -0.6, 0), 27, -Math.PI / 2 - 0.3, 1.02], [v3(0, 0, 0), 13, -Math.PI / 2, 1.35], [v3(0, 0, 0), 15, -Math.PI / 2, 1.35], [v3(0, 0, 0), 14, -Math.PI / 2, 1.35], [v3(0, 0, 0), 19, -Math.PI / 2, 1.35]];
const SC = 1.7, NS = 120, NT = 64, ISO = 0.25;
function cloudPaths(P, k) {
  const ya = -P.d / 2, yb = P.d / 2, wa = lerp(1, P.wa, k), wb = lerp(1, P.wb, k), sa = lerp(P.sa, P.sa1, k), sb = P.sb;
  const f = (y, r) => wa * Math.exp(-((y - ya) ** 2 + r * r) / (sa * sa)) + wb * Math.exp(-((y - yb) ** 2 + r * r) / (sb * sb));
  const y0 = ya - 2.2 * P.sa, y1 = yb + 2.2 * sb, paths = [];
  for (let i = 0; i < NS; i++) {
    const y = y0 + ((y1 - y0) * i) / (NS - 1); let r = 0;
    if (f(y, 0) > ISO) { let lo = 0, hi = 4; for (let it = 0; it < 24; it++) { const m = (lo + hi) / 2; if (f(y, m) > ISO) lo = m; else hi = m; } r = lo; }
    const ring = []; for (let j = 0; j < NT; j++) { const a = (2 * Math.PI * j) / NT; ring.push(new V(y * SC, r * SC * Math.cos(a), r * SC * Math.sin(a))); } paths.push(ring);
  }
  return paths;
}
const ESP = (s) => { const t = clamp(Math.abs(s)), n = [0.36, 0.86, 0.54], c = s < 0 ? [0.25, 0.45, 1] : [1, 0.3, 0.25]; return [lerp(n[0], c[0], t), lerp(n[1], c[1], t), lerp(n[2], c[2], t)]; };
function setCloud(P, k) {
  const paths = cloudPaths(P, k);
  if (!NP.cl) {
    NP.cl = B.MeshBuilder.CreateRibbon("cloud", { pathArray: paths, closePath: true, updatable: true, sideOrientation: B.Mesh.DOUBLESIDE }, scene);
    const m = keep(new B.StandardMaterial("clm", scene)); m.diffuseColor = C3.White(); m.emissiveColor = new C3(0.16, 0.16, 0.16); m.specularColor = new C3(0.35, 0.35, 0.35); m.specularPower = 40; m.alpha = 0.5; m.backFaceCulling = true;
    NP.cl.material = m; NP.cl.metadata = { info: INFO.cloud }; noGlow(NP.cl);
  } else B.MeshBuilder.CreateRibbon("cloud", { pathArray: paths, instance: NP.cl });
  const pos = NP.cl.getVerticesData(B.VertexBuffer.PositionKind), n = pos.length / 3, col = new Float32Array(n * 4);
  const q = P.ion ? k : (P.wb - P.wa) * 0.9 * k, w = P.ion ? 0.35 : 1.1;
  for (let i = 0; i < n; i++) { const y = pos[i * 3] / SC, c = ESP(q * Math.tanh(y / w) * (P.ion ? 1 : 1.6)); col.set([c[0], c[1], c[2], 1], i * 4); }
  if (!NP.colSet) { NP.cl.setVerticesData(B.VertexBuffer.ColorKind, col, true, 4); NP.colSet = true; } else NP.cl.updateVerticesData(B.VertexBuffer.ColorKind, col);
}
function buildBond() {
  sweep(); setGlow(); for (const k in NP) delete NP[k]; if (glow) glow.intensity = 0.35;
  // 전기 음성도 막대
  NP.bars = ENT.map(([s, p, c]) => { const en = ELM[s].en, h = en * 1.7, x = (c - 3) * 2.3, z = (2.5 - p) * 2.4, m = box(1.55, h, 1.55, v3(x, h / 2 - 3, z), M(enCol(en), { e: 0.25, s: 0.4 }), INFO.enbar); tag(`${s} ${en.toFixed(1)}`, win(0, 8, () => v3(x, h - 2.4, z)), "val"); return m; });
  NP.base = box(17, 0.2, 10.6, v3(0, -3.1, 0.2), M("#24364f", { e: 0.2, s: 0.2 }));
  [1, 2, 3, 4].forEach((p) => tag(`${p}주기`, win(0, 8, () => v3(-9.6, -3, (2.5 - p) * 2.4)), "dim"));
  [[0, "1족"], [1, "2족"], [2, "13족"], [3, "14족"], [4, "15족"], [5, "16족"], [6, "17족"]].forEach(([c, n]) => tag(n, win(0, 8, () => v3((c - 3) * 2.3, -3.2, -5.4)), "dim"));
  // 결합
  NP.A = ball(1, V.Zero(), atomMat("H"), "", 40); NP.B = ball(1, V.Zero(), atomMat("H"), "", 40);
  NP.e = ball(0.34, V.Zero(), emat("#bff4ff"), null, 16);
  NP.si = -1; NP.k = -1;
  NP.tF = tag("", () => (NP.si >= 1 ? v3(0, 3.3, 0) : null), "hot big");
  NP.tA = tag("", () => (NP.si >= 1 && NP.k > 0.5 ? NP.A.position.add(v3(0, 2.6, 0)) : null), "big");
  NP.tB = tag("", () => (NP.si >= 1 && NP.k > 0.5 ? NP.B.position.add(v3(0, 3.0, 0)) : null), "big");
  NP.eA = tag("", () => (NP.si >= 1 ? NP.A.position.add(v3(0, -2.7, 0)) : null), "dim");
  NP.eB = tag("", () => (NP.si >= 1 ? NP.B.position.add(v3(0, -3.1, 0)) : null), "dim");
}
function updBond(t, dt) {
  WT += dt;
  const si = stageIdx(t), bars = si === 0;
  NP.bars.forEach((m) => m.setEnabled(bars)); NP.base.setEnabled(bars);
  [NP.A, NP.B].forEach((m) => m.setEnabled(!bars)); if (NP.cl) NP.cl.setEnabled(!bars);
  NP.si = si;
  if (bars) { NP.e.setEnabled(false); return; }
  const P = BMOL[si], k = smooth(ST_P[si].t0 + 1, ST_P[si].t0 + 4, t);
  if (si !== NP.lastSi) {
    NP.lastSi = si; NP.k = -1;
    NP.A.material = atomMat(P.a); NP.B.material = atomMat(P.b); NP.A.metadata = { info: atomInfo(P.a) }; NP.B.metadata = { info: atomInfo(P.b) }; NP.A.isPickable = NP.B.isPickable = true;
    NP.tF.el.textContent = P.ion ? "Na  →  Cl : 전자가 옮겨 간다" : `${P.a}–${P.b}`;
    NP.eA.el.textContent = `전기 음성도 ${ELM[P.a].en.toFixed(1)}`; NP.eB.el.textContent = `전기 음성도 ${ELM[P.b].en.toFixed(1)}`;
  }
  const ra = P.ion ? lerp(P.ra, P.ra * 0.75, k) : P.ra, rb = P.ion ? lerp(P.rb, P.rb * 1.25, k) : P.rb;
  NP.A.position.set((-P.d / 2) * SC, 0, 0); NP.B.position.set((P.d / 2) * SC, 0, 0); NP.A.scaling.setAll(2 * ra); NP.B.scaling.setAll(2 * rb);
  if (Math.abs(k - NP.k) > 0.004) { NP.k = k; setCloud(P, k); }
  const sA = P.ion ? "Na⁺" : P.a === P.b ? "δ 없음" : "δ+", sB = P.ion ? "Cl⁻" : P.a === P.b ? "δ 없음" : "δ−";
  if (NP.tA.el.textContent !== sA) { NP.tA.el.textContent = sA; NP.tB.el.textContent = sB; NP.tA.el.style.background = P.a === P.b ? "rgba(8,16,30,.6)" : "#5b86ff"; NP.tB.el.style.background = P.a === P.b ? "rgba(8,16,30,.6)" : "#ff5a4a"; NP.tA.el.style.color = NP.tB.el.style.color = "#fff"; }
  // 이온 결합: 전자 하나가 Na에서 Cl로
  const u = smooth(ST_P[si].t0 + 1, ST_P[si].t0 + 3.6, t);
  if (P.ion && u > 0 && u < 1) { const a = NP.A.position, b = NP.B.position; NP.e.position.copyFrom(V.Lerp(a, b, u).add(v3(0, 2.6 * Math.sin(Math.PI * u), 0))); NP.e.setEnabled(true); } else NP.e.setEnabled(false);
}
function graphBond(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height, F = "'Noto Sans KR', sans-serif"; g.clearRect(0, 0, W, Hh);
  const L = 64, R = W - 18, T = 74, Bm = Hh - 70;
  if (i === 0) {
    const A = axes(g, W, Hh, L, R, T, Bm, -0.4, 6.4, 0, 4.3, [[0, "1"], [1, "2"], [2, "13"], [3, "14"], [4, "15"], [5, "16"], [6, "17족"]], [[0, "0"], [1, "1"], [2, "2"], [3, "3"], [4, "4"]], null, null);
    [[2, "#7fe7ff", "2주기"], [3, "#ffb347", "3주기"], [4, "#c77dff", "4주기"]].forEach(([p, col, nm], j) => {
      const row = ENT.filter((e) => e[1] === p); g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); row.forEach(([s, , c], k) => { const x = A.X(c), y = A.Y(ELM[s].en); k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
      row.forEach(([s, , c]) => { g.fillStyle = col; g.beginPath(); g.arc(A.X(c), A.Y(ELM[s].en), 5, 0, 2 * Math.PI); g.fill(); if (p === 2) { g.fillStyle = "#dfe8f5"; g.font = `19px ${F}`; g.textAlign = "center"; g.fillText(s, A.X(c), A.Y(ELM[s].en) - 10); } });
      g.textAlign = "left"; g.font = `19px ${F}`; g.fillStyle = col; g.fillText("━ " + nm, 14 + j * 110, 54);
    });
    g.fillStyle = "#fff"; g.beginPath(); g.arc(A.X(0), A.Y(2.1), 5, 0, 2 * Math.PI); g.fill(); g.font = `19px ${F}`; g.fillText("H", A.X(0) + 8, A.Y(2.1) - 6);
    g.font = `22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("전기 음성도의 주기성", 14, 28); return;
  }
  // 이온 결합 성격: 1 − e^{−Δ²/4} (폴링의 어림식)
  const A = axes(g, W, Hh, L, R, T, Bm, 0, 3.3, 0, 100, [[0, "0"], [1, "1"], [2, "2"], [3, "3"]], [[0, "0"], [50, "50%"], [100, "100%"]], "전기 음성도 차 Δ", null);
  const gr = g.createLinearGradient(L, 0, R, 0); gr.addColorStop(0, "rgba(92,220,138,.35)"); gr.addColorStop(0.45, "rgba(255,200,90,.25)"); gr.addColorStop(1, "rgba(255,77,64,.35)"); g.fillStyle = gr; g.fillRect(L, Bm - 14, R - L, 14);
  curve(g, (x) => 100 * (1 - Math.exp(-x * x / 4)), 0, 3.3, A.X, A.Y, "#7fe7ff", 3);
  [[1, "H₂", 0], [2, "HCl", 0.9], [3, "HF", 1.9], [4, "NaCl", 2.1]].forEach(([k, n, d]) => { const y = 100 * (1 - Math.exp(-d * d / 4)), on = k === i; g.fillStyle = on ? "#ffe066" : "#a9b9cc"; g.beginPath(); g.arc(A.X(d), A.Y(y), on ? 8 : 5, 0, 2 * Math.PI); g.fill(); g.font = `${on ? "bold 20" : "18"}px ${F}`; const lo = n === "NaCl"; g.textAlign = lo ? "left" : "center"; g.fillText(`${n} ${Math.round(y)}%`, A.X(d) + (lo ? 12 : 0), A.Y(y) + (lo ? 26 : -14)); });
  g.textAlign = "left"; g.font = `19px ${F}`; g.fillStyle = "#a9b9cc"; g.fillText("← 무극성 공유", L + 4, T + 14); g.textAlign = "center"; g.fillText("극성 공유", A.X(1.5), T + 14); g.textAlign = "right"; g.fillText("이온 결합 →", R - 4, T + 14);
  g.textAlign = "left"; g.font = `22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("이온 결합 성격 (폴링의 어림식)", 14, 28); g.font = `19px ${F}`; g.fillStyle = "#7fe7ff"; g.fillText("━ 1 − e^(−Δ²/4)   경계는 뚜렷하지 않다", 14, 54);
}

// ═════════════════════════ ⑤ 분자의 극성 ═════════════════════════
const NM = {};
const KD = 2.2;   // 전기 음성도 차 1 → 화살표 길이
// 한 쌍 안에서는 같은 비율. 차가 작은 쌍(C–Cl, C–H)은 화살표가 원자에 묻히지 않게 조금 키운다
const kdOf = (si) => { let mx = 0; MPAIR[si].forEach((P) => { const sp = P.sp(), ec = ELM[sp.atoms[0].s].en; sp.bonds.forEach((b) => { mx = Math.max(mx, Math.abs(ELM[sp.atoms[b.b].s].en - ec)); }); }); return Math.max(KD, 1.6 / mx); };
const tet = (cs, up, low) => central(cs, [{ s: up, d: v3(0, 1, 0) }, ...[90, 210, 330].map((p) => ({ s: low, d: sph(TET, p) }))]);
const MPAIR = [
  [{ f: "CO₂", sp: () => central("C", [{ s: "O", d: v3(-1, 0, 0), o: 2 }, { s: "O", d: v3(1, 0, 0), o: 2 }]) }, { f: "H₂O", sp: () => central("O", [{ s: "H", d: H2O_B[0] }, { s: "H", d: H2O_B[1] }], [{ d: LP_F }, { d: LP_B }]) }],
  [{ f: "BF₃", sp: () => central("B", [{ s: "F", d: v3(0, 1, 0) }, { s: "F", d: v3(-0.866, -0.5, 0) }, { s: "F", d: v3(0.866, -0.5, 0) }]) }, { f: "NH₃", sp: () => central("N", [90, 210, 330].map((p) => ({ s: "H", d: sph(pyr(107), p) })), [{ d: v3(0, 1, 0) }]) }],
  [{ f: "CCl₄", sp: () => tet("C", "Cl", "Cl") }, { f: "CHCl₃", sp: () => tet("C", "H", "Cl") }],
  [{ f: "CH₄", sp: () => tet("C", "H", "H") }, { f: "CH₃Cl", sp: () => tet("C", "Cl", "H") }]];
const DIP = [["CO₂", 0], ["H₂O", 1.85], ["BF₃", 0], ["NH₃", 1.47], ["CCl₄", 0], ["CHCl₃", 1.04], ["CH₄", 0], ["CH₃Cl", 1.87]];
const BPT = [["F₂", 38, -188, 0], ["HCl", 36.5, -85, 1], ["SiH₄", 32, -112, 0], ["H₂S", 34, -60, 1], ["C₃H₈", 44, -42, 0], ["CH₃CHO", 44, 20, 1]];
const ST_M = [
  { n: "CO₂와 H₂O", t0: 0, d: H`결합마다 <b>결합 쌍극자</b>(화살표: 꼬리 +, 머리는 전기 음성도가 큰 쪽)가 있다. 화살표를 머리–꼬리로 이어 더해 보자. CO₂는 직선형이라 <b>합이 0</b> → 무극성 분자, H₂O는 굽은 형이라 합이 남는다 → <b>극성 분자</b>.` },
  { n: "BF₃와 NH₃", t0: 8, d: H`B–F 결합은 극성이 크지만 평면 삼각형으로 120°씩 퍼져 있어 셋의 합이 0이다. NH₃는 삼각뿔이라 세 화살표가 모두 위쪽 성분을 가져 합이 남는다(비공유 전자쌍도 같은 쪽).` },
  { n: "CCl₄와 CHCl₃", t0: 16, d: H`정사면체의 네 자리에 같은 원자가 있으면 합이 0이다. Cl 하나를 H로 바꾼 CHCl₃는 대칭이 깨져 <b>극성 분자</b>가 된다. 극성 결합이 있어도 <b>분자 모양이 대칭</b>이면 무극성 분자이다.` },
  { n: "CH₄와 CH₃Cl", t0: 24, d: H`C–H 결합은 극성이 아주 작고, 대칭인 CH₄는 무극성이다. H 하나를 Cl로 바꾸면 C–Cl 쪽으로 합이 생긴다. 분자의 극성은 <b>결합의 극성</b>과 <b>분자 모양</b>이 함께 정한다.` },
  { n: "전기장 속의 물 분자", t0: 32, d: H`극성 분자는 한쪽이 $\delta^-$, 반대쪽이 $\delta^+$이다. 두 극판에 전압을 걸면 물 분자의 산소 쪽($\delta^-$)이 (+)극을, 수소 쪽($\delta^+$)이 (−)극을 향해 <b>방향을 맞춘다</b>. 무극성 분자는 이렇게 정렬하지 않는다.` },
  { n: "대전체와 물줄기", t0: 41, d: H`뷰렛에서 흘러내리는 물줄기에 대전된 막대를 가까이 하면 <b>물줄기가 막대 쪽으로 휜다</b>. 극성 분자가 막대 쪽으로 방향을 맞추고 끌려가기 때문이다. 무극성인 사염화 탄소(CCl₄)의 줄기는 거의 휘지 않는다.` }];
const CAM_M = [[v3(0, -0.5, 0), 27, -Math.PI / 2 - 0.25, 1.3], [v3(0, 0, 0), 27, -Math.PI / 2 - 0.25, 1.3], [v3(0, -0.5, 0), 28, -Math.PI / 2 - 0.3, 1.28], [v3(0, -0.5, 0), 28, -Math.PI / 2 - 0.3, 1.28], [v3(0, 0, 0), 30, -Math.PI / 2 - 0.25, 1.32], [v3(0, 1.6, 0), 44, -Math.PI / 2 - 0.2, 1.47]];
const NW = 56;
function buildMpol() {
  sweep(); setGlow(); for (const k in NM) delete NM[k]; if (glow) glow.intensity = 0.45;
  NM.side = [-7.5, 7.5].map((x) => {
    const mv = new MolView(5, 4, 2); mv.root.position.set(x, 0, 0);
    const ar = [0, 1, 2, 3].map(() => new Arrow("#7fe7ff", 0.08)), res = new Arrow("#ffd84a", 0.13);
    const o = { mv, ar, res, x, sum: 0 };
    o.tF = tag("", () => (NM.mode === 0 ? v3(x, 4.6, 0) : null), "hot big");
    o.tR = tag("", () => (NM.mode === 0 && NM.r > 0.5 ? v3(x, -4.6, 0) : null), "big");
    o.sym = [0, 1, 2, 3, 4].map((k) => tag("", () => { const s = mv.spec; if (NM.mode !== 0 || !s || !s.atoms[k] || NM.mv > 0.5) return null; return mv.world(s.atoms[k].p.scale(1.3)); }, "dim"));
    return o;
  });
  // 전기장
  NM.fld = new B.TransformNode("fld", scene);
  NM.pl = [-1, 1].map((s) => { const mat = keep(own("pl" + s, s < 0 ? "#ff6b6b" : "#6bb8ff", 0.08)); const m = box(0.35, 10, 7, v3(9.8 * s, 0, 0), mat, INFO.plate); m.parent = NM.fld; return { m, mat }; });
  NM.sg = []; [-1, 1].forEach((s) => [-3, 0, 3].forEach((y) => { const p = B.MeshBuilder.CreatePlane("sg", { size: 1.1 }, scene); p.material = signMat(s < 0 ? "+" : "−", s < 0 ? "#ff8a8a" : "#8ac8ff"); p.position.set(9.8 * s - 0.4 * s, y, -3.6); p.isPickable = false; noGlow(p); p.parent = NM.fld; NM.sg.push(p); }));
  NM.fl = [-3, 0, 3].flatMap((y) => [-1.8, 1.8].map((z) => { const m = cyl(0.06, 19, v3(0, y, z), emat("#7fe7ff", 0.35), null, { rz: Math.PI / 2, tess: 8 }); m.parent = NM.fld; return m; }));
  NM.O = new Dyn(sphereM(24), NW, "#ffffff", INFO.water, atomMat("O")); NM.H = new Dyn(sphereM(18), NW * 2, "#ffffff", INFO.water, atomMat("H"));
  NM.wp = []; seed = 919; for (let i = 0; i < NW; i++) { const c = i % 7, r = Math.floor(i / 7) % 4, l = Math.floor(i / 28); NM.wp.push({ p: v3(-7.2 + c * 2.4 + rr(-0.3, 0.3), -4.2 + r * 2.8 + rr(-0.3, 0.3), -1.6 + l * 3.2 + rr(-0.3, 0.3)), a: rr(0, 6.28), b: rr(0, 6.28), w1: rr(0.4, 1.1), w2: rr(0.3, 0.9), q: randDir(), j: randDir() }); }
  tag("(+)극", win(32, 41, () => v3(-9.8, 5.8, 0)), "hot"); tag("(−)극", win(32, 41, () => v3(9.8, 5.8, 0)), "hot");
  NM.ft = tag("", () => (NM.mode === 1 ? v3(0, -6.6, 0) : null), "dim");
  // 물줄기
  NM.st = new B.TransformNode("st", scene);
  NM.str = [{ x: -6, n: "물 (극성)", c: "#5fb8ff", pol: 1 }, { x: 6, n: "사염화 탄소 CCl₄ (무극성)", c: "#e9e3c0", pol: 0 }].map((s) => {
    const bur = cyl(1.0, 6, v3(s.x, 10.2, 0), glassMat(), INFO.burette); noGlow(bur); bur.parent = NM.st;
    const liq = cyl(0.82, 4.4, v3(s.x, 9.6, 0), M(s.c, { a: 0.55, e: 0.25 })); liq.parent = NM.st;
    const tip = cyl(0.5, 0.9, v3(s.x, 6.8, 0), glassMat(), null, { dt: 0.16, db: 0.5 }); noGlow(tip); tip.parent = NM.st;
    const bk = cyl(5, 3, v3(s.x + (s.pol ? 2.4 : 0), -9.4, 0), glassMat(), INFO.beaker, { tess: 48 }); noGlow(bk); bk.parent = NM.st;
    const rod = cyl(0.55, 6, v3(s.x + 8, 1.2, 0), M("#3a3f4a", { e: 0.15, s: 0.8 }), INFO.rod, { rx: Math.PI / 2 }); rod.parent = NM.st;
    const rs = [-1.6, 0, 1.6].map((z) => { const p = B.MeshBuilder.CreatePlane("rs", { size: 0.7 }, scene); p.material = signMat("−", "#8ac8ff"); p.isPickable = false; noGlow(p); p.parent = NM.st; return p; });
    const N = 190, d = new Dyn(sphereM(12), N, s.c, INFO.stream, M(s.c, { e: 0.25, s: 0.6 }));
    tag(s.n, win(41, 99, () => v3(s.x + (s.pol ? -3.2 : 4.8), 9.5, 0)), "hot");
    return { ...s, rod, rs, d, N, A: 0 };
  });
  NM.rt = tag("(−) 대전체", win(43, 99, () => NM.str[0].rod.position.add(v3(0, 1.3, -3.2))), "dim");
  NM.mode = -1;
}
const bendX = (y, A) => A * smooth(2.8, -1.8, y) + A * 0.1 * Math.max(0, -1.8 - y);
function updMpol(t, dt) {
  WT += dt;
  const si = stageIdx(t); NM.mode = si <= 3 ? 0 : si === 4 ? 1 : 2;
  NM.fld.setEnabled(NM.mode === 1); NM.st.setEnabled(NM.mode === 2);
  [NM.O, NM.H].forEach((d) => d.m.setEnabled(NM.mode === 1)); NM.str.forEach((s) => s.d.m.setEnabled(NM.mode === 2));
  if (NM.mode === 0) {
    const tau = t - ST_M[si].t0, w = smooth(1, 2.2, tau), mv = smooth(3, 5.2, tau), r = smooth(5.6, 6.8, tau); NM.mv = mv; NM.r = r;
    const kd = kdOf(si);
    NM.side.forEach((o, k) => {
      const P = MPAIR[si][k], sp = P.sp(); o.mv.set(sp, 1 - 0.6 * mv);
      if (o.tF.el.textContent !== P.f) o.tF.el.textContent = P.f;
      o.sym.forEach((tg, j) => { const a = sp.atoms[j]; const s = a ? a.s : ""; if (tg.el.textContent !== s) tg.el.textContent = s; });
      const C = o.mv.world(V.Zero()), ec = ELM[sp.atoms[0].s].en; let cum = new V();
      sp.bonds.forEach((b, j) => {
        const l = sp.atoms[b.b], dir = l.p.normalizeToNew(), v = dir.scale((ELM[l.s].en - ec) * kd), Lw = o.mv.world(l.p);
        const prev = j ? sp.atoms[sp.bonds[j - 1].b].p.normalizeToNew() : null, anti = prev && V.Dot(prev, dir) < -0.9;   // 정반대 화살표는 옆으로 조금 비켜 그린다
        const mid = V.Center(C, Lw).add(perpView(dir).scale(0.7)), a0 = mid.subtract(v.scale(0.5)), a1 = C.add(cum).add(anti ? perpView(dir).scale(0.5) : V.Zero());
        const a = V.Lerp(a0, a1, mv); o.ar[j].place(a, a.add(v), w); cum = cum.add(v);
      });
      for (let j = sp.bonds.length; j < 4; j++) o.ar[j].hide();
      o.sum = cum.length();
      if (o.sum > 0.05) o.res.place(C, C.add(cum), r); else o.res.hide();
      const txt = o.sum > 0.05 ? "합 ≠ 0 → 극성 분자" : "합 = 0 → 무극성 분자"; if (o.tR.el.textContent !== txt) { o.tR.el.textContent = txt; o.tR.el.style.background = o.sum > 0.05 ? "#ff9a5a" : "#7fe7ff"; o.tR.el.style.color = "#04222a"; }
    });
  } else NM.side.forEach((o) => { o.mv.hide(); o.ar.forEach((a) => a.hide()); o.res.hide(); });
  if (NM.mode === 1) {
    const on = smooth(35, 37.5, t);
    NM.pl.forEach((p) => flash(p.mat, 0.5 * on)); NM.sg.forEach((p) => p.setEnabled(on > 0.3)); NM.fl.forEach((m) => m.setEnabled(on > 0.3));
    NM.ft.el.textContent = on < 0.3 ? "전압이 없을 때: 물 분자의 방향이 제멋대로" : "전압을 걸면: 산소(δ−)는 (+)극 쪽, 수소(δ+)는 (−)극 쪽";
    const tg = new V(-1, 0, 0), T = t * 1.0;
    NM.wp.forEach((w, i) => {
      const dr = new V(Math.cos(w.a + T * w.w1) * Math.sin(w.b + T * w.w2), Math.cos(w.b + T * w.w2), Math.sin(w.a + T * w.w1) * Math.sin(w.b + T * w.w2));
      const jit = new V(Math.sin(T * 2.1 + i), Math.sin(T * 1.7 + 2 * i), Math.sin(T * 1.3 + 3 * i)).scale(0.28);
      const d = V.Lerp(dr, tg.add(jit), on).normalize(); let e = w.q.subtract(d.scale(V.Dot(w.q, d))); if (e.lengthSquared() < 1e-4) e = perpOf(d); e.normalize();
      NM.O.set(i, w.p, null, 1.2); const c = Math.cos(52.25 * DEG) * 0.75, s = Math.sin(52.25 * DEG) * 0.75;
      NM.H.set(2 * i, w.p.subtract(d.scale(c)).add(e.scale(s)), null, 0.78); NM.H.set(2 * i + 1, w.p.subtract(d.scale(c)).subtract(e.scale(s)), null, 0.78);
    });
    NM.O.flush(); NM.H.flush();
  }
  if (NM.mode === 2) {
    const t0 = ST_M[5].t0, near = smooth(t0 + 1.2, t0 + 3.2, t);
    NM.str.forEach((s, k) => {
      const rx = s.x + lerp(8, 2.6, near); s.rod.position.x = rx; s.rs.forEach((p, j) => p.position.set(rx, 1.2 + 0.42, (j - 1) * 1.6 - 0.2));
      s.A = s.pol ? 2.0 * smooth(t0 + 2.2, t0 + 4.4, t) : 0.08 * near;
      for (let i = 0; i < s.N; i++) { const y = 6.3 - ((t * 5 + (i * 16) / s.N) % 15.5); s.d.set(i, v3(s.x + bendX(y, s.A) + 0.05 * Math.sin(i * 1.7 + t * 9), y, 0.05 * Math.cos(i * 2.3)), null, 0.34); }
      s.d.flush();
    });
  }
}
function graphMpol(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height, F = "'Noto Sans KR', sans-serif"; g.clearRect(0, 0, W, Hh);
  const L = 64, R = W - 16, T = 74, Bm = Hh - 64;
  if (i <= 3) {
    const A = axes(g, W, Hh, L, R, T, Bm, 0, 8, 0, 2.1, [], [[0, "0"], [1, "1"], [2, "2 D"]], null, null);
    DIP.forEach(([n, mu], k) => { const on = Math.floor(k / 2) === i, x = A.X(k + 0.5) - 18; g.fillStyle = on ? (mu > 0 ? "#ff9a5a" : "#7fe7ff") : "rgba(160,185,210,.3)"; g.fillRect(x, A.Y(mu), 36, A.Y(0) - A.Y(mu) + (mu === 0 ? 0 : 0)); if (mu === 0) { g.fillRect(x, A.Y(0) - 3, 36, 3); }
      g.fillStyle = on ? "#fff" : "#7c8ea4"; g.font = `${on ? "bold " : ""}18px ${F}`; g.textAlign = "center"; g.fillText(n, A.X(k + 0.5), Bm + 24); g.fillText(mu ? mu.toFixed(2) : "0", A.X(k + 0.5), A.Y(mu) - 8); });
    g.textAlign = "left"; g.font = `22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("분자의 쌍극자 모멘트 (단위 D, 디바이)", 14, 28); g.font = `19px ${F}`; g.fillStyle = "#a9b9cc"; g.fillText("0이면 무극성 분자, 0보다 크면 극성 분자", 14, 54); return;
  }
  const A = axes(g, W, Hh, L, R, T, Bm, 0, 6, -200, 40, [], [[-200, "−200"], [-150, "−150"], [-100, "−100"], [-50, "−50"], [0, "0 °C"]], null, null);
  BPT.forEach(([n, mw, bp, pol], k) => { const x = A.X(k + 0.5) - 20; g.fillStyle = pol ? "#ff9a5a" : "#7fe7ff"; const y0 = A.Y(-200); g.fillRect(x, A.Y(bp), 40, y0 - A.Y(bp));
    g.fillStyle = "#fff"; g.font = `bold 19px ${F}`; g.textAlign = "center"; g.fillText(bp + "°", x + 20, A.Y(bp) - 8); g.fillStyle = "#dfe8f5"; g.font = `19px ${F}`; g.fillText(n, A.X(k + 0.5), Bm + 22); g.fillStyle = "#7c8ea4"; g.font = `19px ${F}`; g.fillText(mw, A.X(k + 0.5), Bm + 46); });
  g.textAlign = "left"; g.font = `22px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("분자량이 비슷할 때 끓는점", 14, 28);
  g.font = `19px ${F}`; g.fillStyle = "#7fe7ff"; g.fillText("■ 무극성", 14, 54); g.fillStyle = "#ff9a5a"; g.fillText("■ 극성", 118, 54); g.fillStyle = "#7c8ea4"; g.fillText("아래 숫자: 분자량", 205, 54);
}

// ═════════════════════════ 설명(누른 것) ═════════════════════════
const INFO = {
  balloon: H`<b>전자쌍(전자 영역)</b> — 중심 원자 둘레의 전자쌍. 모두 (−) 전하를 띠어 서로 밀어낸다. 풍선 여러 개를 한 점에 묶었을 때처럼 가능한 한 멀리 떨어진다.`,
  knot: H`<b>중심 원자</b> — 전자쌍들이 모두 이 원자에 붙어 있다. 전자쌍의 배치는 중심 원자 둘레의 전자쌍 수로 정해진다.`,
  lp: H`<b>비공유 전자쌍</b> — 결합에 참여하지 않는 전자쌍. 원자핵 하나에만 붙들려 있어 공유 전자쌍보다 <b>넓게 퍼져</b> 있고, 이웃 전자쌍을 더 세게 밀어낸다.`,
  bond1: H`<b>단일 결합</b> — 공유 전자쌍 1개를 나눈 결합.`,
  bond2: H`<b>2중 결합</b> — 공유 전자쌍 2개를 나눈 결합. 분자 모양을 정할 때는 전자 영역 하나로 센다.`,
  bond3: H`<b>3중 결합</b> — 공유 전자쌍 3개를 나눈 결합. 분자 모양을 정할 때는 전자 영역 하나로 센다.`,
  cloud: H`<b>전자 구름</b> — 전자가 있을 확률이 일정한 값인 곳을 이은 면. 색은 그 자리의 전하: <b>빨강</b>은 전자가 많아 (−), <b>파랑</b>은 전자가 모자라 (+), <b>초록</b>은 중성이다(정전기 퍼텐셜 지도).`,
  enbar: H`<b>전기 음성도</b> — 막대 높이. 폴링이 플루오린을 4.0으로 정해 만든 상대적인 값이라 단위가 없다. 18족(비활성 기체)은 보통 넣지 않는다.`,
  plate: H`<b>극판</b> — 두 금속판에 전압을 걸면 사이에 고른 전기장이 생긴다.`,
  water: H`<b>물 분자</b> — 굽은 형의 극성 분자. 산소 쪽이 $\delta^-$, 수소 쪽이 $\delta^+$이다.`,
  burette: H`<b>뷰렛</b> — 아래 꼭지를 열어 액체를 가는 줄기로 흘려보낸다.`,
  beaker: H`<b>비커</b> — 흘러내린 액체를 받는다.`,
  rod: H`<b>대전된 막대</b> — 털가죽으로 문지른 에보나이트 막대는 (−)전하를 띤다. (+)로 대전된 유리 막대를 써도 물줄기는 막대 쪽으로 휜다. 극성 분자가 방향을 바꿔 가까운 쪽에 반대 전하를 향하기 때문이다.`,
  stream: H`<b>액체 줄기</b> — 수많은 분자가 줄지어 떨어진다.`,
};
const atomInfo = (s) => { const e = ELM[s]; return s === "A" || s === "X" ? H`<b>${s} (${e.n})</b> — 어떤 원자든 들어갈 수 있는 자리. 분자 모양은 전자쌍의 수로만 정해진다.` : H`<b>${s} (${e.n})</b> — 전기 음성도 ${e.en.toFixed(1)}.`; };

// ═════════════════════════ 탭 ═════════════════════════
const fact = (q, a) => `<details class="fact"><summary>${q}</summary><p>${a}</p></details>`;
const eqCard = (title, list) => `<section class="card"><h3>${title}</h3>${list.map(([e, d]) => `<div class="eq">$$${e}$$${d ? `<small>${d}</small>` : ""}</div>`).join("")}</section>`;
const TABS = {
  repel: { name: "① 전자쌍 반발", unit: "s", build: buildRepel, update: updRepel, dur: 48, stages: ST_E, cam: CAM_E[0], onStage: (i) => camTo(...CAM_E[i]), graph: graphRepel,
    ui: (t, i) => hlRows("etab", i, (s) => s),
    meter: () => { const R = RELAX[NE.N || 2]; if (!R || stageIdx(TL.t) >= 5) return ["사이각", "—"]; const [a, b] = R.pairs[0], fr = R.F[NE.st || 0]; return ["사이각", angOf(fr[a], fr[b]).toFixed(1) + "°"]; },
    panel: () => `<section class="card"><h2>전자쌍 반발 이론</h2>
      <p>분자 속 중심 원자 둘레의 <b>전자쌍</b>은 모두 (−) 전하를 띠므로 서로 밀어낸다. 그래서 전자쌍들은 <b>가능한 한 멀리</b> 떨어져 자리 잡는다. 이 생각 하나로 분자의 모양을 예측할 수 있다(전자쌍 반발 이론, VSEPR). 화면의 풍선 하나가 전자쌍 하나이다.</p>${lg([[BCOL[0], "전자쌍(풍선)"], [ELM.A.c, "중심 원자"], ["#ffe066", "사이각"]])}</section>
      <section class="card"><h3>그래프</h3><canvas id="graph" class="gr" width="500" height="400"></canvas><p style="font-size:12.5px">한쪽에 몰려 있던 전자쌍들이 서로 밀어내며 사이각이 커지다가, 더는 멀어질 수 없는 배치에서 멈춘다.</p></section>
      ${stagesCard()}
      <section class="card"><h3>전자쌍 수와 배치</h3><table class="cmp" id="etab"><tr><th>전자쌍 수</th><th>배치</th><th>사이각</th></tr>
        <tr data-s="0"><td>2</td><td>직선형</td><td>180°</td></tr>
        <tr data-s="1"><td>3</td><td>평면 삼각형</td><td>120°</td></tr>
        <tr data-s="2"><td>4</td><td>사면체</td><td>109.5°</td></tr>
        <tr data-s="3"><td>5 (심화)</td><td>삼각쌍뿔</td><td>90°, 120°</td></tr>
        <tr data-s="4"><td>6 (심화)</td><td>팔면체</td><td>90°</td></tr></table></section>
      ${eqCard("식", [[H`\cos\theta = -\tfrac{1}{3}\ \Rightarrow\ \theta \approx 109.5^\circ`, "정사면체 중심에서 두 꼭짓점을 보는 각"], [H`F \propto \frac{q_1 q_2}{r^2}`, "전자쌍끼리의 반발은 가까울수록 세다 (쿨롱 법칙)"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("풍선 모형", "같은 크기의 풍선을 2, 3, 4, 5, 6개 묶으면 저절로 직선, 평면 삼각형, 사면체, 삼각쌍뿔, 팔면체 모양이 된다. 풍선끼리 서로 공간을 차지하려고 밀어내기 때문이다.")}
        ${fact("길레스피와 나이홈 (1957)", "시지윅과 파월(1940)의 생각을 길레스피와 나이홈이 다듬어 전자쌍 반발 이론(VSEPR: Valence Shell Electron Pair Repulsion)을 만들었다. 복잡한 계산 없이 분자 모양을 잘 맞힌다.")}
        ${fact("구 위의 점 문제", "구 위에 점 N개를 서로 가장 멀게 놓는 문제를 톰슨 문제라고 한다. 이 탭의 시뮬레이션도 점들이 서로 밀어내게 하여 답을 찾았다.")}
        ${fact("왜 평면 사각형이 아닐까", "전자쌍 4개를 평면에 놓으면 사이각이 90°이다. 입체(사면체)로 놓으면 109.5°로 더 멀어진다. 반발이 작은 쪽이 안정하다.")}
      </section>
      ${selCard}` },
  lone: { name: "② 비공유 전자쌍", unit: "s", build: buildLone, update: updLone, dur: 40, stages: ST_L, cam: CAM_L[0], onStage: (i) => camTo(...CAM_L[i]), graph: graphLone,
    ui: (t, i) => hlRows("ltab", i, (s) => s),
    meter: () => (NL.cur && stageIdx(TL.t) < 4 ? ["결합각", angOf(NL.cur.b1, NL.cur.b2).toFixed(1) + "°"] : ["결합각", "—"]),
    panel: () => `<section class="card"><h2>비공유 전자쌍의 영향</h2>
      <p>전자쌍에는 결합에 쓰인 <b>공유 전자쌍</b>과 결합에 쓰이지 않은 <b>비공유 전자쌍</b>이 있다. 둘 다 자리를 차지하지만, 분자 모양을 부를 때는 <b>원자의 위치</b>만 본다.</p>${lg([[ELM.C.c, "탄소"], [ELM.N.c, "질소"], [ELM.O.c, "산소"], [ELM.H.c, "수소"], ["#b98cff", "비공유 전자쌍"]])}</section>
      <section class="card"><h3>결합각</h3><canvas id="graph" class="gr" width="500" height="400"></canvas></section>
      ${stagesCard()}
      <section class="card"><h3>전자쌍 4개인 분자</h3><table class="cmp" id="ltab"><tr><th>분자</th><th>공유</th><th>비공유</th><th>분자 모양</th><th>결합각</th></tr>
        <tr data-s="0"><td>CH₄</td><td>4</td><td>0</td><td>정사면체</td><td>109.5°</td></tr>
        <tr data-s="1"><td>NH₃</td><td>3</td><td>1</td><td>삼각뿔</td><td>107°</td></tr>
        <tr data-s="2"><td>H₂O</td><td>2</td><td>2</td><td>굽은 형</td><td>104.5°</td></tr></table>
        <p style="font-size:12.5px">반발의 세기: 비공유–비공유 &gt; 비공유–공유 &gt; 공유–공유</p></section>
      <section class="card"><h3>다중 결합</h3><table class="cmp"><tr><th>분자</th><th>전자 영역</th><th>모양</th></tr>
        <tr><td>CO₂ (O=C=O)</td><td>2</td><td>직선형, 180°</td></tr><tr><td>HCN (H–C≡N)</td><td>2</td><td>직선형, 180°</td></tr>
        <tr><td>HCHO</td><td>3</td><td>평면 삼각형</td></tr><tr><td>C₂H₄</td><td>탄소마다 3</td><td>평면 (모든 원자가 한 평면)</td></tr></table></section>
      <section class="card"><h3>관련된 사실</h3>
        ${fact("루이스 구조 (1916)", "루이스는 원자가 전자를 점으로 찍어 공유 전자쌍과 비공유 전자쌍을 나타냈다. 루이스 구조에서 중심 원자 둘레의 전자쌍 수를 세면 분자 모양을 예측할 수 있다.")}
        ${fact("암모니아의 우산 뒤집기", "NH₃의 질소는 삼각뿔의 꼭대기와 반대편 사이를 1초에 약 240억 번 뒤집힌다(우산이 바람에 뒤집히듯). 이 진동을 이용해 처음으로 메이저(마이크로파 증폭기)를 만들었다.")}
        ${fact("물이 굽은 덕분에", "물이 직선형이었다면 무극성 분자였을 것이다. 굽은 모양 덕분에 극성이 커서 소금 같은 물질을 잘 녹이고, 끓는점도 높다.")}
        ${fact("에텐이 평면인 까닭", "C=C 2중 결합의 두 번째 결합(π 결합)은 축을 따라 돌 수 없게 막는다. 그래서 C₂H₄의 원자 6개는 모두 한 평면에 있다.")}
      </section>
      ${selCard}` },
  build: { name: "③ 분자 모양 만들기", unit: "s", build: buildB, update: updB, dur: 42, stages: ST_B, cam: CAM_B[0], onStage: (i) => applyB(i), bind: bindB,
    meter: () => { const m = NB.m; return ["분자 모양", m ? SHAPE[`${m.bp},${m.lp}`][0] : "—"]; },
    panel: () => `<section class="card"><h2>분자 모양 만들기</h2>
      <p>분자를 고르거나, 공유 전자쌍과 비공유 전자쌍의 수를 직접 바꿔 보자. 아래 <b>과제</b>를 누르면 그 과제의 분자가 나온다.</p>
      <div class="man" id="preB">${Object.entries(PRE).map(([k, p]) => `<button type="button" data-p="${k}">${p.f}</button>`).join("")}</div>
      <div class="man"><span style="min-width:96px">공유 전자쌍</span><button type="button" id="bpM">−</button><b id="bpN" style="min-width:20px;text-align:center"></b><button type="button" id="bpP">+</button></div>
      <div class="man"><span style="min-width:96px">비공유 전자쌍</span><button type="button" id="lpM">−</button><b id="lpN" style="min-width:20px;text-align:center"></b><button type="button" id="lpP">+</button></div>
      <div id="bOut"></div></section>
      <section class="card"><h3>루이스 구조</h3><canvas id="graph" class="gr" width="500" height="380"></canvas></section>
      ${stagesCard()}
      <section class="card"><h3>분자 모양 정리</h3><table class="cmp pt"><tr><th>전자쌍</th><th>비공유 0</th><th>비공유 1</th><th>비공유 2</th><th>비공유 3</th></tr>
        <tr><td>2</td><td>직선형 (CO₂)</td><td></td><td></td><td></td></tr>
        <tr><td>3</td><td>평면 삼각형 (BF₃)</td><td>굽은 형 (SO₂)</td><td></td><td></td></tr>
        <tr><td>4</td><td>정사면체 (CH₄)</td><td>삼각뿔 (NH₃)</td><td>굽은 형 (H₂O)</td><td></td></tr>
        <tr><td>5 심화</td><td>삼각쌍뿔 (PCl₅)</td><td>시소형 (SF₄)</td><td>T자형 (ClF₃)</td><td>직선형 (XeF₂)</td></tr>
        <tr><td>6 심화</td><td>정팔면체 (SF₆)</td><td>사각뿔 (BrF₅)</td><td>평면 사각형 (XeF₄)</td><td></td></tr></table>
        <p style="font-size:12.5px">고등학교 화학 Ⅰ은 전자쌍 4개까지 다룬다. 5개 이상은 심화 내용이다.</p></section>
      ${eqCard("이렇게 센다", [[H`\text{전자쌍 수} = \text{결합한 원자 수} + \text{비공유 전자쌍 수}`, "중심 원자 둘레에서 센다. 다중 결합도 1로 센다"], [H`\text{AX}_m\text{E}_n`, "A: 중심 원자, X: 결합한 원자 m개, E: 비공유 전자쌍 n개"]])}
      ${selCard}` },
  bondp: { name: "④ 결합의 극성", unit: "s", build: buildBond, update: updBond, dur: 40, stages: ST_P, cam: CAM_P[0], onStage: (i) => camTo(...CAM_P[i]), graph: graphBond,
    ui: (t, i) => hlRows("ptab", i, (s) => s),
    meter: () => { const i = stageIdx(TL.t), P = BMOL[i]; return ["전기 음성도 차", P ? Math.abs(ELM[P.b].en - ELM[P.a].en).toFixed(1) : "—"]; },
    panel: () => `<section class="card"><h2>결합의 극성</h2>
      <p>두 원자가 전자쌍을 나눌 때 <b>전기 음성도</b>가 큰 원자가 전자쌍을 더 세게 당긴다. 그러면 전자 구름이 한쪽으로 치우쳐 부분 전하 $\\delta^+$, $\\delta^-$가 생긴다. 구름의 색은 그 자리의 전하이다.</p>${lg([["#ff4d40", "(−) 전자가 많다"], ["#5cdc8a", "중성"], ["#4073ff", "(+) 전자가 모자라다"]])}</section>
      <section class="card"><h3>그래프</h3><canvas id="graph" class="gr" width="500" height="400"></canvas></section>
      ${stagesCard()}
      <section class="card"><h3>결합의 종류</h3><table class="cmp" id="ptab"><tr><th>물질</th><th>전기 음성도</th><th>차</th><th>결합</th></tr>
        <tr data-s="1"><td>H₂</td><td>2.1, 2.1</td><td>0</td><td>무극성 공유 결합</td></tr>
        <tr data-s="2"><td>HCl</td><td>2.1, 3.0</td><td>0.9</td><td>극성 공유 결합</td></tr>
        <tr data-s="3"><td>HF</td><td>2.1, 4.0</td><td>1.9</td><td>극성 공유 결합</td></tr>
        <tr data-s="4"><td>NaCl</td><td>0.9, 3.0</td><td>2.1</td><td>이온 결합</td></tr></table></section>
      ${eqCard("식", [[H`\Delta = |\chi_A - \chi_B|`, "전기 음성도 차가 클수록 결합의 극성이 크다 (χ: 전기 음성도)"], [H`\mu = q \times r`, "쌍극자 모멘트 = 부분 전하 × 두 전하 사이 거리 (단위 D)"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("폴링 (1932)", "폴링은 결합 에너지를 비교해 전기 음성도를 처음 수로 나타냈다. 화학 결합 연구로 1954년 노벨 화학상, 핵실험 반대 운동으로 1962년 노벨 평화상을 받았다.")}
        ${fact("화살표의 방향", "고등학교 화학에서는 결합 쌍극자를 (+)쪽에서 전기 음성도가 큰 (−)쪽으로 그린다(꼬리에 + 표시). 물리학에서는 반대로 (−)에서 (+)를 향하게 쓰기도 한다.")}
        ${fact("이온 결합과 공유 결합 사이", "이온 결합과 공유 결합은 딱 나뉘지 않는다. 전기 음성도 차가 클수록 이온 결합의 성격이 점점 커진다. HF처럼 차이가 커도 분자를 이루는 물질도 있다.")}
        ${fact("플루오린이 가장 크다", "플루오린은 원자 반지름이 작고 핵전하가 커서 공유 전자쌍을 가장 세게 당긴다. 산소(3.5), 질소·염소(3.0)가 뒤를 잇는다.")}
      </section>
      ${selCard}` },
  mpol: { name: "⑤ 분자의 극성", unit: "s", build: buildMpol, update: updMpol, dur: 50, stages: ST_M, cam: CAM_M[0], onStage: (i) => camTo(...CAM_M[i]), graph: graphMpol,
    ui: (t, i) => hlRows("mtab", i, (s) => s),
    meter: () => { const i = stageIdx(TL.t); if (i > 3) return ["분자", i === 4 ? "H₂O (극성)" : "H₂O · CCl₄"]; const s = NM.side; const P = MPAIR[i] || MPAIR[0], z = (o) => (o.sum > 0.05 ? "≠ 0" : "= 0"); return ["쌍극자의 합", `${P[0].f} ${z(s[0])} · ${P[1].f} ${z(s[1])}`]; },
    panel: () => `<section class="card"><h2>분자의 극성</h2>
      <p>분자 전체의 극성은 결합 쌍극자(화살표)를 모두 <b>벡터로 더해</b> 정한다. 합이 0이면 <b>무극성 분자</b>, 0이 아니면 <b>극성 분자</b>이다. 같은 극성 결합이 있어도 분자 모양에 따라 결과가 달라진다.</p>${lg([["#7fe7ff", "결합 쌍극자"], ["#ffd84a", "합(분자의 쌍극자)"], ["#b98cff", "비공유 전자쌍"]])}</section>
      <section class="card"><h3>그래프</h3><canvas id="graph" class="gr" width="500" height="400"></canvas></section>
      ${stagesCard()}
      <section class="card"><h3>극성 분자와 무극성 분자</h3><table class="cmp" id="mtab"><tr><th>무극성 분자</th><th>극성 분자</th><th>까닭</th></tr>
        <tr data-s="0"><td>CO₂ (직선형)</td><td>H₂O (굽은 형)</td><td>직선형이면 상쇄</td></tr>
        <tr data-s="1"><td>BF₃ (평면 삼각형)</td><td>NH₃ (삼각뿔)</td><td>평면 120°면 상쇄</td></tr>
        <tr data-s="2"><td>CCl₄ (정사면체)</td><td>CHCl₃</td><td>원자 하나가 다르면 대칭이 깨짐</td></tr>
        <tr data-s="3"><td>CH₄</td><td>CH₃Cl</td><td>〃</td></tr></table></section>
      <section class="card"><h3>성질의 차이</h3><table class="cmp"><tr><th></th><th>극성 분자</th><th>무극성 분자</th></tr>
        <tr data-s="4"><td>전기장 속</td><td>방향을 맞춘다</td><td>정렬하지 않는다</td></tr>
        <tr data-s="5"><td>대전체 근처 액체 줄기</td><td>휜다</td><td>거의 휘지 않는다</td></tr>
        <tr><td>끓는점(분자량 비슷)</td><td>높다</td><td>낮다</td></tr>
        <tr><td>잘 섞이는 용매</td><td>극성 용매(물)</td><td>무극성 용매(헥세인)</td></tr></table></section>
      <section class="card"><h3>관련된 사실</h3>
        ${fact("전자레인지", "전자레인지의 마이크로파(2.45 GHz)는 1초에 약 24억 5천만 번 진동하는 전기장이다. 극성인 물 분자가 이 방향을 따라 돌며 이웃 분자와 부딪혀 음식이 데워진다.")}
        ${fact("비누와 세제", "비누 분자는 한쪽은 극성(물과 친함), 다른 쪽은 긴 무극성 탄화수소(기름과 친함)이다. 기름때를 무극성 쪽이 감싸고 극성 쪽이 물을 향해 씻겨 나간다.")}
        ${fact("‘비슷한 것이 비슷한 것을 녹인다’", "극성 물질은 극성 용매에, 무극성 물질은 무극성 용매에 잘 녹는다. 설탕은 물에, 아이오딘은 헥세인에 잘 녹는다.")}
        ${fact("끓는점이 높은 까닭", "극성 분자 사이에는 δ+와 δ−가 서로 끌어당기는 힘(쌍극자–쌍극자 힘)이 더 작용한다. 분자를 떼어 내려면 에너지가 더 필요해 끓는점이 높다.")}
        ${fact("이 탭의 물줄기 실험", "실제로는 대전된 막대가 물줄기의 극성 분자를 정렬시키고 표면 전하를 끌어당기는 효과가 함께 작용한다. 무극성 액체는 효과가 훨씬 작다.")}
      </section>
      ${selCard}` },
};
