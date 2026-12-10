window.MAGNETISM_LECTURES={
  lecture1:{stage:"電磁気/第11回/電流と磁場/講義内演習①",questions:[
    {id:"mag-l1-01",group:"問1　直線電流と磁場",badge:"問1",prompt:"紙面の手前向き（⊙）に電流が流れている。紙面を正面から見たとき、導線のまわりの磁場 H はどちら向きか。",choices:["時計回り","反時計回り","導線から外向き","導線へ内向き"],answer:1,explanation:"右手の親指を電流の向き（手前）に向けると、残りの指は反時計回りに曲がる。"},
    {id:"mag-l1-02",group:"問2　直線電流と磁場",badge:"問2",prompt:"紙面の奥向き（⊗）に電流が流れている。紙面を正面から見たとき、導線のまわりの磁場 H はどちら向きか。",choices:["時計回り","反時計回り","導線から外向き","磁場はできない"],answer:0,explanation:"右手の親指を電流の向き（奥）に向けると、残りの指は時計回りに曲がる。"},
    {id:"mag-l1-03",group:"問3　磁場から電流を考える",badge:"問3",prompt:"直線導線のまわりの磁場 H が、紙面を正面から見て時計回りになっている。電流の向きはどちらか。",choices:["紙面の手前向き（⊙）","紙面の奥向き（⊗）","紙面の右向き","紙面の左向き"],answer:1,explanation:"右手の指が時計回りになるように握ると、親指は紙面の奥を向く。"},
    {id:"mag-l1-04",group:"問4　円形電流と中心の磁場",badge:"問4",prompt:"紙面上の円形導線に、紙面を正面から見て反時計回りの電流が流れている。円の中心につくられる磁場 H の向きはどちらか。",choices:["紙面の手前向き（⊙）","紙面の奥向き（⊗）","円の中心から外向き","磁場はできない"],answer:0,explanation:"右手の指を電流の向き（反時計回り）にそろえると、親指は紙面の手前を向く。"}
  ]},
  lecture2:{stage:"電磁気/第11回/電流と磁場/講義内演習②",questions:[
    {id:"mag-l2-01",group:"問1　公式を選ぶ",badge:"問1（1）",prompt:"十分に長い直線導線に電流 I が流れている。導線から距離 r の点の磁場の強さ H を表す式はどれか。",choices:["H = I/(2πr)","H = I/(2r)","H = NI/(2r)","H = nI"],answer:0,explanation:"直線電流が距離 r の点につくる磁場は H=I/(2πr)。"},
    {id:"mag-l2-02",group:"問1　公式を選ぶ",badge:"問1（2）",prompt:"半径 r の1回巻き円形導線に電流 I が流れている。円の中心の磁場の強さ H を表す式はどれか。",choices:["H = I/(2πr)","H = I/(2r)","H = NI/(2r)","H = nI"],answer:1,explanation:"1回巻きの円形電流が中心につくる磁場は H=I/(2r)。"},
    {id:"mag-l2-03",group:"問1　公式を選ぶ",badge:"問1（3）",prompt:"半径 r、N回巻きの円形コイルに電流 I が流れている。円の中心の磁場の強さ H を表す式はどれか。",choices:["H = I/(2πr)","H = I/(2r)","H = NI/(2r)","H = nI"],answer:2,explanation:"N回巻きでは各巻きの磁場が加わるため、H=NI/(2r)。"},
    {id:"mag-l2-04",group:"問1　公式を選ぶ",badge:"問1（4）",prompt:"単位長さあたりの巻き数が n の十分に長いソレノイドに、電流 I が流れている。内部の磁場の強さ H を表す式はどれか。",choices:["H = I/(2πr)","H = I/(2r)","H = NI/(2r)","H = nI"],answer:3,explanation:"ソレノイド内部の磁場の強さは、単位長さあたりの巻き数 n を用いて H=nI と表される。"},
    {id:"mag-l2-05",group:"問2　直線電流",badge:"問2",prompt:"4.0 A の電流が流れる十分に長い直線導線から、0.50 m 離れた点の磁場の強さ H は何 A/m か。",choices:["0.64 A/m","1.27 A/m","4.0 A/m","12.6 A/m"],answer:1,explanation:"直線電流の式 H=I/(2πr) を使う。H=4.0/(2π×0.50)=4.0/π≒1.27 A/m。"},
    {id:"mag-l2-06",group:"問3　複数巻き円形コイル",badge:"問3",prompt:"半径 0.10 m、10回巻きの円形コイルに 0.50 A の電流を流した。円の中心の磁場の強さ H は何 A/m か。",choices:["2.5 A/m","5.0 A/m","25 A/m","50 A/m"],answer:2,explanation:"複数巻き円形コイルの式 H=NI/(2r) を使う。H=10×0.50/(2×0.10)=25 A/m。"},
    {id:"mag-l2-07",group:"問4　ソレノイド",badge:"問4",prompt:"長さ 0.10 m、巻き数 200 の十分に長いソレノイドに 0.40 A の電流を流した。内部の磁場の強さ H は何 A/m か。",choices:["8.0 A/m","80 A/m","500 A/m","800 A/m"],answer:3,explanation:"まず単位長さあたりの巻き数を求めると、n=200/0.10=2000 m⁻¹。H=nI=2000×0.40=800 A/m。"}
  ]},
  lecture3:{stage:"電磁気/第11回/電流と磁場/講義内演習③",questions:[
    {id:"mag-l3-01",group:"問1　力の向き",badge:"問1",prompt:"電流 I が右向き、磁場 H が上向きのとき、導線が受ける力 F はどちら向きか。",choices:["紙面の手前向き（⊙）","紙面の奥向き（⊗）","上向き","下向き"],answer:0,explanation:"中指を電流の右向き、人差し指を磁場の上向きに合わせると、親指は紙面の手前を向く。",visual:"fleming-directions",unknown:"force",current:"right",field:"up",force:"out"},
    {id:"mag-l3-02",group:"問2　電流の向き",badge:"問2",prompt:"磁場 H が右向きで、導線が受ける力 F が上向きである。電流 I はどちら向きか。",choices:["紙面の手前向き（⊙）","紙面の奥向き（⊗）","右向き","左向き"],answer:0,explanation:"人差し指を磁場の右向き、親指を力の上向きに合わせると、中指は紙面の手前を向く。",visual:"fleming-directions",unknown:"current",current:"out",field:"right",force:"up"},
    {id:"mag-l3-03",group:"問3　磁場の向き",badge:"問3",prompt:"電流 I が上向きで、導線が受ける力 F が紙面の手前向き（⊙）である。磁場 H はどちら向きか。",choices:["右向き","左向き","上向き","下向き"],answer:1,explanation:"中指を電流の上向き、親指を力の手前向きに合わせると、人差し指は左を向く。",visual:"fleming-directions",unknown:"field",current:"up",field:"left",force:"out"},
    {id:"mag-l3-04",group:"問4　向きを反転",badge:"問4",prompt:"最初、電流 I は右向き、磁場 H は上向きで、力 F は紙面の手前向きだった。電流と磁場を両方反転したとき、力 F はどちら向きか。",choices:["紙面の手前向き（⊙）","紙面の奥向き（⊗）","上向き","下向き"],answer:0,explanation:"電流と磁場を両方反転すると、力の向きはもとと同じになる。",visual:"fleming-directions",unknown:"force",current:"left",field:"down",force:"out"},
    {id:"mag-l3-05",group:"問5　指の対応",badge:"問5",prompt:"フレミングの左手の法則における、3本の指と物理量の対応として正しいものはどれか。",choices:["人差し指：磁場、中指：電流、親指：力","人差し指：電流、中指：磁場、親指：力","人差し指：力、中指：電流、親指：磁場","人差し指：磁場、中指：力、親指：電流"],answer:0,explanation:"人差し指は磁場 H、中指は電流 I、親指は力 F を表す。"}
  ]}
};
