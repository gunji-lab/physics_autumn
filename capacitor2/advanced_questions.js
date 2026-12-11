(()=>{
  "use strict";
  const clean=value=>Number.isInteger(value)?String(value):String(Number(value.toFixed(1)));
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  const ratio=(a,b)=>{const scale=10,d=gcd(Math.round(a*scale),Math.round(b*scale));return `${Math.round(a*scale)/d}:${Math.round(b*scale)/d}`;};
  const mc=(id,topic,prompt,correct,wrong,explanation,extra={})=>{
    const pool=[];wrong.forEach(value=>{if(value!==correct&&!pool.includes(value))pool.push(value);});
    const single=correct.match(/^([\d.]+) (μF|μC|V)$/),fillers=single
      ?[1.5,2,2.5,3].map(factor=>`${clean(Number(single[1])*factor)} ${single[2]}`)
      :["1:1","2:1","1:2","求められない"];
    fillers.forEach(value=>{if(pool.length<3&&value!==correct&&!pool.includes(value))pool.push(value);});
    const position=(Number(id.match(/\d+$/)?.[0]||0)-1)%4,choices=pool.slice(0,3);choices.splice(position,0,correct);
    return {id,topic,prompt,choices,answer:position,explanation,...extra};
  };
  const level3=[];
  [[2,6],[3,9],[4,8],[5,15],[6,12],[8,24],[10,25],[12,18]].forEach(([c1,c2],index)=>{
    const correct=ratio(c1,c2),extra={visual:"capacitor-parallel",capacitors:[c1,c2]};
    level3.push(mc(`cap2-3-${String(index+1).padStart(2,"0")}`,"並列接続：電荷の比",`C₁=${c1} μF、C₂=${c2} μF のコンデンサーを並列に接続した。蓄えられる電荷の比 Q₁:Q₂ はどれか。`,correct,[ratio(c2,c1),"1:1",ratio(c1*c1,c2*c2)],`並列接続では V₁=V₂。Q=CV より Q₁:Q₂=C₁:C₂=${correct}。`,extra));
  });
  [[2,6],[3,9],[4,8],[5,15],[6,12],[8,24],[10,25],[12,18]].forEach(([c1,c2],index)=>{
    const correct=ratio(c2,c1),extra={visual:"capacitor-series",capacitors:[c1,c2]};
    level3.push(mc(`cap2-3-${String(index+9).padStart(2,"0")}`,"直列接続：電圧の比",`C₁=${c1} μF、C₂=${c2} μF のコンデンサーを直列に接続した。加わる電圧の比 V₁:V₂ はどれか。`,correct,[ratio(c1,c2),"1:1",ratio(c2*c2,c1*c1)],`直列接続では Q₁=Q₂。V=Q/C より電圧は容量の逆比となり、V₁:V₂=C₂:C₁=${correct}。`,extra));
  });
  [[2,4,12],[3,6,10],[2,6,8],[4,8,5],[3,9,4],[5,10,6],[6,12,3]].forEach(([c1,c2,v],index)=>{
    const q1=c1*v,q2=c2*v,correct=`Q₁=${clean(q1)} μC、Q₂=${clean(q2)} μC`,extra={visual:"capacitor-parallel",capacitors:[c1,c2]};
    level3.push(mc(`cap2-3-${String(index+17).padStart(2,"0")}`,"並列接続：電荷を求める",`C₁=${c1} μF、C₂=${c2} μF を並列に接続し、${v} V を加えた。Q₁、Q₂ はそれぞれ何 μC か。`,correct,[`Q₁=${clean(q2)} μC、Q₂=${clean(q1)} μC`,`Q₁=${clean(q1+q2)} μC、Q₂=${clean(q1+q2)} μC`,`Q₁=${clean(q1/2)} μC、Q₂=${clean(q2/2)} μC`],`並列接続では両方に ${v} V が加わる。Q₁=C₁V=${c1}×${v}=${clean(q1)} μC、Q₂=C₂V=${c2}×${v}=${clean(q2)} μC。`,extra));
  });
  [[2,4,12],[3,6,12],[2,6,16],[4,8,18],[3,9,16],[5,10,15],[6,12,18]].forEach(([c1,c2,totalV],index)=>{
    const v1=totalV*c2/(c1+c2),v2=totalV*c1/(c1+c2),correct=`V₁=${clean(v1)} V、V₂=${clean(v2)} V`,extra={visual:"capacitor-series",capacitors:[c1,c2]};
    level3.push(mc(`cap2-3-${String(index+24).padStart(2,"0")}`,"直列接続：電圧を求める",`C₁=${c1} μF、C₂=${c2} μF を直列に接続し、全体に ${totalV} V を加えた。V₁、V₂ はそれぞれ何 V か。`,correct,[`V₁=${clean(v2)} V、V₂=${clean(v1)} V`,`V₁=${clean(totalV/2)} V、V₂=${clean(totalV/2)} V`,`V₁=${clean(totalV)} V、V₂=${clean(totalV)} V`],`直列接続では電荷が等しく、V₁:V₂=C₂:C₁=${ratio(c2,c1)}。合計が ${totalV} V なので、V₁=${clean(v1)} V、V₂=${clean(v2)} V。`,extra));
  });

  const mixedCases=[
    [2,4,3,12],[1,2,3,12],[3,3,3,12],[2,6,8,16],[4,8,6,18],
    [3,9,4,16],[5,10,15,20],[4,6,10,12],[6,12,6,18],[8,16,12,18]
  ];
  const level4Sets=mixedCases.map(([c1,c2,c3,totalV],setIndex)=>{
    const c12=c1+c2,ceq=c12*c3/(c12+c3),q=ceq*totalV,v3=q/c3,v12=q/c12,q1=c1*v12,q2=c2*v12,base=`cap2-4-${String(setIndex+1).padStart(2,"0")}`,group=`複合回路 ${setIndex+1}`,extra={visual:"capacitor-mixed",capacitors:[c1,c2,c3],voltage:totalV};
    return [
      mc(`${base}-1`,group,`並列部分 C₁=${c1} μF、C₂=${c2} μF の合成容量 C₁₂ は？`,`${clean(c12)} μF`,[`${clean(c1*c2/(c1+c2))} μF`,`${clean(Math.abs(c2-c1))} μF`,`${clean(c1*c2)} μF`],`並列なので C₁₂=C₁+C₂=${c1}+${c2}=${clean(c12)} μF。`,extra),
      mc(`${base}-2`,group,`C₁₂=${clean(c12)} μF と C₃=${c3} μF は直列である。回路全体の合成容量は？`,`${clean(ceq)} μF`,[`${clean(c12+c3)} μF`,`${clean(Math.abs(c12-c3))} μF`,`${clean(c12*c3)} μF`],`直列なので C=C₁₂C₃/(C₁₂+C₃)=${clean(c12)}×${c3}/(${clean(c12)}+${c3})=${clean(ceq)} μF。`,extra),
      mc(`${base}-3`,group,`回路全体に ${totalV} V を加えた。直列部分に蓄えられる電荷 Q は？`,`${clean(q)} μC`,[`${clean(c12*totalV)} μC`,`${clean(c3*totalV)} μC`,`${clean(q/2)} μC`],`Q=CV=${clean(ceq)}×${totalV}=${clean(q)} μC。直列部分では同じ大きさの電荷が蓄えられる。`,extra),
      mc(`${base}-4`,group,`C₃に加わる電圧 V₃ は？`,`${clean(v3)} V`,[`${clean(v12)} V`,`${clean(totalV)} V`,`${clean(totalV/2)} V`],`V₃=Q/C₃=${clean(q)}/${c3}=${clean(v3)} V。`,extra),
      mc(`${base}-5`,group,`並列部分 C₁・C₂に加わる電圧 V₁₂ は？`,`${clean(v12)} V`,[`${clean(v3)} V`,`${clean(totalV)} V`,`${clean(totalV/2)} V`],`V₁₂=Q/C₁₂=${clean(q)}/${clean(c12)}=${clean(v12)} V。V₁₂+V₃=${clean(totalV)} V。`,extra),
      mc(`${base}-6`,group,`C₁、C₂に蓄えられる電荷 Q₁、Q₂ の正しい組合せは？`,`Q₁=${clean(q1)} μC、Q₂=${clean(q2)} μC`,[`Q₁=${clean(q2)} μC、Q₂=${clean(q1)} μC`,`Q₁=${clean(q)} μC、Q₂=${clean(q)} μC`,`Q₁=${clean(q1+q2)} μC、Q₂=${clean(q1+q2)} μC`],`並列部分の電圧はどちらも ${clean(v12)} V。Q₁=C₁V=${c1}×${clean(v12)}=${clean(q1)} μC、Q₂=${c2}×${clean(v12)}=${clean(q2)} μC。Q₁+Q₂=${clean(q)} μC。`,extra)
    ];
  });
  window.CAPACITOR2_ADVANCED={level3:{stage:"電磁気/第10回/コンデンサー②/Level 3",questions:level3},level4:{stage:"電磁気/第10回/コンデンサー②/Level 4",questionSets:level4Sets}};
})();
