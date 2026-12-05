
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
