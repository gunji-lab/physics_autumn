(() => {
  "use strict";
  const cfg = window.STAGE_CONFIG;
  const auth = window.AutumnAuth;
  if (!cfg || !auth) return;
  const $ = id => document.getElementById(id);
  let quiz=[],wrong=[],index=0,score=0,selected=-1,answered=false,results=[],priorAttempts=0;
  let pendingPayload=null,saving=false;
  let sessionStart=0,questionStart=0,hiddenStart=0,hiddenMs=0,questionHiddenMs=0,questionHiddenStart=0;
  const shuffle = values => {const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const formatText = value => escapeHtml(value).replace(/_([AB])/g,"<sub>$1</sub>");
  const questionWithChoices = question => {
    if (question.kind === "number") return {...question};
    const answerText=question.choices[question.answer];
    const choices=cfg.shuffleChoices===false?[...question.choices]:shuffle(question.choices);
    return {...question,choices,answer:choices.indexOf(answerText)};
  };
  document.addEventListener("visibilitychange",()=>{
    const now=Date.now();
    if(document.hidden){if(sessionStart&&!hiddenStart)hiddenStart=now;if(questionStart&&!questionHiddenStart)questionHiddenStart=now;}
    else{if(hiddenStart){hiddenMs+=now-hiddenStart;hiddenStart=0;}if(questionHiddenStart){questionHiddenMs+=now-questionHiddenStart;questionHiddenStart=0;}}
  });
  function visibleSeconds(start,paused,ongoing){return Math.max(0,Math.round((Date.now()-start-paused-(ongoing?Date.now()-ongoing:0))/1000));}
  function setScreen(name){["startScreen","quizScreen","finishScreen"].forEach(id=>$(id).hidden=id!==name);}
  function selectQuestions(sourceQuestions){
    const values=cfg.shuffleQuestions===false?[...sourceQuestions]:shuffle(sourceQuestions);
    const limit=Math.max(0,Number(cfg.questionCount)||0);
    if(!limit||values.length<=limit)return values;
    const selected=[],used=new Set(),topics=[...new Set(values.map(item=>item.topic).filter(Boolean))];
    shuffle(topics).forEach(topic=>{
      if(selected.length>=limit)return;
      const item=values.find(candidate=>candidate.topic===topic&&!used.has(candidate.id));
      if(item){selected.push(item);used.add(item.id);}
    });
    values.forEach(item=>{if(selected.length<limit&&!used.has(item.id)){selected.push(item);used.add(item.id);}});
    return cfg.shuffleQuestions===false?selected:shuffle(selected);
  }
  function start(source=null){
    const useSet=!source&&Array.isArray(cfg.questionSets)&&cfg.questionSets.length;
    const sourceQuestions=source || (useSet?shuffle(cfg.questionSets)[0]:cfg.questions);
    quiz=(useSet?[...sourceQuestions]:selectQuestions(sourceQuestions)).map(questionWithChoices);wrong=[];index=0;score=0;results=[];
    sessionStart=Date.now();hiddenMs=0;hiddenStart=document.hidden?sessionStart:0;
    setScreen("quizScreen");showQuestion();
  }
  function updateAnswerReady(){
    const q=quiz[index];
    if(q.kind==="number"){
      $("answerBtn").disabled=!$("answerInput")?.value.trim() || Boolean(q.directionChoices && !$("directionInput")?.value);
      return;
    }
    const reason=q.reasonPrompt?$("reasonInput")?.value.trim():"";
    $("answerBtn").disabled=selected<0 || (q.reasonPrompt && !reason);
  }
  function renderQuestionContext(q){
    const box=$("questionContext");
    if(!box)return;
    box.replaceChildren();
    if(!q.group&&!q.context&&!q.formula&&!q.visual){box.hidden=true;return;}
    box.hidden=false;box.className="question-context";
    if(cfg.drawQuestion)cfg.drawQuestion(box,q,false);
    if(q.group){const heading=document.createElement("h2");heading.textContent=q.group;box.appendChild(heading);}
    if(q.context){const text=document.createElement("p");text.textContent=q.context;box.appendChild(text);}
    if(q.visual==="potential-gradient"){
      const diagram=document.createElement("div");diagram.className="potential-gradient";diagram.setAttribute("role","img");diagram.setAttribute("aria-label","左から地点A 12ボルト、地点B 8ボルト、地点C 4ボルトと、電位が右向きに低くなる図");
      [["A","12 V"],["B","8 V"],["C","4 V"]].forEach(([place,value])=>{const point=document.createElement("div");point.className="potential-point";point.innerHTML=`<strong>${place}</strong><span>${value}</span>`;diagram.appendChild(point);});
      const caption=document.createElement("div");caption.className="potential-caption";caption.textContent="電位が低くなる方向 →";box.append(diagram,caption);
    }
    if(["magnetic-wire-axis","magnetic-field-rotation","magnetic-wire-point","magnetic-loop"].includes(q.visual)){
      const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
      svg.setAttribute("class","magnetic-diagram");svg.setAttribute("viewBox","0 0 620 300");svg.setAttribute("role","img");
      const defs='<defs><marker id="mag-red" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#dc2626"/></marker><marker id="mag-blue" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#2563eb"/></marker></defs>';
      if(q.visual==="magnetic-wire-axis"){
        const symbol=q.current==="out"?"⊙":"⊗",label=q.current==="out"?"手前向き":"奥向き";
        svg.setAttribute("aria-label",`電流が紙面の${label}に流れる直線導線`);
        svg.innerHTML=`${defs}<circle class="mag-guide" cx="310" cy="150" r="96"/><circle class="mag-wire-disc" cx="310" cy="150" r="42"/><text class="mag-current-symbol" x="310" y="162">${symbol}</text><text class="mag-label" x="310" y="270">電流 I：${label}</text>`;
      }else if(q.visual==="magnetic-field-rotation"){
        const cw=q.rotation==="cw",sweep=cw?1:0;
        svg.setAttribute("aria-label",`磁場が${cw?"時計":"反時計"}回りの直線導線`);
        svg.innerHTML=`${defs}<circle class="mag-wire-disc" cx="310" cy="150" r="35"/><text class="mag-unknown" x="310" y="160">?</text><path class="mag-field" d="M220 150 A90 90 0 1 ${sweep} 400 150" marker-end="url(#mag-blue)"/><path class="mag-field" d="M400 150 A90 90 0 1 ${sweep} 220 150" marker-end="url(#mag-blue)"/><text class="mag-label" x="310" y="270">磁場 H：${cw?"時計":"反時計"}回り</text>`;
      }else if(q.visual==="magnetic-wire-point"){
        const horizontal=q.orientation==="horizontal"||["left","right"].includes(q.current),point=q.point||"right";
        const p={right:[455,150],left:[165,150],top:[310,55],bottom:[310,245]}[point];
        let line="",current="";
        if(q.current){
          const dirs={up:[310,240,310,60],down:[310,60,310,240],right:[135,150,485,150],left:[485,150,135,150]},d=dirs[q.current];
          line=`<line class="mag-wire" x1="${horizontal?110:310}" y1="${horizontal?150:35}" x2="${horizontal?510:310}" y2="${horizontal?150:265}"/><line class="mag-current-arrow" x1="${d[0]}" y1="${d[1]}" x2="${d[2]}" y2="${d[3]}" marker-end="url(#mag-red)"/>`;
          current=`<text class="mag-label red" x="${horizontal?520:350}" y="${horizontal?140:70}">電流 I</text>`;
        }else{
          line=`<line class="mag-wire" x1="${horizontal?110:310}" y1="${horizontal?150:35}" x2="${horizontal?510:310}" y2="${horizontal?150:265}"/>`;
        }
        const field=q.field?`<text class="mag-depth" x="${p[0]}" y="${p[1]+12}">${q.field==="out"?"⊙":"⊗"}</text><text class="mag-label blue" x="${p[0]}" y="${p[1]+50}">磁場 H</text>`:`<circle class="mag-point" cx="${p[0]}" cy="${p[1]}" r="8"/><text class="mag-label" x="${p[0]}" y="${p[1]-18}">点P</text>`;
        svg.setAttribute("aria-label","直線導線と磁場を考える点Pの図");svg.innerHTML=defs+line+current+field;
      }else{
        const hasRotation=Boolean(q.rotation),cw=q.rotation==="cw",field=q.field;
        svg.setAttribute("aria-label","円形電流と中心の磁場を考える図");
        const arrow=hasRotation?`<path class="mag-current-loop" d="M205 150 A105 105 0 1 ${cw?1:0} 415 150" marker-end="url(#mag-red)"/><path class="mag-current-loop" d="M415 150 A105 105 0 1 ${cw?1:0} 205 150" marker-end="url(#mag-red)"/>`:"";
        const center=field?`<text class="mag-depth" x="310" y="162">${field==="out"?"⊙":"⊗"}</text><text class="mag-label blue" x="310" y="210">磁場 H</text>`:`<circle class="mag-point" cx="310" cy="150" r="7"/><text class="mag-label" x="310" y="180">中心</text>`;
        svg.innerHTML=`${defs}<circle class="mag-loop" cx="310" cy="150" r="105"/>${arrow}${center}${hasRotation?'<text class="mag-label red" x="310" y="285">電流 I</text>':''}`;
      }
      box.appendChild(svg);
    }
    if(q.visual==="fleming-directions"){
      const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
      svg.setAttribute("class","magnetic-diagram fleming-diagram");svg.setAttribute("viewBox","0 0 620 340");svg.setAttribute("role","img");
      const defs='<defs><marker id="fl-red" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#dc2626"/></marker><marker id="fl-blue" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#2563eb"/></marker><marker id="fl-purple" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#7c3aed"/></marker></defs>';
      const colors={current:["#dc2626","fl-red","電流 I"],field:["#2563eb","fl-blue","磁場 H"],force:["#7c3aed","fl-purple","力 F"]};
      const endpoints={right:[480,160],left:[140,160],up:[310,45],down:[310,275]};
      const known=["current","field","force"].filter(key=>key!==q.unknown),parts=[defs,'<circle cx="310" cy="160" r="7" fill="#111827"/>'];
      known.forEach(key=>{const direction=q[key],[color,marker,label]=colors[key];if(["out","in"].includes(direction)){parts.push(`<circle cx="310" cy="160" r="42" fill="#fff" stroke="${color}" stroke-width="5"/><text class="fleming-depth" x="310" y="178" fill="${color}">${direction==="out"?"⊙":"⊗"}</text><text class="fleming-vector-label" x="510" y="62" fill="${color}">${label}</text><text class="fleming-vector-label" x="510" y="89" fill="${color}">${direction==="out"?"手前":"奥"}</text>`);}else{const [x,y]=endpoints[direction],labelX=direction==="right"?515:direction==="left"?105:direction==="down"?385:310,labelY=direction==="up"?30:direction==="down"?270:145;parts.push(`<line x1="310" y1="160" x2="${x}" y2="${y}" stroke="${color}" stroke-width="8" stroke-linecap="round" marker-end="url(#${marker})"/><text class="fleming-vector-label" x="${labelX}" y="${labelY}" fill="${color}">${label}</text>`);}});
      const unknownLabel=colors[q.unknown][2];parts.push(`<rect x="175" y="286" width="270" height="42" rx="12" fill="#f8fafc" stroke="#94a3b8"/><text class="fleming-question" x="310" y="314">求める向き：${unknownLabel}</text>`);
      svg.innerHTML=parts.join("");svg.setAttribute("aria-label",`フレミング左手の法則で${unknownLabel}の向きを求める図`);box.appendChild(svg);
    }
    if(q.visual==="capacitor-parallel"||q.visual==="capacitor-series"){
      const svg=document.createElementNS("http://www.w3.org/2000/svg","svg"),values=q.capacitors||[];
      svg.setAttribute("class","capacitor-diagram");svg.setAttribute("viewBox","0 0 620 330");svg.setAttribute("role","img");
      let parts=[];
      if(q.visual==="capacitor-series"){
        const xs=values.length===2?[220,400]:[150,310,470];let start=65;values.forEach((value,i)=>{const x=xs[i];parts.push(`<line class="cap-wire" x1="${start}" y1="165" x2="${x-12}" y2="165"/><line class="cap-plate" x1="${x-12}" y1="131" x2="${x-12}" y2="199"/><line class="cap-plate" x1="${x+12}" y1="131" x2="${x+12}" y2="199"/><text class="cap-text" x="${x}" y="113">${value} μF</text>`);start=x+12;});parts.push(`<line class="cap-wire" x1="${start}" y1="165" x2="555" y2="165"/><circle class="cap-terminal" cx="65" cy="165" r="7"/><circle class="cap-terminal" cx="555" cy="165" r="7"/>`);
      }else{
        const ys=values.length===2?[115,215]:[80,165,250];parts.push('<line class="cap-wire" x1="90" y1="65" x2="90" y2="265"/><line class="cap-wire" x1="530" y1="65" x2="530" y2="265"/>');values.forEach((value,i)=>{const y=ys[i];parts.push(`<line class="cap-wire" x1="90" y1="${y}" x2="298" y2="${y}"/><line class="cap-plate" x1="298" y1="${y-34}" x2="298" y2="${y+34}"/><line class="cap-plate" x1="322" y1="${y-34}" x2="322" y2="${y+34}"/><line class="cap-wire" x1="322" y1="${y}" x2="530" y2="${y}"/><text class="cap-text" x="310" y="${y-44}">${value} μF</text>`);});parts.push('<circle class="cap-terminal" cx="90" cy="165" r="7"/><circle class="cap-terminal" cx="530" cy="165" r="7"/>');
      }
      svg.innerHTML=parts.join("");svg.setAttribute("aria-label",`${values.length}個のコンデンサーを${q.visual==="capacitor-series"?"直列":"並列"}に接続した図`);box.appendChild(svg);
    }
    if(q.visual==="circuit-single"||q.visual==="circuit-series"||q.visual==="circuit-parallel"){
      const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
      svg.setAttribute("class","circuit-diagram");svg.setAttribute("viewBox","0 0 620 380");svg.setAttribute("role","img");
      const v=escapeHtml(q.voltage),r1=escapeHtml(q.r1),r2=escapeHtml(q.r2);
      const battery='<line class="circuit-battery long" x1="285" y1="225" x2="285" y2="315"/><line class="circuit-battery short" x1="335" y1="240" x2="335" y2="300"/>';
      const batteryParallel='<line class="circuit-battery long" x1="285" y1="250" x2="285" y2="345"/><line class="circuit-battery short" x1="335" y1="267" x2="335" y2="330"/>';
      if(q.visual==="circuit-single"){
        const rLabel=q.unknown==="R"?"? Ω":`${r1} Ω`,iLabel=q.unknown==="I"?"? A":`${escapeHtml(q.current)} A`,vLabel=q.unknown==="V"?"? V":`${v} V`;
        svg.setAttribute("aria-label",`抵抗1個と電源をつないだ回路。抵抗${rLabel}、電流${iLabel}、電圧${vLabel}`);
        svg.innerHTML=`<path class="circuit-wire" d="M70 105H235M385 105H550V270H335M285 270H70V105"/><rect class="circuit-resistor" x="235" y="80" width="150" height="50"/>${battery}<line class="circuit-current-arrow" x1="105" y1="235" x2="105" y2="155"/><polygon class="circuit-arrowhead" points="105,140 95,160 115,160"/><text class="circuit-text" x="310" y="62">${rLabel}</text><text class="circuit-text left" x="125" y="198">${iLabel}</text><text class="circuit-text" x="310" y="350">${vLabel}</text>`;
      }else if(q.visual==="circuit-series"){
        svg.setAttribute("aria-label",`電圧${q.voltage}ボルトの電源に、抵抗${q.r1}オームと${q.r2}オームを直列につないだ回路`);
        svg.innerHTML=`<path class="circuit-wire" d="M60 105H135M255 105H365M485 105H560V270H335M285 270H60V105"/><rect class="circuit-resistor" x="135" y="80" width="120" height="50"/><rect class="circuit-resistor" x="365" y="80" width="120" height="50"/>${battery}<text class="circuit-text" x="195" y="62">R₁　${r1} Ω</text><text class="circuit-text" x="425" y="62">R₂　${r2} Ω</text><text class="circuit-text" x="310" y="350">${v} V</text>`;
      }else{
        svg.setAttribute("aria-label",`電圧${q.voltage}ボルトの電源に、抵抗${q.r1}オームと${q.r2}オームを並列につないだ回路`);
        svg.innerHTML=`<path class="circuit-wire" d="M60 170H150M470 170H560V300H335M285 300H60V170M150 170V95H240M380 95H470V170M150 170V215H240M380 215H470V170"/><rect class="circuit-resistor" x="240" y="70" width="140" height="50"/><rect class="circuit-resistor" x="240" y="190" width="140" height="50"/><circle class="circuit-junction" cx="150" cy="170" r="7"/><circle class="circuit-junction" cx="470" cy="170" r="7"/>${batteryParallel}<text class="circuit-text" x="310" y="52">R₁　${r1} Ω</text><text class="circuit-text" x="310" y="178">R₂　${r2} Ω</text><text class="circuit-text" x="310" y="372">${v} V</text>`;
      }
      box.appendChild(svg);
    }
    if(q.visual==="kirchhoff-junction"){
      const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
      svg.setAttribute("class","circuit-diagram");svg.setAttribute("viewBox","0 0 620 380");svg.setAttribute("role","img");
      svg.setAttribute("aria-label","分岐点に流れ込む電流と流れ出る電流を示した図");
      const positions={
        left:{outer:[55,190],inner:[270,190],text:[105,160]},
        right:{outer:[565,190],inner:[350,190],text:[515,160]},
        top:{outer:[310,35],inner:[310,150],text:[390,82]},
        bottom:{outer:[310,345],inner:[310,230],text:[395,315]}
      };
      const parts=[`<defs><marker id="kj-arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#111"/></marker><marker id="kj-arrow-blue" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#2563eb"/></marker></defs><circle class="circuit-junction" cx="310" cy="190" r="9"/>`];
      Object.entries(q.branches||{}).forEach(([side,data])=>{
        const p=positions[side];if(!p)return;
        const [flow,value]=data,target=String(value)==="?";
        const from=flow==="in"?p.outer:p.inner,to=flow==="in"?p.inner:p.outer;
        parts.push(`<line class="${target?"kirchhoff-target":"circuit-current-arrow"}" x1="${from[0]}" y1="${from[1]}" x2="${to[0]}" y2="${to[1]}" marker-end="url(#${target?"kj-arrow-blue":"kj-arrow"})"/>`);
        parts.push(`<text class="circuit-text ${target?"kirchhoff-unknown":""}" x="${p.text[0]}" y="${p.text[1]}">${target?"I = ? A":escapeHtml(value)+" A"}</text>`);
      });
      svg.innerHTML=parts.join("");box.appendChild(svg);
    }
    if(q.visual==="kirchhoff-loop"){
      const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
      svg.setAttribute("class","circuit-diagram");svg.setAttribute("viewBox","0 0 680 390");svg.setAttribute("role","img");
      svg.setAttribute("aria-label","電源と抵抗を含む閉じた回路で、矢印方向の電流を求める図");
      const resistors=q.resistors||[],sources=q.sources||[];
      const rSlots=resistors.length===1?[{x:245,w:150}]:[{x:125,w:140},{x:385,w:140}];
      const sCenters=sources.length===1?[310]:[215,425];
      const parts=[`<defs><marker id="kl-arrow-blue" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#2563eb"/></marker></defs>`];
      parts.push(`<line class="circuit-wire" x1="55" y1="85" x2="55" y2="290"/><line class="circuit-wire" x1="575" y1="85" x2="575" y2="290"/>`);
      let cursor=55;
      rSlots.forEach((slot,i)=>{
        parts.push(`<line class="circuit-wire" x1="${cursor}" y1="85" x2="${slot.x}" y2="85"/><rect class="circuit-resistor" x="${slot.x}" y="60" width="${slot.w}" height="50"/><text class="circuit-text" x="${slot.x+slot.w/2}" y="45">${escapeHtml(resistors[i])} Ω</text>`);
        cursor=slot.x+slot.w;
      });
      parts.push(`<line class="circuit-wire" x1="${cursor}" y1="85" x2="575" y2="85"/>`);
      const plateSets=sCenters.map((center,i)=>{
        const positive=Number(sources[i])>=0,longX=positive?center-13:center+13,shortX=positive?center+13:center-13;
        return {center,longX,shortX,left:Math.min(longX,shortX),right:Math.max(longX,shortX),value:Math.abs(Number(sources[i]))};
      });
      cursor=55;
      plateSets.forEach(plate=>{
        parts.push(`<line class="circuit-wire" x1="${cursor}" y1="290" x2="${plate.left}" y2="290"/>`);
        parts.push(`<line class="circuit-battery long" x1="${plate.longX}" y1="242" x2="${plate.longX}" y2="338"/><line class="circuit-battery short" x1="${plate.shortX}" y1="258" x2="${plate.shortX}" y2="322"/>`);
        parts.push(`<text class="circuit-polarity" x="${plate.longX}" y="230">＋</text><text class="circuit-polarity" x="${plate.shortX}" y="230">−</text><text class="circuit-text" x="${plate.center}" y="375">${escapeHtml(plate.value)} V</text>`);
        cursor=plate.right;
      });
      parts.push(`<line class="circuit-wire" x1="${cursor}" y1="290" x2="575" y2="290"/>`);
      parts.push(`<line class="kirchhoff-target" x1="610" y1="125" x2="610" y2="235" marker-end="url(#kl-arrow-blue)"/><text class="circuit-text kirchhoff-unknown" x="635" y="180">I = ? A</text>`);
      svg.innerHTML=parts.join("");box.appendChild(svg);
    }
    if(q.formula){const formula=document.createElement("div");formula.className="context-formula";formula.textContent=q.formula;box.appendChild(formula);}
  }
  function showQuestion(){
    const q=quiz[index];selected=-1;answered=false;questionStart=Date.now();questionHiddenMs=0;questionHiddenStart=document.hidden?questionStart:0;
    $("count").textContent=`${index+1} / ${quiz.length}`;$("currentScore").textContent=`正解 ${score}`;$("barFill").style.width=`${index/quiz.length*100}%`;
    renderQuestionContext(q);
    $("question").innerHTML=`<span class="badge">${escapeHtml(q.badge || cfg.badge || cfg.title)}</span><br>${formatText(q.prompt)}`;
    $("choices").replaceChildren();$("writtenArea").replaceChildren();$("feedback").className="feedback";$("feedback").innerHTML="";
    $("answerBtn").disabled=true;$("nextBtn").disabled=true;
    if(q.kind==="number"){
      const row=document.createElement("div");row.className="answer-row";
      const input=document.createElement("input");input.id="answerInput";input.inputMode="decimal";input.autocomplete="off";input.placeholder="数値を入力（例：6e4）";input.setAttribute("aria-label","数値の答え");
      const unit=document.createElement("span");unit.className="unit";unit.textContent=q.unit || "";
      input.addEventListener("input",updateAnswerReady);
      input.addEventListener("keydown",event=>{if(event.key==="Enter"&&!$("answerBtn").disabled)check();});
      row.append(input,unit);$("writtenArea").appendChild(row);input.focus();
      if(q.directionChoices){
        const label=document.createElement("label");label.className="reason-label";label.htmlFor="directionInput";label.textContent="電場の向き";
        const select=document.createElement("select");select.id="directionInput";select.className="direction-input";
        const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="向きを選んでください";select.appendChild(placeholder);
        q.directionChoices.forEach(direction=>{const option=document.createElement("option");option.value=direction;option.textContent=direction;select.appendChild(option);});
        select.addEventListener("change",updateAnswerReady);
        $("writtenArea").append(label,select);
      }
    }else{
      q.choices.forEach((choice,n)=>{
        const button=document.createElement("button");button.className="choice";button.innerHTML=`${["①","②","③","④","⑤"][n] || n+1}　${formatText(choice)}`;
        button.addEventListener("click",()=>{if(answered)return;selected=n;$("choices").querySelectorAll(".choice").forEach(x=>x.classList.remove("selected"));button.classList.add("selected");updateAnswerReady();});
        $("choices").appendChild(button);
      });
      if(q.reasonPrompt){
        const label=document.createElement("label");label.className="reason-label";label.htmlFor="reasonInput";label.textContent=q.reasonPrompt;
        const textarea=document.createElement("textarea");textarea.id="reasonInput";textarea.className="reason-input";textarea.rows=4;textarea.placeholder="理由を自分の言葉で書いてください";
        textarea.addEventListener("input",updateAnswerReady);
        $("writtenArea").append(label,textarea);
      }
    }
  }
  function numericValue(raw){
    const normalized=String(raw).trim().normalize("NFKC").replace(/[,，\s]/g,"").replace(/[×xX*]10\^?([+-]?\d+)/,"e$1");
    return normalized ? Number(normalized) : NaN;
  }
  function check(){
    if(answered)return;
    const q=quiz[index];let response,correct,answer;
    if(q.kind==="number"){
      response=$("answerInput").value.trim();const value=numericValue(response);
      if(!Number.isFinite(value)){$("feedback").className="feedback ng";$("feedback").textContent="数値を入力してください。指数表記は 6e4 のように入力できます。";return;}
      const direction=q.directionChoices?$("directionInput").value:"";
      if(q.directionChoices && !direction)return;
      correct=Math.abs(value-q.answer)<=Math.max(Math.abs(q.answer)*0.01,1e-12) && (!q.directionChoices || direction===q.directionAnswer);
      answer=`${q.answerLabel || q.answer} ${q.unit || ""}${q.directionChoices?`・${q.directionAnswer}`:""}`;
      if(direction)response+=` ${q.unit || ""}・${direction}`;
      $("answerInput").disabled=true;
      if(q.directionChoices)$("directionInput").disabled=true;
    }else{
      if(selected<0)return;
      response=q.choices[selected];answer=q.choices[q.answer];correct=selected===q.answer;
      $("choices").querySelectorAll(".choice").forEach((button,n)=>{button.disabled=true;if(n===q.answer)button.classList.add("correct");else if(n===selected)button.classList.add("wrong");});
    }
    answered=true;if(correct)score++;else wrong.push(q);
    if(cfg.drawQuestion)cfg.drawQuestion($("questionContext"),q,true);
    const elapsedSeconds=visibleSeconds(questionStart,questionHiddenMs,questionHiddenStart);
    const reason=q.reasonPrompt?$("reasonInput").value.trim():"";
    if(reason)$("reasonInput").disabled=true;
    results.push({id:q.id,type:q.kind==="number"?"数値入力":"選択式",correct,selected:reason?`${response}／理由：${reason}`:response,answer,prompt:q.prompt,explanation:q.explanation||"",group:q.group||"",elapsedSeconds});
    $("feedback").className="feedback "+(correct?"ok":"ng");
    $("feedback").innerHTML=`<strong>${correct?"正解！":"不正解"}</strong><br>正解：<strong>${formatText(answer)}</strong>${cfg.showExplanations===false?"":`<div class="formula">${formatText(q.explanation || "")}</div>`}`;
    $("currentScore").textContent=`正解 ${score}`;$("answerBtn").disabled=true;$("nextBtn").disabled=false;
  }
  function confirmSave(attempt=0){
    auth.progress(response=>{
      const item=response?.ok && (response.stages || []).find(row=>row.stage===cfg.stage);
      if(Number(item?.attempts || 0)>priorAttempts){priorAttempts=Number(item.attempts);saving=false;pendingPayload=null;$("sendStatus").textContent="学習履歴を保存しました。";return;}
      if(attempt<5)setTimeout(()=>confirmSave(attempt+1),1500);
      else saveFailed("保存を確認できませんでした。スプレッドシートを確認してから再送してください。");
    });
  }
  function saveFailed(message){
    saving=false;
    $("sendStatus").textContent=message;
    $("retrySaveBtn").hidden=false;
  }
  function sendPending(){
    if(!pendingPayload||saving)return;
    saving=true;$("retrySaveBtn").hidden=true;$("sendStatus").textContent="結果を保存中…";
    if(window.parent!==window){
      const requestId="autumn_save_"+Date.now()+"_"+Math.random().toString(36).slice(2);
      const timer=setTimeout(()=>{window.removeEventListener("message",receive);saveFailed("保存結果の確認がタイムアウトしました。教員に伝えてください。再送は、保存済みか確認してから行ってください。");},60000);
      function receive(event){
        const data=event.data||{};
        if(event.source!==window.parent||data.type!=="physics:saveResult"||data.requestId!==requestId)return;
        clearTimeout(timer);window.removeEventListener("message",receive);
        if(!data.ok){saveFailed("保存できませんでした。理由："+(data.message||"不明なエラー"));return;}
        saving=false;pendingPayload=null;
        const result=data.result||{};
        const debug=auth.token().split(".")[0]==="ADMIN_GUNJI"&&result.spreadsheetId
          ?`（保存先ID: ${result.spreadsheetId} / Log ${result.logRow||"-"}行目）`:"";
        $("sendStatus").textContent="学習履歴を保存しました。"+debug;
      }
      window.addEventListener("message",receive);
      window.parent.postMessage({type:"physics:save",requestId,payload:pendingPayload},"*");
      return;
    }
    fetch(auth.API_URL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"application/json"},body:JSON.stringify(pendingPayload)})
      .then(()=>{$("sendStatus").textContent="保存を確認中…";confirmSave();})
      .catch(()=>saveFailed("送信できませんでした。通信を確認して再送してください。"));
  }
  function finish(){
    setScreen("finishScreen");$("barFill").style.width="100%";
    const rate=Math.round(score/quiz.length*100),elapsed=visibleSeconds(sessionStart,hiddenMs,hiddenStart);
    $("finalScore").textContent=`${score} / ${quiz.length} 問正解（${rate}%）`;
    $("finalMessage").innerHTML=`<div class="${rate>=70?"pass":"fail"}">${rate>=70?"クリア！":"解説を確認して、もう一度挑戦しましょう。"}</div><div class="session-note">所要時間：${Math.floor(elapsed/60)}分${elapsed%60}秒</div>`;
    $("reviewBtn").hidden=!wrong.length;
    const review=$("finalReview");
    if(review&&cfg.showReviewOnFinish){
      review.hidden=false;
      review.innerHTML=`<h2>全問の正答と解説</h2>${results.map((item,n)=>`<section class="review-item ${item.correct?"review-ok":"review-ng"}"><h3>${n+1}. ${formatText(item.prompt)}</h3><p><strong>${item.correct?"正解":"不正解"}</strong>　正答：${formatText(item.answer)}</p><p>${formatText(item.explanation)}</p></section>`).join("")}`;
    }else if(review){review.hidden=true;review.replaceChildren();}
    pendingPayload={authToken:auth.token(),stage:cfg.stage,score,total:quiz.length,elapsed,questionTimes:results.map(x=>x.elapsedSeconds),questionResults:results,userAgent:navigator.userAgent,screen:`${innerWidth}x${innerHeight}`};
    sendPending();
  }
  $("startBtn").addEventListener("click",()=>start());
  $("answerBtn").addEventListener("click",check);
  $("nextBtn").addEventListener("click",()=>{index++;index>=quiz.length?finish():showQuestion();});
  $("restartBtn").addEventListener("click",()=>{if(confirm("ここまでの回答を中断して最初に戻りますか？"))setScreen("startScreen");});
  $("againBtn").addEventListener("click",()=>start());
  $("reviewBtn").addEventListener("click",()=>start(wrong));
  $("retrySaveBtn").addEventListener("click",sendPending);
  if(window.parent!==window && auth.token()){
    // The parent GAS has already authenticated the student. Saving is verified there too.
    auth.showAccess({ok:true});
    $("startBtn").disabled=false;
  }else{
    auth.progress(response=>{
      if(!auth.showAccess(response))return;
      priorAttempts=auth.stageMark(cfg.stage,response).attempts;
      $("startBtn").disabled=false;
    });
  }
})();
