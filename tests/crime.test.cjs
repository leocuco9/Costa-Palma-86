const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const rules = fs.readFileSync(path.join(__dirname, '../crime.js'), 'utf8');
function vector(x = 0, y = 0, z = 0) {
  return {x, y, z, clone() { return vector(this.x, this.y, this.z); },
    copy(p) { this.x = p.x; this.y = p.y; this.z = p.z; return this; },
    set(x, y, z) { Object.assign(this, {x, y, z}); return this; }};
}
function setup(storage = {}) {
  const cars = Array.from({length: 14}, (_, i) => ({name: 'Coche '+i,
    position: vector(i*10, .16, -100), rotation: {y: 0}, userData: {}}));
  const state = {running: true, inside: null, door: null, pos: vector(), actor: vector(),
    inCar: false, player: cars[0], speed: 0, footHeight: .18, keys: new Set(), nearDoor: false};
  const traffic = [], awards = [], messages = [];
  let changedVehicles = 0;
  const context = {window: {CostaPeople: {pose() {}}}, console,
    localStorage: {getItem: k => storage[k] || null, setItem: (k, v) => {storage[k] = v;}}};
  vm.runInNewContext(rules, context, {filename: 'crime.js'});
  const crime = context.window.CostaCrime.create({cars, traffic, world: {add() {}},
    state: () => state, toast: message => messages.push(message), mode() {}, changed() {}, openJobs() {},
    vehiclesChanged() { changedVehicles++; }, award: (money, job) => awards.push({money, job}),
    enterCar(car) { state.player = car; state.inCar = true; state.actor = car.position; },
    exitCar() { state.inCar = false; state.actor = state.pos; return true; }});
  function steal(car) {
    state.pos.copy(car.position); state.keys.add('f'); crime.steal(car); crime.update(1.5); state.keys.clear();
  }
  function enterBank(door = {x: 40, z: 50, bank: true, label: 'Banco Palma'}) {
    state.inCar = false; state.door = door; state.inside = {vault: {x: 0, z: -4}};
    state.pos.set(0, .18, -4); state.actor = state.pos; state.keys.add('e');
    return door;
  }
  function escape(seconds) {
    const door = state.door;
    state.inside = null; state.door = null; state.keys.clear();
    state.pos.set(door.x+100, .18, door.z); state.actor = state.pos; crime.update(seconds);
  }
  return {crime, cars, state, traffic, awards, messages, storage, steal, enterBank, escape,
    get changedVehicles() { return changedVehicles; }};
}

test('Robin ofrece cinco objetivos concretos y rechaza índices inexistentes', () => {
  const {crime, cars} = setup();
  assert.equal(crime.contracts.length, 5);
  assert.equal(crime.contracts[0].car, cars[10]);
  assert.equal(crime.start(0), true);
  assert.equal(crime.start(99), false);
  assert.equal(crime.active.car, cars[10]);
});

test('el coche propio no exige robo; soltar F o alejarse cancela un robo', () => {
  const {crime, state, cars, awards} = setup();
  crime.steal(cars[0]); assert.equal(state.inCar, true);
  state.inCar = false; state.pos.copy(cars[1].position); state.keys.add('f');
  crime.steal(cars[1]); crime.update(.5); state.keys.clear(); crime.update(1);
  assert.equal(crime.action, null); assert.equal(cars[1].userData.stolen, undefined);
  state.keys.add('f'); crime.steal(cars[1]); state.pos.x += 1; crime.update(2);
  assert.equal(cars[1].userData.stolen, undefined); assert.equal(awards.length, 0);
});

test('Robin solo paga por el coche exacto y exige perder antes la alerta', () => {
  const {crime, cars, state, steal, awards} = setup();
  crime.start(0); const target = cars[10], home = target.position.clone(); steal(target);
  assert.equal(target.userData.stolen, true); assert.equal(crime.status().heat, 1);
  target.position.set(crime.garage.x, .16, crime.garage.z); crime.update(0);
  assert.equal(awards.length, 0);
  target.position.set(200, .16, -100); crime.update(15);
  assert.equal(crime.status().heat, 0);
  const wrong = cars[0]; wrong.name = target.name; wrong.userData.stolen = true;
  wrong.position.set(crime.garage.x, .16, crime.garage.z); state.player = wrong; state.actor = wrong.position;
  crime.update(1); assert.equal(awards.length, 0);
  state.player = target; state.actor = target.position;
  target.position.set(crime.garage.x, .16, crime.garage.z); crime.update(0);
  assert.equal(awards.length, 1); assert.equal(awards[0].money, 1500);
  assert.equal(crime.active, null); assert.equal(target.userData.stolen, false);
  assert.deepEqual([target.position.x, target.position.y, target.position.z], [home.x, home.y, home.z]);
  crime.update(5); assert.equal(awards.length, 1);
});

test('los coches del tráfico solo se roban despacio y dejan de circular automáticamente', () => {
  const env = setup(), {crime, cars, traffic, state} = env;
  const car = {name: 'Tráfico', position: vector(0, .16, 0), rotation: {y: 0}, userData: {}};
  traffic.push({car, speed: 8}); state.keys.add('f'); crime.steal(car);
  assert.equal(crime.action, null);
  traffic[0].speed = 0; crime.steal(car); crime.update(2.5);
  assert.equal(traffic.length, 0); assert.ok(cars.includes(car));
  assert.equal(env.changedVehicles, 1); assert.equal(crime.status().heat, 2);
});

test('el atraco requiere caja fuerte, mantener E y permanecer quieto ocho segundos', () => {
  const {crime, state, enterBank, awards} = setup();
  assert.equal(crime.interact(), false); enterBank();
  state.pos.x = 3; assert.equal(crime.interact(), false); state.pos.x = 0;
  assert.equal(crime.interact(), true); crime.update(7);
  assert.equal(crime.status().loot, 0); assert.equal(awards.length, 0);
  state.running = false; crime.update(20); assert.equal(crime.action.time, 7);
  state.running = true; state.keys.clear(); crime.update(1);
  assert.equal(crime.action, null); assert.equal(crime.bankJob, null);
  assert.equal(crime.status().loot, 0);
});

test('el botín solo se cobra al salir y escapar; el cobro no se duplica', () => {
  const {crime, state, enterBank, escape, awards} = setup();
  const door = enterBank(); crime.interact(); crime.update(8);
  assert.equal(crime.status().loot, 4500); assert.equal(awards.length, 0);
  crime.update(60); assert.equal(awards.length, 0);
  state.inside = null; state.door = null; state.pos.set(door.x+30, .18, door.z);
  crime.update(60); assert.equal(awards.length, 0);
  state.door = door; escape(29); assert.equal(awards.length, 0);
  crime.update(1); assert.equal(awards[0].money, 4500); assert.equal(crime.bankJob, null);
  crime.update(100); assert.equal(awards.length, 1); assert.equal(crime.stats.robbed, 1);
});

test('no se mezclan encargos y atracos; cada banco conserva su propio tiempo de espera', () => {
  const {crime, enterBank, escape, storage} = setup();
  crime.start(0); const door = enterBank(); crime.interact(); assert.equal(crime.action, null);
  crime.cancel(); crime.interact(); assert.equal(crime.start(0), false); assert.equal(crime.cancel(), false);
  crime.update(8); escape(31);
  assert.ok(crime.bankRemaining(door) > 0);
  enterBank(door); crime.interact(); assert.equal(crime.action, null);
  const other = {x: 400, z: -30, bank: true, label: 'Banco del Viento'};
  enterBank(other); crime.interact(); crime.update(8); assert.equal(crime.status().loot, 6500);
  assert.ok(setup(storage).crime.bankRemaining(door) > 0);
});
