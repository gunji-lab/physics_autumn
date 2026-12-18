(() => {
  const level = Number(document.body.dataset.level);
  const titles = ["","","透磁率と磁束密度","導線が受ける力","磁場の強さから力を求める","力から電流・磁場を求める","電流と磁場のなす角"];
  const bank = [];
  const fmt = x => {
    if (!x || x >= 0.001) return String(+x.toPrecision(9));
    const [m,e] = x.toExponential(8).split("e");
    return +m+"×10"+e.replace(/./g,c=>"⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(c)]);
  };
  function shuffle(values) {
    const a = [...values];
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function add(topic,prompt,value,unit,work,alternatives) {
    const display = n => fmt(n)+(unit==="倍"?"":" ")+unit;
    const options = alternatives || [value/2,value*2,value*10,value/10,value*4];
    const choices = [...new Set([display(value),...options.map(display)])].slice(0,4);
    bank.push({topic,prompt,choices,answer:0,id:"mag12-"+level+"-"+(bank.length+1),
      explanation:work+" = "+display(value)+"。"});
  }
  const perpendicular = "一様な磁場に垂直に直線導線を置いた。";
  if(level===2){
    for(const [m,h] of [[2,1],[3,1],[4,1],[0.5,1],[1,2],[1,3],[2,3],[3,2],[2,0.5],[0.5,4]]){
      const b=m*h;
      const change=x=>x===1?"一定":x+"倍";
      add("Bの比","透磁率 μ は"+change(m)+"、磁場の強さ H は"+change(h)+"になった。磁束密度 B は元の何倍か。",b,"倍","B = μH より、倍率は "+m+" × "+h,[1,m,h,1/b,2,3,4,6]);
      add("μの比","磁束密度 B は"+change(b)+"、磁場の強さ H は"+change(h)+"になった。透磁率 μ は元の何倍か。",m,"倍","μ = B/H より、倍率は "+b+" ÷ "+h,[1,b,h,b*h,2,3,4,6]);
    }
  }
  for(let k=0;k<30;k++){
    const h=[10,20,25,40,50,100][k%6], m=[1.2,2,3,4,5][Math.floor(k/6)]*1e-6;
    const b=m*h, i=[2,3,4,5,6,8][k%6], l=[0.1,0.2,0.4,0.5,1][Math.floor(k/6)];
    const field="磁場の強さ H は "+h+" A/m、透磁率 μ は "+fmt(m)+" N/A²";
    const induction="磁束密度 B は "+fmt(b)+" T";
    const length="磁場中の導線の長さ L は "+l+" m";
    const current="電流 I は "+i+" A";
    const force="導線が受ける力 F は "+fmt(b*i*l)+" N";
    const calcB="B = μH = "+fmt(m)+" × "+h;
    if(level===2 && k<15){
      if(k<5)add("B",field+" である。磁束密度 B は何 T か。",b,"T",calcB);
      else if(k<10)add("μ",induction+"、磁場の強さ H は "+h+" A/m である。透磁率 μ は何 N/A² か。",m,"N/A²","μ = B/H = "+fmt(b)+" ÷ "+h);
      else add("H",induction+"、透磁率 μ は "+fmt(m)+" N/A² である。磁場の強さ H は何 A/m か。",h,"A/m","H = B/μ = "+fmt(b)+" ÷ ("+fmt(m)+")");
    }
    if(level===3){
      const B=[0.1,0.2,0.3,0.4,0.5,0.8][k%6], F=B*i*l;
      const values=[F,i,B,l], symbols=["F","I","B","L"],units=["N","A","T","m"];
      const names=["導線が受ける力","電流","磁束密度","磁場中の導線の長さ"];
      const j=k<18?0:k<24?1:k<27?2:3;
      const data=values.map((v,n)=>names[n]+" "+symbols[n]+" は "+fmt(v)+" "+units[n]).filter((_,n)=>n!==j);
      const work=["F = BIL = "+B+" × "+i+" × "+l,
        "I = F/(BL) = "+fmt(F)+" ÷ ("+B+" × "+l+")",
        "B = F/(IL) = "+fmt(F)+" ÷ ("+i+" × "+l+")",
        "L = F/(BI) = "+fmt(F)+" ÷ ("+B+" × "+i+")"];
      add(symbols[j],perpendicular+data.join("、")+" である。"+names[j]+" "+symbols[j]+" は何 "+units[j]+" か。",values[j],units[j],work[j]);
    }
    if(level===4){
      const group=perpendicular+field+"、"+length+"、"+current+" である。";
      add("B","磁束密度 B は何 T か。",b,"T",calcB);
      add("F","導線が受ける力 F は何 N か。",b*i*l,"N","F = BIL = "+fmt(b)+" × "+i+" × "+l);
      bank.slice(-2).forEach(q=>q.group=group);
    }
    if(level===5){
      const base=perpendicular+force+"、"+length+"、";
      const step="B = F/(IL) = "+fmt(b*i*l)+" ÷ ("+i+" × "+l+")";
      if(k%3===0)add("I",base+field+" である。電流 I は何 A か。",i,"A",calcB+" = "+fmt(b)+" T。I = F/(BL) = "+fmt(b*i*l)+" ÷ ("+fmt(b)+" × "+l+")");
      if(k%3===1)add("H",base+current+"、透磁率 μ は "+fmt(m)+" N/A² である。磁場の強さ H は何 A/m か。",h,"A/m",step+" = "+fmt(b)+" T。H = B/μ = "+fmt(b)+" ÷ ("+fmt(m)+")");
      if(k%3===2)add("B",base+current+" である。磁束密度 B は何 T か。",b,"T",step);
    }
  }
  if(level===6){
    const angles=[30,45,60], sine=[0.5,0.707,0.866];
    function angleProblem(topic,prompt,idx,factor,unit,work,alternatives){
      const raw=factor*sine[idx], result=Math.round(raw*10)/10;
      const hint="sin"+angles[idx]+"° "+(idx===0?"= ":"≒ ")+sine[idx]+" とする。";
      const rounding=idx===0?"":"答えは小数第2位を四捨五入すること。";
      const detail=idx===0?"":" ≒ "+fmt(raw)+unit+"。小数第1位まで丸めると、"+(unit==="倍"?"倍率":"力の大きさ");
      add(topic,prompt+hint+rounding,result,unit,work+detail,alternatives);
    }
    for(let k=0;k<6;k++){
      const i=2*(k+1),B=1,l=0.5;
      const base="磁束密度 1.0 T の一様な磁場中で、長さ 0.50 m の直線導線に "+i+" A の電流を流す。";
      const max=k%2===0;
      add("角度",base+"力が"+(max?"最大":"最小")+"になるのは次のどの角度か。",max?90:0,"°",
        "F = BIL sinθ より、sinθ が"+(max?"最大の1":"最小の0")+"となる角度は θ",[30,60,max?0:90]);
      add("平行",base+"電流が磁場と"+(max?"同じ":"逆の")+"向きのとき、力は何 N か。",0,"N",
        "磁場と平行なので F = BIL sin"+(max?0:180)+"°",[B*i*l,B*i,B*i*l/2]);
      const a=k%3, angle=angles[a];
      angleProblem("比","磁場と電流のなす角を 90° から "+angle+"° に変えた。電流は "+i+" A である。変更前と比べ、力は何倍か。角度以外は同じとし、",a,1,"倍","F = BIL sinθ より、変更前との比は sin"+angle+"° ÷ sin90°",[1,0.5,0.7,0.9]);
      for(const idx of [a,(a+1)%3]){
        const degree=angles[idx],v=sine[idx];
        angleProblem("計算",base+"磁場と電流のなす角が "+degree+"° のとき、力は何 N か。",idx,B*i*l,"N","F = BIL sinθ = 1.0 × "+i+" × 0.50 × sin"+degree+"°"+(idx===0?" = "+fmt(B*i*l)+" × "+v:" ≒ "+fmt(B*i*l)+" × "+v),[B*i*l,B*i,0,B*i*l/2]);
      }
    }
  }
  function draw(){
    const pick=(topic,n)=>shuffle(bank.filter(q=>q.topic===topic)).slice(0,n);
    if(level===3)return shuffle([...pick("F",3),...pick("I",1),shuffle(bank.filter(q=>["B","L"].includes(q.topic)))[0]]);
    if(level!==4)return bank;
    return pick("B",5).flatMap(first=>bank.filter(q=>q.group===first.group).map(q=>{
      const choices=shuffle(q.choices);
      return {...q,choices,answer:choices.indexOf(q.choices[q.answer])};
    }));
  }
  window.STAGE_CONFIG={
    stage:"電磁気/第12回/電流と磁場②/Level "+level,
    title:"Level "+level+"　"+titles[level],badge:titles[level],
    lead:["","","倍率と数値から、磁束密度・透磁率・磁場の強さを求めよう。","磁場と導線が垂直なときの力を考えよう。","まず磁束密度を求め、次に力を計算しよう。","力の大きさを手がかりに、未知の量を求めよう。","角度を変えると力はどう変わる？"][level],
    note:level===4?"30題から5題。各題に小問が2つあります。":bank.length+"問から5問を出題します。",
    categoryHref:"index.html?v=20261218-practice",homeHref:"../lessons.html",
    questionCount:level===4?10:5,showReviewOnFinish:true,get questions(){return draw();}
  };
})();
