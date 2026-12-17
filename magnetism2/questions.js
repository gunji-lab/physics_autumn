(()=>{
  // x は右、y は上、z は紙面の手前。各軸の正負を隣り合わせにする。
  const names=['右向き →','左向き ←','上向き ↑','下向き ↓','手前向き ⊙','奥向き ⊗'];
  const red='#cf3038',blue='#1664bf',green='#078052',ink='#19283e';
  const questions=[];
  function add(topic,prompt,answer,description,draw,reason){
    const options=answer>=4?[2,3,4,5]:[0,1,2,3];
    questions.push({id:'mag12-'+(questions.length+1),topic,badge:topic,prompt,
      choices:options.map(i=>names[i]),answer:options.indexOf(answer),
      explanation:description+'。'+reason,description,draw,visual:'directions'});
  }
  const label=(x,y,t,c=ink)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-size="18" font-weight="bold">${t}</text>`;
  function mark(x,y,d,c,len=94){
    if(d>=4)return `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="4"><circle r="20" fill="white"/>${d===4?'<circle r="4" fill="'+c+'"/>':'<path d="M-13 -13L13 13M-13 13L13 -13"/>'}</g>`;
    return `<g transform="translate(${x} ${y}) rotate(${[0,180,-90,90][d]})"><path stroke="${c}" stroke-width="5" d="M${-len/2} 0H${len/2-14}"/><path fill="${c}" d="M${len/2} 0l-21 -9v18Z"/></g>`;
  }
  for(const i of [0,1,2,3]) for(const side of [0,1]){
    const vertical=i>=2,x=vertical?(side?60:280):170,y=vertical?120:(side?202:38);
    const h=4+((i&1)^side^Number(vertical));
    add('直線電流','点Pでの磁場 H の向きは？',h,
      '電流は'+names[i]+'、Pは導線の'+(vertical?['右','左']:['上','下'])[side]+'側',
      solved=>`<path stroke="${ink}" stroke-width="10" d="${vertical?'M170 10V230':'M12 120H328'}"/>`+
        (vertical?mark(side?204:136,120,i,red,145)+label(side?267:73,126,'電流 I',red):
        mark(170,side?92:148,i,red,150)+label(170,side?65:185,'電流 I',red))+
        label(x+32,y+6,'P')+(solved?mark(x,y,h,blue):`<circle cx="${x}" cy="${y}" r="6" fill="${ink}"/>`),
      '右手の親指を電流に合わせると、点Pで残りの指は'+names[h]+'を向きます。');
  }
  for(const clockwise of [0,1]){
    add('円形電流','中心Pでの磁場 H の向きは？',4+clockwise,
      '電流は'+(clockwise?'時計回り':'反時計回り'),
      solved=>`<circle cx="170" cy="132" r="87" fill="none" stroke="${ink}" stroke-width="10"/>
        <g transform="translate(170 132) scale(${clockwise?-1:1} 1)">
        <path d="M65 -87 A109 109 0 0 0 -52 -96" stroke="${red}" stroke-width="5" fill="none"/>
        <path d="M-69 -84L-51 -105L-42 -90Z" fill="${red}"/></g>`+
        label(286,38,'電流 I',red)+label(205,138,'P')+(solved?mark(170,132,4+clockwise,blue):'<circle cx="170" cy="132" r="6"/>'),
      '右手の指を電流に沿って曲げると、親指が中心の磁場の向きを示します。');
  }
  // 紙面に垂直な電流と紙面内の磁場。F は I × H の向き。
  for(const i of [4,5]) for(const h of [0,1,2,3]){
    const f=[2,3,1,0][h]^(i-4);
    for(const unknown of [0,1,2]){
      const what=['電流 I','磁場 H','力 F'],dirs=[i,h,f];
      add('フレミングの左手の法則',what[unknown]+' の向きは？',dirs[unknown],
        what.map((w,k)=>w+' は'+names[dirs[k]]).filter((_,k)=>k!==unknown).join('、'),
        solved=>{
          let s='';
          if(solved||unknown!==1){
            for(const pos of [-94,0,94])s+=h<2?mark(170,120+pos,h,blue,270):mark(170+pos,120,h,blue,218);
            s+=label(h<2?62:37,h<2?60:34,'磁場 H',blue);
          }
          s+=solved||unknown!==0?mark(170,120,i,red):'<circle cx="170" cy="120" r="20" fill="white" stroke="#19283e" stroke-width="3"/>'+label(170,127,'?');
          if(solved||unknown!==0)s+=label(124,161,'電流 I',red);
          if(solved||unknown!==2){
            s+=mark([222,118,170,170][f],[120,120,68,172][f],f,green,56);
            s+=label([223,117,207,207][f],[105,105,63,190][f],'力 F',green);
          }
          return s;
        },'左手の人差し指を磁場、中指を電流、親指を力に対応させます。');
    }
  }
  window.STAGE_CONFIG={
    title:'電流・磁場・力の向き · Level 1',badge:'第12回',stage:'電磁気/第12回/電流と磁場②/Level 1',
    lead:'右ねじの法則とフレミングの左手の法則を使って、図から向きを読み取ろう。',
    note:'34問からランダムに10問。解答すると図に正しい向きが加わります。',
    questions,questionCount:10,categoryHref:'index.html',homeHref:'../lessons.html',
    drawQuestion(box,q,solved){
      box.innerHTML=`<svg viewBox="0 0 340 240" role="img" aria-label="${q.description}${solved?'。正解は'+q.choices[q.answer]:''}">${q.draw(solved)}</svg><div>⊙ 紙面の手前向き　⊗ 紙面の奥向き</div>`;
    }
  };
})();
