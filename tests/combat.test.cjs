const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

function setup(balance=3000,storage={}){
  const context=vm.createContext({console:{warn(){},log(){},error:console.error},
    localStorage:{getItem:key=>storage[key]||null,setItem:(key,value)=>{storage[key]=value;}}});
  context.window=context;
  for(const name of ['three.min.js','mesh-kit.js','combat.js','crime.js']){
    vm.runInContext(fs.readFileSync(path.join(__dirname,'..',name),'utf8'),context,{filename:name});
  }
  const T=context.THREE,world=new T.Group(),keys=new Set(),messages=[],reports=[];
  const state={running:true,room:null,inside:null,door:null,inCar:false,actor:new T.Vector3(0,.18,0),
    pos:new T.Vector3(0,.18,0),keys,footHeight:.18,speed:0};
  const cars=Array.from({length:14},(_,i)=>{const car=new T.Group();car.name='Coche '+i;car.position.set(i*10,.16,-100);return car;});
  state.player=cars[0];
  let combat,cash=balance,defeats=0,boxes=[];
  const crime=context.CostaCrime.create({cars,traffic:[],world,state:()=>state,toast:m=>messages.push(m),
    mode(){},changed(){},award(amount){cash+=amount;},vehiclesChanged(){},openJobs(){},
    enterCar(car){state.inCar=true;state.player=car;state.actor=car.position;},exitCar(){state.inCar=false;return true;},
    onAlarm(level){combat.alarm(level);},pursued(){return combat.seen();}});
  combat=context.CostaCombat.create({world,state:()=>state,
    canMove(room,x,z){return !room||Math.abs(x)<room.W-.3&&Math.abs(z)<room.D-.3;},
    obstacles:()=>boxes,streetExit:door=>({x:door.x+door.sin*2,z:door.z+door.cos*2}),
    aim:()=>({origin:state.actor.clone().add(new T.Vector3(0,1.2,4)),direction:new T.Vector3(0,0,-1)}),
    spend(amount){if(cash<amount)return false;cash-=amount;return true;},toast:m=>messages.push(m),
    heat:()=>crime.status().heat,reportCrime(level,where){reports.push(level);crime.report(level,where);},
    onDefeat(){defeats++;cash=Math.max(0,cash-150);crime.clear();state.room=null;state.inside=null;state.door=null;state.inCar=false;}
  });
  function step(seconds){for(let t=0;t<seconds;t+=.05)combat.update(.05);}
  function oneOfficer(){
    crime.report(1,{x:0,z:0});
    while(combat.officers.length>1)combat.officers.pop().mesh.removeFromParent();
    const o=combat.officers[0];o.mesh.position.set(0,.18,-9);return o;
  }
  return {T,context,world,state,cars,combat,crime,messages,reports,storage,step,oneOfficer,
    get cash(){return cash;},get defeats(){return defeats;},set boxes(value){boxes=value;}};
}

test('compras con dinero del juego, saldo insuficiente, cambio de arma y persistencia',()=>{
  const e=setup(700),{combat}=e;
  assert.equal(combat.shoot(),false);assert.equal(combat.buy(1),false);assert.equal(e.cash,700);
  assert.equal(combat.buy(0),true);assert.equal(e.cash,100);
  assert.equal(combat.status().ammo,12);assert.equal(combat.status().reserve,48);
  assert.equal(combat.buy(0,true),true);assert.equal(e.cash,20);
  assert.equal(combat.buy(0,true),false);assert.equal(e.cash,20);
  assert.equal(combat.select(1),false);
  const next=setup(20,e.storage);assert.equal(next.combat.status().selected,0);
  assert.equal(next.combat.status().reserve,96);
});

test('robar un coche y comenzar un atraco hacen venir a policías visibles',()=>{
  const e=setup(),{state,crime,cars,combat}=e;
  state.pos.copy(cars[10].position);state.keys.add('f');crime.steal(cars[10]);crime.update(1.5);
  assert.equal(crime.status().heat,1);assert.equal(combat.officers.length,2);
  assert.ok(combat.officers.every(o=>o.mesh.parent===e.world));
  crime.clear();combat.update(.05);
  state.inCar=false;state.room={scene:new e.T.Scene(),W:6.25,D:6.8,vault:{x:0,z:-4}};
  state.inside=state.room;state.door={bank:true,x:25,z:-112,sin:-1,cos:0,label:'Banco Palma'};
  state.pos.set(0,.18,-4);state.actor=state.pos;state.keys.clear();state.keys.add('e');
  crime.interact();assert.equal(crime.status().heat,3);assert.equal(combat.officers.length,4);
  assert.ok(combat.officers.every(o=>o.room===null));
});

test('la policía persigue al jugador y dispara, pero las paredes bloquean el daño',()=>{
  const e=setup(),o=e.oneOfficer();
  o.mesh.position.set(0,.18,-25);e.combat.update(.1);
  assert.ok(o.mesh.position.z>-25,'El agente se acerca al jugador');
  o.mesh.position.set(0,.18,-9);o.cooldown=0;e.combat.update(.05);
  assert.equal(e.combat.status().health,93);assert.equal(e.combat.seen(),true);
  e.boxes=[{x:0,z:-4,hw:50,hd:1,h:10}];o.cooldown=0;
  const health=e.combat.status().health;e.combat.update(.05);
  assert.equal(e.combat.status().health,health);assert.equal(e.combat.seen(),false);
});

test('apuntar y disparar consume balas, abate policías y aumenta la alerta',()=>{
  const e=setup(),o=e.oneOfficer();e.combat.buy(0);
  for(let i=0;i<3;i++){assert.equal(e.combat.shoot(),true);e.step(.31);}
  assert.equal(o.health,0);assert.equal(e.combat.status().ammo,9);
  assert.equal(e.crime.status().heat,3);assert.ok(e.reports.includes(3));
  assert.ok(e.messages.some(m=>m.includes('abatido')));
});

test('los disparos del jugador tampoco atraviesan paredes; la recarga usa la reserva',()=>{
  const e=setup(),o=e.oneOfficer();e.combat.buy(0);
  e.boxes=[{x:0,z:-4,hw:50,hd:1,h:10}];e.combat.shoot();
  assert.equal(o.health,100);assert.equal(e.combat.status().ammo,11);
  assert.equal(e.combat.reload(),true);assert.equal(e.combat.shoot(),false);
  e.step(1.4);assert.equal(e.combat.status().ammo,12);assert.equal(e.combat.status().reserve,47);
});

test('caer provoca recuperación, pérdida de dinero y reinicia el atraco y la alerta',()=>{
  const e=setup(),o=e.oneOfficer();
  for(let i=0;i<15;i++){o.cooldown=0;e.combat.update(.05);}
  assert.equal(e.combat.status().health,0);assert.equal(e.combat.status().defeated,true);
  e.step(4.1);assert.equal(e.combat.status().health,100);assert.equal(e.defeats,1);
  assert.equal(e.cash,2850);assert.equal(e.combat.officers.length,0);assert.equal(e.crime.status().heat,0);
});

test('los policías entran en el banco por la puerta y vuelven a salir tras el jugador',()=>{
  const e=setup(),o=e.oneOfficer(),{state}=e;
  const room={scene:new e.T.Scene(),W:6.25,D:6.8};
  const door={x:0,z:-10,sin:0,cos:1};
  state.room=room;state.inside=room;state.door=door;o.mesh.position.set(0,.18,-8.3);
  e.combat.update(.05);assert.equal(o.room,room);assert.equal(o.mesh.parent,room.scene);
  state.room=null;state.inside=null;state.door=null;o.mesh.position.set(0,.18,room.D-1.6);
  e.combat.update(.05);assert.equal(o.room,null);assert.equal(o.mesh.parent,e.world);
});

test('la pausa detiene policías, daño, munición y recargas',()=>{
  const e=setup(),o=e.oneOfficer();e.combat.buy(0);e.combat.shoot();e.combat.reload();
  e.state.running=false;const before=e.combat.status(),position=o.mesh.position.clone();
  e.combat.update(20);assert.equal(e.combat.status().health,before.health);
  assert.equal(e.combat.status().ammo,before.ammo);assert.equal(e.combat.status().reloading,true);
  assert.equal(o.mesh.position.distanceTo(position),0);assert.equal(e.combat.shoot(),false);
});

test('la ruta de persecución rodea los obstáculos sin atravesarlos',()=>{
  const e=setup();
  const canMove=(room,x,z)=>!(x>=3&&x<=9&&Math.abs(z)<4);
  const points=e.context.CostaCombat.route({x:0,z:0},{x:12,z:0},null,canMove);
  assert.ok(points.length>0);assert.ok(points.every(p=>canMove(null,p.x,p.z)));
  assert.ok(points.some(p=>Math.abs(p.z)>=4));
});

test('alejarse del robo no borra la alerta mientras un policía todavía te ve',()=>{
  const e=setup();e.oneOfficer();e.crime.report(1,{x:-200,z:0});
  e.crime.update(30);assert.equal(e.crime.status().heat,1);
  e.boxes=[{x:0,z:-4,hw:50,hd:1,h:10}];
  // Hide every active officer behind the same wall, then finish the escape countdown.
  e.combat.officers.forEach(o=>o.mesh.position.set(0,.18,-9));
  e.crime.update(15);assert.equal(e.crime.status().heat,0);
});
