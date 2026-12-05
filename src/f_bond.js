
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
