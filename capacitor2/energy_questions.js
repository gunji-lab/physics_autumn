(()=>{
  "use strict";
  const superscript=value=>String(value).replace(/-/g,"⁻").replace(/0/g,"⁰").replace(/1/g,"¹").replace(/2/g,"²").replace(/3/g,"³").replace(/4/g,"⁴").replace(/5/g,"⁵").replace(/6/g,"⁶").replace(/7/g,"⁷").replace(/8/g,"⁸").replace(/9/g,"⁹");
  const sci=value=>{if(value===0)return"0";const exponent=Math.floor(Math.log10(Math.abs(value))),mantissa=Number((value/10**exponent).toPrecision(3));return exponent===0?String(mantissa):`${mantissa}×10${superscript(exponent)}`;};
  const q=(id,topic,prompt,answer,explanation)=>({id,topic,prompt,choices:[answer,answer*2,answer/2,answer*10].map(value=>`${sci(value)} J`),answer:0,explanation});
  const questions=[];
  [[4e-5,12],[2e-4,20],[6e-5,30],[8e-4,15],[3e-5,40],[5e-4,10],[1.2e-3,25],[9e-5,50],[4e-4,60],[2.5e-5,80]].forEach(([charge,voltage],index)=>{
    const energy=.5*charge*voltage;
    questions.push(q(`cap2-5-${String(index+1).padStart(2,"0")}`,"QとVから求める",`コンデンサーに ${sci(charge)} C の電荷が蓄えられ、極板間の電圧は ${voltage} V である。静電エネルギー U は何 J か。`,energy,`U=(1/2)QV=(1/2)×${sci(charge)}×${voltage}=${sci(energy)} J。`));
  });
  [[2,300],[1,200],[4,100],[5,400],[10,20],[.5,200],[8,50],[20,100],[1000,200],[.1,400]].forEach(([capacitanceMicro,voltage],index)=>{
    const capacitance=capacitanceMicro*1e-6,energy=.5*capacitance*voltage**2;
    questions.push(q(`cap2-5-${String(index+11).padStart(2,"0")}`,"CとVから求める",`電気容量 ${capacitanceMicro} μF のコンデンサーを ${voltage} V で充電した。静電エネルギー U は何 J か。`,energy,`${capacitanceMicro} μF=${sci(capacitance)} F。U=(1/2)CV²=(1/2)×${sci(capacitance)}×${voltage}²=${sci(energy)} J。`));
  });
  [[10,2e-4],[2,4e-5],[5,1e-4],[20,4e-4],[1,2e-5],[4,8e-5],[50,1e-3],[100,2e-3],[.5,1e-5],[25,5e-4]].forEach(([capacitanceMicro,charge],index)=>{
    const capacitance=capacitanceMicro*1e-6,energy=charge**2/(2*capacitance);
    questions.push(q(`cap2-5-${String(index+21).padStart(2,"0")}`,"QとCから求める",`電気容量 ${capacitanceMicro} μF のコンデンサーに ${sci(charge)} C の電荷が蓄えられている。静電エネルギー U は何 J か。`,energy,`${capacitanceMicro} μF=${sci(capacitance)} F。U=Q²/(2C)=(${sci(charge)})²/(2×${sci(capacitance)})=${sci(energy)} J。`));
  });
  window.CAPACITOR2_ENERGY_LEVEL={stage:"電磁気/第10回/コンデンサー②/Level 5",questions};
})();
