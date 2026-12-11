(()=>{
  "use strict";
  const fmt=value=>Number(value.toPrecision(3)).toString();
  const choices=(answer,candidates)=>{
    const values=[answer,...candidates,answer*2,answer/2,answer+1].filter(value=>Number.isFinite(value)&&value>0);
    const unique=[];values.forEach(value=>{const text=fmt(value);if(!unique.includes(text))unique.push(text);});
    return unique.slice(0,4).map(value=>`${value} μF`);
  };
  const parallelCases=[
    [1,2],[2,3],[2,4],[3,5],[4,6],[5,7],[6,8],[8,10],[10,12],[12,15],[15,20],[20,25],
    [.5,1.5],[1.2,2.8],[2.5,3.5],[3.2,4.8],[4.5,5.5],[6.5,3.5],[7.5,2.5],[8.4,1.6],[10.5,4.5],[12.5,7.5],[16,24],[25,35],
    [1,2,3],[2,3,5],[4,6,10],[5,10,15],[8,12,20],[10,20,30]
  ];
  const seriesCases=[
    [2,3],[3,6],[4,4],[5,5],[6,2],[8,8],[4,12],[10,10],[5,20],[6,12],[8,24],[9,18],
    [12,12],[10,15],[3,12],[4,6],[2,6],[12,24],[15,30],[20,20],[25,25],[10,40],[16,16],[20,30],
    [3,3,3],[6,6,6],[2,2,4],[4,4,8],[5,10,10],[6,12,12]
  ];
  const level1=parallelCases.map((values,index)=>{
    const answer=values.reduce((sum,value)=>sum+value,0),series=1/values.reduce((sum,value)=>sum+1/value,0),labels=values.map((value,i)=>`C${i+1}=${value} μF`).join("、");
    return {id:`cap2-1-${String(index+1).padStart(2,"0")}`,topic:values.length===2?"2個の並列接続":"3個の並列接続",badge:"並列接続",prompt:`${labels} のコンデンサーを並列に接続した。合成容量は何 μF か。`,choices:choices(answer,[series,Math.max(...values),Math.abs(values[0]-values[1])]),answer:0,explanation:`並列接続では容量をそのまま加える。C=${values.join("+")}=${fmt(answer)} μF。`,visual:"capacitor-parallel",capacitors:values};
  });
  const level2=seriesCases.map((values,index)=>{
    const answer=1/values.reduce((sum,value)=>sum+1/value,0),sum=values.reduce((total,value)=>total+value,0),labels=values.map((value,i)=>`C${i+1}=${value} μF`).join("、");
    const reciprocal=values.map(value=>`1/${value}`).join("+");
    return {id:`cap2-2-${String(index+1).padStart(2,"0")}`,topic:values.length===2?"2個の直列接続":"3個の直列接続",badge:"直列接続",prompt:`${labels} のコンデンサーを直列に接続した。合成容量は何 μF か。`,choices:choices(answer,[sum,Math.min(...values),values.reduce((product,value)=>product*value,1)]),answer:0,explanation:`直列接続では 1/C=${reciprocal}。したがって C=${fmt(answer)} μF。`,visual:"capacitor-series",capacitors:values};
  });
  window.CAPACITOR2_LEVELS={level1:{stage:"電磁気/第10回/コンデンサー②/Level 1",questions:level1},level2:{stage:"電磁気/第10回/コンデンサー②/Level 2",questions:level2}};
})();
