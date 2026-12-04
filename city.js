(function () {
  "use strict";
  const T=window.THREE, K=window.CostaMesh;
  const {paint, box, bar, cylinder, quad, mesh}=K;
  const ivory=paint(0xefdfc8), stone=paint(0xb9ae9f), steel=paint(0x53626b,true);
  const dark=paint(0x334049), brass=paint(0xaf8353,true), wood=paint(0xb17b56);
  const tileRed=paint(0xbd654f), green=paint(0x44796c), hedge=paint(0x527953);
  const windowGlow=[], signals=[], intersections=[], signs=new Map(), shared={};
  const signalNight=new T.Color(0x202126), signalColors=[0xf14943,0xf5b343,0x5bdd92].map(c=>new T.Color(c));
  const materialsByColor=new Map();
  function neon(color) {
    if(!materialsByColor.has(color)){
      const m=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.42,roughness:.43});
      materialsByColor.set(color,m);
    }
    return materialsByColor.get(color);
  }
  function rng(seed) {
    let s=seed>>>0;
    return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
  }
  function canvas(w,h) {
    const el=document.createElement("canvas");el.width=w;el.height=h;return el;
  }
  function texture(el, repeat=false) {
    const t=new T.CanvasTexture(el);
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
    if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
    return t;
  }
  function surface(mat,base,span,kind) {
    const el=canvas(256,256),c=el.getContext("2d"),im=c.createImageData(256,256),rnd=rng(base);
    const rgb=[base>>16,base>>8&255,base&255],strength=kind==="road"?17:kind==="paving"?7:13;
    for(let i=0;i<im.data.length;i+=4){
      const n=(rnd()-.5)*strength+(rnd()-.5)*strength;
      for(let j=0;j<3;j++)im.data[i+j]=rgb[j]+n;
      im.data[i+3]=255;
    }
    c.putImageData(im,0,0);
    if(kind==="paving"){
      c.strokeStyle="rgba(64,62,68,.30)";c.lineWidth=1.5;
      for(let i=0;i<=256;i+=64){
        c.beginPath();c.moveTo(0,i);c.lineTo(256,i);c.stroke();
        for(let x=(i/64%2)*32;x<256;x+=64){c.beginPath();c.moveTo(x,i);c.lineTo(x,i+64);c.stroke();}
      }
    }else if(kind==="road"){
      for(let i=0;i<4;i++){
        let x=rnd()*256,y=rnd()*256;c.strokeStyle="rgba(31,35,43,.35)";c.lineWidth=.8;
        c.beginPath();c.moveTo(x,y);
        for(let j=0;j<5;j++){x+=rnd()*12-4;y+=rnd()*10;c.lineTo(x,y);}c.stroke();
      }
    }else if(kind==="sand"){
      c.strokeStyle="rgba(213,169,116,.22)";
      for(let y=0;y<256;y+=16){c.beginPath();for(let x=0;x<=256;x+=8)c.lineTo(x,y+3*Math.sin(x*Math.PI/64+y));c.stroke();}
    }
    mat.color.setHex(0xffffff);mat.map=texture(el,true);mat.userData.tileMeters=span;
  }
  function tileGeometry(g,size) {
    const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      if(Math.abs(n.getY(i))>.65)uv.setXY(i,x/size,z/size);
      else if(Math.abs(n.getX(i))>.65)uv.setXY(i,z/size,y/size);
      else uv.setXY(i,x/size,y/size);
    }
    return g;
  }
  // Each atlas cell is a window bay. Geometry controls its dimensions in metres.
  function windows() {
    const el=canvas(1024,1024),mask=canvas(1024,1024),c=el.getContext("2d"),m=mask.getContext("2d");
    const rnd=rng(3919);m.fillStyle="#000";m.fillRect(0,0,1024,1024);
    for(let i=0;i<16;i++){
      c.save();m.save();
      const ox=i%4*256,oy=Math.floor(i/4)*256;
      c.translate(ox,oy);m.translate(ox,oy);
      const shop=i>=12, office=i>=4&&i<8,home=i>=8&&i<12;
      c.fillStyle=home?"#eae0cb":office?"#394955":"#d6cab7";c.fillRect(0,0,256,256);
      c.fillStyle="#3d4347";c.fillRect(7,6,242,242);
      const grad=c.createLinearGradient(0,16,0,242);
      grad.addColorStop(0,["#78919b","#a2b3b0","#7199a5","#988e99"][i%4]);
      grad.addColorStop(.46,"#546e7d");grad.addColorStop(.51,"#475e6a");grad.addColorStop(1,shop?"#755e59":"#263f4c");
      c.fillStyle=grad;c.fillRect(13,13,230,229);
      if(shop){
        c.fillStyle="#d6b79c";c.fillRect(14,192,229,5);
        if(i===12){
          // A cinema one-sheet with a setting sun, mountains and hand-set credits.
          c.fillStyle="#d8c29a";c.fillRect(47,39,99,137);
          const sky=c.createLinearGradient(0,44,0,162);
          sky.addColorStop(0,"#655580");sky.addColorStop(1,"#e18470");
          c.fillStyle=sky;c.fillRect(51,43,91,129);
          c.fillStyle="#ffcb82";c.beginPath();c.arc(98,86,20,0,2*Math.PI);c.fill();
          c.fillStyle="#455366";c.beginPath();c.moveTo(51,115);c.lineTo(79,87);c.lineTo(91,106);c.lineTo(117,83);c.lineTo(142,109);c.lineTo(142,144);c.lineTo(51,144);c.fill();
          c.fillStyle="#ffe5bb";c.textAlign="center";c.font="bold 11px Georgia";c.fillText("MAR DE LUZ",96,153);
          c.fillRect(75,159,43,1);c.fillRect(80,163,32,1);
        }else if(i===13){
          for(let n=0;n<2;n++){
            const x=29+n*99;c.fillStyle=n?"#a96472":"#648c8b";c.fillRect(x,87,68,106);
            c.fillStyle="#273241";c.fillRect(x+5,95,58,54);c.fillStyle="#71bbb1";c.fillRect(x+11,102,46,32);
            c.fillStyle="#bd9479";c.fillRect(x+4,151,60,10);c.fillStyle="#e9bb75";c.fillRect(x+41,151,4,4);
            c.fillStyle="#f3d9b2";c.fillRect(x+7,85,54,6);
          }
        }else if(i===14){
          for(let n=0;n<3;n++){
            const x=52+n*73;c.fillStyle="#e0b48d";c.fillRect(x-23,145,46,5);
            c.fillStyle="#4a4543";c.fillRect(x-2,150,4,39);c.fillRect(x-12,188,24,3);
            c.fillStyle="#b87c69";c.fillRect(x-25,158,13,4);c.fillRect(x+15,157,12,4);
            c.fillStyle="#d7a065";c.beginPath();c.moveTo(x-12,74);c.lineTo(x,62);c.lineTo(x+12,74);c.fill();
            c.fillStyle="#514f50";c.fillRect(x,14,1,48);
          }
        }else{
          for(let n=0;n<9;n++){
            const x=18+(n%5)*43,y=n<5?112:158;
            c.fillStyle=["#a97978","#c49c71","#65908f","#aba4b5"][n%4];c.fillRect(x,y,35,34);
            c.fillStyle="#494557";c.beginPath();c.arc(x+17,y+17,10,0,2*Math.PI);c.fill();
            c.fillStyle="#dcc19a";c.fillRect(x+15,y+15,4,4);
          }
          c.fillStyle="#b89978";c.fillRect(14,148,229,4);
        }
      }else if(!office){
        c.fillStyle=["#bca998","#dfcab4","#a499a2","#a4ada5"][i%4];
        c.fillRect(13,13,31+rnd()*36,227);c.fillRect(204-rnd()*20,13,39,227);
        c.fillStyle="rgba(61,56,63,.24)";
        for(let k=0;k<4;k++)c.fillRect(19+k*9,13,3,226);
        if(i%3===0)for(let y=17;y<112;y+=9){c.fillStyle="#b7ada0";c.fillRect(14,y,228,4);}
      }
      c.fillStyle="rgba(215,237,239,.12)";c.beginPath();c.moveTo(14,16);c.lineTo(147,16);c.lineTo(55,143);c.lineTo(14,170);c.fill();
      m.fillStyle=i%4===0?"#000":shop?"#8b6241":["#ffca91","#ffc880","#f0b37b"][i%3];
      m.fillRect(14,14,228,226);
      m.fillStyle="rgba(0,0,0,.52)";m.fillRect(14,155,228,85);
      for(let k=0;k<(office?2:1);k++){
        const x=office?84+k*84:126;
        c.fillStyle="#394b55";c.fillRect(x-4,9,7,236);
        m.fillStyle="#000";m.fillRect(x-4,9,7,236);
      }
      for(const ctx of [c,m]){
        ctx.fillStyle=ctx===m?"#000":"#4d5960";ctx.fillRect(9,shop?63:85,237,6);
      }
      c.fillStyle="#e0d9c6";c.fillRect(2,246,252,4);
      c.restore();m.restore();
    }
    const mat=new T.MeshStandardMaterial({map:texture(el),emissive:0xffffff,emissiveMap:texture(mask),emissiveIntensity:.02,roughness:.45,side:T.DoubleSide});
    windowGlow.push(mat); return mat;
  }
  const businesses=[
    ["HOTEL CORAL","OCEAN CLUB","#225e66","#ffcfad"],["ASTOR","CINE • 35 MM","#852d48","#ffdd99"],
    ["ARCADE PIXEL","SALÓN RECREATIVO","#342445","#72eee0"],["RADIO MAR","98.6 FM","#17555a","#ffcd7c"],
    ["PALMA DINER","ABIERTO 24 H","#276f75","#ffdfbb"],["FLAMINGO","HOTEL & TERRAZA","#905574","#ffe9d0"],
    ["BRISA MOTOR","SERVICIO Y RECAMBIOS","#35465b","#ffc380"],["BAZAR SOL","PRENSA Y REVISTAS","#a24d41","#ffe8b1"],
    ["BAHÍA DISCOS","VINILOS • CINTAS","#3a4565","#ffabbd"],["CAFFÈ LUNA","HELADOS ARTESANOS","#457a6c","#fff2c9"],
    ["MAREA","CLUB NÁUTICO","#31576c","#e4dcb3"],["ATLÁNTICO","PENSIONES","#674d60","#efcb96"],
    ["LÍNEA 06","PALMA • MARINA","#264d5b","#eac68c"],["PLAYA AZUL","SOCORRISMO","#297c80","#fff0d3"],
    ["BANCO PALMA","CAJA Y DEPÓSITOS","#315b62","#ffdf95"],["BANCO DEL VIENTO","CAJA Y DEPÓSITOS","#3a526f","#ffdf95"]
  ];
  function signAtlas() {
    const el=canvas(2048,1024),c=el.getContext("2d");
    businesses.forEach(function(a,i){
      const x=i%4*512,y=Math.floor(i/4)*256;c.save();c.translate(x,y);
      c.fillStyle=a[2];c.fillRect(0,0,512,256);
      c.strokeStyle=a[3];c.lineWidth=2;c.strokeRect(10,12,492,232);
      c.fillStyle=a[3];
      // The stepped fan and ruled lettering follow the architecture on the seafront.
      for(let j=0;j<5;j++){const v=8+j*4;c.fillRect(220+j*15,61-v,8,v);}
      c.fillRect(49,62,151,2);c.fillRect(312,62,151,2);
      c.font=(i===5||i===9?"italic bold ":"bold ")+(i===1?"94px Georgia":"70px Arial");
      c.textAlign="center";c.textBaseline="middle";c.fillText(a[0],256,124,455);
      c.font="bold 21px Arial";c.fillText(a[1],256,194,449);c.restore();
      signs.set(a[0],i);
    });
    const t=texture(el);
    const mat=new T.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.21,roughness:.65,side:T.DoubleSide});
    windowGlow.push(mat); return mat;
  }
  function uvCell(i) {
    const x=(i%4)/4+.001,y=1-Math.floor(i/4)/4-.001, size=.248;
    return [x,y-size,x+size,y-size,x+size,y,x,y];
  }
  function init(mats) {
    surface(mats.road,0x50535a,7,"road");surface(mats.curb,0xcabaac,5,"paving");
    surface(mats.beach,0xdbc29a,8,"sand");surface(mats.grass,0x839469,4,"grass");
    shared.windows=windows();shared.sign=signAtlas();
    shared.whiteRoad=paint(0xe4ddca);shared.yellowRoad=paint(0xe7b867);
    shared.shelterGlass=new T.MeshStandardMaterial({color:0x79b9bd,roughness:.26,transparent:true,opacity:.38,side:T.DoubleSide,depthWrite:false});
  }
  function sign(parent,id,x,y,z,w,h) {
    const idx=typeof id==="string"?signs.get(id):id;
    box(parent,dark,x,y,z-.07,w+.12,h+.12,.14);
    quad(parent,shared.sign,[x-w/2,y-h/2,z+.015],[x+w/2,y-h/2,z+.015],
      [x+w/2,y+h/2,z+.015],[x-w/2,y+h/2,z+.015],uvCell(idx));
  }
  function pickFront(x,z,xRoads,zRoads) {
    let distance=Infinity,yaw=0;
    for(const n of xRoads) if(Math.abs(n-x)<distance){distance=Math.abs(n-x);yaw=Math.sign(n-x)*Math.PI/2;}
    for(const n of zRoads) if(Math.abs(n-z)<distance){distance=Math.abs(n-z);yaw=n>z?0:Math.PI;}
    return yaw;
  }
  function glazing(parent,w,d,h,lobby,theme,seed) {
    const positions=[],uv=[],indices=[];
    const floors=Math.max(1,Math.round((h-lobby)/3.03)),fh=(h-lobby)/floors;
    const faces=[
      {len:w,p:(a,b)=>[a,b,d/2+.033]}, {len:d,p:(a,b)=>[w/2+.033,b,-a]},
      {len:w,p:(a,b)=>[-a,b,-d/2-.033]}, {len:d,p:(a,b)=>[-w/2-.033,b,a]}
    ];
    for(const face of faces){
      const count=Math.max(2,Math.floor((face.len-1.0)/(theme===1?2.8:3.3)));
      const bay=(face.len-.85)/count;
      for(let f=0;f<floors;f++) for(let i=0;i<count;i++){
        const lo=-face.len/2+.425+bay*(i+.5),half=bay*(theme===1?.45:.34);
        const bottom=lobby+f*fh+fh*(theme===1?.09:.21),top=lobby+(f+1)*fh-.33;
        const cell=theme*4+(Math.abs(i*11+f*29+Math.floor(seed)+Math.floor(i*f*.6))%4);
        const base=positions.length/3;
        positions.push(...face.p(lo-half,bottom),...face.p(lo+half,bottom),...face.p(lo+half,top),...face.p(lo-half,top));
        uv.push(...uvCell(cell));indices.push(base,base+1,base+2,base,base+2,base+3);
      }
    }
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();mesh(parent,g,shared.windows);
    return { floors,fh };
  }
  function shopBays(w) {
    const bays=Math.max(3,Math.floor(w/3)),bw=(w-1.25)/bays,door=Math.floor(bays/2);
    return {bays,bw,door,doorX:-w/2+.625+bw*(door+.5)};
  }
  function shopfront(g,w,d,brand,accent,style) {
    const z=d/2+.06,{bays,bw,door}=shopBays(w);
    box(g,dark,0,1.52,z,w-.55,2.77,.16);
    for(let i=0;i<bays;i++){
      const x=-w/2+.625+bw*(i+.5),half=bw*.485,y=i===door?.15:.40;
      quad(g,shared.windows,[x-half,y,z+.10],[x+half,y,z+.10],[x+half,2.78,z+.10],[x-half,2.78,z+.10],uvCell(12+(i+brand)%4));
      box(g,ivory,x-half-.04,1.52,z+.135,.078,2.92,.14);
      if(i===door){
        box(g,brass,x+half*.77,1.13,z+.20,.043,.47,.045);
        box(g,stone,x,.11,z+.45,bw,.16,.8);
        placardFace(g,"ABIERTO",x,1.65,z+.21,.71,.22,"#286a61");
      }
    }
    const length=Math.min(w-.9,style===0?w*.85:12.3);
    if(style===0){
      box(g,ivory,0,3.10,z+.96,w+.44,.39,2.36);
      box(g,accent,0,3.12,z+2.151,w+.43,.095,.082);
      sign(g,brand,0,3.98,z+1.93,length,1.34);
      for(let i=-1;i<=1;i+=2)cylinder(g,brass,i*(w*.5-.70),1.53,z+1.67,.074,.084,3.03,12);
    }else{
      sign(g,brand,0,3.89,z+.20,length,1.21);
      const awningW=w-.68, strips=Math.max(8,Math.round(awningW/.57)),sw=awningW/strips;
      for(let i=0;i<strips;i++){
        const x=-awningW/2+i*sw,mat=i%2?ivory:accent;
        quad(g,mat,[x,2.84,z+1.52],[x+sw,2.84,z+1.52],[x+sw,3.35,z+.13],[x,3.35,z+.13]);
        box(g,mat,x+sw/2,2.72,z+1.52,sw,.245,.044);
      }
    }
  }
  function artDeco(g,w,d,h,color,accent,brand) {
    const f=d/2, roof=paint(0xb0a397);
    for(const yy of [h-.57,h+.08]) box(g,ivory,0,yy,0,w+.54,.21,d+.48);
    box(g,roof,0,h+.18,0,w-.4,.16,d-.4);
    box(g,color,0,h+1.03,-d*.05,w*.77,1.78,d*.74);
    box(g,ivory,0,h+1.98,-d*.05,w*.8,.18,d*.76);
    box(g,color,0,h+2.59,-d*.07,w*.51,1.10,d*.52);
    for(let i=-1;i<=1;i++){
      const y=h+2.4-Math.abs(i)*.67;
      box(g,ivory,i*.70,(y+4.8)/2,f+.18,.44,y-4.8,.47);
      box(g,accent,i*.70,(y+4.8)/2,f+.43,.085,y-4.8,.045);
    }
    for(const signSide of [-1,1]){
      box(g,ivory,signSide*(w/2-.39),(h+4.75)/2,f+.03,.25,h-4.75,.28);
      for(let i=0;i<3;i++) box(g,accent,signSide*w*.32,h-i*.37,f+.15,w*.28,.085,.12);
    }
    shopfront(g,w,d,brand,accent,0);
  }
  function balcony(g,x,y,z,w) {
    box(g,ivory,x,y,z+.57,w,.19,1.27);
    box(g,steel,x,y+.94,z+1.15,w-.05,.061,.065);
    box(g,steel,x,y+.50,z+1.15,w-.05,.041,.045);
    for(const side of [-1,1]){
      const sx=x+side*(w/2-.08);
      box(g,steel,sx,y+.94,z+.6,.061,.061,1.15);
      box(g,steel,sx,y+.48,z+1.15,.048,.92,.048);
    }
    for(let a=-w/2+.68;a<w/2-.18;a+=.7)box(g,steel,x+a,y+.46,z+1.15,.034,.88,.034);
  }
  function rooftop(g,w,d,h,rnd) {
    for(let i=0;i<2;i++){
      const x=(rnd()-.5)*w*.51,z=(rnd()-.5)*d*.55;
      box(g,steel,x,h+.58,z,1.65,1.04,1.23);
      box(g,stone,x,h+1.13,z,1.77,.13,1.34);
      for(let j=0;j<4;j++)box(g,dark,x,h+.25+j*.17,z+.62,1.34,.054,.03);
    }
    const ax=w*.32,az=-d*.24;
    bar(g,steel,[ax,h,az],[ax,h+3.4,az],.061);
    for(let i=-1;i<=1;i++) bar(g,steel,[ax-.72,h+2.85,az+i*.31],[ax+.72,h+2.85,az+i*.31],.034);
    bar(g,steel,[ax,h+2.85,az-.43],[ax,h+2.85,az+.43],.047);
  }
  function sideFrontages(g,w,d,style,brand) {
    for(const side of [-1,1]){
      const face=new T.Group();face.position.x=side*w/2;face.rotation.y=side*Math.PI/2;g.add(face);
      box(face,stone,0,.24,.048,d,.48,.15);
      const length=d-.9,count=Math.max(2,Math.floor(length/3.5)),bay=length/count;
      for(let i=0;i<count;i++){
        const x=-length/2+(i+.5)*bay;
        if(i===0&&style!==0){
          box(face,steel,x,1.32,.08,1.55,2.52,.12);
          box(face,brass,x+.52,1.12,.17,.22,.07,.07);
        }else{
          const hw=bay*.38;
          quad(face,shared.windows,[x-hw,.60,.084],[x+hw,.60,.084],[x+hw,2.86,.084],[x-hw,2.86,.084],uvCell(12+(i+brand)%4));
          box(face,ivory,x,.58,.13,hw*2+.10,.12,.25);
        }
        box(face,ivory,x-bay*.5,1.81,.065,.16,3.54,.18);
      }
      box(face,style===1?steel:ivory,0,3.37,.13,d+.10,.19,.33);
      if(style===0||style===2){
        const x=length*.32;
        box(face,stone,x,4.11,.26,1.25,.69,.50);
        for(let n=0;n<4;n++)box(face,dark,x,3.90+n*.12,.52,1.06,.044,.035);
        box(face,stone,-length*.42,2.04,.12,.10,4.08,.14);
      }
    }
    const back=new T.Group();back.rotation.y=Math.PI;back.position.z=-d/2;g.add(back);
    box(back,steel,0,1.44,.05,Math.min(w*.53,4.65),2.88,.12);
    for(let i=0;i<13;i++)box(back,dark,0,.22+i*.2,.125,Math.min(w*.53,4.65),.027,.023);
    box(back,ivory,0,3.02,.37,Math.min(w*.60,5.25),.17,.77);
  }
  function building(world,o) {
    const {x,z,width,depth,height:h,kind,color,brand}=o;
    const east=x>300,bank=brand===14||brand===15,residential=!bank&&(!!o.home||(east&&h<19));
    const xRoads=east?[350,425,500]:[-210,-150,-75,0,75,150,210];
    const yaw=o.yaw===undefined?pickFront(x,z,xRoads,[-210,-150,-75,0,75,150,210]):o.yaw;
    const sideways=Math.abs(Math.sin(yaw))>.7,w=sideways?depth:width,d=sideways?width:depth;
    const g=new T.Group();g.rotation.y=yaw;g.position.set(x,.17,z);world.add(g);
    const body=paint(color),rnd=rng((x+250)*871+(z+250)*31);
    const style=residential?2:brand===0||brand===1||kind===0?0:kind===3?1:2;
    const accent=neon([0xfa869b,0x73cabe,0xe9aa6e,0x82c9cf][kind%4]);
    const lobby=residential?2.9:4.7;
    box(g,body,0,h/2,0,w,h,d);
    const face=glazing(g,w,d,h,lobby,style,rnd()*99);
    if(residential){
      const rise=Math.min(2.8,d*.17),eave=w/2+.42,f=d/2+.46;
      quad(g,tileRed,[-eave,h,f],[eave,h,f],[eave,h+rise,0],[-eave,h+rise,0]);
      quad(g,tileRed,[eave,h,-f],[-eave,h,-f],[-eave,h+rise,0],[eave,h+rise,0]);
      // Hip ends close the gables under their terracotta eaves.
      for(const side of [-1,1]){
        quad(g,ivory,[side*eave,h,-f],[side*eave,h,f],[side*eave,h+rise,0],[side*eave,h+rise,0]);
        for(let i=1;i<6;i++)bar(g,tileRed,[-eave,h+rise*(1-i/6)+.02,side*f*i/6],[eave,h+rise*(1-i/6)+.02,side*f*i/6],.075);
      }
      box(g,ivory,0,h,0,w+.84,.25,d+.88);
      box(g,wood,0,1.30,d/2+.06,1.50,2.60,.14);
      box(g,brass,.50,1.08,d/2+.16,.15,.043,.055);
      placardFace(g,"CASA",0,1.74,d/2+.17,.52,.19,"#477776");
      box(g,ivory,0,2.86,d/2+1.14,Math.min(w-1,6.6),.21,2.5);
      for(const side of [-1,1]){
        box(g,ivory,side*2.35,1.43,d/2+2.12,.19,2.85,.19);
        box(g,green,side*(w*.29),1.60,d/2+.09,2.2,1.37,.13);
      }
      box(g,stone,0,.13,d/2+.85,Math.min(w-1,6.7),.24,2.7);
    }else{
      if(style===0)artDeco(g,w,d,h,body,accent,brand);
      else{
        const fascia=style===1?steel:ivory;
        box(g,fascia,0,h+.12,0,w+.54,.35,d+.54);
        for(let f=0;f<face.floors;f++){
          const yy=lobby+f*face.fh;
          if(style===1||f%2===0)box(g,fascia,0,yy-.07,0,w+.19,.14,d+.19);
          if(style===2&&f%2===0){
            for(const side of [-1,1])balcony(g,side*w*.274,yy+.23,d/2,Math.min(5.6,w*.34));
          }
        }
        if(style===1)for(let i=-1;i<=1;i++)box(g,ivory,i*w*.36,(h+lobby)/2,d/2+.11,.15,h-lobby,.28);
        shopfront(g,w,d,brand,style===1?green:paint([0xb86866,0x57908d,0xc0804e][Math.floor(rnd()*3)]),style===1?0:1);
      }
      sideFrontages(g,w,d,style,brand);
      rooftop(g,w,d,h,rnd);
    }
    const doorX=residential?0:shopBays(w).doorX,front=d/2+.23,sin=Math.sin(yaw),cos=Math.cos(yaw);
    const number=Math.abs(Math.round(x*1.35+z*.73)),variant=number%2;
    return {x:x+cos*doorX+sin*front,z:z-sin*doorX+cos*front,yaw,sin,cos,
      home:residential,bank,brand,variant,label:residential?["Casa Jacaranda","Casa Brisa","Casa Azahar"][number%3]+" · "+(number%190+1):businesses[brand][0]};
  }
  function placard(name,bg="#25515a",fg="#efe5c9") {
    const key=name+bg;
    if(signs.has(key))return signs.get(key);
    const el=canvas(512,96),c=el.getContext("2d");
    c.fillStyle=bg;c.fillRect(0,0,512,96);
    c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(6,6,500,84);
    c.fillStyle=fg;c.font="bold 44px Arial";c.textAlign="center";c.textBaseline="middle";
    c.fillText(name,256,50,476);
    const mat=new T.MeshStandardMaterial({map:texture(el),emissive:0x21201b,roughness:.7,side:T.DoubleSide});
    signs.set(key,mat);return mat;
  }
  function placardFace(g,name,x,y,z,w,h,bg) {
    box(g,dark,x,y,z-.048,w+.035,h+.035,.09);
    quad(g,placard(name,bg),[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]);
  }
  function kiosk(world,x,z,rotation) {
    const g=new T.Group();g.position.set(x,.17,z);g.rotation.y=rotation;world.add(g);
    box(g,paint(0xefb198),0,1.24,0,3.8,2.48,2.3);
    for(let i=0;i<9;i++)box(g,ivory,0,.24+i*.22,1.16,3.76,.032,.02);
    box(g,dark,0,1.81,1.19,3.02,1.11,.07);
    box(g,wood,0,1.24,1.47,3.60,.14,.67);
    for(const side of [-1,1])bar(g,wood,[side*1.7,1.26,1.49],[side*1.7,2.73,1.49],.076);
    box(g,green,0,2.68,.22,4.35,.20,3.3);
    sign(g,9,0,2.93,1.64,3.75,.72);
    for(let i=0;i<5;i++){
      const flavor=paint([0xc87970,0xf5c580,0xaa86a1,0x88af8b,0xf0cd91][i]);
      cylinder(g,flavor,-1.2+i*.55,1.43,1.39,.14,.14,.26,12);
    }
  }
  function lifeguard(world,x,z) {
    const g=new T.Group();g.position.set(x,-.08,z);g.rotation.y=-Math.PI*.46;world.add(g);
    for(const xx of [-1.57,1.57])for(const zz of [-1.43,1.43]){
      box(g,wood,xx,1.04,zz,.21,2.08,.21);
      bar(g,wood,[xx,.22,zz],[xx,1.89,-zz],.12);
    }
    box(g,wood,0,2.04,.17,4.7,.19,4.25);
    box(g,paint(0x64afa8),0,3.13,-.39,3.7,2.12,2.57);
    for(let i=0;i<11;i++)box(g,ivory,0,2.17+i*.17,.91,3.69,.035,.038);
    box(g,dark,0,3.44,.95,2.83,.77,.09);
    for(let i=-1;i<=1;i++)box(g,ivory,i*.91,3.44,1,.058,.81,.065);
    box(g,paint(0xed846b),0,4.3,-.03,4.64,.24,3.66).rotation.x=.075;
    sign(g,13,0,2.5,1.00,2.94,.63);
    for(const xx of [-.54,.54])bar(g,wood,[xx,.08,4.23],[xx,2.05,2.28],.11);
    for(let i=0;i<8;i++)box(g,wood,0,.19+i*.25,4.11-i*.248,1.21,.083,.30);
    const ring=mesh(g,new T.TorusGeometry(.31,.081,8,24),paint(0xe77358),1.72,2.81,1.02);
    box(g,ivory,ring.position.x,2.50,1.045,.14,.13,.09);
    bar(g,steel,[1.76,3.95,-.8],[1.76,6.45,-.8],.05);
    quad(g,paint(0xeab66d),[1.76,6.02,-.8],[2.79,6.06,-.66],[2.62,6.42,-.57],[1.76,6.43,-.8]);
  }
  function bench(g,x,z) {
    for(let i=0;i<4;i++)box(g,wood,x,.56,z-.21+i*.14,2.45,.086,.114);
    for(let i=0;i<3;i++)box(g,wood,x,.79+i*.15,z-.31,2.45,.10,.08);
    for(const dx of [-.91,.91]){
      box(g,steel,x+dx,.30,z,.082,.55,.46);
      bar(g,steel,[x+dx,.27,z-.21],[x+dx,1.12,z-.32],.064);
    }
  }
  function shelter(world,x,z,yaw) {
    const g=new T.Group();g.position.set(x,.18,z);g.rotation.y=yaw;world.add(g);
    box(g,stone,0,.035,0,6.18,.075,2.39);
    for(const sx of [-2.7,0,2.7])box(g,steel,sx,1.41,-.89,.09,2.8,.09);
    for(const sx of [-1.35,1.35]){
      box(g,shared.shelterGlass,sx,1.49,-.88,2.57,2.49,.045);
      box(g,ivory,sx,1.36,-.84,2.56,.075,.016);
    }
    box(g,green,0,2.93,0,6.02,.16,2.37);
    placardFace(g,"LÍNEA 06 · MARINA",0,2.78,1.15,4.17,.30);
    bench(g,-.7,-.12);
    sign(g,12,2.11,1.50,-.76,1.05,1.74);
    cylinder(g,steel,3.45,1.61,.39,.054,.07,3.2);
    placardFace(g,"BUS",3.45,3.09,.45,.69,.42,"#a34f45");
    box(g,ivory,3.45,1.83,.45,.42,.65,.09);
  }
  function bin(g,x,z) {
    cylinder(g,green,x,.49,z,.31,.27,.87,12);cylinder(g,dark,x,.96,z,.33,.32,.11);
    for(let i=0;i<8;i++){
      const a=i/8*Math.PI*2;
      box(g,steel,x+Math.cos(a)*.285,.49,z+Math.sin(a)*.285,.027,.69,.027);
    }
  }
  function hydrant(g,x,z) {
    const red=paint(0xb75647);
    cylinder(g,red,x,.42,z,.17,.19,.70);cylinder(g,red,x,.82,z,.08,.23,.17);
    box(g,red,x,.51,z,.60,.21,.23);
    for(const side of [-1,1])box(g,brass,x+side*.30,.51,z,.07,.23,.25);
  }
  function crossingLight(world,x,z,axis,offset,streetName) {
    const g=new T.Group();g.position.set(x,.17,z);g.rotation.y=axis?Math.PI/2:0;world.add(g);
    cylinder(g,steel,0,2.17,0,.084,.15,4.32);
    box(g,dark,0,3.78,.09,.43,1.21,.36);
    const phase=offset*2+axis;
    if(!signals[phase]){
      signals[phase]=[0,1,2].map(()=>new T.MeshStandardMaterial({color:0x281e20,emissive:0x281e20,roughness:.42}));
    }
    for(let i=0;i<3;i++){
      const lens=cylinder(g,signals[phase][i],0,4.17-i*.37,.30,.132,.132,.065,16);
      lens.rotation.x=Math.PI/2;
      box(g,dark,0,4.32-i*.37,.36,.33,.043,.20);
    }
    if(streetName)placardFace(g,streetName,.44,2.80,.10,2.34,.33);
  }
  const avenueNames=["AV. DEL FARO","PALMA REAL","COSTA DEL SOL","AV. CORAL","LA MARINA"];
  function furniture(world,xRoads,zRoads) {
    const loose=new T.Group();world.add(loose);
    xRoads.forEach((x,ix)=>zRoads.forEach((z,iz)=>{
      if((ix+iz)%2!==0)return;
      const phase=(ix+iz*3)%3;
      intersections.push({x,z,phase});
      crossingLight(world,x+11.65,z+11.65,0,phase,avenueNames[iz%5]);
      crossingLight(world,x-11.65,z-11.65,1,phase,null);
      bin(loose,x-12.65,z+16);hydrant(loose,x+15,z-10.95);
    }));
    [[11.7,25,-Math.PI/2],[-87,110,Math.PI/2],[109,-63,0],[-114,-162,Math.PI],
      [162,111,-Math.PI/2],[437,34,-Math.PI/2],[381,-87,Math.PI]].forEach(v=>shelter(world,...v));
    kiosk(world,220,88,-Math.PI/2);kiosk(world,-23,54,-Math.PI/2);
    lifeguard(world,229,62);lifeguard(world,229,-91);
    for(let i=0;i<20;i++){
      const z=-198+i*20;
      if(Math.abs(z)<18)continue;
      box(loose,wood,219.4,.046,z,4.62,.12,19.96);
      for(let j=0;j<20;j++)box(loose,stone,219.4,.113,z-9.75+j,4.61,.009,.021);
      for(const dz of [-9.7,-4.7,.3,5.3])box(loose,ivory,221.80,.63,z+dz,.13,1.16,.13);
      bar(loose,wood,[221.8,1.14,z-10],[221.8,1.14,z+10],.09);
      if(i%3===0)bin(loose,217.67,z+4);
    }
    // Mooring posts and warm bollard lights guide the way along the walkable pier.
    for(let x=225;x<=279;x+=6)for(const z of [135.25,144.75]){
      cylinder(loose,wood,x,.58,z,.13,.16,1.05);
      cylinder(loose,neon(0xffcd86),x,1.15,z,.14,.14,.12);
    }
  }
  function roadMarkings(world,main,east) {
    const g=new T.Group();world.add(g);
    const white=shared.whiteRoad,yellow=shared.yellowRoad;
    function segment(alongZ,fixed,from,to,perimeter) {
      if(to-from<1.6)return;
      function stripe(offset,middle,width,length,mat) {
        const x=alongZ?fixed+offset:middle,z=alongZ?middle:fixed+offset;
        const m=box(g,mat,x,.181,z,alongZ?width:length,.013,alongZ?length:width);
        m.castShadow=false;
      }
      const middle=(from+to)/2,len=to-from;
      for(const side of [-1,1]){
        stripe(side*.14,middle,.12,len,yellow);
        stripe(side*(perimeter?4.1:8.75),middle,.13,len,white);
        if(!perimeter)for(let s=from+3;s<to-2;s+=10)stripe(side*4.55,s,.115,3.65,white);
      }
    }
    function street(alongZ,fixed,lo,hi,junctions,perimeter=false) {
      let prev=lo;
      for(const cross of junctions){
        const margin=Math.abs(cross)===210?5.3:10.45;
        segment(alongZ,fixed,prev,cross-margin,perimeter);prev=cross+margin;
      }
      segment(alongZ,fixed,prev,hi,perimeter);
    }
    const full=[-210,...main,210];
    for(const n of main){street(true,n,-216,216,full);street(false,n,-216,216,full);}
    for(const edge of [-210,210]){street(true,edge,-214,214,full,true);street(false,edge,-214,214,full,true);}
    for(const x of east)street(true,x,-202,202,main);
    for(const z of main)street(false,z,316,534,east);
    function pedestrianCross(x,z) {
      for(const side of [-1,1]){
        for(let i=-8;i<=8;i+=1.55){
          const a=box(g,white,x+i,.184,z+side*11.4,.69,.012,2.12);
          const b=box(g,white,x+side*11.4,.184,z+i,2.12,.012,.69);
          a.castShadow=b.castShadow=false;
        }
        box(g,white,x+side*4.64,.183,z+side*14.05,8.05,.013,.21).castShadow=false;
        box(g,white,x+side*14.05,.183,z-side*4.64,.21,.013,8.05).castShadow=false;
      }
    }
    for(const x of [...main,...east])for(const z of main)pedestrianCross(x,z);
  }
  function landmark(world,x,z,name,yaw) {
    const g=new T.Group();g.position.set(x,.17,z);g.rotation.y=yaw;world.add(g);
    for(const side of [-1,1])box(g,brass,side*1.7,1.32,0,.11,2.63,.11);
    placardFace(g,name,0,2.05,.058,3.89,.69);
  }
  function signalState(group,axis,elapsed) {
    const phase=(elapsed+group*3.2+axis*9)%18;
    return phase<7?2:phase<9?1:0;
  }
  function trafficLimit(x,z,dx,dz,time){
    let limit=Infinity;
    const axis=Math.abs(dz)>Math.abs(dx)?0:1;
    for(const crossing of intersections){
      const rx=crossing.x-x,rz=crossing.z-z,ahead=rx*dx+rz*dz;
      if(ahead<11||ahead>33||Math.abs(rx*dz-rz*dx)>8.35)continue;
      if(signalState(crossing.phase,axis,time)!==2)limit=Math.min(limit,Math.sqrt(12*Math.max(0,ahead-17)));
    }
    return limit;
  }
  function update(night,elapsed){
    for(const m of windowGlow)m.emissiveIntensity=.08+night*1.22;
    for(const m of materialsByColor.values())m.emissiveIntensity=.42+night*1.45;
    signals.forEach((set,key)=>{
      const active=signalState(Math.floor(key/2),key%2,elapsed);
      set.forEach((m,i)=>{
        m.color.copy(i===active?signalColors[i]:signalNight);
        m.emissive.copy(m.color);m.emissiveIntensity=i===active?1.3+night:.04;
      });
    });
  }
  window.CostaUrban={init,tileGeometry,building,roadMarkings,furniture,landmark,update,trafficLimit};
})();
