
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
const CAM_E = [[v3(0, 0, 0), 13, -Math.PI / 2 - 0.25, 1.3], [v3(0, 0, 0), 13, -Math.PI / 2 - 0.2, 1.25], [v3(0, 0, 0), 13.5, -Math.PI / 2 - 0.35, 1.2], [v3(0, 0, 0), 14, -Math.PI / 2 - 0.35, 1.15], [v3(0, 0, 0), 14, -Math.PI / 2 - 0.45, 1.15], [v3(0, -0.5, 0), 34, -Math.PI / 2, 1.3]];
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
  tag("풍선을 한 점에 묶으면 저절로 멀리 퍼진다", win(1, 8, () => v3(0, -4.9, 0)), "hot");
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
  NE.cnt.el.textContent = st < NSTEP ? "서로 밀어내는 중…" : `${GEO[si].name} — ${GEO[si].ang}`;
}
function graphRepel(t, i) {
  const cv = $("graph"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, Hh = cv.height, F = "'Noto Sans KR', sans-serif"; g.clearRect(0, 0, W, Hh);
  const L = 70, R = W - 18, T = 70, Bm = Hh - 64;
  if (i >= 5) {
    const A = axes(g, W, Hh, L, R, T, Bm, 0, 5, 0, 190, [], [[0, "0°"], [90, "90°"], [180, "180°"]], null, null);
    const v = [[180], [120], [109.5], [90, 120], [90]];
    GEO.forEach((ge, k) => { v[k].forEach((a, j) => { const w = v[k].length > 1 ? 22 : 44, x = A.X(k + 0.5) - (v[k].length > 1 ? 24 - j * 26 : 22); g.fillStyle = BCOL[k]; g.fillRect(x, A.Y(a), w, A.Y(0) - A.Y(a)); g.fillStyle = "#dfe8f5"; g.font = `14px ${F}`; g.textAlign = "center"; g.fillText(a + "°", x + w / 2, A.Y(a) - 8); });
      g.fillStyle = "#a9b9cc"; g.font = `15px ${F}`; g.textAlign = "center"; g.fillText(ge.name, A.X(k + 0.5), Bm + 26); g.fillText(ge.n + "개", A.X(k + 0.5), Bm + 46); });
    g.textAlign = "left"; g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("전자쌍의 수와 사이각", 14, 28); return;
  }
  const N = GEO[i].n, Rx = RELAX[N], target = [180, 120, 109.47, 90, 90][i];
  const A = axes(g, W, Hh, L, R, T, Bm, 0, NSTEP, 0, 190, [[0, "0"], [150, "150"], [300, "300"]], [[0, "0°"], [60, "60°"], [120, "120°"], [180, "180°"]], "밀어낸 횟수", null);
  g.setLineDash([8, 6]); g.strokeStyle = "#ffe066"; g.lineWidth = 2; g.beginPath(); g.moveTo(L, A.Y(target)); g.lineTo(R, A.Y(target)); g.stroke(); g.setLineDash([]);
  const st = NE.st ?? 0; g.strokeStyle = "#7fe7ff"; g.lineWidth = 4; g.beginPath(); for (let s = 0; s <= st; s++) { const x = A.X(s), y = A.Y(Rx.minA[s]); s ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.fillStyle = "#fff"; g.beginPath(); g.arc(A.X(st), A.Y(Rx.minA[st]), 6, 0, 2 * Math.PI); g.fill();
  g.font = `19px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("가장 가까운 두 전자쌍 사이의 각", 14, 28);
  g.font = `15px ${F}`; g.fillStyle = "#7fe7ff"; g.fillText("━ 지금 " + Rx.minA[st].toFixed(1) + "°", 14, 52); g.fillStyle = "#ffe066"; g.fillText(`┅ 다 퍼졌을 때 ${target === 109.47 ? "109.5" : target}°`, 170, 52);
}
