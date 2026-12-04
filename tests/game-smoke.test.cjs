const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

test('el juego completo conecta armería, controles, policías y recuperación',async()=>{
  const nodes=new Map(),storage={'costa-palma-86-progress':JSON.stringify({cash:2500})};
  const drawing=new Proxy({}, {get(target,key){
    if(key in target)return target[key];
    if(key==='measureText')return text=>({width:text.length*10});
    if(key==='createImageData'||key==='getImageData')return (w,h)=>({data:new Uint8ClampedArray(w*h*4)});
    if(key==='createLinearGradient'||key==='createRadialGradient')return ()=>({addColorStop(){}});
    return ()=>{};
  }});
  function node(tag='div'){
    const listeners=new Map(),classes=new Set();
    const element={tagName:tag.toUpperCase(),style:{setProperty(){}},children:[],textContent:'',hidden:false,
      classList:{contains:c=>classes.has(c),add:(...args)=>args.forEach(c=>classes.add(c)),
        remove:(...args)=>args.forEach(c=>classes.delete(c)),toggle(c,force){const add=force===undefined?!classes.has(c):force;if(add)classes.add(c);else classes.delete(c);return add;}},
      append(...args){this.children.push(...args);},appendChild(child){this.children.push(child);},
      replaceChildren(...args){this.children=args;},setAttribute(){},getContext:()=>drawing,
      addEventListener(name,fn){if(!listeners.has(name))listeners.set(name,[]);listeners.get(name).push(fn);},
      fire(name,event={}){for(const fn of listeners.get(name)||[])fn(event);},
      click(){this.fire('click');},focus(){},getBoundingClientRect:()=>({width:172,height:101}),
      querySelector(selector){if(!this._child)this._child=node(selector);return this._child;}
    };
    Object.defineProperty(element,'innerHTML',{set(html){
      for(const match of html.matchAll(/<([\w-]+)([^>]*\bid="([^"]+)"[^>]*)>/g)){
        const child=node(match[1]),cls=/\bclass="([^"]+)"/.exec(match[2]);
        if(cls)child.classList.add(...cls[1].split(' '));nodes.set(match[3],child);
      }
    }});
    return element;
  }
  const windowEvents=node(),documentEvents=node(),document={head:node('head'),body:node('body'),
    createElement:node,getElementById:id=>nodes.get(id),addEventListener:documentEvents.addEventListener,
    activeElement:null,hidden:false,pointerLockElement:null};
  let frame;
  const context=vm.createContext({document,innerWidth:1280,innerHeight:900,devicePixelRatio:1,
    console:{warn(){},log(){},error:console.error},performance:{now:()=>0},
    setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},
    requestAnimationFrame:fn=>{frame=fn;},addEventListener:windowEvents.addEventListener,
    localStorage:{getItem:key=>storage[key]||null,setItem:(key,value)=>{storage[key]=value;}}});
  context.window=context;
  const root=path.join(__dirname,'..');
  for(const name of ['three.min.js','mesh-kit.js','character.js','people.js','vehicles.js','city.js','interiors.js','crime.js','combat.js']){
    vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),context,{filename:name});
  }
  // Only the GPU and canvas drawing are stubbed; world geometry, UI handlers and game rules are real.
  context.THREE.WebGLRenderer=class{constructor(){this.shadowMap={};this.domElement=node('canvas');}
    setPixelRatio(){}setSize(){}render(){} };
  context.THREE.PMREMGenerator=class{fromEquirectangular(){return {texture:new context.THREE.Texture()};}dispose(){} };
  context.CostaSoldier={load:()=>Promise.reject(new Error('Use built-in character during this test'))};
  let source=fs.readFileSync(path.join(root,'game3d.js'),'utf8');
  source=source.replace(/\}\)\(\);\s*$/,
    'window.__game={crime:crime,combat:combat,avatar:avatar,doors:entrances,world:world,keys:keys,get cash(){return cash;},get running(){return running;}};\n})();');
  vm.runInContext(source,context,{filename:'game3d.js'});await Promise.resolve();
  const game=context.__game;assert.ok(game);assert.equal(nodes.get('job-list').children.length,5);
  assert.equal(game.doors.filter(d=>d.bank).length,2);
  nodes.get('start-job').click();assert.equal(game.running,true);
  windowEvents.fire('keydown',{key:'b',preventDefault(){}});
  assert.equal(game.running,false);assert.equal(nodes.get('shop').classList.contains('hidden'),false);
  assert.equal(nodes.get('shop-list').children.length,2);
  nodes.get('shop-list').children[0].children[1].click();
  assert.equal(game.cash,1900);assert.equal(game.combat.status().ammo,12);
  nodes.get('shop-close').click();assert.equal(game.running,true);
  const car=game.crime.contracts[0].car;game.avatar.position.copy(car.position).add(new context.THREE.Vector3(3,0,0));
  windowEvents.fire('keydown',{key:'f',preventDefault(){}});game.crime.update(1.5);
  assert.equal(game.crime.status().heat,1);assert.equal(game.combat.officers.length,2);
  frame(50);assert.ok(nodes.get('wanted').textContent.includes('★'));
  assert.equal(nodes.get('health-value').textContent,100);
  const bank=game.doors.find(d=>d.bank),room=context.CostaInteriors.obtain(bank);
  assert.ok(room.vault);assert.equal(context.CostaInteriors.canWalk(room,room.vault.x,room.vault.z),true);
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  assert.ok(html.indexOf('src="combat.js"')<html.indexOf('src="game3d.js"'));
});
