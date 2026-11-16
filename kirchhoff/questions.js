(() => {
  "use strict";
  const clean=n=>Number.isInteger(n)?String(n):String(Number(n.toFixed(1)));
  const mc=(id,topic,prompt,answer,wrong,explanation,extra={})=>{
    const correct=`${clean(answer)} A`,pool=[];
    for(const n of wrong){const value=`${clean(n)} A`;if(value!==correct&&!pool.includes(value))pool.push(value);}
    for(const n of [answer*2,answer/2,answer+1,Math.abs(answer-1)]){const value=`${clean(n)} A`;if(pool.length>=3)break;if(value!==correct&&!pool.includes(value))pool.push(value);}
    const pos=(Number(id.match(/\d+$/)?.[0]||0)-1)%4,choices=pool.slice(0,3);choices.splice(pos,0,correct);
    return {id,topic,prompt,choices,answer:pos,explanation,...extra};
  };

  const junctionCases=[
    {b:{left:["in",5],top:["out",2],right:["out","?"]},a:3},
    {b:{left:["in",4],top:["in",1.5],right:["out",2],bottom:["out","?"]},a:3.5},
    {b:{left:["in",6],top:["out",2],right:["out",3],bottom:["out","?"]},a:1},
    {b:{left:["in",8],right:["out","?"],bottom:["out",3]},a:5},
    {b:{left:["in","?"],top:["out",4],right:["out",3]},a:7},
    {b:{left:["in",7],top:["in",2],right:["out",5],bottom:["out","?"]},a:4},
    {b:{left:["in",10],top:["out",1],right:["out",4],bottom:["out","?"]},a:5},
    {b:{left:["in",3.5],top:["in",2.5],right:["out","?"],bottom:["out",1]},a:5},
    {b:{left:["in","?"],top:["out",1.5],right:["out",2.5],bottom:["out",2]},a:6},
    {b:{left:["in",12],top:["out",3],right:["out","?"],bottom:["out",4]},a:5},
    {b:{left:["in",4],top:["in",3],right:["out",2],bottom:["out","?"]},a:5},
    {b:{left:["in",9],top:["out","?"],right:["out",4]},a:5},
    {b:{left:["in",2.5],top:["in",1.5],right:["out",1],bottom:["out","?"]},a:3},
    {b:{left:["in","?"],top:["in",2],right:["out",6],bottom:["out",1]},a:5},
    {b:{left:["in",15],top:["out",4],right:["out",6],bottom:["out","?"]},a:5},
    {b:{left:["in",5.5],top:["in",0.5],right:["out","?"],bottom:["out",2]},a:4},
    {b:{left:["in",8],top:["out",2.5],right:["out",1.5],bottom:["out","?"]},a:4},
    {b:{left:["in","?"],top:["out",2],right:["out",5],bottom:["out",3]},a:10},
    {b:{left:["in",6],top:["in",4],right:["out",3],bottom:["out","?"]},a:7},
    {b:{left:["in",11],top:["out",2],right:["out","?"],bottom:["out",3]},a:6}
  ];
  const level1=junctionCases.map((c,n)=>mc(
    `kh1-${String(n+1).padStart(2,"0")}`,
    "キルヒホッフの第1法則",
    "図の「I = ?」に流れる電流の大きさは？",
    c.a,[c.a+2,Math.abs(c.a-2),c.a*2],
    `分岐点では、流れ込む電流の和と流れ出る電流の和が等しくなります。したがって I = ${clean(c.a)} A。`,
    {visual:"kirchhoff-junction",branches:c.b}
  ));

  const loopCases=[
    {r:[3,6],e:[18]},{r:[2,4],e:[12]},{r:[1,2],e:[6,3]},{r:[1,3],e:[12,-4]},
    {r:[2,3],e:[15]},{r:[4,8],e:[24]},{r:[2,4],e:[18,-6]},{r:[3,5],e:[12,4]},
    {r:[2,6],e:[20,-4]},{r:[1,4],e:[10,5]},{r:[5,10],e:[30]},{r:[3,9],e:[18,6]},
    {r:[4,6],e:[24,-4]},{r:[2,5],e:[21]},{r:[1,5],e:[14,-2]},{r:[3,7],e:[25,-5]},
    {r:[2,8],e:[30]},{r:[4,12],e:[24,8]},{r:[3,6],e:[15,3]},{r:[5,7],e:[30,-6]}
  ];
  const level2=loopCases.map((c,n)=>{
    const totalR=c.r.reduce((a,b)=>a+b,0),totalE=c.e.reduce((a,b)=>a+b,0),a=totalE/totalR;
    const sourceText=c.e.map((v,i)=>`${i? (v>=0?" + ":" − "):""}${clean(Math.abs(v))}`).join("");
    const resistanceText=c.r.map(clean).join(" + ");
    return mc(
      `kh2-${String(n+1).padStart(2,"0")}`,
      "キルヒホッフの第2法則",
      "図の矢印の向きに流れる電流 I は？",
      a,[totalE/Math.max(...c.r),Math.abs(c.e[0]-Math.abs(c.e[1]||0))/totalR,totalE*totalR],
      `一周すると、電圧の変化の和は0です。(${sourceText}) − (${resistanceText})I = 0 より、I = ${clean(a)} A。`,
      {visual:"kirchhoff-loop",resistors:c.r,sources:c.e}
    );
  });

  window.KIRCHHOFF_LEVELS={
    level1:{title:"第1法則 · Level 1",stage:"電磁気/第7回/キルヒホッフの法則/Level 1",questions:level1},
    level2:{title:"第2法則 · Level 2",stage:"電磁気/第7回/キルヒホッフの法則/Level 2",questions:level2}
  };
})();
