(function () {
  "use strict";

  var style = document.createElement("style");
  style.textContent = [
    ":root{--cream:#fff2d6;--mint:#78ebc4;--coral:#ff977e;--glass:rgba(5,28,40,.78);--line:rgba(239,251,224,.2)}",
    "*{box-sizing:border-box}html,body{width:100%;height:100%;margin:0;overflow:hidden;background:#0a4058;color:var(--cream);font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}button{font:inherit;color:inherit}",
    "#world,#world canvas{position:fixed;inset:0;width:100%;height:100%;display:block}.grain{position:fixed;inset:0;z-index:3;pointer-events:none;opacity:.13;mix-blend-mode:soft-light;background-image:url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.32'/%3E%3C/svg%3E\")}",
    "#hud{position:fixed;inset:0;z-index:4;pointer-events:none}.brand{position:absolute;top:24px;left:28px;display:flex;align-items:center;gap:12px;text-shadow:0 2px 12px #073043}.badge{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;color:#123849;font-size:22px;background:linear-gradient(145deg,#ffbd71,#ff7d8c);box-shadow:0 10px 24px #06253680;transform:rotate(-5deg)}.brand-name{font-weight:850;font-size:17px;letter-spacing:-.05em;line-height:1}.brand-name b{color:#ffb17e}.brand-sub{margin-top:5px;font:9px ui-monospace,SFMono-Regular,Consolas,monospace;color:#d7e5d7bf;letter-spacing:.14em}",
    ".nav{position:absolute;top:25px;left:50%;transform:translateX(-50%);display:flex;gap:5px;padding:5px;pointer-events:auto;border:1px solid var(--line);border-radius:16px;background:rgba(3,29,40,.62);backdrop-filter:blur(16px)}.nav button{cursor:pointer;border:0;border-radius:11px;background:transparent;padding:9px 13px;color:#c3d7ca;font-size:11px;font-weight:700}.nav button:hover,.nav button.active{background:var(--mint);color:#103b48}",
    ".mission{position:absolute;top:100px;left:28px;width:288px;padding:15px 16px 14px;border:1px solid var(--line);border-radius:16px;background:var(--glass);box-shadow:0 18px 38px #031b2938;backdrop-filter:blur(14px)}.eyebrow{color:var(--mint);font:9px ui-monospace,SFMono-Regular,Consolas,monospace;letter-spacing:.15em;text-transform:uppercase}.mission-title{margin:7px 0 4px;font-size:15px;font-weight:800}.mission-copy{color:#bdd2c5;font-size:11px;line-height:1.45}.mission-bottom{display:flex;gap:8px;align-items:center;justify-content:space-between;padding-top:10px;margin-top:11px;border-top:1px solid var(--line);color:#d8e6d9;font:9px ui-monospace,SFMono-Regular,Consolas,monospace}.tag{padding:5px 8px;border-radius:100px;color:#70ebc4;background:#62dcb922;white-space:nowrap}",
    ".right{position:absolute;top:24px;right:26px;display:grid;justify-items:end;gap:10px}.mapbox{width:184px;padding:6px;border:1px solid var(--line);border-radius:15px;background:var(--glass);box-shadow:0 14px 28px #031a2935;backdrop-filter:blur(14px)}.maphead{display:flex;justify-content:space-between;padding:2px 4px 6px;color:#b7cabd;font:9px ui-monospace,SFMono-Regular,Consolas,monospace;letter-spacing:.13em}.maphead b{color:#ffb57d}#map{width:100%;height:101px;display:block;border-radius:9px;background:#0b6879}.weather{padding:8px 11px;border:1px solid var(--line);border-radius:100px;background:var(--glass);color:#e4efd8;font:10px ui-monospace,SFMono-Regular,Consolas,monospace;letter-spacing:.06em;backdrop-filter:blur(12px)}",
    ".stats{position:absolute;right:26px;bottom:25px;display:flex;gap:9px;align-items:end}.stat{min-width:92px;padding:10px 13px;border:1px solid var(--line);border-radius:15px;background:var(--glass);backdrop-filter:blur(14px)}.stat-label{color:#aac2b6;font:9px ui-monospace,SFMono-Regular,Consolas,monospace;letter-spacing:.14em}.stat-value{margin-top:4px;font-weight:850;font-size:25px;line-height:1;letter-spacing:-.06em}.stat-value small{color:#b7c8bc;font-size:9px;letter-spacing:0}.money{color:#7deac3;font-size:17px;letter-spacing:-.03em}.controls{position:absolute;bottom:23px;left:50%;transform:translateX(-50%);display:flex;gap:11px;align-items:center;padding:8px 12px;border:1px solid #e8f4dc1e;border-radius:15px;background:rgba(3,29,40,.59);color:#bfd1c5;font-size:10px;white-space:nowrap;backdrop-filter:blur(12px)}.keys{display:flex;gap:3px}kbd{min-width:21px;height:20px;padding:0 5px;display:grid;place-items:center;border:1px solid #dff3e247;border-radius:5px;background:#efffe210;color:#f6f1dc;font:8px ui-monospace,SFMono-Regular,Consolas,monospace}.slash{width:1px;height:19px;background:#dff3e22d}",
    "#toast{position:absolute;top:47%;left:50%;padding:11px 17px;transform:translate(-50%,-50%) translateY(8px);border:1px solid #dff3e23f;border-radius:100px;background:rgba(3,29,40,.84);color:#fff3da;box-shadow:0 14px 35px #06182655;font-size:12px;opacity:0;transition:.25s ease}#toast.show{opacity:1;transform:translate(-50%,-50%) translateY(0)}",
    ".screen{position:fixed;z-index:10;inset:0;display:grid;place-items:center;padding:16px;background:linear-gradient(180deg,#0625343d,#071c2bb0);backdrop-filter:blur(3px);transition:opacity .3s ease,visibility .3s ease;pointer-events:auto}.screen.hidden{visibility:hidden;opacity:0;pointer-events:none}.panel{position:relative;width:min(525px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:30px;border:1px solid #e5f5e535;border-radius:26px;background:linear-gradient(145deg,rgba(10,48,60,.97),rgba(7,28,41,.98));box-shadow:0 30px 90px #02131ca6}.panel:before{content:'';position:absolute;top:-135px;right:-120px;width:330px;height:280px;pointer-events:none;background:radial-gradient(ellipse,#ff97815f,transparent 67%)}.panel>*{position:relative}.panel-kicker{color:var(--mint);font:10px ui-monospace,SFMono-Regular,Consolas,monospace;letter-spacing:.19em;text-transform:uppercase}.panel h1{margin:14px 0 10px;font-size:clamp(35px,8vw,53px);line-height:.96;letter-spacing:-.07em}.panel h1 span{color:#ffad7d}.panel p{max-width:420px;margin:0 0 22px;color:#bdcfc5;font-size:13px;line-height:1.6}.mode-grid{display:grid;grid-template-columns:1fr 1fr;gap:11px}.mode-card{min-height:136px;padding:15px;text-align:left;cursor:pointer;border:1px solid #e9f4e32b;border-radius:17px;background:#edf8e80a;transition:.18s ease}.mode-card:hover{border-color:#73e5c09b;background:#eaf8e816;transform:translateY(-2px)}.mode-icon{margin-bottom:11px;font-size:22px}.mode-card strong{display:block;font-size:14px}.mode-card small{display:block;margin-top:5px;color:#a9c1b5;font-size:10px;line-height:1.45}.note{margin-top:17px;color:#93aa9e;font:9px ui-monospace,SFMono-Regular,Consolas,monospace;letter-spacing:.04em}.close{position:absolute;top:16px;right:16px;width:31px;height:31px;cursor:pointer;border:1px solid #e8f3e52d;border-radius:9px;background:#ffffff0b;font-size:18px;line-height:1}",
    ".job-list{display:grid;gap:9px;margin-top:16px}.job{display:flex;align-items:center;justify-content:space-between;gap:13px;padding:13px 14px;border:1px solid #dff3e32c;border-radius:14px;background:#f3f5e907}.job strong{display:block;font-size:12px}.job small{display:block;margin-top:4px;color:#a8c0b4;font-size:10px;line-height:1.35}.job button{cursor:pointer;flex:none;border:0;border-radius:10px;background:var(--mint);color:#123b47;padding:9px 11px;font-size:10px;font-weight:850}.place{display:flex;align-items:center;gap:11px;padding:11px 12px;margin-top:8px;border-radius:13px;background:#eff8eb09;border:1px solid #e9f4e31e}.place i{width:29px;height:29px;display:grid;place-items:center;border-radius:9px;color:#193d47;background:#ffbd81;font-style:normal}.place b{display:block;font-size:12px}.place small{color:#a9c0b4;font-size:10px}",
    "#load-error{display:none;position:fixed;z-index:20;left:50%;top:50%;width:min(420px,calc(100vw - 32px));padding:22px;transform:translate(-50%,-50%);border:1px solid #ffbd8177;border-radius:18px;background:#102f3ddd;color:#fff1d2;text-align:center}",
    ".mouse-status{position:absolute;top:83px;left:50%;transform:translateX(-50%);display:flex;gap:8px;align-items:center;padding:7px 10px;border:1px solid #e2f4dc29;border-radius:20px;background:#092c3b9c;color:#dce8d7;font-size:10px;white-space:nowrap;backdrop-filter:blur(12px)}.mouse-status.hidden{display:none}.mouse-status:before{content:'';width:6px;height:6px;border-radius:50%;background:#e9bf83}.mouse-locked .mouse-status:before{background:#78ebc4;box-shadow:0 0 9px #78ebc488}.mouse-status button{pointer-events:auto;cursor:pointer;border:0;border-radius:8px;background:#78ebc4;color:#0d3542;padding:5px 8px;font-size:9px;font-weight:750}.mouse-status button.hidden{display:none}.mouse-locked #world canvas{cursor:none}.look-free #world canvas{cursor:crosshair}",
    ".pause-primary{display:block;width:100%;padding:14px 18px;margin:3px 0 10px;border:0;border-radius:13px;background:#78ebc4;color:#103b48;font-size:13px;font-weight:850;cursor:pointer}.pause-primary:hover{background:#99f2d5}.pause-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px}.pause-actions button{padding:11px;border:1px solid #e6f3df2d;border-radius:12px;background:#e8f4e00b;color:#d5e3d6;cursor:pointer;font-size:11px;font-weight:700}.pause-actions button:hover{border-color:#78ebc48c}.sensitivity{display:grid;grid-template-columns:1fr auto;align-items:center;gap:8px;margin-top:21px;padding:13px 0;border-top:1px solid #e6f3df22;color:#c6d8cb;font-size:12px}.sensitivity output{font:11px ui-monospace,Consolas,monospace;color:#78ebc4}.sensitivity input{grid-column:1/-1;width:100%;accent-color:#78ebc4}.pause-note{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:10px;color:#b3c9ba;font-size:10px}.pause-note span{display:flex;gap:4px;align-items:center}",
    "@media(max-width:700px){.mouse-status{top:auto;bottom:68px;left:14px;transform:none;font-size:9px;padding:5px 8px}.mouse-status button{font-size:8px}}",
    "@media(max-width:700px){.brand{top:14px;left:14px;gap:9px}.badge{width:35px;height:35px;font-size:18px}.brand-name{font-size:14px}.brand-sub{font-size:7px}.nav{top:58px;left:14px;transform:none}.nav button{padding:8px 10px;font-size:10px}.right{top:13px;right:12px}.mapbox{width:137px}#map{height:72px}.weather{padding:6px 8px;font-size:8px}.mission{top:105px;left:14px;width:min(245px,60vw);padding:11px 12px}.mission-title{font-size:13px}.mission-copy{font-size:10px}.stats{right:12px;bottom:13px;gap:6px}.stat{min-width:72px;padding:8px 10px}.stat-value{font-size:21px}.money{font-size:14px}.controls{left:13px;bottom:13px;transform:none;gap:7px;padding:7px 9px}.long{display:none}.mode-grid{grid-template-columns:1fr}.mode-card{min-height:95px}.panel{padding:25px}}@media(max-width:420px){.mission{width:198px}.right{top:auto;right:10px;bottom:78px}.weather{display:none}.mapbox{width:115px}#map{height:61px}.keys kbd:nth-child(2){display:none}}"
  ].join("");
  document.head.appendChild(style);

  document.body.innerHTML = [
    '<div id="world"></div><div class="grain"></div>',
    '<div id="hud">',
      '<div class="brand"><div class="badge">☼</div><div><div class="brand-name">COSTA PALMA <b>86</b></div><div class="brand-sub">CIUDAD ABIERTA · VERANO PERMANENTE</div></div></div>',
      '<nav class="nav"><button id="free" class="active">Paseo</button><button id="jobs-button">Encargos</button><button id="city-button">La ciudad</button><button id="shop-button">Armería · B</button></nav>',
      '<section class="mission"><div class="eyebrow" id="mission-kicker">A tu aire</div><div class="mission-title" id="mission-title">El volante es tuyo</div><div class="mission-copy" id="mission-copy">Recorre la ciudad a tu ritmo, visita el paseo y encuentra las luces de la costa.</div><div class="mission-bottom"><span id="objective">Sin prisa, sin destino</span><span class="tag" id="mission-tag">MODO LIBRE</span></div></section>',
      '<div class="right"><div class="mapbox"><div class="maphead"><span id="district-name">COSTA PALMA</span><b>N</b></div><canvas id="map"></canvas></div><div class="weather" id="clock-display">☀ &nbsp;18:00 · BRISA DEL SUR</div><div class="wanted" id="wanted" role="status">SIN ALERTA</div></div>',
      '<div class="stats"><div class="stat"><div class="stat-label">DINERO</div><div class="stat-value money" id="money">$ 0</div></div><div class="stat"><div class="stat-label" id="movement-mode">A PIE</div><div class="stat-value"><span id="speed">0</span> <small>km/h</small></div></div></div>',
      '<div class="controls"><div class="keys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></div><span id="move-hint">moverse</span><span class="slash"></span><kbd class="car-key">F</kbd><span id="car-hint">coche</span><kbd class="door-key">E</kbd><span class="door-key">interactuar</span><span class="slash long"></span><kbd>ESPACIO</kbd><span class="long" id="space-hint">saltar</span><kbd>C</kbd><span class="long">cámara</span><kbd>M</kbd><span class="long">misiones</span></div>',
      '<div id="door-prompt" role="status" hidden><kbd>E</kbd><span id="door-caption"></span></div>',
      '<div class="mouse-status hidden" id="mouse-status"><span id="mouse-message">Ratón bloqueado · ESC menú</span><button class="hidden" id="mouse-capture">Bloquear ratón</button></div>',
      '<div class="combat-hud"><div>VIDA <b id="health-value">100</b><div class="health-track"><span id="health-fill"></span></div></div><div id="weapon-label">Sin arma · B armería</div><div id="ammo-value">B para comprar</div><small>Clic / J disparar · R recargar · 1 / 2 arma</small></div><div id="crosshair" aria-hidden="true">+</div><div id="damage-overlay"></div><div id="defeat-message" hidden></div>',
      '<div id="toast"></div>',
    '</div>',
    '<section class="screen" id="start"><div class="panel"><div class="panel-kicker">Costa del Sol · 1986</div><h1>Costa<br><span>Palma 86</span></h1><p>Del cine Astor al paseo marítimo. Roba para Robin, atraca bancos y escapa de la policía. B abre la armería para comprar armas con el dinero del juego.</p><div class="mode-grid"><button class="mode-card" id="start-free"><strong>Modo libre</strong></button><button class="mode-card" id="start-job"><strong>Robar para Robin</strong></button></div><div class="note">Enter para jugar · E en las puertas · Esc para pausar</div></div></section>',
    '<section class="screen hidden" id="pause-screen"><div class="panel"><div class="panel-kicker">Costa Palma 86 · descanso</div><h1 style="font-size:42px">En <span>pausa</span></h1><p>El ratón está libre. Al continuar volverá a controlar la cámara en todas las direcciones.</p><button class="pause-primary" id="resume-game">Continuar y capturar ratón</button><div class="pause-actions"><button id="pause-jobs">Encargos de Robin</button><button id="pause-city">Mapa de la ciudad</button></div><label class="sensitivity" for="look-sensitivity"><span>Sensibilidad del ratón</span><output id="sensitivity-value">1.0×</output><input id="look-sensitivity" type="range" min="0.5" max="2" step="0.1" value="1"></label><div class="pause-note"><span><kbd>ENTER</kbd> continuar</span><span><kbd>V</kbd> gráficos</span><span><kbd>T</kbd> radio</span><span><kbd>C</kbd> cámara</span></div></div></section>',
    '<section class="screen hidden" id="jobs"><div class="panel"><button class="close" id="jobs-close" aria-label="Cerrar">×</button><div class="panel-kicker">Coches concretos · dinero rápido</div><h1 style="font-size:37px;margin-top:12px">Los encargos de<br><span>Robin</span></h1><p>Robin paga por el modelo y color exactos. Mantén F junto al coche, pierde la alerta y aparca en su círculo verde.</p><div class="job-list" id="job-list"></div><div class="note">ATRACOS: entra en un banco ($ en el mapa), acércate a la caja fuerte y mantén E durante 8 segundos. Sal y escapa para cobrar.</div></div></section>',
    '<section class="screen hidden" id="city"><div class="panel"><button class="close" id="city-close" aria-label="Cerrar">×</button><div class="panel-kicker">Guía de bolsillo</div><h1 style="font-size:37px;margin-top:12px">Dos islas,<br><span>una bahía</span></h1><p>Las casas tienen un tejado amarillo en el mapa. Los locales se señalan en verde, los bancos con $ y Robin con R. Pulsa E en las puertas; mantén F para robar un coche.</p><canvas id="city-map" width="720" height="432" aria-label="Mapa de las dos islas"></canvas><div class="place"><i>☼</i><div><b>Centro de Palma</b><small>El cine Astor tiene una casa con porche en la misma manzana.</small></div></div><div class="place"><i>♫</i><div><b>Distrito Neón</b><small>Arcades, terrazas y hoteles.</small></div></div><div class="place"><i>⚓</i><div><b>Marina de Palma</b><small>Barcos, playa y paseo al mar.</small></div></div><div class="place"><i>◈</i><div><b>Isla del Viento</b><small>Al este, cruzando el Puente Brisa.</small></div></div><div class="note">V · GRÁFICOS RETRO / NÍTIDOS &nbsp;·&nbsp; T · RADIO LOCAL</div></div></section>',
    '<section class="screen hidden" id="shop"><div class="panel"><button class="close" id="shop-close" aria-label="Cerrar armería">×</button><div class="panel-kicker">Costa Palma · armería</div><h1 style="font-size:37px">Elige tu <span>arma</span></h1><p id="shop-balance"></p><div class="job-list" id="shop-list"></div><div class="note">CLIC O J: DISPARAR · R: RECARGAR · 1 / 2: CAMBIAR ARMA. Las compras usan únicamente el dinero del juego.</div></div></section>',
    '<div id="load-error">No se pudo cargar el motor 3D. Comprueba que three.min.js está en la misma carpeta que index.html.</div>'
  ].join("");

  function displayGameError(message) {
    var errorBox=document.getElementById("load-error");
    if(errorBox){
      errorBox.textContent="No se pudo iniciar el juego 3D: "+message;
      errorBox.style.display="block";
    }
  }
  window.addEventListener("error",function(event){
    if(event.message&&(!event.filename||event.filename.indexOf("game3d.js")!==-1)) displayGameError(event.message);
  });

  if (!window.THREE) {
    document.getElementById("load-error").style.display = "block";
    return;
  }

  var stage = document.getElementById("world");
  var ui = {
    start: document.getElementById("start"),
    pause: document.getElementById("pause-screen"),
    jobs: document.getElementById("jobs"),
    city: document.getElementById("city"),
    shop: document.getElementById("shop"),
    shopList: document.getElementById("shop-list"),
    free: document.getElementById("free"),
    jobsButton: document.getElementById("jobs-button"),
    cityButton: document.getElementById("city-button"),
    kicker: document.getElementById("mission-kicker"),
    title: document.getElementById("mission-title"),
    copy: document.getElementById("mission-copy"),
    objective: document.getElementById("objective"),
    tag: document.getElementById("mission-tag"),
    speed: document.getElementById("speed"),
    money: document.getElementById("money"),
    toast: document.getElementById("toast"),
    doorPrompt:document.getElementById("door-prompt"),
    doorCaption:document.getElementById("door-caption"),
    map: document.getElementById("map"),
    jobList: document.getElementById("job-list"),
    mouseStatus: document.getElementById("mouse-status"),
    mouseMessage: document.getElementById("mouse-message"),
    mouseCapture: document.getElementById("mouse-capture"),
    sensitivity:document.getElementById("look-sensitivity"),
    sensitivityValue:document.getElementById("sensitivity-value")
  };

  var renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});}
  catch(error){displayGameError("WebGL no está disponible. Abre el juego en Chrome o Edge.");return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  stage.appendChild(renderer.domElement);

  var scene = new THREE.Scene();
  // A low-resolution panorama gives the enamel, mirrors and glass a coastal skyline to reflect.
  var reflectionCanvas=document.createElement("canvas");
  reflectionCanvas.width=512;reflectionCanvas.height=256;
  var reflectionContext=reflectionCanvas.getContext("2d");
  var reflectionSky=reflectionContext.createLinearGradient(0,0,0,256);
  [[0,"#6393ba"],[.37,"#b2c7d4"],[.48,"#ffdfb4"],[.51,"#c19588"],[.62,"#667777"],[1,"#49535b"]].forEach(function(stop){reflectionSky.addColorStop(stop[0],stop[1]);});
  reflectionContext.fillStyle=reflectionSky;reflectionContext.fillRect(0,0,512,256);
  for(var skylineIndex=0;skylineIndex<39;skylineIndex++){
    var roofLine=7+Math.abs(Math.sin(skylineIndex*4.2))*16;
    reflectionContext.fillStyle=skylineIndex%2?"#77828c":"#9d9695";
    reflectionContext.fillRect(skylineIndex*13,132-roofLine,9,roofLine);
  }
  var panorama=new THREE.CanvasTexture(reflectionCanvas);
  panorama.colorSpace=THREE.SRGBColorSpace;panorama.mapping=THREE.EquirectangularReflectionMapping;
  var environmentGenerator=new THREE.PMREMGenerator(renderer);
  scene.environment=environmentGenerator.fromEquirectangular(panorama).texture;
  panorama.dispose();environmentGenerator.dispose();
  scene.background = new THREE.Color(0xcbb8d0);
  scene.fog = new THREE.Fog(0xcbb8d0, 145, 590);
  var camera = new THREE.PerspectiveCamera(57, window.innerWidth / window.innerHeight, .1, 1000);
  camera.position.set(0, 7, 16);
  var ambientLight=new THREE.HemisphereLight(0xe6e9ff,0x465e60,2.05);
  scene.add(ambientLight);
  var sun = new THREE.DirectionalLight(0xffcb96, 3.4);
  sun.position.set(-170, 260, 100);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.camera.left = -90;
  sun.shadow.camera.right = 90;
  sun.shadow.camera.top = 90;
  sun.shadow.camera.bottom = -90;
  sun.shadow.camera.near=5;sun.shadow.camera.far=540;
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.028;sun.shadow.bias=-.00015;
  scene.add(sun,sun.target);
  var sky = new THREE.Mesh(new THREE.SphereGeometry(820,32,24),new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,uniforms:{night:{value:0}},
    vertexShader:"varying vec3 vDirection; void main(){vDirection=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:`
    varying vec3 vDirection;
    uniform float night;
    float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p) {
      vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
    }
    void main() {
      vec3 d=normalize(vDirection); float h=max(d.y,0.);
      vec3 col=mix(vec3(.99,.74,.62),vec3(.62,.72,.83),smoothstep(0.,.26,h));
      col=mix(col,vec3(.27,.53,.74),smoothstep(.2,.87,h));
      vec2 skyUV=d.xz/max(.055,d.y+.085)*vec2(.86,1.43);
      float cloud=.55*noise(skyUV)+.30*noise(skyUV*2.7)+.15*noise(skyUV*6.6);
      col=mix(col,vec3(.97,.85,.78),smoothstep(.53,.73,cloud)*.60*smoothstep(.02,.17,h));
      float sunDot=dot(d,normalize(vec3(-.72,.24,.64)));
      col+=vec3(.69,.33,.13)*pow(max(sunDot,0.),22.);
      col=mix(col,vec3(1.,.96,.79),smoothstep(.9981,.9986,sunDot));
      vec3 dark=mix(vec3(.23,.18,.33),vec3(.033,.06,.14),smoothstep(0.,.7,h));
      dark+=step(.9993,hash(floor(d.xy*720.)))*smoothstep(.17,.6,h)*.43;
      gl_FragColor=vec4(mix(col,dark,night),1.);
    }`
  }));
  scene.add(sky);

  var world = new THREE.Group();
  scene.add(world);
  var buildingColliders = [];
  var entrances=[],inside=null,enteredDoor=null;
  var roadCenters = [-150, -75, 0, 75, 150];
  var islandRoads = [350,425,500];
  function onLand(x,z) {
    return (Math.abs(x)<=237&&Math.abs(z)<=237)
      || (x>=220&&x<=332&&Math.abs(z)<=10.2)
      || (x>=307&&x<=541&&Math.abs(z)<=216)
      || (x>=222&&x<=279&&Math.abs(z-140)<=4.7);
  }
  var roadWidth = 20;
  var rand = makeRandom(8606);
  var palette = [0xf08d72, 0x55ad9d, 0x7f9dca, 0xe7a863, 0xc98fb3, 0x8dbd83, 0xe6cf9b];
  var materials = {
    water: new THREE.MeshPhongMaterial({ color: 0x137a91, shininess: 110, transparent: true, opacity: .9 }),
    beach: new THREE.MeshStandardMaterial({ color: 0xdbb378, roughness: .88, flatShading: true }),
    grass: new THREE.MeshStandardMaterial({ color: 0x638c68, roughness: .96, flatShading: true }),
    road: new THREE.MeshStandardMaterial({ color: 0x454b57, roughness: .98, flatShading: true }),
    curb: new THREE.MeshStandardMaterial({ color: 0xc6b8a7, roughness: .86, flatShading: true }),
    line: new THREE.MeshBasicMaterial({ color: 0xf6e9bb }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x735843, roughness: 1, flatShading: true }),
    palm: new THREE.MeshStandardMaterial({ color: 0x4a9f76, roughness: 1, flatShading: true }),
    lamp: new THREE.MeshStandardMaterial({ color: 0x415c63, roughness: .8, flatShading: true }),
    warm: new THREE.MeshBasicMaterial({ color: 0xffc777 })
  };

  window.CostaUrban.init(materials);
  function makeRandom(seed) {
    var state = seed >>> 0;
    return function () {
      state += 0x6D2B79F5;
      var t = state;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function box(w, h, d, material, x, y, z) {
    var geometry=new THREE.BoxGeometry(w,h,d);
    if(material.userData&&material.userData.tileMeters)window.CostaUrban.tileGeometry(geometry,material.userData.tileMeters);
    var mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x || 0, y || 0, z || 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
  function beveledBox(w,h,d,r,material,x,y,z) {
    r=Math.min(r,w*.22,h*.22,d*.22);
    var a=w/2-r,b=h/2-r,shape=new THREE.Shape();
    shape.moveTo(-a,-b);shape.lineTo(a,-b);shape.lineTo(a,b);shape.lineTo(-a,b);shape.closePath();
    var geometry=new THREE.ExtrudeGeometry(shape,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:2,steps:1});
    geometry.translate(0,0,-(d-2*r)/2);
    var mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;
    return mesh;
  }
  function profileMesh(rings,material) {
    var v=[],indices=[];
    rings.forEach(function(r){var w=r[0]/2,z=r[1],y=r[2];v.push(-w*.80,y,z,-w,y-.08,z,-w,y-.34,z,-w*.85,y-.42,z,w*.85,y-.42,z,w,y-.34,z,w,y-.08,z,w*.80,y,z);});
    for(var a=0;a<rings.length-1;a++)for(var i=0;i<8;i++){var n=(i+1)%8,k=a*8+i,l=a*8+n;indices.push(k,l,k+8,l,l+8,k+8);}
    for(var j=1;j<7;j++){indices.push(0,j+1,j);var last=(rings.length-1)*8;indices.push(last,last+j,last+j+1);}
    var g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(v,3));g.setIndex(indices);g.computeVertexNormals();
    var mesh=new THREE.Mesh(g,material);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
  }
  function ground(w, d, material, x, y, z) {
    var geometry=new THREE.PlaneGeometry(w,d);
    if(material.userData.tileMeters)window.CostaUrban.tileGeometry(geometry,material.userData.tileMeters);
    var mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x || 0, y || 0, z || 0);
    mesh.receiveShadow = true;
    return mesh;
  }
  function addBase() {
    var water = ground(1300, 1300, materials.water, 0, -.62, 0);
    water.userData.keepSeparate = true;
    water.receiveShadow = false;
    world.add(water);
    world.add(ground(480, 480, materials.beach, 0, -.12, 0));
    world.add(ground(434, 434, materials.grass, 0, -.02, 0));
    var edge = new THREE.MeshStandardMaterial({ color: 0xcca66f, roughness: .9, flatShading: true });
    world.add(box(480, 6, 12, edge, 0, -3.1, -234));
    world.add(box(480, 6, 12, edge, 0, -3.1, 234));
    world.add(box(12, 6, 480, edge, -234, -3.1, 0));
    world.add(box(12, 6, 480, edge, 234, -3.1, 0));
  }
  function addRoads() {
    roadCenters.forEach(function (n) {
      world.add(box(roadWidth+7,.07,436,materials.curb,n,.03,0));
      world.add(box(436,.07,roadWidth+7,materials.curb,0,.04,n));
      world.add(box(roadWidth,.1,436,materials.road,n,.09,0));
      world.add(box(436,.1,roadWidth,materials.road,0,.10,n));
    });
    [-210,210].forEach(function(n){
      world.add(box(9.8,.11,430,materials.road,n,.096,0));
      world.add(box(430,.11,9.8,materials.road,0,.101,n));
    });
  }
  function addBuilding(x,z,width,depth,height,color,kind,brand,yaw,home) {
    var name=brand===undefined?4+Math.abs(Math.round(x*.23+z*.37))%8:brand;
    entrances.push(window.CostaUrban.building(world,{x:x,z:z,width:width,depth:depth,height:height,color:color,kind:kind,brand:name,yaw:yaw,home:home}));
    buildingColliders.push({x:x,z:z,halfW:width/2+1.3,halfD:depth/2+1.3,height:height+2.6});
  }
  var palmModels=[],palmCells=new Map(),palmPose=new THREE.Object3D();
  function makePalmModel(variation) {
    var group=new THREE.Group(),positions=[],colors=[];
    var height=7.1+variation*.35,lean=.56+variation*.18;
    var shades=[0x336344,0x437b47,0x61944c,0x79a157,0x928e4b].map(c=>new THREE.Color(c));
    function tri(a,b,c,color){
      positions.push(...a,...b,...c);
      for(var i=0;i<3;i++)colors.push(color.r,color.g,color.b);
    }
    function trunkPoint(t,angle,radius){
      return [lean*t*t+Math.cos(angle)*radius,height*t,.25*t*t+Math.sin(angle)*radius];
    }
    for(var r=0;r<23;r++){
      var low=r/23,high=(r+1)/23,mid=low+.008;
      var radius=.205+.12*(1-low)+.14*Math.pow(1-low,7);
      var lowerRadius=radius+.018,upperRadius=radius-.004;
      for(var s=0;s<10;s++){
        var a=s*Math.PI/5,b=(s+1)*Math.PI/5;
        var q0=trunkPoint(low,a,lowerRadius),q1=trunkPoint(low,b,lowerRadius);
        var q2=trunkPoint(mid,b,upperRadius),q3=trunkPoint(mid,a,upperRadius);
        var p0=trunkPoint(high,a,upperRadius),p1=trunkPoint(high,b,upperRadius);
        var bark=new THREE.Color(r>19?0x84834d:0x9b8064).multiplyScalar(.77+.21*((r*17+s*3)%11)/10);
        var collar=new THREE.Color(0x6a584b);
        tri(q0,q3,q2,collar);tri(q0,q2,q1,collar);
        tri(q3,p0,p1,bark);tri(q3,p1,q2,bark);
      }
    }
    for(var i=0;i<13;i++){
      var theta=i*2.39996+variation*.61,dx=Math.cos(theta),dz=Math.sin(theta);
      var long=3.55+(i%4)*.36, lift=.94+(i%3)*.51,drop=i<4?2.45:.90+(i%3)*.24;
      function frond(t,offset,droop){
        return [lean+dx*long*t-dz*offset,height+lift*Math.sin(t*Math.PI)-drop*t*t-droop,.25+dz*long*t+dx*offset];
      }
      for(var j=0;j<12;j++){
        var t=j/12,next=(j+1)/12;
        tri(frond(t,-.042,0),frond(next,0,0),frond(t,.042,0),shades[3]);
        for(var sign of [-1,1]){
          var width=(.19+.65*Math.pow(Math.sin(Math.PI*(t+.035)),.7))*(1-.30*t),k=i%5===0?4:(i+j)%3;
          var root=frond(t,0,0),midLeaf=frond(t+.047,sign*width*.43,.08);
          var tip=frond(Math.min(1.09,t+.17),sign*width,.25+.25*Math.sin(t*Math.PI));
          tri(root,midLeaf,tip,shades[k]);tri(midLeaf,frond(t+.084,0,.01),tip,shades[(k+1)%5]);
        }
      }
    }
    var geometry=new THREE.BufferGeometry();
    geometry.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
    var tree=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.92}));
    tree.castShadow=tree.receiveShadow=true;group.add(tree);return group;
  }
  function addPalm(x,z,scale) {
    var variant=Math.abs(Math.round(x*.89+z*2.13))%3;
    if(!palmModels[variant])palmModels[variant]=makePalmModel(variant);
    var key=variant+"/"+Math.floor(x/100)+"/"+Math.floor(z/100);
    if(!palmCells.has(key))palmCells.set(key,{variant:variant,matrices:[]});
    palmPose.scale.setScalar(scale);palmPose.rotation.y=(x*.66+z*.31)%(Math.PI*2);
    palmPose.position.set(x,.17,z);palmPose.updateMatrix();
    palmCells.get(key).matrices.push(palmPose.matrix.clone());
  }
  function finishPalms(){
    palmCells.forEach(function(cell){
      var source=palmModels[cell.variant].children[0];
      var trees=new THREE.InstancedMesh(source.geometry,source.material,cell.matrices.length);
      cell.matrices.forEach(function(matrix,i){trees.setMatrixAt(i,matrix);});
      trees.castShadow=trees.receiveShadow=true;trees.computeBoundingSphere();world.add(trees);
    });
    palmCells.clear();
  }
  function addPark(x, z, width, depth) {
    world.add(box(width, .05, depth, new THREE.MeshStandardMaterial({ color: 0x79ab79, roughness: 1 }), x, .14, z));
    var fountain = new THREE.Group();
    var bowl = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 6.4, .75, 12), new THREE.MeshStandardMaterial({ color: 0xdce4c5, roughness: .7, flatShading: true }));
    var water = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, .15, 12), new THREE.MeshBasicMaterial({ color: 0x49b6bd }));
    bowl.position.y = .55;
    water.position.y = .98;
    fountain.add(bowl, water);
    fountain.position.set(x, .18, z);
    world.add(fountain);
    for (var i = 0; i < 7; i++) {
      var angle = i / 7 * Math.PI * 2;
      addPalm(x + Math.cos(angle) * width * .33, z + Math.sin(angle) * depth * .33, .72 + (i % 2) * .12);
    }
  }
  function addLamp(x, z) {
    var g = new THREE.Group();
    var post = new THREE.Mesh(new THREE.CylinderGeometry(.11, .22, 5.2, 12), materials.lamp);
    var light = new THREE.Mesh(new THREE.SphereGeometry(.36, 12, 8), materials.warm);
    post.position.y = 2.6;
    light.position.set(0,5.0,-1.3);
    g.add(post,light,box(.17,.17,1.55,materials.lamp,0,5.18,-.7));
    g.add(beveledBox(.5,.18,.7,.05,materials.lamp,0,5.21,-1.3));
    g.position.set(x, .2, z);
    world.add(g);
  }
  function addCity() {
    var gaps = [[-205, -161], [-139, -86], [-64, -11], [11, 64], [86, 139], [161, 205]];
    for (var xi = 0; xi < gaps.length; xi++) {
      for (var zi = 0; zi < gaps.length; zi++) {
        var x0 = gaps[xi][0], x1 = gaps[xi][1], z0 = gaps[zi][0], z1 = gaps[zi][1];
        var cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
        if ((xi === 2 && zi === 3) || (xi === 4 && zi === 2) || (xi === 0 && zi === 5)) {
          addPark(cx, cz, x1 - x0, z1 - z0);
          continue;
        }
        world.add(box(x1-x0,.18,z1-z0,materials.curb,cx,.074,cz));
        var count = 2;
        for (var n = 0; n < count; n++) {
            var split=(x1-x0)/2, width=Math.min(split-5,17+rand()*9),depth=20+rand()*Math.min(12,z1-z0-25);
            var coastal=xi===0||xi===5||zi===0||zi===5;
            var height = coastal?9+rand()*16:14+rand()*44;
            var x = x0+split*(n+.5);
            var z = cz+(rand()-.5)*Math.max(0,z1-z0-depth-7);
          var color=palette[Math.floor(rand()*palette.length)],kind=Math.floor(rand()*4);
          let brand,yaw;
          if(xi===4&&zi===1&&n===0){brand=0;yaw=-Math.PI/2;height=23;color=0xf0af98;kind=0;}
          if(xi===1&&zi===2&&n===1){brand=2;yaw=Math.PI/2;height=10.4;color=0x9ca5c3;kind=1;}
          if(xi===3&&zi===3&&n===0){brand=1;yaw=-Math.PI/2;height=14.5;color=0xf1c4a0;kind=0;}
          if(xi===3&&zi===2&&n===0){brand=3;yaw=-Math.PI/2;height=16;color=0x9fcabd;kind=1;}
          if(xi===3&&zi===1&&n===0){brand=14;yaw=-Math.PI/2;height=12;color=0xc6d3bb;kind=0;}
          var home=(xi===3&&zi===3&&n===1)||((xi===0||xi===5)&&zi%3===0&&n===1);
          if(home)height=6.9;
          addBuilding(x,z,width,depth,height,color,kind,brand,yaw,home);
        }
      }
    }
    for (var p = -215; p <= 215; p += 20) {
      addPalm(-216, p, .78 + rand() * .28);
      if(Math.abs(p+4)>15)addPalm(216, p + 4, .78 + rand() * .28);
      addPalm(p + 5, -216, .7 + rand() * .3);
      addPalm(p - 3, 216, .7 + rand() * .3);
    }
    for (var r = 0; r < roadCenters.length; r++) {
      for (var q = -200; q <= 200; q += 40) {
        addLamp(roadCenters[r] + 13, q);
        addLamp(q, roadCenters[r] - 13);
      }
      for(var p=-190;p<=190;p+=48){addPalm(roadCenters[r]+12.5,p,.75); }
    }
    window.CostaUrban.landmark(world,-13.6,32,"PLAZA DEL FARO",Math.PI/2);
    window.CostaUrban.landmark(world,216.8,130,"MARINA PALMA",-Math.PI/2);
  }
  addBase();
  addRoads();
  addCity();
  function addCoast(){
    var wood=new THREE.MeshStandardMaterial({color:0xba8965,roughness:.95});
    var white=new THREE.MeshStandardMaterial({color:0xf5ead3,roughness:.68});
    var beachPinks=[0xff977c,0x60cfc2,0xfaca72,0x88a9d4];
    for(var i=0;i<14;i++){
      var z=-175+i*25,x=225;
      var pole=new THREE.Mesh(new THREE.CylinderGeometry(.065,.085,2.6,8),white);pole.position.set(x,1.1,z);world.add(pole);
      var umbrella=new THREE.Mesh(new THREE.ConeGeometry(2.2,.72,10),new THREE.MeshStandardMaterial({color:beachPinks[i%4],side:THREE.DoubleSide,flatShading:true}));
      umbrella.position.set(x,2.5,z);world.add(umbrella);
      world.add(box(1.2,.22,2.3,white,x-2.7,.12,z));
    }
    world.add(box(58,.6,10,wood,251,.08,140));
    for(var n=0;n<7;n++){
      world.add(box(.65,3,.65,wood,226+n*8,-.75,135.5));
      world.add(box(.65,3,.65,wood,226+n*8,-.75,144.5));
    }
    for(var b=0;b<5;b++){
      var boat=new THREE.Group(), hull=new THREE.MeshStandardMaterial({color:beachPinks[b%4],roughness:.55});
      boat.add(profileMesh([[1.2,-4.3,.5],[3.3,-2.7,.68],[3.7,.2,.7],[3.3,3.5,.55]],hull));
      boat.add(beveledBox(2.1,.65,2,.13,white,0,.92,.3));
      boat.add(box(2,.15,.85,materials.lamp,0,1.29,-.2));
      boat.position.set(262+b*5,.2,153+(b%2)*9);boat.rotation.y=b%2?.2:-.2;world.add(boat);
    }
  }
  addCoast();
  function addSecondIsland(){
    var n, x, z;
    world.add(ground(236,440,materials.beach,425,-.12,0));
    world.add(ground(218,410,materials.grass,425,-.02,0));
    var concrete=new THREE.MeshStandardMaterial({color:0xb9afa3,roughness:.85});
    var rail=new THREE.MeshStandardMaterial({color:0x8e9ea2,metalness:.25,roughness:.55});
    world.add(box(111,.85,24,concrete,275,-.28,0));
    world.add(box(150,.12,20,materials.road,275,.10,0));
    for(n=222;n<333;n+=14){
      world.add(box(.8,3.5,.8,concrete,n,-1.5,-8));
      world.add(box(.8,3.5,.8,concrete,n,-1.5,8));
      world.add(box(.16,1.1,.16,rail,n,.65,-11.2));
      world.add(box(.16,1.1,.16,rail,n,.65,11.2));
      world.add(box(6,.025,.45,materials.line,n,.18,0));
    }
    world.add(box(111,.19,.2,rail,275,1.12,-11.2));
    world.add(box(111,.19,.2,rail,275,1.12,11.2));
    islandRoads.forEach(function(x){
      world.add(box(26,.07,406,materials.curb,x,.03,0));
      world.add(box(20,.1,406,materials.road,x,.09,0));
    });
    roadCenters.forEach(function(z){
      world.add(box(218,.07,26,materials.curb,425,.04,z));
      world.add(box(218,.1,20,materials.road,425,.10,z));
    });
    var blocksX=[ [325,338],[362,413],[437,488],[512,530] ];
    var blocksZ=[[-200,-162],[-138,-87],[-63,-12],[12,63],[87,138],[162,200]];
    for(var i=0;i<blocksX.length;i++)for(var j=0;j<blocksZ.length;j++){
      var a=blocksX[i],b=blocksZ[j],cx=(a[0]+a[1])/2,cz=(b[0]+b[1])/2;
      if((i===2&&j===3)||(i===1&&j===0)||(i===3&&j===2)){
        if(a[1]-a[0]>35)addPark(cx,cz,a[1]-a[0]-2,b[1]-b[0]-3);
        else addPalm(cx,cz,.83);
        continue;
      }
      var width=Math.min(a[1]-a[0]-3,15+rand()*12),depth=Math.min(b[1]-b[0]-8,23+rand()*10);
      if(width<9)continue;
      var h= i===1&&j===4?31+rand()*15:5.5+rand()*12;
      if(h>=19)world.add(box(a[1]-a[0],.17,b[1]-b[0],materials.curb,cx,.071,cz));
      addBuilding(cx,cz,width,depth,h,palette[(i*3+j)%palette.length],(i+j)%4,i===1&&j===2?15:undefined);
    }
    for(z=-195;z<=195;z+=19){
      addPalm(535,z,.9);if(Math.abs(z)>18)addPalm(315,z,.83);
    }
    for(x=342;x<520;x+=30) {addLamp(x,13);addLamp(x,-13);}
    window.CostaUrban.landmark(world,220,10.7,"PUENTE BRISA",-Math.PI/2);
    window.CostaUrban.landmark(world,332,-11.2,"ISLA DEL VIENTO",-Math.PI/2);
    window.CostaUrban.landmark(world,512,139,"PASEO ARENA",-Math.PI/2);
    window.CostaUrban.landmark(world,438,63,"PARQUE ESTRELLA",-Math.PI/2);
    var lighthouse=new THREE.Group();
    var white=new THREE.MeshStandardMaterial({color:0xefe1c4,roughness:.8});
    var red=new THREE.MeshStandardMaterial({color:0xc86562,roughness:.76});
    for(var k=0;k<6;k++){
      var section=new THREE.Mesh(new THREE.CylinderGeometry(2.3-k*.13,2.43-k*.13,3.4,20),k%2?red:white);section.position.y=1.7+k*3.4;lighthouse.add(section);
    }
    var lantern=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,2.2,16),materials.warm);lantern.position.y=21.5;lighthouse.add(lantern);
    var roof=new THREE.Mesh(new THREE.ConeGeometry(2.65,1.8,16),red);roof.position.y=23.5;lighthouse.add(roof);
    lighthouse.position.set(517,.2,-200);world.add(lighthouse);
  }
  addSecondIsland();
  window.CostaUrban.roadMarkings(world,roadCenters,islandRoads);
  window.CostaUrban.furniture(world,roadCenters.concat(islandRoads),roadCenters);
  finishPalms();
  window.CostaMesh.batch(world,70);

  var makeCar=window.CostaVehicles.create;
  var player = makeCar(0xde765f,"coupe");
  player.position.set(4.05,.16,43.85);
  player.rotation.y = -.22;
  world.add(player);
  var parkedCars = [player], inCar = false;
  var parkedTypes=["coupe","sedan","taxi","hatch","wagon","coupe","pickup","taxi","wagon","hatch"];
  function parkCar(color, x, z, heading) {
    var car = makeCar(color,parkedTypes[parkedCars.length%parkedTypes.length]);
    car.position.set(x, .16, z);
    car.rotation.y = heading;
    world.add(car);
    parkedCars.push(car);
  }
  parkCar(0x76c9d2, 6, 65, 0);
  parkCar(0xffd06d, -6, -45, Math.PI);
  parkCar(0xc19ddd, -69, -35, 0);
  parkCar(0x90c18e, 81, -110, Math.PI);
  parkCar(0xeaa6ab, 144, 130, 0);
  parkCar(0x7f9dcc, -144, 135, Math.PI);
  parkCar(0xe6cc78,356,25,0);
  parkCar(0x75b2c9,419,-90,Math.PI);
  parkCar(0xdc97ad,494,120,0);
  parkCar(0x548c91,7.75,-19,0);
  parkCar(0xc5c9b5,-7.65,14,Math.PI);
  parkCar(0xe4c49b,105,-67.15,Math.PI/2);
  parkCar(0xa6b7cd,202.7,119,Math.PI);

  function makePerson(shirtColor, skinColor, pantsColor) {
    var body = new THREE.Group();
    var shirt = new THREE.MeshStandardMaterial({color:shirtColor, flatShading:true, roughness:.85});
    var skin = new THREE.MeshStandardMaterial({color:skinColor, flatShading:true, roughness:.9});
    var pants = new THREE.MeshStandardMaterial({color:pantsColor, flatShading:true, roughness:.9});
    var hair = new THREE.MeshStandardMaterial({color:0x382b28, flatShading:true});
    var shoes = new THREE.MeshStandardMaterial({color:0xf6e6cc, flatShading:true});
    function ellipse(rx,ry,rz,mat,x,y,z,segments){
      var m=new THREE.Mesh(new THREE.SphereGeometry(1,segments||10,8),mat);m.scale.set(rx,ry,rz);m.position.set(x,y,z);m.castShadow=true;return m;
    }
    body.add(beveledBox(.57,.64,.31,.09,shirt,0,1.18,0));
    body.add(beveledBox(.44,.18,.28,.045,pants,0,.78,0));
    body.add(new THREE.Mesh(new THREE.CylinderGeometry(.10,.115,.14,10),skin));
    body.children[2].position.y=1.52;
    var head=ellipse(.175,.23,.17,skin,0,1.73,0,14);
    body.add(head);
    body.add(ellipse(.181,.125,.175,hair,0,1.861,.035,14));
    body.add(ellipse(.045,.061,.04,skin,0,1.72,-.155,8));
    [-1,1].forEach(function(side){
      body.add(ellipse(.038,.055,.04,skin,side*.171,1.72,.005,8));
      body.add(ellipse(.028,.014,.012,hair,side*.066,1.765,-.16,8));
    });
    body.add(box(.17,.11,.025,new THREE.MeshStandardMaterial({color:0xd8bbaa}),0,1.43,-.16));
    body.add(box(.03,.32,.022,new THREE.MeshStandardMaterial({color:0xeadcc3}),0,1.18,-.16));
    var limbs = [];
    [-1,1].forEach(function(side){
      var arm = new THREE.Group();
      arm.position.set(side*.36,1.44,0);
      arm.add(beveledBox(.19,.30,.21,.055,shirt,0,-.11,0),ellipse(.077,.19,.08,skin,0,-.37,0,10),ellipse(.086,.085,.075,skin,0,-.55,0,10));
      var leg = new THREE.Group();
      leg.position.set(side*.145,.77,0);
      leg.add(beveledBox(.23,.64,.24,.045,pants,0,-.33,0),beveledBox(.24,.13,.35,.035,shoes,0,-.70,-.06));
      body.add(arm,leg); limbs.push({arm:arm,leg:leg,side:side});
      window.CostaMesh.batch(arm);window.CostaMesh.batch(leg);
      arm.userData.keepSeparate=true;leg.userData.keepSeparate=true;
    });
    window.CostaMesh.batch(body);
    body.userData.limbs=limbs;
    return body;
  }
  function animatePerson(person, phase, strength) {
    person.userData.limbs.forEach(function(limb){
      var swing = Math.sin(phase)*strength*limb.side;
      limb.leg.rotation.x=swing;
      limb.arm.rotation.x=-swing*.72;
    });
  }
  var avatar;
  try{avatar=window.CostaCharacter?window.CostaCharacter.create():makePerson(0x46bcc1,0xe1aa80,0x52799e);}
  catch(error){console.warn("Modelo detallado no disponible:",error);avatar=makePerson(0x46bcc1,0xe1aa80,0x52799e);}
  avatar.position.set(6.10,.18,47.02);
  avatar.rotation.y=1.89;
  world.add(avatar);
  var crowd=window.CostaPeople.populate(world,roadCenters,islandRoads,function(x,z){
    return onLand(x,z)&&!hitsBuilding(x,z,-.75);
  });
  var footYaw=.14, footPitch=.17, carOrbit=0, carPitch=.25, carLookIdle=0;
  var footSpeed=0, walkPhase=0, jumpVelocity=0, footHeight=.18, footTurn=0;
  var footMove=new THREE.Vector3(),footVelocity=new THREE.Vector3();

  var traffic = [];
  var routeA = [{ x: -146, z: -146 }, { x: 146, z: -146 }, { x: 146, z: 146 }, { x: -146, z: 146 }];
  var routeB = [{ x: -71, z: 146 }, { x: -71, z: -71 }, { x: 71, z: -71 }, { x: 71, z: 146 }];
  var routeC = [{x:154,z:4},{x:346,z:4},{x:346,z:146},{x:496,z:146},{x:496,z:-146},{x:346,z:-146},{x:346,z:-4},{x:154,z:-4}];
  var coastalRoute=[{x:-207.6,z:-207.6},{x:207.6,z:-207.6},{x:207.6,z:207.6},{x:-207.6,z:207.6}];
  var centralRoute=[{x:3.1,z:145.8},{x:3.1,z:-70.8},{x:-145.8,z:-70.8},{x:-145.8,z:145.8}];
  var trafficTypes=["taxi","sedan","hatch","coupe","wagon","pickup","sedan","hatch"];
  var trafficColors = [0xffc06d, 0x70c9ba, 0xa2b4df, 0xee8994, 0xb9c580];
  function addTraffic(route, offset, speed, color) {
    var car = makeCar(color,trafficTypes[traffic.length%trafficTypes.length]);
    window.CostaPeople.seatDriver(traffic.length,car);
    var length=route.reduce(function(sum,node,index){
      var next=route[(index+1)%route.length];return sum+Math.hypot(next.x-node.x,next.z-node.z);
    },0);
    var start=routePoint(route,offset);
    car.position.set(start.x,.16,start.z);
    car.rotation.y=Math.atan2(-start.dx,-start.dz);
    world.add(car);
    traffic.push({car:car,route:route,t:offset,length:length,cruise:speed*length,speed:speed*length});
  }
  addTraffic(routeA, .04, .010, trafficColors[0]);
  addTraffic(routeA, .25, .012, trafficColors[1]);
  addTraffic(routeA, .56, .011, trafficColors[2]);
  addTraffic(routeB, .10, .016, trafficColors[3]);
  addTraffic(routeB, .48, .014, trafficColors[4]);
  addTraffic(routeC,.08,.009,0xf7b86a);
  addTraffic(routeC,.41,.010,0x7cb5d5);
  addTraffic(routeC,.71,.008,0xe1899e);
  addTraffic(coastalRoute,.24,.007,0x6799ba);
  addTraffic(coastalRoute,.77,.0075,0xe5a35b);
  addTraffic(centralRoute,.16,.0095,0x73bba9);
  addTraffic(centralRoute,.49,.0105,0xc96b76);
  crowd.setCars(parkedCars.concat(traffic.map(function(item){return item.car;})));
  function routePoint(route, t) {
    var lengths = [], total = 0;
    for (var i = 0; i < route.length; i++) {
      var a = route[i], b = route[(i + 1) % route.length];
      var length = Math.hypot(b.x - a.x, b.z - a.z);
      lengths.push(length);
      total += length;
    }
    var distance = ((t % 1 + 1) % 1) * total;
    for (var j = 0; j < route.length; j++) {
      if (distance <= lengths[j]) {
        var start = route[j], end = route[(j + 1) % route.length], ratio = distance / lengths[j];
        return { x: THREE.MathUtils.lerp(start.x, end.x, ratio), z: THREE.MathUtils.lerp(start.z, end.z, ratio), dx: end.x - start.x, dz: end.z - start.z };
      }
      distance -= lengths[j];
    }
    return { x: route[0].x, z: route[0].z, dx: 0, dz: -1 };
  }

  var beacon = new THREE.Group();
  var beam = new THREE.Mesh(new THREE.CylinderGeometry(.35, 1.65, 12, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xff9a78, transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false }));
  var ring = new THREE.Mesh(new THREE.TorusGeometry(2.15, .16, 6, 16), new THREE.MeshBasicMaterial({ color: 0xffc18c }));
  var diamond = new THREE.Mesh(new THREE.OctahedronGeometry(.66, 0), new THREE.MeshBasicMaterial({ color: 0xffc18c }));
  beam.position.y = 6;
  ring.rotation.x = Math.PI / 2;
  ring.position.y = .32;
  diamond.position.y = 12.25;
  beacon.add(beam, ring, diamond);
  beacon.visible = false;
  world.add(beacon);

  var cash = 0, running = false, velocity = 0, cameraFar = false, toastTimer = 0, elapsed = 0, completed=0;
  try{var saved=JSON.parse(localStorage.getItem("costa-palma-86-progress")||"{}");cash=Number(saved.cash)||0;completed=Number(saved.completed)||0;}catch(e){}
  function saveProgress(){try{localStorage.setItem("costa-palma-86-progress",JSON.stringify({cash:cash,completed:completed}));}catch(e){}}
  var keys = new Set(), oldPosition = new THREE.Vector3(), forward = new THREE.Vector3(), cameraGoal = new THREE.Vector3(), cameraLook = new THREE.Vector3();
  var crime = window.CostaCrime.create({
    cars:parkedCars,traffic:traffic,world:world,
    state:function(){return {running:running,inside:inside,door:enteredDoor,pos:avatar.position,
      actor:(inCar?player:avatar).position,inCar:inCar,player:player,speed:velocity,
      footHeight:footHeight,keys:keys,nearDoor:!!nearEntrance()};},
    enterCar:enterVehicle,exitCar:exitVehicle,toast:showToast,
    mode:function(on){ui.free.classList.toggle("active",!on);ui.jobsButton.classList.toggle("active",on);},
    changed:function(){setMissionUI();updateHud();},
    award:function(amount,job){cash+=amount;if(job)completed++;saveProgress();},
    vehiclesChanged:function(){crowd.setCars(parkedCars.concat(traffic.map(function(item){return item.car;})));},
    openJobs:function(){openPanel(ui.jobs);},
    onAlarm:function(level){if(combat)combat.alarm(level);},
    pursued:function(){return combat&&combat.seen();}
  });
  var combatObstacles=buildingColliders.map(function(b){
    return {x:b.x,z:b.z,hw:Math.max(.5,b.halfW-1.1),hd:Math.max(.5,b.halfD-1.1),h:b.height};
  });
  var combat=window.CostaCombat.create({
    world:world,
    state:function(){return {running:running,room:inside,door:enteredDoor,inCar:inCar,
      actor:(inCar?player:avatar).position,keys:keys};},
    obstacles:function(room){return room?room.blocks:combatObstacles;},
    canMove:function(room,x,z){return room?window.CostaInteriors.canWalk(room,x,z):onLand(x,z)&&!hitsBuilding(x,z,.12);},
    streetExit:findStreetExit,
    aim:function(){return {origin:camera.position.clone(),direction:camera.getWorldDirection(new THREE.Vector3())};},
    spend:function(amount){if(cash<amount)return false;cash-=amount;saveProgress();return true;},
    toast:showToast,reportCrime:crime.report,heat:function(){return crime.status().heat;},
    onDefeat:function(){
      if(inside)world.add(avatar);
      inside=null;enteredDoor=null;inCar=false;velocity=0;steer=0;avatar.visible=true;
      avatar.position.set(6.10,.18,47.02);avatar.rotation.set(0,.14,0);
      footHeight=.18;jumpVelocity=0;footVelocity.set(0,0,0);footSpeed=0;footYaw=.14;
      keys.clear();cash=Math.max(0,cash-150);saveProgress();crime.clear();
      document.body.classList.remove("indoors","driving");cameraInitialized=false;
    }
  });
  var robinPerson=window.CostaPeople.create(6);
  robinPerson.name="Robin";robinPerson.position.set(crime.robin.x,.18,crime.robin.z);
  robinPerson.rotation.y=-Math.PI/2;world.add(robinPerson);
  var robinLabelCanvas=document.createElement("canvas");robinLabelCanvas.width=384;robinLabelCanvas.height=96;
  var robinLabelContext=robinLabelCanvas.getContext("2d");
  robinLabelContext.fillStyle="#12313f";robinLabelContext.fillRect(0,0,384,96);
  robinLabelContext.fillStyle="#ffd091";robinLabelContext.font="bold 34px Arial";robinLabelContext.textAlign="center";
  robinLabelContext.fillText("ROBIN · ENCARGOS",192,60);
  var robinLabel=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(robinLabelCanvas),depthTest:false}));
  robinLabel.position.set(crime.robin.x,3.2,crime.robin.z);robinLabel.scale.set(6,1.5,1);world.add(robinLabel);
  var garageRing=new THREE.Mesh(new THREE.TorusGeometry(3.8,.10,6,40),new THREE.MeshBasicMaterial({color:0x78ebc4}));
  garageRing.rotation.x=Math.PI/2;garageRing.position.set(crime.garage.x,.23,crime.garage.z);world.add(garageRing);
  var cameraAnchor=new THREE.Vector3(),cameraDirection=new THREE.Vector3(),cameraRight=new THREE.Vector3(),cameraFocus=new THREE.Vector3();
  var cameraInitialized=false,viewYaw=0,viewPitch=.24,viewRadius=3.9,viewShoulder=.44,viewClearance=1;
  var gameHour=16.8, retro=false, radioOn=false, radioContext=null, radioTimer=null, radioStep=0;
  var nightLevel=0;
  var drivingLight=new THREE.SpotLight(0xffe6bf,0,36,.40,.48,1);
  var lightAim=new THREE.Vector3();
  scene.add(drivingLight,drivingLight.target);
  var mouseLocked=false,mousePending=false,mouseWanted=false,mouseFallback=false,mouseAttempt=0,mouseTimer=0,mouseSensitivity=1;
  try{var savedSensitivity=Number(localStorage.getItem("costa-palma-mouse-sensitivity"));if(savedSensitivity>=.5&&savedSensitivity<=2)mouseSensitivity=savedSensitivity;}catch(e){}
  var fogDay=new THREE.Color(0xcbb8d0),fogNight=new THREE.Color(0x222d50),dayColor=new THREE.Color(0xffcb96),nightColor=new THREE.Color(0x8098dd);
  function updateEnvironment(dt){
    if(running)gameHour=(gameHour+dt/35)%24;
    var daylight=Math.cos((gameHour-12.65)*Math.PI/12);
    var night=1-THREE.MathUtils.smoothstep(daylight,-.20,.21);
    nightLevel=night;
    window.CostaUrban.update(night,elapsed);window.CostaVehicles.nightLights(night);
    if(inCar){
      drivingLight.position.copy(player.position).addScaledVector(forwardDirection(),1.92);
      drivingLight.position.y+=.70;
      lightAim.copy(player.position).addScaledVector(forward,17);lightAim.y=.03;
      drivingLight.target.position.copy(lightAim);
    }
    drivingLight.intensity=inCar?night*57:0;
    sky.material.uniforms.night.value=night;
    sky.position.copy(camera.position);
    scene.fog.color.copy(fogDay).lerp(fogNight,night);
    sun.color.copy(dayColor).lerp(nightColor,night);
    sun.intensity=THREE.MathUtils.lerp(3.4,.85,night);
    ambientLight.intensity=THREE.MathUtils.lerp(2.05,.85,night);
    var actor=inCar?player:avatar;
    sun.target.position.set(actor.position.x,0,actor.position.z);
    sun.position.set(actor.position.x-170,260,actor.position.z+100);
    var hour=Math.floor(gameHour),minute=Math.floor((gameHour-hour)*60);
    document.getElementById("clock-display").textContent=(night>.64?"☾":"☀")+" "+String(hour).padStart(2,"0")+":"+String(minute).padStart(2,"0")+" · "+(night>.64?"NOCHE":"COSTA DEL SOL");
  }
  function radioNote(frequency,when,duration,volume,type){
    if(!radioContext)return;
    var oscillator=radioContext.createOscillator(),gain=radioContext.createGain();
    oscillator.type=type;oscillator.frequency.value=frequency;
    oscillator.connect(gain);gain.connect(radioContext.destination);
    gain.gain.setValueAtTime(.0001,when);gain.gain.exponentialRampToValueAtTime(volume,when+.018);gain.gain.exponentialRampToValueAtTime(.0001,when+duration);
    oscillator.start(when);oscillator.stop(when+duration+.02);
  }
  function toggleRadio(){
    if(!radioOn){
      try{
        radioContext=radioContext||new (window.AudioContext||window.webkitAudioContext)();radioContext.resume();radioOn=true;
        var bass=[110,110,130.81,130.81,98,98,146.83,146.83];
        var melody=[440,0,523.25,0,392,0,587.33,523.25,440,0,349.23,0,392,440,0,329.63];
        radioTimer=window.setInterval(function(){
          if(!radioOn||!running||!inCar)return;
          var t=radioContext.currentTime+.02,n=radioStep++;
          radioNote(bass[Math.floor(n/2)%bass.length],t,.21,.035,"triangle");
          if(melody[n%melody.length])radioNote(melody[n%melody.length],t,.18,.017,"triangle");
          if(n%4===0)radioNote(55,t,.09,.038,"sine");
        },250);showToast("Radio Palma FM · disponible al conducir");
      }catch(e){radioOn=false;showToast("El navegador no admite el audio de radio.");}
    }else{radioOn=false;clearInterval(radioTimer);showToast("Radio apagada");}
  }

  function setMissionUI() {
    var mission=crime.objective();
    document.body.classList.toggle("on-mission",!!mission);
    if (!mission) {
      ui.kicker.textContent = "A tu aire";
      ui.title.textContent = "La ciudad es tuya";
      ui.copy.textContent = "Habla con Robin para robar coches concretos o entra en un banco para atracarlo.";
      ui.objective.textContent = "Robin: R · Bancos: $ en el mapa";
      ui.tag.textContent = "MODO LIBRE";
      beacon.visible = false;
      return;
    }
    ui.kicker.textContent = crime.bankJob?"Atraco en curso":"Encargo de Robin";
    ui.title.textContent = mission.title;
    ui.copy.textContent = mission.copy;
    ui.objective.textContent = mission.label;
    ui.tag.textContent = mission.tag;
    beacon.position.set(mission.target.x, .2, mission.target.z);
    beacon.visible = !inside;
  }
  function showToast(message) {
    ui.toast.textContent = message;
    ui.toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { ui.toast.classList.remove("show"); }, 2850);
  }
  function freeMode(showMessage) {
    if(!crime.cancel())return false;
    if (showMessage) showToast("Modo libre · la costa es tuya");
    return true;
  }
  function startMission(index) {
    if(crime.start(index))resumeGame();
  }
  function buildJobs() {
    ui.jobList.replaceChildren();
    crime.contracts.forEach(function (mission, index) {
      var row = document.createElement("div");
      row.className = "job";
      var content = document.createElement("div");
      var title = document.createElement("strong");
      var description = document.createElement("small");
      var button = document.createElement("button");
      title.textContent = mission.short;
      description.textContent = mission.copy;
      button.textContent = "+" + mission.reward + " $";
      button.addEventListener("click", function () { startMission(index); });
      content.append(title, description);
      row.append(content, button);
      ui.jobList.appendChild(row);
    });
  }
  buildJobs();

  function onRoad(x, z) {
    if(x>210&&x<335&&Math.abs(z)<10)return true;
    if(Math.max(Math.abs(x),Math.abs(z))<=215&&Math.max(Math.abs(x),Math.abs(z))>=205.1)return true;
    if((x<300&&(Math.abs(z)>218||Math.abs(x)>218))||(x>=300&&(Math.abs(z)>204||x<316||x>534)))return false;
    var roads=x>=320?islandRoads:roadCenters;
    for(var i=0;i<roads.length;i++)if(Math.abs(x-roads[i])<roadWidth/2)return true;
    for(var j=0;j<roadCenters.length;j++)if(Math.abs(z-roadCenters[j])<roadWidth/2)return true;
    return false;
  }
  function forwardDirection() {
    forward.set(-Math.sin(player.rotation.y), 0, -Math.cos(player.rotation.y));
    return forward;
  }
  function wrapAngle(angle){return Math.atan2(Math.sin(angle),Math.cos(angle));}
  function hitsBuilding(x,z,margin) {
    for(var i=0;i<buildingColliders.length;i++){
      var c=buildingColliders[i];
      if(Math.abs(x-c.x)<c.halfW+margin && Math.abs(z-c.z)<c.halfD+margin) return true;
    }
    return false;
  }
  function nearestCar() {
    return crime.nearest({inside:inside,pos:avatar.position});
  }
  function hitsParkedCar(x,z,ignore,radius) {
    for(var i=0;i<parkedCars.length;i++){
      var car=parkedCars[i];
      if(car===ignore)continue;
      var dx=x-car.position.x,dz=z-car.position.z,angle=car.rotation.y;
      var localX=dx*Math.cos(angle)-dz*Math.sin(angle);
      var localZ=dx*Math.sin(angle)+dz*Math.cos(angle);
      if(Math.abs(localX)<car.userData.halfWidth+radius&&Math.abs(localZ)<car.userData.halfLength+radius)return true;
    }
    return false;
  }
  function nearEntrance() {
    if(inCar||footHeight>.25)return null;
    var p=avatar.position;
    if(inside)return Math.abs(p.x)<1.76&&p.z>=inside.D-2.5?enteredDoor:null;
    var best=null,range=Infinity;
    for(var door of entrances){
      var dx=p.x-door.x,dz=p.z-door.z,depth=dx*door.sin+dz*door.cos,side=dx*door.cos-dz*door.sin;
      if(depth<.12||depth>3.25||Math.abs(side)>1.80)continue;
      var distance=dx*dx+dz*dz;
      if(distance<range){range=distance;best=door;}
    }
    return best;
  }
  function outdoorsClear(x,z) {
    return onLand(x,z)&&!hitsBuilding(x,z,-.65)&&!hitsParkedCar(x,z,null,.26);
  }
  function findStreetExit(door){
    for(var forwardStep of [1.50,2.50,3.55,4.7,5.9]){
      for(var along of [0,-1.15,1.15,-2.35,2.35,-3.6,3.6]){
        var x=door.x+door.sin*forwardStep+door.cos*along,z=door.z+door.cos*forwardStep-door.sin*along;
        if(outdoorsClear(x,z)&&!traffic.some(item=>Math.hypot(x-item.car.position.x,z-item.car.position.z)<3.15))return {x:x,z:z};
      }
    }
    return null;
  }
  function useDoor(){
    var door=nearEntrance();
    if(!door)return false;
    if(inside){
      var outside=findStreetExit(door);
      if(!outside){showToast("La salida está ocupada");return true;}
      world.add(avatar);avatar.position.set(outside.x,.18,outside.z);
      footYaw=wrapAngle(door.yaw+Math.PI);inside=null;enteredDoor=null;
      showToast("De vuelta a la calle");
    }else{
      inside=window.CostaInteriors.obtain(door);enteredDoor=door;
      inside.scene.add(avatar);avatar.position.set(0,.18,inside.D-2.30);footYaw=0;
      showToast(door.label);
    }
    document.body.classList.toggle("indoors",!!inside);
    avatar.rotation.set(0,footYaw,0);footVelocity.set(0,0,0);footSpeed=0;footTurn=0;
    footHeight=.18;jumpVelocity=0;footPitch=.11;keys.clear();cameraInitialized=false;
    moveCamera(0,true);drawMap();updateHud();
    return true;
  }
  function canWalkHere(x,z){
    return inside?window.CostaInteriors.canWalk(inside,x,z):outdoorsClear(x,z);
  }
  function exitVehicle() {
    if(!inCar)return false;
      if(Math.abs(velocity)>2.5){showToast("Frena antes de salir del coche");return false;}
      var heading=player.rotation.y, found=false;
      for(var i=0;i<4;i++){
        var angle=heading+Math.PI/2+i*Math.PI/2;
        var x=player.position.x+Math.sin(angle)*3.1;
        var z=player.position.z+Math.cos(angle)*3.1;
        if(!onLand(x,z) || hitsBuilding(x,z,.15)||hitsParkedCar(x,z,player,.4))continue;
        avatar.position.set(x,.18,z);found=true;break;
      }
      if(!found){showToast("No hay espacio para salir. Mueve un poco el coche.");return false;}
      inCar=false;velocity=0;footYaw=wrapAngle(heading+carOrbit);footPitch=.24;avatar.rotation.set(0,heading,0);avatar.visible=true;
      player.rotation.z=0;steer=0;footHeight=.18;jumpVelocity=0;footSpeed=0;footVelocity.set(0,0,0);
      window.CostaVehicles.update(player,1,0,0,false,false,nightLevel);
      if(window.CostaCharacter&&avatar.userData.heroRig)window.CostaCharacter.reset(avatar);
      showToast("Has salido del coche");
      return true;
  }
  function enterVehicle(car) {
      if(!car||inCar||inside)return;
      player=car;inCar=true;velocity=0;steer=0;carOrbit=0;carPitch=.30;carLookIdle=0;
      avatar.visible=false;footSpeed=0;footVelocity.set(0,0,0);
      showToast(player.name);
  }
  function switchVehicle() {
    if(!running||inside) return;
    if(inCar)exitVehicle();
    else{
      if(footHeight>.24){showToast("Aterriza antes de subir al coche");return;}
      var car=nearestCar();
      if(!car){showToast("Acércate a un coche disponible para entrar");return;}
      crime.steal(car);
    }
  }
  function walk(dt) {
    if(keys.has("q"))footYaw=wrapAngle(footYaw+dt*1.8);
    var advance=(keys.has("w")||keys.has("arrowup")?1:0)-(keys.has("s")||keys.has("arrowdown")?1:0);
    var strafe=(keys.has("d")||keys.has("arrowright")?1:0)-(keys.has("a")||keys.has("arrowleft")?1:0);
    var move=advance!==0||strafe!==0, sprint=keys.has("shift");
    footMove.set(-Math.sin(footYaw)*advance+Math.cos(footYaw)*strafe,0,-Math.cos(footYaw)*advance-Math.sin(footYaw)*strafe);
    if(move)footMove.normalize().multiplyScalar(inside?(sprint?4.1:2.55):(sprint?6.65:3.15));
    var airBefore=footHeight>.181||jumpVelocity>0;
    footVelocity.lerp(footMove,1-Math.exp(-(airBefore?4.5:move?13:19)*dt));
    if(footVelocity.lengthSq()<.0025)footVelocity.set(0,0,0);
    var lastX=avatar.position.x,lastZ=avatar.position.z,oldYaw=avatar.rotation.y;
    if(footVelocity.lengthSq()>.001){
      var rotation=Math.atan2(-footVelocity.x,-footVelocity.z);
      avatar.rotation.y=wrapAngle(avatar.rotation.y+wrapAngle(rotation-avatar.rotation.y)*(1-Math.exp(-12*dt)));
      var nx=avatar.position.x+footVelocity.x*dt,nz=avatar.position.z+footVelocity.z*dt;
      if(canWalkHere(nx,avatar.position.z))avatar.position.x=nx;else footVelocity.x=0;
      if(canWalkHere(avatar.position.x,nz))avatar.position.z=nz;else footVelocity.z=0;
    }
    footSpeed=dt>0?Math.hypot(avatar.position.x-lastX,avatar.position.z-lastZ)/dt:0;
    footTurn=THREE.MathUtils.clamp(wrapAngle(avatar.rotation.y-oldYaw)/Math.max(.01,dt*5),-1,1);
    if(footHeight>.18||jumpVelocity>0){
      footHeight+=jumpVelocity*dt;jumpVelocity-=15*dt;
      if(footHeight<=.18){footHeight=.18;jumpVelocity=0;}
    }
    avatar.position.y=footHeight;
    if(avatar.userData.soldierRig||avatar.userData.heroRig){
      var animation=avatar.userData.soldierRig?window.CostaSoldier:window.CostaCharacter;
      animation.animate(avatar,{dt:dt,speed:footSpeed,elapsed:elapsed,airborne:footHeight>.181||jumpVelocity>0,height:footHeight-.18,turn:footTurn,headYaw:wrapAngle(footYaw-avatar.rotation.y),pitch:footPitch});
    }else{
      walkPhase+=dt*(sprint?12:8);
      animatePerson(avatar,walkPhase,Math.min(sprint?.88:.6,footSpeed*.14));
      avatar.position.y+=footSpeed>.1&&footHeight<=.181?Math.abs(Math.sin(walkPhase))*.045:0;
    }
  }
  function buildingCollision() {
    for (var i = 0; i < buildingColliders.length; i++) {
      var c = buildingColliders[i];
      if (Math.abs(player.position.x - c.x) < c.halfW && Math.abs(player.position.z - c.z) < c.halfD) {
        player.position.copy(oldPosition);
        velocity *= -.14;
        return;
      }
    }
  }
  var steer=0;
  function drive(dt) {
    var up = keys.has("w") || keys.has("arrowup");
    var down = keys.has("s") || keys.has("arrowdown");
    var left = keys.has("a") || keys.has("arrowleft");
    var right = keys.has("d") || keys.has("arrowright");
    var brake = keys.has(" ");
    var street = onRoad(player.position.x, player.position.z);
    var maxForward = street ? player.userData.spec.speed : player.userData.type==="pickup"?21:16;
    var maxReverse = street ? -11 : -7;
    if (up) velocity += (velocity<0?23:player.userData.spec.accel)*dt;
    if (down) velocity -= (velocity>0?26:12)*dt;
    if (brake) velocity *= Math.pow(.76, dt * 30);
    if (!up && !down) velocity *= Math.pow(street ? .975 : .955, dt * 60);
    velocity = THREE.MathUtils.clamp(velocity, maxReverse, maxForward);
    if (Math.abs(velocity) < .035) velocity = 0;
    var turn = (left ? 1 : 0) - (right ? 1 : 0);
    steer=THREE.MathUtils.lerp(steer,turn,1-Math.pow(.00015,dt));
    if (Math.abs(velocity) > .3) player.rotation.y += steer * Math.min(Math.abs(velocity)*.12,2.12)*Math.sign(velocity)*dt;
    oldPosition.copy(player.position);
    player.position.addScaledVector(forwardDirection(), velocity * dt);
    if(!onLand(player.position.x,player.position.z)){player.position.copy(oldPosition);velocity*= -.15;}
    buildingCollision();
    if(hitsParkedCar(player.position.x,player.position.z,player,1.25)){
      player.position.copy(oldPosition);velocity*= -.14;
    }
    for(var i=0;i<traffic.length;i++){
      if(Math.hypot(player.position.x-traffic[i].car.position.x,player.position.z-traffic[i].car.position.z)<3.0){
        player.position.copy(oldPosition);velocity*= -.13;break;
      }
    }
    window.CostaVehicles.update(player,dt,velocity,steer,brake||(down&&velocity>0),up,nightLevel);
  }
  function moveTraffic(dt) {
    traffic.forEach(function (item) {
      var here=routePoint(item.route,item.t),len=Math.hypot(here.dx,here.dz);
      var dx=here.dx/len,dz=here.dz/len;
      var limit=Math.min(item.cruise,window.CostaUrban.trafficLimit(here.x,here.z,dx,dz,elapsed));
      traffic.forEach(function(other){
        if(item===other)return;
        var rx=other.car.position.x-here.x,rz=other.car.position.z-here.z,ahead=rx*dx+rz*dz;
        if(ahead>0&&ahead<17&&Math.abs(rx*dz-rz*dx)<1.9)limit=Math.min(limit,Math.max(0,(ahead-5.3)*1.3));
      });
      var actor=inCar?player:avatar;
      var distance=Math.hypot(here.x-actor.position.x,here.z-actor.position.z);
      if(distance<(inCar?5.5:3.8))limit=0;
      var braking=limit<item.speed-.12||limit<.25;
      item.speed=limit<item.speed?limit:Math.min(limit,item.speed+dt*3.6);
      var next=(item.t+item.speed*dt/item.length)%1,point=routePoint(item.route,next);
      item.t=next;
      item.car.position.set(point.x,.16,point.z);
      var heading=Math.atan2(-point.dx,-point.dz),angle=wrapAngle(heading-item.car.rotation.y);
      item.car.rotation.y=wrapAngle(item.car.rotation.y+angle*(1-Math.exp(-7*dt)));
      if(distance<130)window.CostaVehicles.update(item.car,dt,item.speed,THREE.MathUtils.clamp(angle,-1,1),braking,false,nightLevel);
    });
  }
  function cameraClearance(origin,end){
    if(inside)return window.CostaInteriors.clearance(inside,origin,end);
    var dx=end.x-origin.x,dz=end.z-origin.z,dy=end.y-origin.y,best=1;
    for(var i=0;i<buildingColliders.length;i++){
      var c=buildingColliders[i],rx=Math.max(.2,c.halfW-.92),rz=Math.max(.2,c.halfD-.92);
      var left=c.x-rx,right=c.x+rx,back=c.z-rz,front=c.z+rz,near=0,far=1,a,b;
      if(Math.abs(dx)<.00001){if(origin.x<left||origin.x>right)continue;}
      else{a=(left-origin.x)/dx;b=(right-origin.x)/dx;near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));}
      if(Math.abs(dz)<.00001){if(origin.z<back||origin.z>front)continue;}
      else{a=(back-origin.z)/dz;b=(front-origin.z)/dz;near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));}
      if(near>far||far<0||near>1||near===0)continue;
      if(origin.y+dy*near>(c.height||40)+.2&&origin.y+dy*far>(c.height||40)+.2)continue;
      best=Math.min(best,Math.max(.10,near-.055));
    }
    return best;
  }
  function moveCamera(dt,immediate) {
    var actor=inCar?player:avatar;
    if(!ui.start.classList.contains("hidden")){
      // Frame the cinema, the coupe and the character from across the avenue.
      camera.position.set(-.65+Math.sin(elapsed*.095)*.42,2.14,49.70+Math.cos(elapsed*.095)*.22);
      camera.lookAt(5.58,1.30,44.60);return;
    }
    if(inCar&&running){
      carLookIdle+=dt;
      if(carLookIdle>3&&Math.abs(velocity)>2)carOrbit=wrapAngle(carOrbit*(Math.exp(-1.35*dt)));
    }
    var yaw=inCar?player.rotation.y+carOrbit:footYaw,pitch=inCar?carPitch:footPitch;
    var distance=inside?(cameraFar?3.15:2.48):inCar?(cameraFar?13.1:8.6):(cameraFar?6.2:3.9),shoulder=inside?.23:inCar?0:cameraFar?.14:.44;
    if(immediate||!cameraInitialized){
      viewYaw=yaw;viewPitch=pitch;viewRadius=distance;viewShoulder=shoulder;viewClearance=1;cameraInitialized=true;
    }else{
      viewYaw=wrapAngle(viewYaw+wrapAngle(yaw-viewYaw)*(1-Math.exp(-(inCar?18:36)*dt)));
      viewPitch=THREE.MathUtils.lerp(viewPitch,pitch,1-Math.exp(-32*dt));
      viewRadius=THREE.MathUtils.lerp(viewRadius,distance,1-Math.exp(-11*dt));
      viewShoulder=THREE.MathUtils.lerp(viewShoulder,shoulder,1-Math.exp(-13*dt));
    }
    cameraDirection.set(-Math.sin(viewYaw),0,-Math.cos(viewYaw));
    cameraRight.set(Math.cos(viewYaw),0,-Math.sin(viewYaw));
    cameraAnchor.copy(actor.position);cameraAnchor.y+=inCar?.98:1.22;
    cameraGoal.copy(cameraAnchor).addScaledVector(cameraDirection,-Math.cos(viewPitch)*viewRadius);
    cameraGoal.y=Math.max(.58,cameraGoal.y+Math.sin(viewPitch)*viewRadius);
    if(inside)cameraGoal.y=Math.min(cameraGoal.y,inside.H-.04);
    cameraGoal.addScaledVector(cameraRight,viewShoulder);
    var clearance=cameraClearance(cameraAnchor,cameraGoal);
    viewClearance=clearance<viewClearance?clearance:THREE.MathUtils.lerp(viewClearance,clearance,1-Math.exp(-9*dt));
    if(viewClearance<.999)cameraGoal.lerpVectors(cameraAnchor,cameraGoal,viewClearance);
    cameraLook.copy(cameraAnchor).addScaledVector(cameraDirection,inCar?2.65:.35);
    cameraLook.addScaledVector(cameraRight,inCar?0:.15);
    cameraLook.y+=inCar?.16:.095;
    // Orbit around the protagonist rather than interpolating through their body.
    camera.position.copy(cameraGoal);cameraFocus.copy(cameraLook);camera.lookAt(cameraFocus);
    var targetFov=inCar?56+Math.min(Math.abs(velocity)/37,1)*7:54+Math.min(footSpeed/6.65,1)*3;
    var nextFov=immediate?targetFov:THREE.MathUtils.lerp(camera.fov,targetFov,1-Math.exp(-6*dt));
    if(Math.abs(camera.fov-nextFov)>.02){camera.fov=nextFov;camera.updateProjectionMatrix();}
  }
  var mapWidth=184,mapHeight=101,mapDpr=1;
  function resize() {
    renderer.setPixelRatio(retro?.82:Math.min(window.devicePixelRatio||1,1.65));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.imageRendering=retro?"pixelated":"auto";
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    var rect = ui.map.getBoundingClientRect();
    mapWidth=Math.max(1,rect.width);mapHeight=Math.max(1,rect.height);
    mapDpr=Math.min(window.devicePixelRatio||1,2);
    ui.map.width=Math.round(mapWidth*mapDpr);
    ui.map.height=Math.round(mapHeight*mapDpr);
  }
  function drawMap() {
    paintMap(ui.map,mapWidth,mapHeight,mapDpr,true);
    if(!ui.city.classList.contains("hidden")){
      var cityMap=document.getElementById("city-map");
      paintMap(cityMap,cityMap.width,cityMap.height,1,false);
    }
  }
  function mapArrow(c,x,y,yaw){
    c.save();c.translate(x,y);c.rotate(-yaw);c.fillStyle="#fff0cb";c.strokeStyle="#394346";c.lineWidth=.85;
    c.beginPath();c.moveTo(0,-5.8);c.lineTo(3.8,5);c.lineTo(-3.8,5);c.closePath();c.fill();c.stroke();c.restore();
  }
  function roomPlan(c,w,h){
    var scale=Math.min((w-10)/(2*inside.W),(h-9)/(2*inside.D)),ox=w/2,oz=h/2;
    c.fillStyle="#213c49";c.fillRect(0,0,w,h);
    c.fillStyle="#c2afa0";c.fillRect(ox-inside.W*scale,oz-inside.D*scale,2*inside.W*scale,2*inside.D*scale);
    c.fillStyle="#777a76";
    for(var block of inside.blocks)c.fillRect(ox+(block.x-block.hw)*scale,oz+(block.z-block.hd)*scale,Math.max(1,2*block.hw*scale),Math.max(1,2*block.hd*scale));
    c.fillStyle="#ffe28a";c.fillRect(ox-4,oz+inside.D*scale-3,8,4);
    if(inside.vault){
      c.fillStyle="#ffca72";c.beginPath();c.arc(ox+inside.vault.x*scale,oz+inside.vault.z*scale,4,0,Math.PI*2);c.fill();
    }
    mapArrow(c,ox+avatar.position.x*scale,oz+avatar.position.z*scale,avatar.rotation.y);
    c.fillStyle="#ed756e";
    combat.officers.forEach(function(o){if(o.health>0&&o.room===inside){c.beginPath();c.arc(ox+o.mesh.position.x*scale,oz+o.mesh.position.z*scale,2.7,0,Math.PI*2);c.fill();}});
  }
  function paintMap(canvas,w,h,dpr,nearby) {
    var c=canvas.getContext("2d"),actor=inCar?player:avatar;
    c.setTransform(dpr,0,0,dpr,0,0);
    c.clearRect(0, 0, w, h);
    if(inside&&nearby){roomPlan(c,w,h);return;}
    var roadPosition=inside?enteredDoor:actor.position;
    c.fillStyle = "#0c7180";
    c.fillRect(0, 0, w, h);
    var sx=nearby?w/(inCar?190:119):w/800,sy=nearby?sx:h/480;
    var originX=nearby?actor.position.x-w/(2*sx):-240,originZ=nearby?actor.position.z-h/(2*sy):-240;
    function point(x,z){return{x:(x-originX)*sx,y:(z-originZ)*sy};}
    function mapRect(x,z,ww,hh){var p=point(x,z);c.fillRect(p.x,p.y,ww*sx,hh*sy);}
    c.fillStyle = "#8fa883";
    mapRect(-235,-235,470,470);mapRect(310,-213,230,426);
    c.fillStyle="#aaa797";
    buildingColliders.forEach(function(b){mapRect(b.x-b.halfW,b.z-b.halfD,b.halfW*2,b.halfD*2);});
    c.fillStyle = "#636f72";
    mapRect(220,-10,115,20);
    roadCenters.forEach(function (n) {
      mapRect(n-roadWidth/2,-222,roadWidth,444);
      mapRect(-222,n-roadWidth/2,444,roadWidth);
      mapRect(318,n-roadWidth/2,212,roadWidth);
    });
    islandRoads.forEach(function(n){mapRect(n-roadWidth/2,-205,roadWidth,410);});
    [-210,210].forEach(function(n){mapRect(n-4.9,-215,9.8,430);mapRect(-215,n-4.9,430,9.8);});
    c.fillStyle="#c6a37d";mapRect(222,135,58,10);
    for(var entrance of entrances){
      var doorMark=point(entrance.x,entrance.z);
      if(doorMark.x<0||doorMark.y<0||doorMark.x>w||doorMark.y>h)continue;
      c.fillStyle=entrance.bank?"#ffca72":entrance.home?"#ffe099":"#b9eddf";
      c.strokeStyle=entrance.home?"#605441":"#405e61";c.lineWidth=.75;
      c.beginPath();
      if(entrance.home){
        c.moveTo(doorMark.x,doorMark.y-3.1);c.lineTo(doorMark.x+2.7,doorMark.y-.6);
        c.lineTo(doorMark.x+2.2,doorMark.y+2.3);c.lineTo(doorMark.x-2.2,doorMark.y+2.3);c.lineTo(doorMark.x-2.7,doorMark.y-.6);c.closePath();
      }else c.rect(doorMark.x-2,doorMark.y-2,4,4);
      c.fill();c.stroke();
      if(entrance.bank){
        c.fillStyle="#ffedb6";c.font="bold 12px Arial";c.textAlign="center";c.fillText("$",doorMark.x,doorMark.y-5);
      }
    }
    var robinMark=point(crime.robin.x,crime.robin.z);
    c.fillStyle="#78ebc4";c.font="bold 13px Arial";c.textAlign="center";c.fillText("R",robinMark.x,robinMark.y-3);
    var mission=crime.objective();
    if (mission) {
      var target = mission.target, mark = point(target.x, target.z);
      var origin=point(roadPosition.x,roadPosition.z);
      c.strokeStyle="#ffd29b";c.lineWidth=1.2;c.setLineDash([3,3]);c.beginPath();c.moveTo(origin.x,origin.y);
      if((roadPosition.x<222&&target.x>320)||(roadPosition.x>320&&target.x<222)){
        var bridgeA=point(218,0),bridgeB=point(330,0);
        if(roadPosition.x<222){c.lineTo(bridgeA.x,bridgeA.y);c.lineTo(bridgeB.x,bridgeB.y);}
        else{c.lineTo(bridgeB.x,bridgeB.y);c.lineTo(bridgeA.x,bridgeA.y);}
      }
      c.lineTo(mark.x,mark.y);c.stroke();c.setLineDash([]);
      c.fillStyle = "#ff907e";
      c.beginPath();
      c.arc(mark.x, mark.y, 4.3, 0, Math.PI * 2);
      c.fill();
    }
    parkedCars.forEach(function(car){
      if(inCar&&car===player)return;
      var p=point(car.position.x,car.position.z);
      c.fillStyle="#80e9cb";c.fillRect(p.x-1.7,p.y-1.7,3.4,3.4);
    });
    var me=point(roadPosition.x,roadPosition.z);
    combat.officers.forEach(function(o){if(o.health>0&&!o.room){var p=point(o.mesh.position.x,o.mesh.position.z);
      c.fillStyle="#ed756e";c.beginPath();c.arc(p.x,p.y,2.8,0,Math.PI*2);c.fill();}});
    mapArrow(c,me.x,me.y,actor.rotation.y+(inside?enteredDoor.yaw:0));
  }
  function updateHud() {
    setMissionUI();
    ui.speed.textContent = Math.round(inCar?Math.abs(velocity)*3.6:footSpeed*3.6);
    ui.money.textContent = "$ " + cash.toLocaleString("es-ES");
    document.getElementById("movement-mode").textContent=inCar?"VELOCIDAD":"A PIE";
    document.getElementById("move-hint").textContent=inCar?"conducir":"caminar";
    document.getElementById("space-hint").textContent=inCar?"frenar":"saltar";
    document.getElementById("car-hint").textContent=inCar?"salir":!inside&&nearestCar()?"entrar al coche":"coche";
    document.body.classList.toggle("driving",inCar);
    var door=running?nearEntrance():null,interaction=crime.prompt();
    ui.doorPrompt.hidden=!door&&!interaction;
    ui.doorPrompt.style.setProperty("--action-progress",(interaction&&interaction.progress||0)*100+"%");
    ui.doorPrompt.classList.toggle("acting",!!(interaction&&interaction.progress!==undefined));
    ui.doorPrompt.querySelector("kbd").textContent=interaction?interaction.key:"E";
    if(door||interaction){
      var caption=interaction?interaction.text:inside?"Salir a la calle":"Entrar · "+door.label;
      if(ui.doorCaption.textContent!==caption)ui.doorCaption.textContent=caption;
    }
    var alert=crime.status();
    document.getElementById("wanted").textContent=(alert.heat?"★".repeat(alert.heat)+" · ":"")+alert.text+(alert.loot?" · BOTÍN "+alert.loot+" $":"");
    document.getElementById("wanted").classList.toggle("alerted",!!alert.heat);
    var fight=combat.status();
    document.getElementById("health-value").textContent=fight.health;
    document.getElementById("health-fill").style.width=fight.health+"%";
    document.getElementById("weapon-label").textContent=fight.weapon;
    document.getElementById("ammo-value").textContent=fight.selected<0?"B para comprar":fight.reloading?"Recargando…":fight.ammo+" / "+fight.reserve;
    document.body.classList.toggle("taking-damage",fight.damage);
    document.body.classList.toggle("hit-target",fight.hit);
    document.body.classList.toggle("armed",running&&!inCar&&fight.selected>=0&&!fight.defeated);
    document.getElementById("defeat-message").hidden=!fight.defeated;
    if(fight.defeated)document.getElementById("defeat-message").textContent="HAS CAÍDO · recuperándote en "+fight.recovery+" s";
    var actor=inCar?player:avatar;
    document.getElementById("district-name").textContent=inside?enteredDoor.label:actor.position.x>320?"ISLA DEL VIENTO":actor.position.x>222?"PUENTE BRISA":actor.position.x>95?"MARINA PALMA":actor.position.z< -75?"DISTRITO NEÓN":"CENTRO DE PALMA";
    var mission=crime.objective();
    if(mission){
      var stop=mission.target;
      var roadPosition=inside?enteredDoor:actor.position;
      var dist=Math.round(Math.hypot(roadPosition.x-stop.x,roadPosition.z-stop.z));
      ui.objective.textContent=mission.label+(inside||crime.bankJob?"":" · "+dist+" m");
    }
  }
  var gameCanvas=renderer.domElement;
  gameCanvas.tabIndex=0;
  gameCanvas.setAttribute("aria-label","Costa Palma 86, controles de juego");
  function hasMouseLock(){return document.pointerLockElement===gameCanvas;}
  function syncMouseStatus(){
    ui.mouseStatus.classList.toggle("hidden",!running);
    document.body.classList.toggle("mouse-locked",running&&mouseLocked);
    document.body.classList.toggle("look-free",running&&!mouseLocked);
    ui.mouseMessage.textContent=mouseLocked?"Ratón bloqueado · ESC menú":mousePending?"Capturando ratón…":mouseFallback?"Ratón libre · mueve para mirar":"Ratón · mueve para mirar";
    ui.mouseCapture.classList.toggle("hidden",!running||mouseLocked||mousePending||typeof gameCanvas.requestPointerLock!=="function");
  }
  function mouseLockFailed(attempt){
    if(attempt!==mouseAttempt||!running||!mouseWanted||hasMouseLock())return;
    window.clearTimeout(mouseTimer);mousePending=false;mouseWanted=false;mouseLocked=false;mouseFallback=true;
    syncMouseStatus();
    showToast("El navegador no ha capturado el ratón. Puedes mirar sin pulsar botones.");
  }
  function requestMouseLock(){
    if(!running||mousePending)return;
    if(hasMouseLock()){mouseLocked=true;mouseWanted=true;syncMouseStatus();return;}
    if(typeof gameCanvas.requestPointerLock!=="function"){
      mouseFallback=true;mouseWanted=false;syncMouseStatus();return;
    }
    mouseWanted=true;mousePending=true;mouseFallback=false;
    var attempt=++mouseAttempt;
    syncMouseStatus();
    try{
      var result=gameCanvas.requestPointerLock();
      if(result&&typeof result.catch==="function")result.catch(function(){mouseLockFailed(attempt);});
      window.clearTimeout(mouseTimer);
      mouseTimer=window.setTimeout(function(){if(mousePending)mouseLockFailed(attempt);},1800);
    }catch(error){mouseLockFailed(attempt);}
  }
  function releaseMouseLock(){
    mouseWanted=false;mousePending=false;++mouseAttempt;window.clearTimeout(mouseTimer);
    if(hasMouseLock()&&typeof document.exitPointerLock==="function"){
      try{document.exitPointerLock();}catch(error){}
    }
    mouseLocked=hasMouseLock();syncMouseStatus();
  }
  function hidePanels(){
    ui.start.classList.add("hidden");ui.pause.classList.add("hidden");
    ui.jobs.classList.add("hidden");ui.city.classList.add("hidden");
    ui.shop.classList.add("hidden");
  }
  function resumeGame(){
    if(!ui.start.classList.contains("hidden")){
      avatar.rotation.y=footYaw;cameraInitialized=false;
    }
    hidePanels();keys.clear();running=true;
    gameCanvas.focus({preventScroll:true});
    syncMouseStatus();requestMouseLock();
  }
  function pauseGame(){
    if(!ui.start.classList.contains("hidden"))return;
    running=false;keys.clear();footVelocity.set(0,0,0);footSpeed=0;
    combat.setTrigger(false);ui.shop.classList.add("hidden");
    ui.jobs.classList.add("hidden");ui.city.classList.add("hidden");ui.pause.classList.remove("hidden");
    releaseMouseLock();
  }
  function openPanel(panel){
    if(!ui.start.classList.contains("hidden"))return;
    running=false;keys.clear();footVelocity.set(0,0,0);footSpeed=0;
    combat.setTrigger(false);ui.shop.classList.add("hidden");
    ui.pause.classList.add("hidden");ui.jobs.classList.add("hidden");ui.city.classList.add("hidden");
    panel.classList.remove("hidden");releaseMouseLock();
  }
  function closeScreens(){
    if(ui.start.classList.contains("hidden"))resumeGame();
  }
  function startFree(){
    freeMode(true);resumeGame();
  }
  function openShop(){
    if(!ui.start.classList.contains("hidden")||combat.status().defeated)return;
    buildShop();openPanel(ui.shop);
  }
  function buildShop(){
    ui.shopList.replaceChildren();
    document.getElementById("shop-balance").textContent="Tu dinero: "+cash.toLocaleString("es-ES")+" $ · moneda del juego";
    combat.weapons.forEach(function(w,index){
      var owned=!!combat.inventory[index],row=document.createElement("div"),content=document.createElement("div");
      row.className="job";
      var name=document.createElement("strong"),copy=document.createElement("small"),button=document.createElement("button");
      name.textContent=w.name+(owned?" · Tuya":"");
      copy.textContent=owned?"Paquete de "+w.pack+" balas":"Incluye cargador y "+w.pack+" balas de reserva";
      button.textContent=owned?"Munición · "+w.ammoPrice+" $":"Comprar · "+w.price+" $";
      button.addEventListener("click",function(){combat.buy(index,owned);buildShop();updateHud();});
      content.append(name,copy);row.append(content,button);ui.shopList.appendChild(row);
      if(owned){var equip=document.createElement("button");equip.textContent="Equipar";
        equip.addEventListener("click",function(){combat.select(index);closeScreens();});row.appendChild(equip);}
    });
  }
  document.addEventListener("pointerlockchange",function(){
    var wasLocked=mouseLocked;
    mouseLocked=hasMouseLock();mousePending=false;window.clearTimeout(mouseTimer);
    if(mouseLocked){
      if(!running||!mouseWanted){releaseMouseLock();return;}
      mouseFallback=false;mouseWanted=true;
    }else if(wasLocked&&running&&mouseWanted){
      pauseGame();return;
    }else mouseWanted=false;
    syncMouseStatus();
  });
  document.addEventListener("pointerlockerror",function(){mouseLockFailed(mouseAttempt);});
  document.addEventListener("mousemove",function(event){
    if(!running||(!hasMouseLock()&&event.target!==gameCanvas))return;
    var dx=THREE.MathUtils.clamp(Number(event.movementX)||0,-240,240);
    var dy=THREE.MathUtils.clamp(Number(event.movementY)||0,-240,240);
    var sensitivity=.0030*mouseSensitivity;
    if(inCar){
      carOrbit=wrapAngle(carOrbit-dx*sensitivity);
      carPitch=THREE.MathUtils.clamp(carPitch+dy*sensitivity*.8,-.095,.83);
      carLookIdle=0;
    }else{
      footYaw=wrapAngle(footYaw-dx*sensitivity);
      footPitch=THREE.MathUtils.clamp(footPitch+dy*sensitivity,-.21,.91);
    }
  });
  gameCanvas.addEventListener("click",function(){if(running&&!hasMouseLock())requestMouseLock();});
  gameCanvas.addEventListener("mousedown",function(event){if(event.button===0&&running&&(hasMouseLock()||mouseFallback))combat.setTrigger(true);});
  window.addEventListener("mouseup",function(){combat.setTrigger(false);});
  ui.mouseCapture.addEventListener("click",requestMouseLock);
  ui.sensitivity.value=mouseSensitivity;
  ui.sensitivityValue.textContent=mouseSensitivity.toFixed(1)+"×";
  ui.sensitivity.addEventListener("input",function(){
    mouseSensitivity=THREE.MathUtils.clamp(Number(ui.sensitivity.value)||1,.5,2);
    ui.sensitivityValue.textContent=mouseSensitivity.toFixed(1)+"×";
    try{localStorage.setItem("costa-palma-mouse-sensitivity",String(mouseSensitivity));}catch(e){}
  });
  document.getElementById("start-free").addEventListener("click",startFree);
  document.getElementById("start-job").addEventListener("click",function(){startMission(0);});
  document.getElementById("resume-game").addEventListener("click",resumeGame);
  document.getElementById("pause-jobs").addEventListener("click",function(){openPanel(ui.jobs);});
  document.getElementById("pause-city").addEventListener("click",function(){openPanel(ui.city);});
  ui.free.addEventListener("click",startFree);
  ui.jobsButton.addEventListener("click",function(){openPanel(ui.jobs);});
  ui.cityButton.addEventListener("click",function(){openPanel(ui.city);});
  document.getElementById("jobs-close").addEventListener("click",closeScreens);
  document.getElementById("city-close").addEventListener("click",closeScreens);
  document.getElementById("shop-close").addEventListener("click",closeScreens);
  document.getElementById("shop-button").addEventListener("click",openShop);
  window.addEventListener("keydown",function(event){
    var key=event.key.toLowerCase();
    if(key==="escape"){
      if(ui.start.classList.contains("hidden")&&ui.pause.classList.contains("hidden"))pauseGame();
      return;
    }
    if(!running){
      if(key==="enter"&&!event.repeat&&!ui.start.classList.contains("hidden")&&document.activeElement?.tagName!=="BUTTON"){
        event.preventDefault();startFree();
      }else if(key==="enter"&&!event.repeat&&!ui.pause.classList.contains("hidden")){
        event.preventDefault();resumeGame();
      }else if(!ui.pause.classList.contains("hidden")&&!event.repeat){
        if(key==="v"){retro=!retro;resize();}
        if(key==="t")toggleRadio();
        if(key==="c")cameraFar=!cameraFar;
      }
      return;
    }
    if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"," ","f","enter","tab","m","p","q","e","j","b","r","1","2"].includes(key))event.preventDefault();
    if(event.repeat)return;
    if(combat.status().defeated)return;
    keys.add(key);
    if(key==="b"){openShop();return;}
    if(key==="r"){combat.reload();return;}
    if(key==="1"||key==="2"){combat.select(Number(key)-1);return;}
    if(key==="e"&&(crime.interact()||useDoor()))return;
    if(key==="m"){openPanel(ui.jobs);return;}
    if(key==="tab"||key==="p"){openPanel(ui.city);return;}
    if(key==="f"||key==="enter")switchVehicle();
    if(key==="v"){retro=!retro;resize();showToast(retro?"Gráficos retro":"Gráficos nítidos");}
    if(key==="t")toggleRadio();
    if(key===" "&&!inCar&&footHeight<=.18)jumpVelocity=5.5;
    if(key==="c"){cameraFar=!cameraFar;showToast(cameraFar?"Cámara amplia":"Cámara cercana");}
    keys.add(key);
  });
  window.addEventListener("keyup",function(event){keys.delete(event.key.toLowerCase());});
  window.addEventListener("blur",function(){keys.clear();if(running)pauseGame();});
  document.addEventListener("visibilitychange",function(){if(document.hidden&&running)pauseGame();});
  window.addEventListener("resize", resize);
  resize();
  setMissionUI();
  updateHud();
  syncMouseStatus();
  moveCamera(.1,true);

  window.CostaSoldier.load().then(function(soldier){
    soldier.position.copy(avatar.position);soldier.quaternion.copy(avatar.quaternion);
    soldier.visible=avatar.visible;
    window.CostaSoldier.animate(soldier,{dt:0,speed:0,elapsed:elapsed});
    var parent=avatar.parent;parent.remove(avatar);avatar=soldier;parent.add(avatar);
  }).catch(function(error){console.warn("No se pudo cargar el uniforme de Polygon Blacksmith.",error);});

  var previous=performance.now(),hudTick=.1,mapTick=.1;
  function frame(now) {
    var dt=Math.max(0,Math.min(.05,(now-previous)/1000));
    previous = now;
    var worldActive=running||!ui.start.classList.contains("hidden");
    if(worldActive)elapsed+=dt;
    if (running&&!combat.status().defeated) { if(inCar)drive(dt);else walk(dt); }
    else if(!ui.start.classList.contains("hidden")&&(avatar.userData.soldierRig||avatar.userData.heroRig)){
      var idleAnimator=avatar.userData.soldierRig?window.CostaSoldier:window.CostaCharacter;
      idleAnimator.animate(avatar,{dt:dt,speed:0,elapsed:elapsed,airborne:false,headYaw:0,pitch:0,height:0});
    }
    if(inCar&&avatar.userData.soldierRig)window.CostaSoldier.sit(avatar,player,steer);
    if(running&&!combat.status().defeated)crime.update(dt);
    if(worldActive&&!inside){
      moveTraffic(dt);
      if(crowd.update(dt,elapsed,(inCar?player:avatar).position,inCar?player:null))velocity*=.89;
    }else if(worldActive&&inside)window.CostaInteriors.animate(inside,avatar.position,elapsed);
    if(worldActive)window.CostaPeople.pose(robinPerson,elapsed,0,0);
    if (beacon.visible&&worldActive) {
      beacon.rotation.y += dt * .9;
      ring.rotation.z += dt * 1.8;
      diamond.position.y = 12.25 + Math.sin(elapsed * 3) * .35;
    }
    if (world.children[0]) world.children[0].position.y = -.62 + Math.sin(elapsed * .7) * .05;
    moveCamera(dt);
    if(running)combat.update(dt);
    combat.renderWeapon();
    updateEnvironment(dt);
    renderer.render(inside?inside.scene:scene,camera);
    mapTick+=dt;hudTick+=dt;
    if(mapTick>=1/30){drawMap();mapTick=0;}
    if(hudTick>=.085){updateHud();hudTick=0;}
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
