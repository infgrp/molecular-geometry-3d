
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
