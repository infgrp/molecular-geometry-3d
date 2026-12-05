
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
