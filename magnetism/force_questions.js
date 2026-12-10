(()=>{
  "use strict";
  const names={right:"右向き",left:"左向き",up:"上向き",down:"下向き",out:"紙面の手前向き（⊙）",in:"紙面の奥向き（⊗）"};
  const choiceSet=direction=>["out","in"].includes(direction)?["out","in","up","down"]:["right","left","up","down"];
  const make=(id,topic,unknown,current,field,force,prompt,explanation)=>{
    const answerDirection={current,field,force}[unknown],directions=choiceSet(answerDirection);
    return {id,topic,badge:topic,prompt,choices:directions.map(d=>names[d]),answer:directions.indexOf(answerDirection),explanation,visual:"fleming-directions",unknown,current,field,force};
  };
  const forceCases=[
    ["right","up","out"],["right","down","in"],["left","up","in"],["left","down","out"],
    ["up","right","in"],["up","left","out"],["out","right","up"],["in","right","down"]
  ];
  const currentCases=[
    ["right","up","out"],["left","up","in"],["out","right","up"],["in","right","down"],["up","out","right"],["down","out","left"]
  ];
  const fieldCases=[
    ["right","up","out"],["right","down","in"],["up","left","out"],["up","right","in"],["out","right","up"],["out","left","down"]
  ];
  const level4=[];
  forceCases.forEach(([current,field,force],i)=>level4.push(make(`mag4-${String(i+1).padStart(2,"0")}`,"力の向き","force",current,field,force,`電流 I が${names[current]}、磁場 H が${names[field]}のとき、導線が受ける力 F はどちら向きか。`,`フレミングの左手で、中指を電流の${names[current]}、人差し指を磁場の${names[field]}に向けると、親指は${names[force]}を示す。`)));
  currentCases.forEach(([current,field,force],i)=>level4.push(make(`mag4-${String(i+9).padStart(2,"0")}`,"電流の向き","current",current,field,force,`磁場 H が${names[field]}で、導線が受ける力 F が${names[force]}である。電流 I はどちら向きか。`,`人差し指を磁場の${names[field]}、親指を力の${names[force]}に合わせると、中指が示す電流は${names[current]}。`)));
  fieldCases.forEach(([current,field,force],i)=>level4.push(make(`mag4-${String(i+15).padStart(2,"0")}`,"磁場の向き","field",current,field,force,`電流 I が${names[current]}で、導線が受ける力 F が${names[force]}である。磁場 H はどちら向きか。`,`中指を電流の${names[current]}、親指を力の${names[force]}に合わせると、人差し指が示す磁場は${names[field]}。`)));
  [
    ["left","up","in","最初、電流 I は右向き、磁場 H は上向きで、力 F は紙面の手前向きだった。電流だけを反転した。","電流だけを反転すると、力の向きも反転する。"],
    ["right","down","in","最初、電流 I は右向き、磁場 H は上向きで、力 F は紙面の手前向きだった。磁場だけを反転した。","磁場だけを反転すると、力の向きも反転する。"],
    ["left","down","out","最初、電流 I は右向き、磁場 H は上向きで、力 F は紙面の手前向きだった。電流と磁場を両方反転した。","電流と磁場を両方反転すると、力の向きはもとと同じになる。"],
    ["in","right","down","最初、電流 I は紙面の手前向き、磁場 H は右向きで、力 F は上向きだった。電流だけを反転した。","電流だけを反転すると、力は上向きから下向きに反転する。"],
    ["out","left","down","最初、電流 I は紙面の手前向き、磁場 H は右向きで、力 F は上向きだった。磁場だけを反転した。","磁場だけを反転すると、力は上向きから下向きに反転する。"],
    ["in","left","up","最初、電流 I は紙面の手前向き、磁場 H は右向きで、力 F は上向きだった。電流と磁場を両方反転した。","2つを同時に反転すると、力はもとの上向きのまま。"]
  ].forEach(([current,field,force,situation,explanation],i)=>level4.push(make(`mag4-${String(i+21).padStart(2,"0")}`,"向きを反転","force",current,field,force,`${situation} 操作後の力 F はどちら向きか。`,explanation)));
  level4.push(
    {id:"mag4-27",topic:"基本概念",badge:"基本概念",prompt:"フレミングの左手の法則で、人差し指が表すものはどれか。",choices:["磁場 H","電流 I","力 F","電子の移動"],answer:0,explanation:"人差し指は磁場、中指は電流、親指は力を表す。"},
    {id:"mag4-28",topic:"基本概念",badge:"基本概念",prompt:"フレミングの左手の法則で、中指が表すものはどれか。",choices:["電流 I","磁場 H","力 F","抵抗"],answer:0,explanation:"中指は電流を表す。ここで使うのは電子の移動方向ではなく、電流の向き。"},
    {id:"mag4-29",topic:"基本概念",badge:"基本概念",prompt:"フレミングの左手の法則で、親指が表すものはどれか。",choices:["導線が受ける力 F","磁場 H","電流 I","電位"],answer:0,explanation:"親指は、磁場中の電流が受ける力の向きを表す。"},
    {id:"mag4-30",topic:"基本概念",badge:"基本概念",prompt:"互いに垂直な電流と磁場について、電流の向きだけを反対にした。力の向きはどうなるか。",choices:["反対になる","変わらない","力が必ず0になる","磁場と同じ向きになる"],answer:0,explanation:"電流または磁場の一方だけを反転すると、力の向きは反対になる。"}
  );
  window.MAGNETISM_FORCE_LEVEL={stage:"電磁気/第11回/電流と磁場/Level 4",questions:level4};
})();
