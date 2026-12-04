(function () {
  "use strict";
  const T=window.THREE,K=window.CostaMesh;
  const {paint,mesh,box,cylinder,quad}=K;
  const ivory=paint(0xecdfc4),oak=paint(0xa87550),walnut=paint(0x714e3b),dark=paint(0x34434a);
  const brass=paint(0xba9763,true),steel=paint(0x758785,true),leaf=paint(0x52775a);
  const lamp=new T.MeshBasicMaterial({color:0xffe6ac});
  const cache=new Map(),prints=new Map(),floors=new Map();
  const themes=["hotel","cinema","arcade","radio","diner","hotel","garage","market","records","cafe","marina","hotel",null,null,"bank","bank"];
  const accentColors={home:0x538781,hotel:0x5d897d,cinema:0xa04d58,arcade:0x6a627e,radio:0x5d8091,
    diner:0xbd7567,garage:0x668686,market:0x78966b,records:0x827089,cafe:0x81a99b,marina:0x589399,bank:0x4b7677};
  function imageMat(w,h,draw,glow=false){
    const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
    draw(canvas.getContext("2d"),w,h);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return new T.MeshStandardMaterial({map,roughness:.80,side:T.DoubleSide,emissive:glow?0xffffff:0,
      emissiveMap:glow?map:null,emissiveIntensity:glow?.47:0});
  }
  function illustration(title,subtitle,motif) {
    const key=[title,subtitle,motif].join("/");
    if(prints.has(key))return prints.get(key);
    const mat=imageMat(300,360,(c,w,h)=>{
      const colors=motif==="disc"?["#5b536d","#db9c80","#edceb1"]:motif==="screen"?["#173c4a","#71d8b8","#f4b967"]:
        motif==="exit"?["#226b68","#e8e4ba","#fff0cb"]:["#457779","#e8ab85","#f4d6a5"];
      const [bg,mid,ink]=colors;
      c.fillStyle=bg;c.fillRect(0,0,w,h);c.lineWidth=3;c.strokeStyle=ink;c.strokeRect(10,10,w-20,h-20);
      if(motif==="disc"){
        c.fillStyle="#292f3a";c.beginPath();c.arc(146,143,89,0,Math.PI*2);c.fill();
        c.strokeStyle="#636373";for(let i=40;i<88;i+=10){c.beginPath();c.arc(146,143,i,.25,3.8);c.stroke();}
        c.fillStyle=mid;c.beginPath();c.arc(146,143,29,0,Math.PI*2);c.fill();c.fillStyle=bg;c.fillRect(143,140,6,6);
      }else if(motif==="screen"){
        c.fillStyle="#102837";c.fillRect(24,32,252,205);
        c.strokeStyle="#379c9b";c.lineWidth=2;
        for(let i=0;i<8;i++){c.beginPath();c.moveTo(36+i*31,226);c.lineTo(132+i*6,117);c.stroke();}
        for(let y=130;y<230;y+=17)c.fillRect(36,y,228,2);
        c.fillStyle=mid;for(let i=0;i<12;i++)c.fillRect(39+(i*61)%215,42+(i*21)%83,4,4);
        c.fillStyle=ink;c.beginPath();c.moveTo(150,144);c.lineTo(121,188);c.lineTo(150,178);c.lineTo(179,188);c.fill();
      }else if(motif==="exit"){
        c.fillStyle=ink;c.fillRect(111,51,78,132);c.fillStyle=bg;c.fillRect(120,60,61,113);
        c.fillStyle=ink;c.fillRect(77,131,85,11);c.beginPath();c.moveTo(167,137);c.lineTo(140,113);c.lineTo(140,162);c.fill();
      }else{
        c.fillStyle=mid;c.beginPath();c.arc(191,115,53,0,Math.PI*2);c.fill();
        c.fillStyle="#364f61";c.beginPath();c.moveTo(18,199);c.lineTo(77,104);c.lineTo(124,159);
        c.lineTo(159,125);c.lineTo(267,208);c.lineTo(285,225);c.lineTo(18,225);c.fill();
        c.fillStyle=ink;for(let i=0;i<4;i++)c.fillRect(32+i*37,232-i*5,97-i*11,2);
      }
      c.fillStyle=ink;c.textAlign="center";c.textBaseline="middle";
      c.font="bold 32px Georgia";c.fillText(title,150,276,258);
      c.font="bold 15px Arial";c.fillText(subtitle,150,317,251);
    },motif==="screen"||motif==="exit");
    prints.set(key,mat);return mat;
  }
  function floorMaterial(kind) {
    if(floors.has(kind))return floors.get(kind);
    const m=imageMat(256,256,(c,w,h)=>{
      const wood=kind==="wood",rug=kind==="carpet";
      c.fillStyle=wood?"#ad8869":rug?"#805457":"#d8cbb1";c.fillRect(0,0,w,h);
      if(wood){
        for(let i=0;i<8;i++){const y=i*32;
          c.fillStyle=i%3?"#b59270":"#aa8263";c.fillRect(0,y,256,31);
          c.fillStyle="#896b57";c.fillRect((i%3)*84,y,2,32);
          c.fillStyle="rgba(104,72,48,.23)";for(let j=0;j<4;j++)c.fillRect((i*57+j*53)%213,y+5+j*6,31+j*6,1);
        }
      }else if(rug){
        c.strokeStyle="#975f60";c.lineWidth=2;
        for(let x=-256;x<512;x+=32){c.beginPath();c.moveTo(x,0);c.lineTo(x+256,256);c.stroke();}
      }else{
        for(let i=0;i<4;i++)for(let j=0;j<4;j++){
          c.fillStyle=(i+j)%2?"#b6b4a1":"#d8cbb1";c.fillRect(i*64+1,j*64+1,62,62);
          c.fillStyle="#ae9f8c";c.fillRect(i*64+5,j*64+4,3,2);
        }
      }
    });
    m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.repeat.set(5,5);
    floors.set(kind,m);return m;
  }
  function picture(g,x,y,z,w,h,title,sub,kind,rotation=0){
    const frame=new T.Group();frame.position.set(x,y,z);frame.rotation.y=rotation;g.add(frame);
    box(frame,walnut,0,0,-.04,w+.09,h+.09,.08);
    quad(frame,illustration(title,sub,kind),[-w/2,-h/2,.01],[w/2,-h/2,.01],[w/2,h/2,.01],[-w/2,h/2,.01]);
  }
  const crown=new T.IcosahedronGeometry(1,1);
  function plant(g,x,z,size=1) {
    cylinder(g,paint(0xb77253),x,.22*size,z,.29*size,.20*size,.43*size,14);
    cylinder(g,walnut,x,.81*size,z,.032*size,.043*size,.88*size,8);
    for(let i=0;i<8;i++){
      const a=i*2.39,y=(.70+i*.071)*size;
      const l=mesh(g,crown,i%2?leaf:paint(0x69936a),x+Math.cos(a)*.16*size,y,z+Math.sin(a)*.16*size);
      l.scale.set(.105*size,.32*size,.075*size);l.rotation.set(Math.sin(a)*.84,0,-Math.cos(a)*.84);
    }
  }
  function interiorWindow(g,x,y,z,w,h,yaw) {
    const frame=new T.Group();frame.position.set(x,y,z);frame.rotation.y=yaw;g.add(frame);
    box(frame,ivory,0,0,0,w+.26,h+.25,.13);
    box(frame,paint(0x96bac3),0,0,.074,w,h,.025);
    for(let i=0;i<6;i++)box(frame,paint(i%2?0x8097a0:0xb8a195),-w*.40+i*w*.151,-h*.23,.094,w*.14,h*(.18+(i*7%5)*.084),.015);
    for(let i=0;i<7;i++)box(frame,ivory,0,h*.46-i*.084,.13,w+.05,.037,.075);
    box(frame,oak,0,0,.13,.075,h,.075);box(frame,oak,0,-h/2,.17,w+.33,.09,.26);
  }
  function createRoom(door) {
    const home=door.home,type=home?"home":themes[door.brand];
    const W=home?5.35:type==="cinema"?7.2:6.25,D=home?5.8:type==="cinema"?8:6.8,H=home?3.3:4.08;
    const accent=paint(home&&door.variant===1?0x9c756b:accentColors[type]),scene=new T.Scene(),g=new T.Group(),blocks=[],guests=[];
    let vault=null;
    scene.background=new T.Color(0x817767);scene.add(g);g.position.y=.17;
    const warm=type==="cinema"||type==="arcade"||type==="radio";
    const wall=paint(warm?0x9a8380:0xe6d6ba),mainWall=warm?accent:wall;
    const floorKind=home||type==="records"||type==="marina"?"wood":warm||type==="hotel"?"carpet":"tile";
    function obstacle(x,z,w,d,height){blocks.push({x,z,hw:w/2,hd:d/2,h:height+.17});}
    function solid(mat,x,y,z,w,h,d){
      box(g,mat,x,y,z,w,h,d);obstacle(x,z,w,d,y+h/2);
    }
    function desk(x,z,w,d){
      solid(oak,x,.51,z,w,1.02,d);box(g,accent,x,.60,z+d/2+.02,w-.14,.51,.04);
      box(g,ivory,x,1.055,z,w+.14,.105,d+.13);
      box(g,dark,x+w*.22,1.20,z,.40,.23,.33);box(g,steel,x+w*.22,1.335,z,.26,.04,.20);
    }
    function sofa(x,z,w,mat){
      solid(walnut,x,.22,z,w,.36,.95);
      box(g,mat,x,.44,z,w-.13,.19,.80);box(g,mat,x,.73,z-.42,w,.63,.22);
      for(const s of [-1,1])box(g,mat,x+s*(w/2-.095),.61,z,.19,.43,.93);
      box(g,ivory,x-w*.23,.68,z-.24,.37,.31,.14).rotation.z=.15;
    }
    function shelf(x,z,w,what) {
      const deep=.59;obstacle(x,z,w,deep,1.72);
      for(const s of [-1,1])box(g,walnut,x+s*(w/2-.044),.85,z,.088,1.70,deep);
      for(let row=0;row<3;row++){
        const yy=.20+row*.55;box(g,oak,x,yy,z,w,.075,deep);
        const count=Math.floor(w/.34);
        for(let k=0;k<count;k++){
          const xx=x-w/2+.23+k*.33;
          const mat=paint([0xc27765,0x52847e,0xe5bd73,0x82879d,0xc0ad91][(k+row*2)%5]);
          if(what==="groceries")cylinder(g,mat,xx,yy+.17,z+.06,.106,.106,.24+(k%2)*.07,10);
          else{
            box(g,mat,xx,yy+.19,z+.07,.28,.31,.09);
            if(what==="records")cylinder(g,dark,xx,yy+.19,z+.129,.091,.091,.012,16).rotation.x=Math.PI/2;
            else box(g,ivory,xx,yy+.22,z+.124,.18,.028,.007);
          }
        }
      }
    }
    function guest(x,z,index,yaw=0) {
      const person=window.CostaPeople.create(index);person.position.set(x,.18,z);person.rotation.y=yaw;
      scene.add(person);guests.push(person);obstacle(x,z,.56,.45,1.72);
    }
    const floor=mesh(g,new T.PlaneGeometry(W*2,D*2),floorMaterial(floorKind),0,.004,0);
    floor.rotation.x=-Math.PI/2;floor.castShadow=false;
    box(g,wall,-W-.07,H/2,0,.14,H,D*2);box(g,wall,W+.07,H/2,0,.14,H,D*2);
    box(g,mainWall,0,H/2,-D-.07,W*2,H,.14);box(g,wall,0,H/2,D+.07,W*2,H,.14);
    box(g,ivory,0,H+.05,0,W*2+.28,.10,D*2+.28);
    for(const s of [-1,1]){
      box(g,walnut,s*(W-.018),.099,0,.044,.197,D*2);
      box(g,walnut,0,.099,s*(D-.018),W*2,.197,.044);
      box(g,ivory,s*(W-.032),H-.11,0,.08,.105,D*2);
    }
    const insideFront=new T.Group();insideFront.position.z=D-.036;insideFront.rotation.y=Math.PI;g.add(insideFront);
    box(insideFront,walnut,0,1.28,0,1.72,2.56,.12);
    box(insideFront,home?oak:dark,0,1.23,.077,1.50,2.43,.055);
    box(insideFront,home?ivory:paint(0x8db7bb),0,1.70,.117,1.11,.78,.02);
    box(insideFront,brass,.55,1.04,.16,.17,.05,.06);
    picture(insideFront,0,2.80,.06,.65,.36,"SALIDA","CALLE","exit");
    for(const side of [-1,1])interiorWindow(g,side*(W-.035),1.83,D*.31,2.85,1.29,-side*Math.PI/2);
    for(const z of [-D*.45,D*.47]){
      box(g,brass,0,H-.075,z,home?.61:2.1,.09,home?.61:.51);
      box(g,lamp,0,H-.134,z,home?.51:1.95,.055,home?.51:.43);
    }
    if(type==="bank"){
      picture(g,0,2.77,-D+.045,3.8,1.05,door.label,"CAJA Y DEPÓSITOS","coast");
      for(const side of [-1,1]){
        desk(side*3.55,.1,3.6,.91);guest(side*3.55,-1.03,4);
        solid(steel,side*(W-.55),1.25,-D+1.32,.68,2.5,1.83);
        for(let row=0;row<5;row++)box(g,brass,side*(W-.55),.35+row*.43,-D+2.25,.5,.32,.045);
      }
      solid(steel,0,1.30,-D+1.02,2.6,2.6,1.48);
      box(g,dark,0,1.30,-D+1.79,2.2,2.24,.095);
      const handle=cylinder(g,brass,0,1.36,-D+1.89,.34,.34,.09,24);handle.rotation.x=Math.PI/2;
      for(const side of [-1,1])box(g,brass,side*.88,1.30,-D+1.88,.12,1.85,.13);
      vault={x:0,z:-D+2.85};
      const marker=mesh(g,new T.TorusGeometry(1.02,.08,6,40),new T.MeshBasicMaterial({color:0xffca72}),vault.x,.035,vault.z);
      marker.rotation.x=Math.PI/2;
      plant(g,-W+.75,D-.84);plant(g,W-.75,D-.84);
    }else if(home){
      // Two openings in the dividing wall lead to the bedroom and the kitchen.
      const divZ=-1.05;
      for(const [x,w] of [[-W+.61,1.22],[0,2.95],[W-.55,1.10]]){
        solid(wall,x,H/2,divZ,w,H,.14);
      }
      solid(wall,.12,H/2,-D+(D+divZ)/2,.14,H,D+divZ);
      sofa(-W+1.79,1.18,2.65,accent);
      solid(oak,-W+1.77,.27,2.57,1.56,.42,.67);
      box(g,paint(0xa85e55),-W+1.75,.502,2.58,.42,.028,.28);
      box(g,paint(0xc4936f),-W+1.80,.012,2.22,3.62,.017,2.43);
      solid(walnut,W-1.10,.42,1.22,1.69,.75,.66);
      box(g,dark,W-1.1,1.1,1.22,1.12,.76,.53);box(g,paint(0x698484),W-1.1,1.10,1.50,.90,.55,.04);
      const bedX=-W+1.65;
      solid(oak,bedX,.29,-D+1.65,2.02,.52,2.95);
      box(g,ivory,bedX,.61,-D+1.65,2.0,.22,2.9);box(g,accent,bedX,.74,-D+2.01,2.01,.07,1.96);
      for(const s of [-1,1])box(g,ivory,bedX+s*.49,.78,-D+.56,.75,.13,.44);
      box(g,walnut,bedX,.63,-D+.16,2.16,1.22,.13);
      solid(accent,W-2.37,.47,-D+.46,4.0,.91,.89);box(g,ivory,W-2.37,.98,-D+.46,4.1,.10,.95);
      box(g,steel,W-2.72,1.044,-D+.48,.85,.042,.55);
      solid(ivory,W-.49,1.02,-D+1.69,.78,2.03,.8);box(g,steel,W-.64,1.2,-D+2.105,.043,.41,.035);
      for(let k=0;k<3;k++)box(g,oak,W-3.85+k*.94,2.04,-D+.25,.90,.69,.49);
      picture(g,-W+1.78,1.78,divZ+.09,1.20,.89,"La bahía","COSTA PALMA","coast");
      plant(g,W-.70,D-.81,1.15);
      if(door.variant===1)guest(W-2.67,-D+1.5,11,0);
    }else if(type==="cinema"){
      const screen=illustration("MAR DE LUZ","SESIÓN DE TARDE","coast");
      box(g,brass,0,2.32,-D+.08,7.26,2.93,.16);quad(g,screen,[-3.52,.96,-D+.17],[3.52,.96,-D+.17],[3.52,3.67,-D+.17],[-3.52,3.67,-D+.17]);
      for(let row=0;row<3;row++)for(const side of [-1,1]){
        const z=-2.7+row*1.59,cx=side*3.08;obstacle(cx,z,3.76,.86,1.18);
        for(let n=0;n<4;n++){
          const x=cx-1.36+n*.91;
          box(g,walnut,x,.29,z,.64,.35,.55);box(g,accent,x,.53,z,.72,.18,.69);box(g,accent,x,.83,z+.31,.73,.60,.14);
        }
      }
      desk(W-1.93,D-1.47,2.78,.74);guest(W-2.05,D-.68,4,Math.PI);
      picture(g,-W+.045,1.83,1.17,1.01,1.47,"ASTOR","CARTELERA","coast",Math.PI/2);
    }else if(type==="arcade"){
      for(const side of [-1,1])for(let i=0;i<4;i++){
        const x=side*(W-1.30),z=-D+1.30+i*1.92;
        const cabinet=new T.Group();cabinet.position.set(x,0,z);cabinet.rotation.y=-side*Math.PI/2;g.add(cabinet);
        box(cabinet,dark,0,.94,0,1.12,1.88,.97);box(cabinet,accent,0,1.84,.22,1.17,.23,.61);
        picture(cabinet,0,1.38,.50,.81,.62,"ÓRBITA","86","screen");
        box(cabinet,brass,0,.94,.61,1.09,.12,.43);cylinder(cabinet,dark,-.23,1.09,.65,.035,.035,.21);
        for(let k=0;k<3;k++)cylinder(cabinet,paint(k===0?0xdd7770:0xf0c16d),.07+k*.12,1.02,.68,.044,.044,.03);
        obstacle(x,z,1.35,1.19,2.1);
      }
      desk(0,-D+1.72,3.40,.79);guest(-.67,-D+.82,10);picture(g,0,2.47,-D+.04,2.48,1.55,"ARCADE PIXEL","TORNEO DE VERANO","screen");
    }else if(type==="cafe"||type==="diner"){
      desk(-1.41,-D+2.1,6.17,.95);guest(-2.04,-D+.95,4);
      for(const x of [-3.6,3.6])for(const z of [.04,3.23]){
        obstacle(x,z,1.73,2.08,.88);cylinder(g,steel,x,.46,z,.11,.21,.78);
        cylinder(g,ivory,x,.89,z,.81,.81,.09,24);
        for(const s of [-1,1]){
          box(g,accent,x,.45,z+s*.85,.67,.15,.57);box(g,steel,x,.23,z+s*.85,.38,.42,.38);
          box(g,accent,x,.78,z+s*1.08,.67,.56,.09);
        }
        cylinder(g,brass,x,.989,z,.095,.075,.15);
      }
      picture(g,-1.7,2.44,-D+.045,2.32,1.21,type==="cafe"?"CAFFÈ LUNA":"PALMA DINER","MENÚ DEL DÍA","coast");
      shelf(3.20,-D+.37,2.77,"groceries");
    }else if(type==="hotel"||type==="marina"){
      desk(.62,-D+2.24,5.30,1.02);guest(1.05,-D+1.19,4);
      sofa(-W+2.12,-.2,2.89,accent);sofa(W-2.15,1.22,2.75,accent);
      solid(oak,-W+2.05,.27,1.08,1.42,.39,.61);
      plant(g,-W+.68,-D+.78,1.43);plant(g,W-.67,-D+.75,1.35);
      picture(g,.71,2.37,-D+.04,2.73,1.62,type==="hotel"?"RECEPCIÓN":"CAPITANÍA","COSTA PALMA","coast");
    }else if(type==="radio"||type==="garage"){
      desk(-1.10,-D+2,5.18,.97);guest(-.94,-D+1.01,6);
      if(type==="radio"){
        for(let k=0;k<9;k++){
          box(g,steel,-3.16+k*.29,1.13,-D+2,.19,.055,.49);
          box(g,accent,-3.16+k*.29,1.18,-D+1.92+(k%3)*.10,.12,.045,.086);
        }
        for(const s of [-1,1]){solid(dark,s*(W-1.11),.95,-D+1.17,1.06,1.89,.83);
          cylinder(g,steel,s*(W-1.11),1.07,-D+1.61,.34,.34,.07,20).rotation.x=Math.PI/2;}
        sofa(-W+1.8,1.40,2.73,accent);
      }else{
        for(let k=0;k<3;k++){
          const x=-W+.99+k*.90;obstacle(x,-.35,.78,.84,1.12);
          for(let n=0;n<3;n++)cylinder(g,dark,x,.21+n*.32,-.35,.40,.40,.29,18);
        }
        solid(steel,W-1.40,.62,-1.14,1.56,1.21,.84);
      }
      picture(g,-1.14,2.50,-D+.05,2.23,1.32,type==="radio"?"RADIO MAR":"BRISA MOTOR",type==="radio"?"98.6 FM":"TALLER","disc");
    }else{
      const discs=type==="records",stock=discs?"records":"groceries";
      desk(2.94,-D+2.09,3.46,.92);guest(3,-D+1.03,5);
      shelf(-W+2.14,-D+.45,3.62,stock);
      shelf(-W+2.06,-.50,2.92,stock);shelf(3.43,.55,2.80,stock);
      picture(g,-1.88,2.41,-D+.055,1.60,1.52,discs?"BAHÍA DISCOS":"BAZAR SOL",discs?"NOVEDADES EN VINILO":"PRENSA Y MERCADO",discs?"disc":"coast");
      plant(g,W-.70,D-.86);
    }
    K.batch(g);
    scene.add(new T.HemisphereLight(0xffebcc,0xa0a4a2,warm?1.44:1.81));
    const key=new T.DirectionalLight(0xffe1ad,1.5);key.position.set(-4,7,3);scene.add(key);
    const practical=new T.PointLight(warm?0xffbe95:0xffdfb2,22,17,1.5);practical.position.set(1,H-.45,-2);scene.add(practical);
    return {scene,W,D,H,blocks,guests,vault};
  }
  function obtain(door) {
    const key=door.home?"home"+door.variant:door.bank?"bank"+door.brand:themes[door.brand];
    if(!cache.has(key))cache.set(key,createRoom(door));
    return cache.get(key);
  }
  function canWalk(room,x,z) {
    const r=.25;
    if(Math.abs(x)>room.W-r||Math.abs(z)>room.D-r)return false;
    return !room.blocks.some(b=>Math.abs(x-b.x)<b.hw+r&&Math.abs(z-b.z)<b.hd+r);
  }
  function clearance(room,a,b) {
    const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y;
    let best=1;
    for(const [start,delta,half] of [[a.x,dx,room.W-.15],[a.z,dz,room.D-.15]]){
      if(Math.abs(delta)>.0001)best=Math.min(best,((delta>0?half:-half)-start)/delta);
    }
    for(const block of room.blocks){
      let near=0,far=1;
      for(const [start,d,min,max] of [[a.x,dx,block.x-block.hw-.06,block.x+block.hw+.06],
                                       [a.z,dz,block.z-block.hd-.06,block.z+block.hd+.06],
                                       [a.y,dy,.17,block.h+.055]]){
        if(Math.abs(d)<.00001){if(start<min||start>max){far=-1;break;}}
        else{const lo=(min-start)/d,hi=(max-start)/d;near=Math.max(near,Math.min(lo,hi));far=Math.min(far,Math.max(lo,hi));}
      }
      if(near>0&&near<=far)best=Math.min(best,near-.035);
    }
    return T.MathUtils.clamp(best,.10,1);
  }
  function animate(room,observer,time) {
    for(const guest of room.guests){
      const yaw=Math.atan2(guest.position.x-observer.x,guest.position.z-observer.z)-guest.rotation.y;
      window.CostaPeople.pose(guest,time,0,0,0,0,T.MathUtils.clamp(Math.atan2(Math.sin(yaw),Math.cos(yaw)),-.62,.62));
    }
  }
  window.CostaInteriors={obtain,canWalk,clearance,animate};
})();
