(() => {
  "use strict";
  const sup=n=>String(n).replace(/-/g,"⁻").replace(/0/g,"⁰").replace(/1/g,"¹").replace(/2/g,"²").replace(/3/g,"³").replace(/4/g,"⁴").replace(/5/g,"⁵").replace(/6/g,"⁶").replace(/7/g,"⁷").replace(/8/g,"⁸").replace(/9/g,"⁹");
  const sci=(value,sig=3)=>{const exp=Math.floor(Math.log10(Math.abs(value))),mant=value/10**exp;let text=mant.toPrecision(sig).replace(/\.0+$|(?<=\.[0-9]*)0+$/g,"");return `${text}×10${sup(exp)}`;};
  const clean=n=>Number.isInteger(n)?String(n):String(Number(n.toPrecision(3)));
  const mc=(id,topic,prompt,correct,wrong,explanation)=>{const pool=[];wrong.forEach(v=>{if(v!==correct&&!pool.includes(v))pool.push(v);});const pos=(Number(id.match(/\d+$/)?.[0]||0)-1)%4,choices=pool.slice(0,3);choices.splice(pos,0,correct);return{id,topic,prompt,choices,answer:pos,explanation};};
  const powerChoices=(value,unit)=>[`${sci(value/10)} ${unit}`,`${sci(value*10)} ${unit}`,`${sci(value*100)} ${unit}`];

  const chargeCases=[
    ["2.0 μF",2e-6,20],["3.0 μF",3e-6,40],["5.0 μF",5e-6,12],["6.0 μF",6e-6,15],["8.0 μF",8e-6,25],
    ["0.50 μF",.5e-6,30],["1.5 μF",1.5e-6,60],["2.5 μF",2.5e-6,80],["4.0 μF",4e-6,50],["10 μF",10e-6,9],
    ["20 nF",20e-9,50],["30 nF",30e-9,20],["75 nF",75e-9,40],["100 nF",100e-9,12],["250 nF",250e-9,8],
    ["40 pF",40e-12,25],["50 pF",50e-12,60],["80 pF",80e-12,15],["120 pF",120e-12,30],["500 pF",500e-12,6],
    ["12 μF",12e-6,5],["25 nF",25e-9,24],["300 pF",300e-12,20],["0.80 μF",.8e-6,75]
  ];
  const capacitanceCases=[
    ["1.2×10⁻⁴ C",1.2e-4,40],["3.0×10⁻⁴ C",3e-4,100],["9.0×10⁻⁵ C",9e-5,30],["2.4×10⁻⁵ C",2.4e-5,12],["7.5×10⁻⁶ C",7.5e-6,25],
    ["6.0×10⁻⁷ C",6e-7,20],["1.8×10⁻⁶ C",1.8e-6,60],["4.0×10⁻⁸ C",4e-8,10],["2.5×10⁻⁹ C",2.5e-9,50],["9.0×10⁻¹⁰ C",9e-10,30],
    ["4.8×10⁻⁷ C",4.8e-7,12],["7.2×10⁻⁹ C",7.2e-9,24]
  ];
  const voltageCases=[
    ["2.0 μF",2e-6,"6.0×10⁻⁵ C",6e-5],["4.0 μF",4e-6,"2.0×10⁻⁴ C",2e-4],["5.0 μF",5e-6,"6.0×10⁻⁵ C",6e-5],["1.5 μF",1.5e-6,"9.0×10⁻⁵ C",9e-5],["8.0 μF",8e-6,"2.0×10⁻⁴ C",2e-4],
    ["20 nF",20e-9,"8.0×10⁻⁷ C",8e-7],["50 nF",50e-9,"1.5×10⁻⁶ C",1.5e-6],["100 nF",100e-9,"1.2×10⁻⁶ C",1.2e-6],["40 pF",40e-12,"1.0×10⁻⁹ C",1e-9],["200 pF",200e-12,"6.0×10⁻⁹ C",6e-9],
    ["3.0 μF",3e-6,"2.4×10⁻⁴ C",2.4e-4],["6.0 μF",6e-6,"9.0×10⁻⁵ C",9e-5],["12 μF",12e-6,"7.2×10⁻⁴ C",7.2e-4],
    ["25 nF",25e-9,"5.0×10⁻⁷ C",5e-7],["80 nF",80e-9,"4.0×10⁻⁶ C",4e-6],["500 pF",500e-12,"6.0×10⁻⁹ C",6e-9]
  ];
  const level1=[];
  chargeCases.forEach(([cText,c,v],n)=>{const q=c*v,id=`cap1-${String(n+1).padStart(2,"0")}`;level1.push(mc(id,"Qを求める",`電気容量 ${cText} のコンデンサーに ${v} V の電圧を加えた。蓄えられる電荷 Q は？`,`${sci(q)} C`,powerChoices(q,"C"),`Q = CV = ${sci(c)}×${v} = ${sci(q)} C。`));});
  capacitanceCases.slice(0,8).forEach(([qText,q,v],n)=>{const c=q/v,id=`cap1-${String(n+25).padStart(2,"0")}`;level1.push(mc(id,"Cを求める",`${v} V を加えたコンデンサーに ${qText} の電荷が蓄えられた。電気容量 C は？`,`${sci(c)} F`,powerChoices(c,"F"),`C = Q/V = ${qText.replace(" C","")} ÷ ${v} = ${sci(c)} F。`));});
  voltageCases.slice(0,8).forEach(([cText,c,qText,q],n)=>{const v=q/c,id=`cap1-${String(n+33).padStart(2,"0")}`;level1.push(mc(id,"Vを求める",`電気容量 ${cText} のコンデンサーに ${qText} の電荷が蓄えられている。電圧 V は？`,`${clean(v)} V`,[`${clean(v/10)} V`,`${clean(v*10)} V`,`${clean(c/q)} V`],`V = Q/C = ${sci(q)} ÷ ${sci(c)} = ${clean(v)} V。`));});

  const level2=[];
  const ratioCases=[[2,.5,1],[3,1,1],[1,.25,1],[.5,2,1],[4,2,1],[1,4,1],[2,4,1],[.25,.5,1],[5,1,1],[1,.2,1],[2,.5,3],[3,1,2]];
  ratioCases.forEach(([s,d,er],n)=>{const factor=s/d*er,id=`cap2-${String(n+1).padStart(2,"0")}`;const prompt=er===1?`平行板コンデンサーの極板面積を ${clean(s)} 倍、極板間隔を ${clean(d)} 倍にした。電気容量ははじめの何倍か。`:`平行板コンデンサーの極板面積を ${clean(s)} 倍、極板間隔を ${clean(d)} 倍にし、比誘電率 ${clean(er)} の誘電体で満たした。電気容量ははじめの何倍か。`;const candidates=[factor*2,factor/2,factor*4,factor/4,factor+1,s/d,er].filter(x=>x>0);level2.push(mc(id,er===1?"面積と間隔":"比誘電率を含む倍率",prompt,`${clean(factor)}倍`,candidates.map(x=>`${clean(x)}倍`),`C = εS/d より、倍率は ${clean(er)}×${clean(s)}÷${clean(d)} = ${clean(factor)}倍。`));});
  const numericCases=[
    [8.85e-12,1,1e-2,1e-3],[8.85e-12,1,2e-2,2e-3],[8.85e-12,1,5e-3,1e-3],[8.85e-12,1,4e-4,2e-3],[8.85e-12,1,9e-4,3e-3],
    [8.85e-12,2,1e-2,1e-3],[8.85e-12,3,2e-2,1e-3],[8.85e-12,4,5e-3,2e-3],[8.85e-12,5,4e-4,1e-3],[8.85e-12,6,9e-4,3e-3],
    [8.9e-12,7,1e-2,2e-3],[8.9e-12,8,1e-2,1e-3],[8.9e-12,2.5,2e-2,2e-3],[8.9e-12,4,3e-3,1.5e-3],[8.9e-12,5,5e-4,2.5e-3],
    [8.85e-12,10,1.5e-2,3e-3],[8.85e-12,12,2.5e-3,5e-4],[8.85e-12,2,6e-4,1.5e-3],[8.85e-12,3,8e-4,2e-3],[8.85e-12,4,1.2e-3,4e-3]
  ];
  numericCases.slice(0,12).forEach(([eps,er,s,d],n)=>{const c=eps*er*s/d,id=`cap2-${String(n+13).padStart(2,"0")}`;level2.push(mc(id,"Cを求める",`極板面積 ${sci(s)} m²、極板間隔 ${sci(d)} m、比誘電率 ${clean(er)} の平行板コンデンサーがある。真空の誘電率を ${sci(eps)} F/m とすると、電気容量 C は？`,`${sci(c)} F`,powerChoices(c,"F"),`C = ε₀εᵣS/d = ${sci(eps)}×${clean(er)}×${sci(s)}÷${sci(d)} = ${sci(c)} F。`));});
  numericCases.slice(0,8).forEach(([eps,er,s,d],n)=>{const c=eps*er*s/d,id=`cap2-${String(n+25).padStart(2,"0")}`;level2.push(mc(id,"Sを求める",`電気容量 ${sci(c)} F、極板間隔 ${sci(d)} m、比誘電率 ${clean(er)} の平行板コンデンサーがある。真空の誘電率を ${sci(eps)} F/m とすると、極板面積 S は？`,`${sci(s)} m²`,powerChoices(s,"m²"),`S = Cd/(ε₀εᵣ) = ${sci(c)}×${sci(d)}÷(${sci(eps)}×${clean(er)}) = ${sci(s)} m²。`));});
  numericCases.slice(8,16).forEach(([eps,er,s,d],n)=>{const c=eps*er*s/d,id=`cap2-${String(n+33).padStart(2,"0")}`;level2.push(mc(id,"dを求める",`電気容量 ${sci(c)} F、極板面積 ${sci(s)} m²、比誘電率 ${clean(er)} の平行板コンデンサーがある。真空の誘電率を ${sci(eps)} F/m とすると、極板間隔 d は？`,`${sci(d)} m`,powerChoices(d,"m"),`d = ε₀εᵣS/C = ${sci(eps)}×${clean(er)}×${sci(s)}÷${sci(c)} = ${sci(d)} m。`));});
  window.CAPACITOR_LEVELS={level1:{stage:"電磁気/第9回/コンデンサー/Level 1",questions:level1},level2:{stage:"電磁気/第9回/コンデンサー/Level 2",questions:level2}};
})();
