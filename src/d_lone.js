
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
