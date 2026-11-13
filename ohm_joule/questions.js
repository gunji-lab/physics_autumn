(() => {
  "use strict";

  const clean = n => Number.isInteger(n) ? String(n) : String(Number(n.toFixed(4)));
  const mc = (id, topic, prompt, correct, wrong, explanation) => {
    const pos = (Number(id.match(/\d+$/)?.[0] || 0) - 1) % 4;
    const distractors = [];
    const add = value => { if (value !== correct && !distractors.includes(value)) distractors.push(value); };
    wrong.forEach(add);
    const numeric = correct.match(/^(-?[0-9.]+) (.+)$/);
    if (numeric) {
      const value = Number(numeric[1]), unit = numeric[2];
      [value*2, value/2, value*10, value+1, value+10].forEach(candidate => add(`${clean(candidate)} ${unit}`));
    }
    const choices = distractors.slice(0, 3);
    choices.splice(pos, 0, correct);
    return {id, topic, prompt, choices, answer: pos, explanation};
  };
  const levels = {};

  // Level 1: ジュール熱。3つの式を混ぜ、与えられた量から適切な式を選ぶ。
  const jouleIrt = [
    [2,3,5],[1,6,10],[0.5,8,12],[3,2,4],[1.5,4,6],
    [0.2,50,20],[4,1.5,3],[0.8,10,15],[2.5,4,2],[0.4,25,8]
  ];
  const jouleIvt = [
    [2,6,5],[1,12,10],[0.5,8,20],[3,4,6],[1.5,10,8],
    [0.2,15,30],[4,3,2],[0.8,20,15],[2.5,6,4],[0.4,25,12]
  ];
  const jouleVrt = [
    [12,6,5],[6,3,10],[10,5,8],[9,3,4],[8,4,6],
    [15,5,2],[20,10,3],[4,8,12],[24,12,5],[5,10,20]
  ];
  levels.level1 = [
    ...jouleIrt.map(([i,r,t],n) => {
      const q=i*i*r*t, id=`jh1-${String(n+1).padStart(2,"0")}`;
      return mc(id,"Q = I²Rt",`抵抗 ${clean(r)} Ω に電流 ${clean(i)} A を ${clean(t)} s 間流した。発生するジュール熱 Q は？`,`${clean(q)} J`,[`${clean(i*r*t)} J`,`${clean(i*i*r)} J`,`${clean(i*i*t)} J`],`Q = I²Rt = ${clean(i)}² × ${clean(r)} × ${clean(t)} = ${clean(q)} J。`);
    }),
    ...jouleIvt.map(([i,v,t],n) => {
      const q=i*v*t, id=`jh1-${String(n+11).padStart(2,"0")}`;
      return mc(id,"Q = IVt",`電圧 ${clean(v)} V、電流 ${clean(i)} A の器具を ${clean(t)} s 間使用した。発生するジュール熱 Q は？`,`${clean(q)} J`,[`${clean(i*v)} J`,`${clean(v*t)} J`,`${clean((i+v)*t)} J`],`Q = IVt = ${clean(i)} × ${clean(v)} × ${clean(t)} = ${clean(q)} J。`);
    }),
    ...jouleVrt.map(([v,r,t],n) => {
      const q=v*v/r*t, id=`jh1-${String(n+21).padStart(2,"0")}`;
      return mc(id,"Q = V²t/R",`抵抗 ${clean(r)} Ω に電圧 ${clean(v)} V を ${clean(t)} s 間加えた。発生するジュール熱 Q は？`,`${clean(q)} J`,[`${clean(v/r*t)} J`,`${clean(v*v/r)} J`,`${clean(v*v*r*t)} J`],`Q = V²t/R = ${clean(v)}² × ${clean(t)} ÷ ${clean(r)} = ${clean(q)} J。`);
    })
  ];

  // Level 2: 電力。P = IV、I²R、V²/Rを混ぜる。
  const powerIv = [[2,6],[1,12],[0.5,8],[3,4],[1.5,10],[0.2,15],[4,3],[0.8,20],[2.5,6],[0.4,25]];
  const powerIr = [[2,3],[1,6],[0.5,8],[3,2],[1.5,4],[0.2,50],[4,1.5],[0.8,10],[2.5,4],[0.4,25]];
  const powerVr = [[12,6],[6,3],[10,5],[9,3],[8,4],[15,5],[20,10],[4,8],[24,12],[5,10]];
  levels.level2 = [
    ...powerIv.map(([i,v],n) => {
      const p=i*v, id=`pw2-${String(n+1).padStart(2,"0")}`;
      return mc(id,"P = IV",`電圧 ${clean(v)} V、電流 ${clean(i)} A の器具の電力 P は？`,`${clean(p)} W`,[`${clean(v/i)} W`,`${clean(i+v)} W`,`${clean(p*2)} W`],`P = IV = ${clean(i)} × ${clean(v)} = ${clean(p)} W。`);
    }),
    ...powerIr.map(([i,r],n) => {
      const p=i*i*r, id=`pw2-${String(n+11).padStart(2,"0")}`;
      return mc(id,"P = I²R",`抵抗 ${clean(r)} Ω に電流 ${clean(i)} A が流れている。電力 P は？`,`${clean(p)} W`,[`${clean(i*r)} W`,`${clean(i*i/r)} W`,`${clean((i+r)*i)} W`],`P = I²R = ${clean(i)}² × ${clean(r)} = ${clean(p)} W。`);
    }),
    ...powerVr.map(([v,r],n) => {
      const p=v*v/r, id=`pw2-${String(n+21).padStart(2,"0")}`;
      return mc(id,"P = V²/R",`抵抗 ${clean(r)} Ω に電圧 ${clean(v)} V を加えた。電力 P は？`,`${clean(p)} W`,[`${clean(v/r)} W`,`${clean(v*r)} W`,`${clean(v*v*r)} W`],`P = V²/R = ${clean(v)}² ÷ ${clean(r)} = ${clean(p)} W。`);
    })
  ];

  // Level 3: 電力量。時間は秒、答えはJに統一する。
  const energyCases = [
    [100,30],[60,120],[1500,20],[800,45],[40,300],
    [20,15],[50,10],[120,5],[200,12],[75,8],
    [24,25],[300,6],[10,90],[500,4],[250,20],
    [36,50],[90,40],[600,3],[150,16],[1000,2]
  ];
  levels.level3 = energyCases.map(([p,t],n) => {
    const e=p*t, id=`en3-${String(n+1).padStart(2,"0")}`;
    return mc(id,"E = Pt",`消費電力 ${clean(p)} W の器具を ${clean(t)} s 間使用した。使用した電力量 E は？`,`${clean(e)} J`,[`${clean(p/t)} J`,`${clean(p+t)} J`,`${clean(e/10)} J`],`E = Pt = ${clean(p)} × ${clean(t)} = ${clean(e)} J。`);
  });

  // Level 4: Wh・kWhとJ。電力量の計算と単位変換を扱う。
  const whCases = [[100,2],[600,0.5],[1200,3],[50,4],[1500,2]];
  const kwhCases = [[1000,2],[500,3],[1200,2.5],[2000,0.5],[750,4]];
  const whToJ = [1,2,0.5,10,25];
  const jToWh = [3600,7200,1800,36000,90000];
  const kwhToJ = [1,0.5,2,1.5,3];
  const jToKwh = [3600000,1800000,7200000,5400000,10800000];
  levels.level4 = [
    ...whCases.map(([p,h],n) => {
      const e=p*h, id=`wh4-${String(n+1).padStart(2,"0")}`;
      return mc(id,"Wh",`消費電力 ${clean(p)} W の器具を ${clean(h)} 時間使用した。電力量は？`,`${clean(e)} Wh`,[`${clean(e/1000)} Wh`,`${clean(p/h)} Wh`,`${clean(e*3600)} Wh`],`電力量 = 電力 × 時間 = ${clean(p)} × ${clean(h)} = ${clean(e)} Wh。`);
    }),
    ...kwhCases.map(([p,h],n) => {
      const e=p*h/1000, id=`wh4-${String(n+6).padStart(2,"0")}`;
      return mc(id,"kWh",`消費電力 ${clean(p)} W の器具を ${clean(h)} 時間使用した。電力量は？`,`${clean(e)} kWh`,[`${clean(p*h)} kWh`,`${clean(p/h/1000)} kWh`,`${clean(p*h/3600)} kWh`],`${clean(p)} W = ${clean(p/1000)} kW。電力量 = ${clean(p/1000)} × ${clean(h)} = ${clean(e)} kWh。`);
    }),
    ...whToJ.map((wh,n) => {
      const j=wh*3600, id=`wh4-${String(n+11).padStart(2,"0")}`;
      return mc(id,"Wh → J",`${clean(wh)} Wh は何 J か。ただし、1 Wh = 3600 J とする。`,`${clean(j)} J`,[`${clean(wh*1000)} J`,`${clean(wh*360)} J`,`${clean(wh/3600)} J`],`${clean(wh)} × 3600 = ${clean(j)} J。`);
    }),
    ...jToWh.map((j,n) => {
      const wh=j/3600, id=`wh4-${String(n+16).padStart(2,"0")}`;
      return mc(id,"J → Wh",`${clean(j)} J は何 Wh か。ただし、1 Wh = 3600 J とする。`,`${clean(wh)} Wh`,[`${clean(j/1000)} Wh`,`${clean(j/360)} Wh`,`${clean(j*3600)} Wh`],`${clean(j)} ÷ 3600 = ${clean(wh)} Wh。`);
    }),
    ...kwhToJ.map((kwh,n) => {
      const j=kwh*3600000, id=`wh4-${String(n+21).padStart(2,"0")}`;
      return mc(id,"kWh → J",`${clean(kwh)} kWh は何 J か。ただし、1 kWh = 3.6 × 10⁶ J とする。`,`${clean(j)} J`,[`${clean(kwh*1000)} J`,`${clean(kwh*3600)} J`,`${clean(kwh*360000)} J`],`${clean(kwh)} × 3.6 × 10⁶ = ${clean(j)} J。`);
    }),
    ...jToKwh.map((j,n) => {
      const kwh=j/3600000, id=`wh4-${String(n+26).padStart(2,"0")}`;
      return mc(id,"J → kWh",`${clean(j)} J は何 kWh か。ただし、1 kWh = 3.6 × 10⁶ J とする。`,`${clean(kwh)} kWh`,[`${clean(j/1000)} kWh`,`${clean(j/3600)} kWh`,`${clean(j/360000)} kWh`],`${clean(j)} ÷ 3.6 × 10⁶ = ${clean(kwh)} kWh。`);
    })
  ];

  const titles = ["ジュール熱","電力","電力量","Wh・kWhとJの変換"];
  window.OHM_JOULE_LEVELS = {};
  for (let i=1; i<=4; i++) {
    window.OHM_JOULE_LEVELS[`level${i}`] = {
      title: `${titles[i-1]} · Level ${i}`,
      stage: `電磁気/第5回/ジュール熱・電力・電力量/Level ${i}`,
      questions: levels[`level${i}`]
    };
  }
})();
