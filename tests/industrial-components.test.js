import assert from "node:assert/strict";
import { connectElectricalTerminals, createElectricalComponent, electricalComponentCatalog, simulateElectricalDiagram, updateElectricalComponentProperties, validateElectricalDiagram } from "../src/electrical.js";
import { electricalSymbolSvg, renderElectricalWorkspace } from "../src/electrical-ui.js";
import { scan } from "../src/engine.js";
import { executeProgramUnit } from "../src/program-unit.js";
import { compileStructuredText } from "../src/structured-text.js";
import { createAlarm, evaluateAlarms } from "../src/hmi.js";
import { normalizeImportedProject } from "../src/project-import.js";

function circuit(switchType, loadType, options = {}) {
  const { signal, ...overrides } = options;
  const source = createElectricalComponent("singlePhaseSupply", 1);
  const input = { ...createElectricalComponent(switchType, 1), tag:"Input", ...Object.fromEntries(Object.entries(overrides).filter(([,value]) => value !== undefined)) };
  const load = createElectricalComponent(loadType, 1);
  const neutral = createElectricalComponent("neutralRail", 1);
  const diagram = { components:[source,input,load,neutral], wires:[] };
  const pairs = [[source,"L",input,electricalComponentCatalog[switchType].terminals[0]],[input,electricalComponentCatalog[switchType].terminals[1],load,electricalComponentCatalog[loadType].terminals[0]],[load,electricalComponentCatalog[loadType].terminals[1],neutral,"N1"],[source,"N",neutral,"N2"]];
  for (const [a,at,b,bt] of pairs) { const result=connectElectricalTerminals(diagram,{componentId:a.id,terminal:at},{componentId:b.id,terminal:bt}); assert.equal(result.ok,true); diagram.wires.push(result.wire); }
  return simulateElectricalDiagram(diagram,{Input:Boolean(signal)});
}

const types = ["singlePhaseSupply","toggleSwitchNO","toggleSwitchNC","pressureSwitchNO","temperatureSwitchNO","temperatureSwitchNC","floatSwitchNO","buzzer","heaterElement","neutralRail","groundCommon"];
for (const type of types) {
  const component = createElectricalComponent(type, 1);
  assert.ok(component.id && component.reference && component.terminals.length, `${type} has an id, reference, and terminals`);
  assert.equal(component.simulationOnly,true,`${type} clearly declares the educational simulation boundary`);
  assert.match(electricalSymbolSvg(component),/^<svg class="electrical-standard-symbol"[\s\S]*<\/svg>$/u,`${type} has a schematic symbol`);
}

{
  const relay = createElectricalComponent("phoenixPlcRsc24Dc21", 1);
  const control = createElectricalComponent("supply24vdc", 1);
  const field = createElectricalComponent("supply24vdc", 2);
  const returnJunction = createElectricalComponent("junction", 1);
  const nc = createElectricalComponent("pilotLamp", 1);
  const no = createElectricalComponent("pilotLamp", 2);
  const diagram = { components:[relay,control,field,returnJunction,nc,no], wires:[] };
  const connect = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(diagram, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    diagram.wires.push(result.wire);
  };
  connect(field, "+", relay, "11");
  connect(relay, "12", nc, "X1");
  connect(relay, "14", no, "X1");
  connect(nc, "X2", returnJunction, "1");
  connect(no, "X2", returnJunction, "2");
  connect(field, "−", returnJunction, "3");
  const state = (electrical = diagram) => {
    const { energized } = simulateElectricalDiagram(electrical);
    return [energized[nc.id], energized[no.id]];
  };
  assert.deepEqual(state(), [true,false]);
  connect(control, "+", relay, "A1");
  connect(control, "−", relay, "A2");
  const restored = normalizeImportedProject(JSON.parse(JSON.stringify({ name:"Relay changeover", rungs:[], electrical:diagram }))).electrical;
  assert.deepEqual(state(restored), [false,true]);
  control.nominalVoltageV = 18;
  assert.deepEqual(state(), [true,false]);
  control.nominalVoltageV = 24;
  diagram.wires.splice(-2);
  connect(control, "−", relay, "A1");
  connect(control, "+", relay, "A2");
  assert.deepEqual(state(), [true,false], "reverse polarity leaves the coil de-energized");
}

{
  const cpu = createElectricalComponent("siemensS71214CG2Transistor", 1);
  const relay = createElectricalComponent("phoenixPlcRsc24Dc21", 1);
  const logicSupply = createElectricalComponent("supply24vdc", 1);
  const outputSupply = createElectricalComponent("supply24vdc", 2);
  const fieldSupply = createElectricalComponent("supply24vdc", 3);
  const positive = createElectricalComponent("junction", 1);
  const negative = createElectricalComponent("junction", 2);
  const outputReturn = createElectricalComponent("junction", 3);
  const button = { ...createElectricalComponent("pushbuttonNO", 1), tag:"Button" };
  const lamp = createElectricalComponent("pilotLamp", 1);
  cpu.ioMap.I14.tag = "Start";
  cpu.ioMap.Q10.tag = "RelayCommand";
  const electrical = { components:[cpu,relay,logicSupply,outputSupply,fieldSupply,positive,negative,outputReturn,button,lamp], wires:[] };
  for (const [from, fromPin, to, toPin] of [
    [logicSupply,"+",positive,"1"], [logicSupply,"−",negative,"1"],
    [positive,"2",cpu,"X80-1"], [negative,"2",cpu,"X80-5"],
    [positive,"3",button,"13"], [button,"14",cpu,"X10-12"], [negative,"3",cpu,"X10-16"],
    [outputSupply,"+",cpu,"X11-2"], [outputSupply,"−",outputReturn,"1"], [outputReturn,"2",cpu,"X11-1"],
    [cpu,"X11-12",relay,"A1"], [outputReturn,"3",relay,"A2"],
    [fieldSupply,"+",relay,"11"], [relay,"14",lamp,"X1"], [lamp,"X2",fieldSupply,"−"],
  ]) {
    const result = connectElectricalTerminals(electrical, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    electrical.wires.push(result.wire);
  }
  const project = normalizeImportedProject(JSON.parse(JSON.stringify({
    name:"PLC-controlled interface relay",
    tags:[{ name:"Start", type:"BOOL", role:"input" }, { name:"RelayCommand", type:"BOOL", role:"output" }],
    io:{ inputs:["Start"], outputs:["RelayCommand"] },
    rungs:[{ id:"relay", branches:[[{ tag:"Start", mode:"NO" }]], coil:"RelayCommand" }], electrical,
  })));
  const recoveredCpu = project.electrical.components.find(({ id }) => id === cpu.id);
  assert.equal(recoveredCpu.ioMap.I14.address, "I1.5");
  assert.equal(recoveredCpu.ioMap.Q10.address, "Q1.1");
  const run = (pressed) => {
    const { inputs } = simulateElectricalDiagram(project.electrical, { Button:pressed });
    const { outputs } = scan(project, inputs);
    const { energized } = simulateElectricalDiagram(project.electrical, { Button:pressed }, outputs);
    return [inputs.Start, outputs.RelayCommand, energized[lamp.id]];
  };
  for (const pressed of [false,true,false]) assert.deepEqual(run(pressed), [pressed,pressed,pressed]);
  project.electrical.wires = project.electrical.wires.filter(({ to }) => to.componentId !== relay.id || to.terminal !== "A2");
  assert.deepEqual(run(true), [true,true,false], "an open coil return leaves the PLC command active but drops the load");
}

for (const [type, positive, negative, ground] of [
  ...[400, 700, 1000, 1200].map(size => [`siemensMtp${size}UnifiedBasic`, "X80-1", "X80-2"]),
  ["schneiderHMIST6200", "+", "-", "FG"],
  ["schneiderHMIST6400", "+", "-", "FG"],
  ["schneiderHMIST6500", "+", "-", "FG"],
  ["schneiderHMIST6600", "+", "-", "FG"],
  ["schneiderHMIST6700", "+", "-", "FG"],
]) {
  const panel = createElectricalComponent(type, 1);
  const supply = createElectricalComponent("supply24vdc", 1);
  const electrical = { components:[panel,supply], wires:[] };
  const wire = (sourcePin, panelPin) => {
    const result = connectElectricalTerminals(electrical, { componentId:supply.id, terminal:sourcePin }, { componentId:panel.id, terminal:panelPin });
    assert.equal(result.ok, true, result.error);
    electrical.wires.push(result.wire);
  };
  const powered = (diagram = electrical) => simulateElectricalDiagram(diagram).energized[panel.id];
  wire("+", positive);
  assert.equal(powered(), false);
  if (ground) {
    wire("−", ground);
    assert.equal(powered(), false, "functional ground cannot power the input");
    electrical.wires.pop();
  }
  wire("−", negative);
  const restored = normalizeImportedProject(JSON.parse(JSON.stringify({ name:`${type} supply`, rungs:[], electrical }))).electrical;
  assert.equal(powered(restored), true);
  for (const voltage of [19.2,28.8,19.1,28.9]) {
    supply.nominalVoltageV = voltage;
    assert.equal(powered(), voltage >= 19.2 && voltage <= 28.8);
  }
  supply.nominalVoltageV = 24;
  electrical.wires = [];
  wire("−", positive);
  wire("+", negative);
  assert.equal(powered(), false, "reversed supply polarity leaves the panel unpowered");
}

{
  const cpu = createElectricalComponent("siemensS71212CG2Relay", 1);
  const board = createElectricalComponent("siemensSB1221G2DI8", 1, 420, 120, [cpu]);
  const button = { ...createElectricalComponent("pushbuttonNO", 1), tag:"FieldSwitch" };
  const lamp = createElectricalComponent("pilotLamp", 1);
  const [cpuSupply, fieldSupply, loadSupply] = [1,2,3].map(index => createElectricalComponent("supply24vdc", index));
  board.backplaneCpuId = cpu.id;
  board.ioMap.I8.tag = "Start";
  cpu.ioMap.Q1.tag = "LampCommand";
  const electrical = { components:[cpu,board,button,lamp,cpuSupply,fieldSupply,loadSupply], wires:[] };
  const wire = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(electrical, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    electrical.wires.push(result.wire);
    return result.wire.id;
  };
  const cpuPower = wire(cpuSupply, "+", cpu, "X80-1");
  wire(cpuSupply, "−", cpu, "X80-5");
  wire(fieldSupply, "+", button, "13");
  wire(button, "14", board, "X19-10");
  const common = wire(fieldSupply, "−", board, "X19-2");
  wire(loadSupply, "+", cpu, "X11-1");
  wire(cpu, "X11-3", lamp, "X1");
  wire(loadSupply, "−", lamp, "X2");
  const project = normalizeImportedProject(JSON.parse(JSON.stringify({
    name:"SB 1221 input to CPU relay output", electrical,
    tags:[{ name:"Start", type:"BOOL", role:"input" }, { name:"LampCommand", type:"BOOL", role:"output" }],
    io:{ inputs:["Start"], outputs:["LampCommand"] },
    rungs:[{ id:"field-lamp", branches:[[{ tag:"Start", mode:"NO" }]], coil:"LampCommand" }],
  })));
  const restored = project.electrical.components.find(({ id }) => id === board.id);
  assert.equal(restored.backplaneCpuId, cpu.id);
  assert.equal(restored.ioMap.I8.address, "I1.7");
  const check = (FieldSwitch) => {
    const { inputs } = simulateElectricalDiagram(project.electrical, { FieldSwitch });
    const { outputs } = scan(project, inputs);
    const { energized } = simulateElectricalDiagram(project.electrical, { FieldSwitch }, outputs);
    return [inputs.Start, outputs.LampCommand, energized[lamp.id]];
  };
  assert.deepEqual(check(false), [false,false,false]);
  assert.deepEqual(check(true), [true,true,true], "the second 1M terminal completes the input path");
  project.electrical.wires = electrical.wires.filter(({ id }) => id !== common);
  assert.deepEqual(check(true), [false,false,false]);
  project.electrical.wires = electrical.wires.filter(({ id }) => id !== cpuPower);
  assert.deepEqual(check(true), [false,false,false]);
}

{
  const cpu = createElectricalComponent("siemensS71212CG2Relay", 1);
  const board = createElectricalComponent("siemensSB1222G2DQ8", 1, 420, 120, [cpu]);
  const [cpuSupply, fieldSupply] = [1,2].map(index => createElectricalComponent("supply24vdc", index));
  const positiveRail = createElectricalComponent("dcPowerRail", 1);
  const negativeRail = createElectricalComponent("neutralRail", 1);
  const junction = createElectricalComponent("groundCommon", 1);
  const highLamp = createElectricalComponent("pilotLamp", 1);
  const lowLamp = createElectricalComponent("pilotLamp", 2);
  board.backplaneCpuId = cpu.id;
  board.ioMap.Q8.tag = "Command";
  const electrical = { components:[cpu,board,cpuSupply,fieldSupply,positiveRail,negativeRail,junction,highLamp,lowLamp], wires:[] };
  const wire = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(electrical, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    electrical.wires.push(result.wire);
    return result.wire.id;
  };
  const cpuPower = wire(cpuSupply, "+", cpu, "X80-1");
  wire(cpuSupply, "−", cpu, "X80-5");
  wire(fieldSupply, "+", positiveRail, "1");
  wire(fieldSupply, "−", negativeRail, "N1");
  wire(positiveRail, "2", board, "X19-1");
  const boardReturn = wire(negativeRail, "N2", board, "X19-2");
  wire(board, "X19-10", junction, "COM1");
  wire(junction, "COM2", highLamp, "X1");
  wire(negativeRail, "N3", highLamp, "X2");
  wire(positiveRail, "3", lowLamp, "X1");
  wire(junction, "COM3", lowLamp, "X2");
  const project = normalizeImportedProject(JSON.parse(JSON.stringify({
    name:"SB 1222 push-pull pickup", electrical,
    tags:[{ name:"Start", type:"BOOL", role:"input" }, { name:"Command", type:"BOOL", role:"output" }],
    io:{ inputs:["Start"], outputs:["Command"] },
    rungs:[{ id:"board-output", branches:[[{ tag:"Start", mode:"NO" }]], coil:"Command" }],
  })));
  const recovered = project.electrical.components.find(({ id }) => id === board.id);
  assert.equal(recovered.backplaneCpuId, cpu.id);
  assert.equal(recovered.ioMap.Q8.address, "Q1.5");
  const lamps = (outputs) => {
    const { energized } = simulateElectricalDiagram(project.electrical, {}, outputs);
    return [energized[highLamp.id], energized[lowLamp.id]];
  };
  assert.deepEqual(lamps({}), [false,false], "missing scan output leaves the channel open");
  assert.deepEqual(lamps(scan(project, { Start:true }).outputs), [true,false], "true drives L+");
  assert.deepEqual(lamps(scan(project, { Start:false }).outputs), [false,true], "false drives M");
  for (const missingWire of [cpuPower, boardReturn]) {
    project.electrical.wires = electrical.wires.filter(({ id }) => id !== missingWire);
    assert.deepEqual(lamps({ Command:true }), [false,false]);
    assert.deepEqual(lamps({ Command:false }), [false,false]);
  }
}

for (const { inputCommonRail, lowVoltage } of [
  { inputCommonRail:"negative", lowVoltage:false },
  { inputCommonRail:"positive", lowVoltage:false },
  { inputCommonRail:"positive", lowVoltage:true },
]) {
  const cpu = createElectricalComponent("siemensS71212CG2Relay", 1);
  const board = createElectricalComponent(lowVoltage ? "siemensSB1223G2DI4DQ4_5V" : "siemensSB1223G2DI4DQ4", 1, 420, 120, [cpu]);
  const button = { ...createElectricalComponent("pushbuttonNO", 1), tag:"FieldButton" };
  const lamp = createElectricalComponent("pilotLamp", 1);
  const cpuSupply = createElectricalComponent("supply24vdc", 1);
  const fieldSupply = createElectricalComponent(lowVoltage ? "supply5vdc" : "supply24vdc", 2);
  const positive = createElectricalComponent("dcPowerRail", 1);
  const negative = createElectricalComponent("neutralRail", 1);
  board.backplaneCpuId = cpu.id;
  if (!lowVoltage) board.inputCommonRail = inputCommonRail;
  board.ioMap.I4.tag = "Start";
  board.ioMap.Q4.tag = "Command";
  const electrical = { components:[cpu,board,button,lamp,cpuSupply,fieldSupply,positive,negative], wires:[] };
  const wire = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(electrical, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    electrical.wires.push(result.wire);
    return result.wire.id;
  };
  const cpuPower = wire(cpuSupply, "+", cpu, "X80-1");
  wire(cpuSupply, "−", cpu, "X80-5");
  wire(fieldSupply, "+", positive, "1");
  wire(fieldSupply, "−", negative, "N1");
  wire(positive, "2", board, "X19-1");
  const fieldReturn = wire(negative, "N2", board, "X19-2");
  if (inputCommonRail === "positive") wire(negative, "N3", button, "13");
  else wire(positive, "3", button, "13");
  wire(button, "14", board, "X19-9");
  wire(board, "X19-10", lamp, "X1");
  wire(negative, "N4", lamp, "X2");
  const project = normalizeImportedProject(JSON.parse(JSON.stringify({
    name:"SB 1223 input-to-output", electrical,
    tags:[{ name:"Start", type:"BOOL", role:"input" }, { name:"Command", type:"BOOL", role:"output" }],
    io:{ inputs:["Start"], outputs:["Command"] },
    rungs:[{ id:"board-output", branches:[[{ tag:"Start", mode:"NO" }]], coil:"Command" }],
  })));
  const restored = project.electrical.components.find(({ id }) => id === board.id);
  assert.equal(restored.inputCommonRail, lowVoltage ? undefined : inputCommonRail);
  assert.equal(restored.backplaneCpuId, cpu.id);
  const check = (FieldButton) => {
    const { inputs } = simulateElectricalDiagram(project.electrical, { FieldButton });
    const { outputs } = scan(project, inputs);
    const { energized } = simulateElectricalDiagram(project.electrical, { FieldButton }, outputs);
    return [inputs.Start, outputs.Command, energized[lamp.id]];
  };
  assert.deepEqual(check(false), [false,false,false]);
  assert.deepEqual(check(true), [true,true,true]);
  if (lowVoltage) {
    const restoredSupply = project.electrical.components.find(({ id }) => id === fieldSupply.id);
    restoredSupply.nominalVoltageV = 24;
    assert.deepEqual(check(true), [false,false,false], "the 5 V board rejects a 24 V field supply");
    restoredSupply.nominalVoltageV = 5;
  } else {
    restored.inputCommonRail = inputCommonRail === "positive" ? "negative" : "positive";
    assert.deepEqual(check(true), [false,false,false], "the wrong common selection rejects the signal");
    restored.inputCommonRail = inputCommonRail;
  }
  for (const missingWire of [cpuPower, fieldReturn]) {
    project.electrical.wires = electrical.wires.filter(({ id }) => id !== missingWire);
    assert.deepEqual(check(true), [false,false,false]);
  }
}

for (const type of ["siemensSM1223G2DI8DQ8", "siemensSM1223G2DI8Relay8"]) {
  const relay = type === "siemensSM1223G2DI8Relay8";
  const cpu = createElectricalComponent("siemensS71212CG2Relay", 1);
  const module = createElectricalComponent(type, 1, 420, 120, [cpu]);
  const button = { ...createElectricalComponent("pushbuttonNO", 1), tag:"FieldSwitch" };
  const lamp = createElectricalComponent("pilotLamp", 1);
  const returnRail = createElectricalComponent("neutralRail", 1);
  const [cpuSupply, inputSupply, outputSupply, loadSupply] = [1,2,3,4].map(index => createElectricalComponent("supply24vdc", index));
  module.backplaneCpuId = cpu.id;
  module.ioMap.I8.tag = "Start";
  module.ioMap.Q8.tag = "LampCommand";
  const electrical = { components:[cpu,module,button,lamp,returnRail,cpuSupply,inputSupply,outputSupply,loadSupply], wires:[] };
  const wire = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(electrical, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    electrical.wires.push(result.wire);
    return result.wire.id;
  };
  const cpuPower = wire(cpuSupply, "+", cpu, "X80-1");
  wire(cpuSupply, "−", cpu, "X80-5");
  wire(inputSupply, "+", button, "13");
  wire(button, "14", module, "X10-10");
  wire(inputSupply, "−", module, "X10-2");
  wire(outputSupply, "+", module, "X11-1");
  wire(outputSupply, "−", returnRail, "N1");
  const outputReturn = wire(returnRail, "N2", module, "X11-2");
  wire(module, relay ? "X11-12" : "X11-10", lamp, "X1");
  let loadFeed;
  if (relay) {
    loadFeed = wire(loadSupply, "+", module, "X11-14");
    wire(loadSupply, "−", lamp, "X2");
  } else {
    wire(returnRail, "N3", lamp, "X2");
  }
  const project = normalizeImportedProject(JSON.parse(JSON.stringify({
    name:"SM 1223 mixed digital I/O", electrical,
    tags:[{ name:"Start", type:"BOOL", role:"input" }, { name:"LampCommand", type:"BOOL", role:"output" }],
    io:{ inputs:["Start"], outputs:["LampCommand"] },
    rungs:[{ id:"field-lamp", branches:[[{ tag:"Start", mode:"NO" }]], coil:"LampCommand" }],
  })));
  const recovered = project.electrical.components.find(({ id }) => id === module.id);
  assert.equal(recovered.backplaneCpuId, cpu.id);
  assert.equal(recovered.ioMap.I8.address, "I1.7");
  assert.equal(recovered.ioMap.Q8.address, "Q1.5");
  const check = (FieldSwitch) => {
    const { inputs } = simulateElectricalDiagram(project.electrical, { FieldSwitch });
    const { outputs } = scan(project, inputs);
    const { energized } = simulateElectricalDiagram(project.electrical, { FieldSwitch }, outputs);
    return [inputs.Start, outputs.LampCommand, energized[lamp.id]];
  };
  assert.deepEqual(check(false), [false,false,false]);
  assert.deepEqual(check(true), [true,true,true]);
  project.electrical.wires = project.electrical.wires.filter(({ id }) => id !== outputReturn);
  assert.deepEqual(check(true), [true,true,false]);
  if (relay) {
    project.electrical.wires = [...electrical.wires].filter(({ id }) => id !== loadFeed);
    assert.deepEqual(check(true), [true,true,false]);
  }
  project.electrical.wires = electrical.wires.filter(({ id }) => id !== cpuPower);
  assert.deepEqual(check(true), [false,false,false]);
  assert.equal(simulateElectricalDiagram(project.electrical, { FieldSwitch:true }, { LampCommand:true }).energized[lamp.id], false);
}

{
  const terminal = createElectricalComponent("phoenixPT25Quattro", 1);
  const supply = createElectricalComponent("supply24vdc", 1);
  const returnRail = createElectricalComponent("neutralRail", 1);
  const lamps = [1,2,3].map(index => createElectricalComponent("pilotLamp", index));
  const diagram = { components:[terminal,supply,returnRail,...lamps], wires:[] };
  const wire = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(diagram, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    diagram.wires.push(result.wire);
  };
  assert.deepEqual(terminal.terminals, ["1","2","3","4"]);
  assert.match(electricalSymbolSvg(terminal), /PT 2,5-QUATTRO/);
  wire(supply, "+", terminal, "1");
  wire(supply, "−", returnRail, "N1");
  for (const [index, lamp] of lamps.entries()) {
    wire(terminal, String(index + 2), lamp, "X1");
    wire(returnRail, `N${index + 2}`, lamp, "X2");
  }
  const restored = normalizeImportedProject(JSON.parse(JSON.stringify({ name:"QUATTRO distribution", rungs:[], electrical:diagram }))).electrical;
  const lampStates = () => {
    const { energized } = simulateElectricalDiagram(restored);
    return lamps.map(({ id }) => energized[id]);
  };
  assert.deepEqual(lampStates(), [true,true,true]);
  restored.wires.shift();
  assert.deepEqual(lampStates(), [false,false,false]);
}

{
  const terminal = createElectricalComponent("phoenixPT25Twin", 1);
  const supply = createElectricalComponent("supply24vdc", 1);
  const returnRail = createElectricalComponent("neutralRail", 1);
  const lampA = createElectricalComponent("pilotLamp", 1);
  const lampB = createElectricalComponent("pilotLamp", 2);
  const diagram = { components: [terminal, supply, returnRail, lampA, lampB], wires: [] };
  const wire = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(diagram, { componentId: from.id, terminal: fromPin }, { componentId: to.id, terminal: toPin });
    assert.equal(result.ok, true, result.error);
    diagram.wires.push(result.wire);
  };
  assert.deepEqual(terminal.terminals, ["1", "2", "3"]);
  assert.match(electricalSymbolSvg(terminal), /PT 2,5-TWIN/);
  wire(supply, "+", terminal, "1");
  wire(terminal, "2", lampA, "X1");
  wire(terminal, "3", lampB, "X1");
  wire(lampA, "X2", returnRail, "N1");
  wire(lampB, "X2", returnRail, "N2");
  assert.equal(simulateElectricalDiagram(diagram).energized[lampA.id], false);
  wire(supply, "−", returnRail, "N3");
  const restored = JSON.parse(JSON.stringify(diagram));
  const { energized } = simulateElectricalDiagram(restored);
  assert.equal(energized[lampA.id], true);
  assert.equal(energized[lampB.id], true);
  assert.deepEqual(restored.wires, diagram.wires);
}

const toggleOff = circuit("toggleSwitchNO","buzzer",{closed:false});
{
  const cpu = createElectricalComponent("siemensS71212CG2Relay", 1);
  const inputModule = createElectricalComponent("siemensSM1221G2DI16", 1, 420, 120, [cpu]);
  const outputModule = createElectricalComponent("siemensSM1222G2Relay16", 1, 720, 120, [cpu,inputModule]);
  assert.deepEqual([cpu.ioMap.I1.address, inputModule.ioMap.I1.address, inputModule.ioMap.I9.address],
    ["I0.0", "I1.0", "I2.0"]);
  assert.deepEqual([cpu.ioMap.Q6.address, outputModule.ioMap.Q1.address, outputModule.ioMap.Q3.address],
    ["Q0.5", "Q0.6", "Q1.0"]);
  assert.equal(validateElectricalDiagram({ components:[cpu,inputModule,outputModule], wires:[] })
    .some(({ code }) => code === "electrical-io-address-duplicate"), false);
}
{
  const module = createElectricalComponent("siemensSM1221G2DI16", 1);
  const spec = electricalComponentCatalog[module.type];
  assert.equal(module.terminals.length, 20);
  assert.equal(spec.channels.inputs.length, 16);
  assert.deepEqual([module.ioMap.I8.address, module.ioMap.I9.address, module.ioMap.I16.address], ["I0.7", "I1.0", "I1.7"]);
  const cpu = createElectricalComponent("siemensS71212CG2Relay", 1);
  const cpuSupply = createElectricalComponent("supply24vdc", 5);
  const diagram = { components:[module,cpu,cpuSupply], wires:[] };
  for (const [pole, pin] of [["+", "X80-1"], ["−", "X80-5"]]) {
    const result = connectElectricalTerminals(diagram, { componentId:cpuSupply.id, terminal:pole }, { componentId:cpu.id, terminal:pin });
    assert.equal(result.ok, true, result.error);
    diagram.wires.push(result.wire);
  }
  for (const [index, { common, inputs }] of spec.inputGroups.entries()) {
    const supply = createElectricalComponent("supply24vdc", index + 1);
    diagram.components.push(supply);
    const tag = `Group${index + 1}`;
    const channel = spec.channels.inputs[index * 4];
    assert.equal(spec.channels.inputPins[channel], inputs[0]);
    module.ioMap[channel] = { tag, address:`I${index}.0` };
    const poles = index % 2 ? ["−", "+"] : ["+", "−"];
    const connect = (pole, pin) => {
      const result = connectElectricalTerminals(diagram, { componentId:supply.id, terminal:pole }, { componentId:module.id, terminal:pin });
      assert.equal(result.ok, true, result.error);
      diagram.wires.push(result.wire);
    };
    connect(poles[0], inputs[0]);
    assert.equal(simulateElectricalDiagram(diagram).inputs[tag], false, "other groups cannot supply this input's common");
    connect(poles[1], common);
    if (index === 0) {
      assert.equal(simulateElectricalDiagram(diagram).inputs[tag], false, "field voltage cannot substitute for the backplane");
      module.backplaneCpuId = cpu.id;
    }
    assert.equal(simulateElectricalDiagram(diagram).inputs[tag], true);
  }
  const restored = normalizeImportedProject(JSON.parse(JSON.stringify({
    name:"SM 1221 field groups", rungs:[], tags:spec.inputGroups.map((_, index) => ({ name:`Group${index + 1}`, type:"BOOL", role:"input" })), electrical:diagram
  })));
  assert.deepEqual(simulateElectricalDiagram(restored.electrical).inputs, { Group1:true, Group2:true, Group3:true, Group4:true });
  restored.electrical.wires = restored.electrical.wires.filter(({ from }) => from.componentId !== cpuSupply.id);
  assert.deepEqual(simulateElectricalDiagram(restored.electrical).inputs, { Group1:false, Group2:false, Group3:false, Group4:false });
}
{
  const module = createElectricalComponent("siemensSM1222G2Relay16", 1);
  const spec = electricalComponentCatalog[module.type];
  assert.equal(spec.terminalLayout.length, 28);
  assert.equal(module.terminals.length, 22);
  assert.deepEqual([module.ioMap.Q8.address, module.ioMap.Q9.address, module.ioMap.Q16.address], ["Q0.7", "Q1.0", "Q1.7"]);
  const cpu = createElectricalComponent("siemensS71212CG2Relay", 1);
  const [cpuSupply, controlSupply, loadA, loadB] = Array.from({ length:4 }, (_, index) => createElectricalComponent("supply24vdc", index + 1));
  const lampA = createElectricalComponent("pilotLamp", 1);
  const lampB = createElectricalComponent("pilotLamp", 2);
  const diagram = { components:[module,cpu,cpuSupply,controlSupply,loadA,loadB,lampA,lampB], wires:[] };
  const wire = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(diagram, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    diagram.wires.push(result.wire);
  };
  module.ioMap.Q1 = { tag:"LampA", address:"Q0.0" };
  module.ioMap.Q9 = { tag:"LampB", address:"Q1.0" };
  const state = (outputs = { LampA:true, LampB:true }) => {
    const { energized } = simulateElectricalDiagram(diagram, {}, outputs);
    return [energized[lampA.id], energized[lampB.id]];
  };
  wire(cpuSupply, "+", cpu, "X80-1");
  wire(cpuSupply, "−", cpu, "X80-5");
  wire(controlSupply, "+", module, "X11-1");
  wire(controlSupply, "−", module, "X11-2");
  wire(loadA, "+", module, "X10-2");
  wire(module, "X10-3", lampA, "X1");
  wire(lampA, "X2", loadA, "−");
  wire(module, "X11-5", lampB, "X1");
  wire(lampB, "X2", loadB, "−");
  assert.deepEqual(state(), [false,false]);
  module.backplaneCpuId = cpu.id;
  assert.deepEqual(state(), [true,false], "only the externally supplied group can drive a load");
  wire(loadB, "+", module, "X11-14");
  assert.deepEqual(state(), [true,true]);
  assert.deepEqual(state({ LampB:true }), [false,true]);
  diagram.wires = diagram.wires.filter(({ from }) => from.componentId !== controlSupply.id);
  assert.deepEqual(state(), [false,false]);
}
{
  const cpu = createElectricalComponent("siemensS71212CG2Relay", 1);
  const inputs = createElectricalComponent("siemensSM1221G2DI16", 1, 420, 120);
  const outputs = createElectricalComponent("siemensSM1222G2Relay16", 1, 720, 120);
  const switchDevice = { ...createElectricalComponent("pushbuttonNO", 1), tag:"FieldSwitch" };
  const lamp = createElectricalComponent("pilotLamp", 1);
  const [cpuSupply, inputSupply, relaySupply, loadSupply] = Array.from({ length:4 }, (_, index) => createElectricalComponent("supply24vdc", index + 1));
  inputs.backplaneCpuId = cpu.id;
  outputs.backplaneCpuId = cpu.id;
  for (const binding of Object.values(cpu.ioMap)) binding.address = binding.address.replace("0.", "2.");
  inputs.ioMap.I9.tag = "Start";
  outputs.ioMap.Q9.tag = "LampCommand";
  const electrical = { components:[cpu,inputs,outputs,switchDevice,lamp,cpuSupply,inputSupply,relaySupply,loadSupply], wires:[] };
  const wire = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(electrical,
      { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    electrical.wires.push(result.wire);
    return result.wire;
  };
  wire(cpuSupply, "+", cpu, "X80-1");
  wire(cpuSupply, "−", cpu, "X80-5");
  wire(inputSupply, "+", switchDevice, "13");
  const fieldWire = wire(switchDevice, "14", inputs, "X11-3");
  wire(inputSupply, "−", inputs, "X11-1");
  wire(relaySupply, "+", outputs, "X11-1");
  wire(relaySupply, "−", outputs, "X11-2");
  const loadFeed = wire(loadSupply, "+", outputs, "X11-14");
  const outputWire = wire(outputs, "X11-5", lamp, "X1");
  wire(lamp, "X2", loadSupply, "−");
  const project = normalizeImportedProject(JSON.parse(JSON.stringify({
    name:"Siemens expansion modules to timed field load",
    tags:[{ name:"Start", type:"BOOL", role:"input" }, { name:"LampCommand", type:"BOOL", role:"output" }],
    io:{ inputs:["Start"], outputs:["LampCommand"] },
    rungs:[{ id:"timed-lamp", branches:[[{ tag:"Start", mode:"NO" }]],
      timer:{ tag:"Delay", type:"TON", preset:200, output:"DN" }, coil:"LampCommand" }],
    hmi:createAlarm({}, { tag:"LampCommand", message:"Lamp commanded" }, 1000),
    electrical,
  })));
  for (const original of [fieldWire, outputWire]) {
    const restored = project.electrical.wires.find(({ id }) => id === original.id);
    assert.deepEqual([restored.from, restored.to], [original.from, original.to]);
  }
  const restoredInput = project.electrical.components.find(({ id }) => id === inputs.id);
  const restoredOutput = project.electrical.components.find(({ id }) => id === outputs.id);
  assert.deepEqual([restoredInput.backplaneCpuId, restoredOutput.backplaneCpuId], [cpu.id, cpu.id]);
  assert.equal(restoredInput.ioMap.I9.address, "I1.0");
  assert.equal(restoredOutput.ioMap.Q9.address, "Q1.0");
  assert.deepEqual(validateElectricalDiagram(project.electrical, project.tags).filter(({ level, code }) =>
    level === "error" || code === "electrical-io-address-duplicate"), []);
  let state = {}, hmi = project.hmi;
  const step = (FieldSwitch) => {
    const { inputs:fieldValues } = simulateElectricalDiagram(project.electrical, { FieldSwitch });
    state = scan(project, fieldValues, state, 100);
    const field = simulateElectricalDiagram(project.electrical, { FieldSwitch }, state.outputs);
    hmi = evaluateAlarms(hmi, state.outputs, 1200);
    return [fieldValues.Start, state.outputs.LampCommand, field.energized[lamp.id], hmi.alarms[0].active];
  };
  assert.deepEqual(step(false), [false,false,false,false]);
  assert.deepEqual(step(true), [true,false,false,false], "one scan has not satisfied the TON");
  assert.deepEqual(step(true), [true,true,true,true]);
  project.electrical.wires = project.electrical.wires.filter(({ id }) => id !== loadFeed.id);
  assert.deepEqual(step(true), [true,true,false,true], "a commanded output cannot replace an open load feed");
  assert.deepEqual(step(false), [false,false,false,false], "releasing the input clears the timer and command alarm");
}
{
  const module = createElectricalComponent("siemensSM1222G2Transistor16", 1);
  const cpu = createElectricalComponent("siemensS71212CG2Relay", 1);
  const [cpuSupply, supplyA, supplyB] = Array.from({ length:3 }, (_, index) => createElectricalComponent("supply24vdc", index + 1));
  const [returnA, returnB] = [createElectricalComponent("junction", 1), createElectricalComponent("junction", 2)];
  const [lampA, lampB] = [createElectricalComponent("pilotLamp", 1), createElectricalComponent("pilotLamp", 2)];
  const diagram = { components:[module,cpu,cpuSupply,supplyA,supplyB,returnA,returnB,lampA,lampB], wires:[] };
  const wire = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(diagram, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    diagram.wires.push(result.wire);
  };
  assert.equal(module.terminals.length, 20);
  module.ioMap.Q1.tag = "LampA";
  module.ioMap.Q9.tag = "LampB";
  wire(cpuSupply, "+", cpu, "X80-1");
  wire(cpuSupply, "−", cpu, "X80-5");
  wire(supplyA, "+", module, "X10-1");
  wire(supplyA, "−", returnA, "1");
  wire(returnA, "2", lampA, "X2");
  wire(module, "X10-3", lampA, "X1");
  wire(supplyB, "+", module, "X11-1");
  wire(supplyB, "−", returnB, "1");
  wire(returnB, "2", lampB, "X2");
  wire(returnB, "3", module, "X11-2");
  wire(module, "X11-3", lampB, "X1");
  const state = () => {
    const { energized } = simulateElectricalDiagram(diagram, {}, { LampA:true, LampB:true });
    return [energized[lampA.id], energized[lampB.id]];
  };
  assert.deepEqual(state(), [false,false], "field supplies do not substitute for the backplane");
  module.backplaneCpuId = cpu.id;
  assert.deepEqual(state(), [false,true], "an open group return blocks only the affected sourcing outputs");
  wire(returnA, "3", module, "X10-2");
  assert.deepEqual(state(), [true,true]);
  supplyB.nominalVoltageV = 12;
  assert.deepEqual(state(), [true,false], "an undervoltage group cannot borrow the other supply");
}
{
  const cpu = createElectricalComponent("siemensS71212CG2Relay", 1);
  const board = createElectricalComponent("siemensSB1231G2TC4", 1);
  const supply = createElectricalComponent("supply24vdc", 1);
  const temperature = { ...createElectricalComponent("thermocoupleTemperatureSource", 1), tag:"TemperatureRaw" };
  const voltage = { ...createElectricalComponent("analogVoltageSource", 2), tag:"VoltageRaw" };
  const electrical = { components:[cpu,board,supply,temperature,voltage], wires:[] };
  const wire = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(electrical, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    electrical.wires.push(result.wire);
    return result.wire.id;
  };
  board.backplaneCpuId = cpu.id;
  board.ioMap.AI1.tag = "TemperatureRaw";
  board.ioMap.AI4.tag = "VoltageRaw";
  board.analogInputRanges = ["K", "K", "K", "mV80"];
  const cpuFeed = wire(supply, "+", cpu, "X80-1");
  wire(supply, "−", cpu, "X80-5");
  wire(temperature, "SIG+", board, "X19-1");
  const temperatureReturn = wire(temperature, "SIG−", board, "X19-2");
  wire(voltage, "SIG+", board, "X19-7");
  wire(voltage, "SIG−", board, "X19-8");
  assert.equal(board.terminals.includes("X19-9"), false);
  const project = normalizeImportedProject(JSON.parse(JSON.stringify({ name:"Thermocouple and millivolt ranges", rungs:[], electrical })));
  const run = (TemperatureRaw) => simulateElectricalDiagram(project.electrical, { TemperatureRaw, VoltageRaw:0.04 });
  assert.deepEqual(run(25.3).inputs, { TemperatureRaw:253, VoltageRaw:13824 });
  assert.equal(run(-25.3).inputs.TemperatureRaw, -253);
  assert.equal(run(-271).inputs.TemperatureRaw, -32768);
  assert.equal(run(1623).inputs.TemperatureRaw, 32767);
  project.electrical.wires = electrical.wires.filter(({ id }) => id !== temperatureReturn);
  assert.ok(run(25.3).faults.some(({ code, channel }) => code === "analog-wire-break" && channel === "AI1"));
  project.electrical.wires = electrical.wires.filter(({ id }) => id !== cpuFeed);
  assert.deepEqual(run(25.3).inputs, { TemperatureRaw:0, VoltageRaw:0 });
}

for (const leadCount of [2,3,4]) {
  const cpu = createElectricalComponent("siemensS71212CG2Relay", 1);
  const board = createElectricalComponent("siemensSB1231G2RTD2", 1);
  const supply = createElectricalComponent("supply24vdc", 1);
  const resistance = leadCount === 2;
  const sensor = { ...createElectricalComponent(resistance ? "resistanceSource" : "rtdTemperatureSource", 1), tag:"SensorRaw" };
  const teePositive = createElectricalComponent("junction", 1);
  const teeNegative = createElectricalComponent("junction", 2);
  board.backplaneCpuId = cpu.id;
  board.ioMap.AI2.tag = "SensorRaw";
  board.analogInputRanges = ["Pt100", resistance ? "Ohm300" : leadCount === 3 ? "Pt100Climatic" : "Pt100"];
  const electrical = { components:[cpu,board,supply,sensor,teePositive,teeNegative], wires:[] };
  const wire = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(electrical, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    electrical.wires.push(result.wire);
    return result.wire.id;
  };
  const cpuFeed = wire(supply, "+", cpu, "X80-1");
  wire(supply, "−", cpu, "X80-5");
  if (leadCount === 2) {
    wire(sensor, "SIG+", teePositive, "1");
    wire(teePositive, "2", board, "X19-6");
    wire(teePositive, "3", board, "X19-2");
  } else {
    wire(sensor, "SIG+", board, "X19-6");
    wire(sensor, "I+", board, "X19-2");
  }
  let excitationReturn;
  if (leadCount <= 3) {
    wire(sensor, "SIG−", teeNegative, "1");
    wire(teeNegative, "2", board, "X19-8");
    excitationReturn = wire(teeNegative, "3", board, "X19-4");
  } else {
    wire(sensor, "SIG−", board, "X19-8");
    excitationReturn = wire(sensor, "I−", board, "X19-4");
  }
  const project = normalizeImportedProject(JSON.parse(JSON.stringify({ name:`RTD ${leadCount} wire`, rungs:[], electrical })));
  const simulate = (SensorRaw) => simulateElectricalDiagram(project.electrical, { SensorRaw });
  assert.equal(simulate(resistance ? 150 : 25.3).inputs.SensorRaw, resistance ? 13824 : leadCount === 3 ? 2530 : 253);
  if (resistance) assert.equal(simulate(353).inputs.SensorRaw, 32767);
  project.electrical.wires = electrical.wires.filter(({ id }) => id !== excitationReturn);
  const open = simulate(25.3);
  assert.equal(open.inputs.SensorRaw, 32767);
  assert.ok(open.faults.some(({ code, channel }) => code === "analog-wire-break" && channel === "AI2"));
  project.electrical.wires = electrical.wires.filter(({ id }) => id !== cpuFeed);
  assert.equal(simulate(25.3).inputs.SensorRaw, 0);
}

for (const { type, connector, channel, pinCount, address } of [
  { type:"siemensSM1231G2AI8", connector:"X11", channel:"AI8", pinCount:18, address:"IW14" },
  { type:"siemensSB1231G2AI4", connector:"X19", channel:"AI4", pinCount:10, address:"IW6" },
]) {
  const cpu = createElectricalComponent("siemensS71212CG2Relay", 1);
  const module = createElectricalComponent(type, 1);
  const [cpuSupply, moduleSupply] = [createElectricalComponent("supply24vdc", 1), createElectricalComponent("supply24vdc", 2)];
  const voltage = { ...createElectricalComponent("analogVoltageSource", 1), tag:"PressureRaw" };
  const diagram = { components:[cpu,module,cpuSupply,moduleSupply,voltage], wires:[] };
  const wire = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(diagram, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    diagram.wires.push(result.wire);
  };
  assert.equal((electricalComponentCatalog[type].terminalLayout ?? module.terminals).length, pinCount === 18 ? 20 : 10);
  assert.equal(module.terminals.length, pinCount);
  module.ioMap[channel] = { tag:"PressureRaw", address };
  wire(cpuSupply, "+", cpu, "X80-1");
  wire(cpuSupply, "−", cpu, "X80-5");
  wire(moduleSupply, "+", module, connector + "-1");
  wire(moduleSupply, "−", module, connector + "-2");
  wire(voltage, "SIG+", module, connector + "-9");
  wire(voltage, "SIG−", module, connector + "-10");
  const simulate = (volts) => simulateElectricalDiagram(diagram, { PressureRaw:volts });
  assert.equal(simulate(5).inputs.PressureRaw, 0, "the wired module still needs its CPU assignment");
  module.backplaneCpuId = cpu.id;
  assert.equal(simulate(-5).inputs.PressureRaw, -13824);
  assert.equal(simulate(5).inputs.PressureRaw, 13824);
  assert.equal(simulate(12).inputs.PressureRaw, 27648);
  assert.equal(simulate(5).componentStates[voltage.id].signalValue, 5, "the indicator retains volts");
  module.analogVoltageRangesV = [10, 5, 10, 2.5];
  const restored = normalizeImportedProject(JSON.parse(JSON.stringify({ name:"Voltage range pairs", rungs:[], electrical:diagram })));
  const restoredModule = restored.electrical.components.find(({ id }) => id === module.id);
  assert.deepEqual(restoredModule.analogVoltageRangesV, [10, 5, 10, 2.5]);
  assert.equal(simulateElectricalDiagram(restored.electrical, { PressureRaw:1.25 }).inputs.PressureRaw, 13824);
  restoredModule.analogVoltageRangesV[3] = 7;
  assert.throws(() => normalizeImportedProject(restored), /invalid analog voltage ranges/);
  moduleSupply.nominalVoltageV = 12;
  assert.equal(simulate(5).inputs.PressureRaw, 0, "undervoltage prevents conversion");
  moduleSupply.nominalVoltageV = 24;
  diagram.wires.pop();
  assert.equal(simulate(5).inputs.PressureRaw, 0, "a broken differential pair prevents conversion");

  const transmitterSupply = createElectricalComponent("supply24vdc", 3);
  const transmitter = { ...createElectricalComponent("analogCurrentSource", 1), tag:"PressureRaw" };
  diagram.components = [...diagram.components.filter(({ id }) => id !== voltage.id), transmitter, transmitterSupply];
  diagram.wires = diagram.wires.filter(({ from, to }) => from.componentId !== voltage.id && to.componentId !== voltage.id);
  module.analogInputRanges = ["V10", "V5", "V10", "mA4-20"];
  wire(transmitterSupply, "+", transmitter, "L+");
  wire(transmitterSupply, "−", transmitter, "M");
  wire(transmitter, "SIG+", module, connector + "-9");
  wire(transmitter, "SIG−", module, connector + "-10");
  const unwired = { ...createElectricalComponent("analogCurrentSource", 2), tag:"PressureRaw" };
  diagram.components.unshift(unwired);
  assert.equal(simulate(4).inputs.PressureRaw, 0);
  assert.equal(simulate(12).inputs.PressureRaw, 13824, "an unwired source with the same tag cannot mask the connected transmitter");
  assert.equal(simulate(12).componentStates[unwired.id]?.signalValue, undefined);
  assert.equal(simulate(20).inputs.PressureRaw, 27648);
  assert.equal(simulate(12).faults.length, 0);
  assert.ok(simulate(1).faults.some(({ code, channel:faultChannel }) => code === "analog-wire-break" && faultChannel === channel));
  module.analogInputRanges[3] = "mA0-20";
  assert.equal(simulate(10).inputs.PressureRaw, 13824);
  assert.equal(simulate(0).faults.length, 0);
  module.analogInputRanges[3] = "mA4-20";
  diagram.wires.pop();
  const broken = simulate(12);
  assert.equal(broken.inputs.PressureRaw, 0);
  assert.ok(broken.faults.some(({ code }) => code === "analog-wire-break"));

  const decoySupply = createElectricalComponent("supply24vdc", 4);
  const signalPositive = createElectricalComponent("junction", 1);
  const signalNegative = createElectricalComponent("junction", 2);
  diagram.components.push(decoySupply, signalPositive, signalNegative);
  diagram.wires.pop();
  wire(decoySupply, "+", unwired, "L+");
  wire(decoySupply, "−", unwired, "M");
  wire(transmitter, "SIG+", signalPositive, "1");
  wire(unwired, "SIG+", signalPositive, "2");
  wire(signalPositive, "3", module, connector + "-9");
  wire(transmitter, "SIG−", signalNegative, "1");
  wire(unwired, "SIG−", signalNegative, "2");
  wire(signalNegative, "3", module, connector + "-10");
  const conflict = simulate(12);
  assert.equal(conflict.inputs.PressureRaw, 0);
  assert.ok(conflict.faults.some(({ code }) => code === "analog-source-conflict"));

  const loopSupply = createElectricalComponent("supply24vdc", 5);
  const loopTransmitter = { ...createElectricalComponent("analogLoopCurrentSource", 3), tag:"PressureRaw" };
  const replacedIds = new Set([transmitter.id, unwired.id, signalPositive.id, signalNegative.id]);
  diagram.components = [...diagram.components.filter(({ id }) => !replacedIds.has(id)), loopSupply, loopTransmitter];
  diagram.wires = diagram.wires.filter(({ from, to }) => !replacedIds.has(from.componentId) && !replacedIds.has(to.componentId));
  wire(loopSupply, "+", loopTransmitter, "L+");
  wire(loopTransmitter, "IOUT", module, connector + "-9");
  assert.ok(simulate(12).faults.some(({ code }) => code === "analog-wire-break"));
  wire(loopSupply, "−", module, connector + "-10");
  const liveLoop = simulate(12);
  assert.equal(liveLoop.inputs.PressureRaw, 13824);
  assert.equal(liveLoop.componentStates[loopTransmitter.id].signalValue, 12);
  assert.equal(liveLoop.faults.length, 0);
  loopSupply.nominalVoltageV = 12;
  assert.ok(simulate(12).faults.some(({ code }) => code === "analog-wire-break"));
}
for (const [model, input, output, signalPin, commonPin, relayPin] of [
  ["siemensS71212CG2AcRelay", "I1", "Q1", "X10-1", "X10-8", "X11-3"],
  ["siemensS71214CG2AcRelay", "I14", "Q10", "X10-12", "X10-16", "X11-12"],
]) {
  const cpu = createElectricalComponent(model, 1);
  const ac = createElectricalComponent("singlePhaseSupply", 1);
  const field = createElectricalComponent("supply24vdc", 1);
  const load = createElectricalComponent("supply24vdc", 2);
  const lamp = createElectricalComponent("pilotLamp", 1);
  cpu.ioMap[input].tag = "Start";
  cpu.ioMap[output].tag = "Lamp";
  const diagram = { components:[cpu,ac,field,load,lamp], wires:[] };
  const connect = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(diagram, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    diagram.wires.push(result.wire);
  };
  connect(field, "+", cpu, signalPin);
  connect(field, "−", cpu, commonPin);
  connect(load, "+", cpu, "X11-2");
  connect(cpu, relayPin, lamp, "X1");
  connect(lamp, "X2", load, "−");
  const state = () => {
    const result = simulateElectricalDiagram(diagram, {}, { Lamp:true });
    return [result.inputs.Start, result.energized[lamp.id]];
  };
  assert.deepEqual(state(), [false,false], "the two DC field supplies do not power the AC CPU");
  connect(ac, "L", cpu, "X80-1");
  connect(ac, "N", cpu, "X80-5");
  assert.deepEqual(state(), [true,true]);
  ac.nominalVoltageV = 80;
  assert.deepEqual(state(), [false,false]);
}
{
  const cpu = createElectricalComponent("siemensS71212CG2Relay", 1);
  const board = createElectricalComponent("siemensSB1233G2AI2AQ2", 1);
  const cpuSupply = createElectricalComponent("supply24vdc", 1);
  const boardSupply = createElectricalComponent("supply24vdc", 2);
  const sensor = { ...createElectricalComponent("analogVoltageSource", 1), tag:"SensorRaw" };
  const indicator = { ...createElectricalComponent("analogCurrentIndicator", 1), tag:"CommandRaw" };
  const electrical = { components:[cpu,board,cpuSupply,boardSupply,sensor,indicator], wires:[] };
  const wire = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(electrical, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    electrical.wires.push(result.wire);
    return result.wire.id;
  };
  board.backplaneCpuId = cpu.id;
  board.ioMap.AI2.tag = "SensorRaw";
  board.ioMap.AQ2.tag = "CommandRaw";
  board.analogInputRanges = ["V10", "V5"];
  board.analogOutputRanges = ["V10", "mA4-20"];
  const cpuFeed = wire(cpuSupply, "+", cpu, "X80-1");
  wire(cpuSupply, "−", cpu, "X80-5");
  wire(boardSupply, "+", board, "X19-1");
  const boardReturn = wire(boardSupply, "−", board, "X19-2");
  wire(sensor, "SIG+", board, "X19-7");
  wire(sensor, "SIG−", board, "X19-9");
  wire(board, "X19-6", indicator, "SIG+");
  const outputReturn = wire(board, "X19-10", indicator, "SIG−");
  const project = normalizeImportedProject(JSON.parse(JSON.stringify({
    name:"SB 1233 voltage-to-current conversion", electrical, rungs:[],
    tags:[{ name:"SensorRaw", type:"INT", role:"input" }, { name:"CommandRaw", type:"INT", role:"output" }],
    io:{ inputs:["SensorRaw"], outputs:["CommandRaw"] },
  })));
  const unit = {
    language:"ST", outputs:["CommandRaw"],
    compiled:compileStructuredText("CommandRaw := SensorRaw;", ["SensorRaw", "CommandRaw"]),
  };
  const check = (volts) => {
    const { inputs } = simulateElectricalDiagram(project.electrical, { SensorRaw:volts });
    const { writes } = executeProgramUnit(unit, inputs);
    const { analogOutputs } = simulateElectricalDiagram(project.electrical, { SensorRaw:volts }, writes);
    return [inputs.SensorRaw, writes.CommandRaw, analogOutputs.CommandRaw];
  };
  assert.deepEqual(check(2.5), [13824,13824,12]);
  assert.deepEqual(check(5), [27648,27648,20]);
  project.electrical.wires = electrical.wires.filter(({ id }) => id !== outputReturn);
  assert.deepEqual(check(2.5), [13824,13824,undefined]);
  for (const powerWire of [cpuFeed, boardReturn]) {
    project.electrical.wires = electrical.wires.filter(({ id }) => id !== powerWire);
    assert.deepEqual(check(2.5), [0,0,undefined]);
  }
}

for (const model of ["siemensSM1232G2AQ8", "siemensSM1233G2AI4AQ4", "siemensSB1232G2AQ4"]) {
  const cpu = createElectricalComponent("siemensS71212CG2Relay", 1);
  const module = createElectricalComponent(model, 1);
  const mixed = model === "siemensSM1233G2AI4AQ4";
  const signalBoard = model === "siemensSB1232G2AQ4";
  const outputConnector = signalBoard ? "X19" : "X11";
  const cpuSupply = createElectricalComponent("supply24vdc", 1);
  const moduleSupply = createElectricalComponent("supply24vdc", 2);
  const voltage = { ...createElectricalComponent("analogVoltageIndicator", 1), tag:"VoltageRaw" };
  const current = { ...createElectricalComponent("analogCurrentIndicator", 2), tag:"CurrentRaw" };
  const diagram = { components:[cpu,module,cpuSupply,moduleSupply,voltage,current], wires:[] };
  const wire = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(diagram, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    diagram.wires.push(result.wire);
  };
  module.ioMap.AQ1.tag = "VoltageRaw";
  module.ioMap[mixed || signalBoard ? "AQ4" : "AQ8"].tag = "CurrentRaw";
  module.analogOutputRanges = [...Array(mixed || signalBoard ? 3 : 7).fill("V10"), "mA4-20"];
  wire(cpuSupply, "+", cpu, "X80-1");
  wire(cpuSupply, "−", cpu, "X80-5");
  wire(moduleSupply, "+", module, outputConnector + "-1");
  wire(moduleSupply, "−", module, outputConnector + "-2");
  wire(module, mixed || signalBoard ? outputConnector + "-3" : "X10-1", voltage, "SIG+");
  wire(module, mixed || signalBoard ? outputConnector + "-4" : "X10-2", voltage, "SIG−");
  if (mixed) {
    const sensor = { ...createElectricalComponent("analogVoltageSource", 1), tag:"SensorRaw" };
    diagram.components.push(sensor);
    module.ioMap.AI4.tag = "SensorRaw";
    module.analogInputRanges = ["V10", "V5"];
    wire(sensor, "SIG+", module, "X10-7");
    wire(sensor, "SIG−", module, "X10-8");
  }
  wire(module, outputConnector + "-9", current, "SIG+");
  wire(module, outputConnector + "-10", current, "SIG−");
  const simulate = (electrical = diagram) => simulateElectricalDiagram(electrical, { SensorRaw:2.5 }, { VoltageRaw:-13824, CurrentRaw:13824 });
  assert.deepEqual(simulate().analogOutputs, {}, "powered field wiring still needs an assigned CPU");
  module.backplaneCpuId = cpu.id;
  const project = normalizeImportedProject(JSON.parse(JSON.stringify({ name:"SM 1232 output scaling", rungs:[], electrical:diagram })));
  assert.deepEqual(simulate(project.electrical).analogOutputs, { VoltageRaw:-5, CurrentRaw:12 });
  assert.equal(simulate(project.electrical).componentStates[current.id].signalValue, 12);
  if (mixed) assert.equal(simulate(project.electrical).inputs.SensorRaw, 13824);
  project.electrical.wires.pop();
  assert.deepEqual(simulate(project.electrical).analogOutputs, { VoltageRaw:-5 }, "an open return cannot drive the current indicator");
  moduleSupply.nominalVoltageV = 12;
  assert.deepEqual(simulate().analogOutputs, {}, "module undervoltage disables both outputs");
}
{
  const cpu = createElectricalComponent("siemensS71214CG2Transistor", 1);
  const logic = createElectricalComponent("supply24vdc", 1);
  const field = createElectricalComponent("supply24vdc", 2);
  const returnJunction = createElectricalComponent("junction", 1);
  const lamp = createElectricalComponent("pilotLamp", 1);
  cpu.ioMap.Q10.tag = "Lamp";
  const diagram = { components:[cpu,logic,field,returnJunction,lamp], wires:[] };
  const connect = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(diagram, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    diagram.wires.push(result.wire);
  };
  const energized = (electrical) => simulateElectricalDiagram(electrical, {}, { Lamp:true }).energized[lamp.id];
  connect(field, "+", cpu, "X11-2");
  connect(field, "−", returnJunction, "1");
  connect(lamp, "X2", returnJunction, "2");
  connect(returnJunction, "3", cpu, "X11-1");
  connect(cpu, "X11-12", lamp, "X1");
  assert.equal(energized(diagram), false, "output supply alone cannot power the CPU");
  connect(logic, "+", cpu, "X80-1");
  connect(logic, "−", cpu, "X80-5");
  const project = normalizeImportedProject(JSON.parse(JSON.stringify({ name:"1214C sourcing output", rungs:[], electrical:diagram })));
  assert.equal(project.electrical.components[0].ioMap.Q10.address, "Q1.1");
  assert.equal(energized(project.electrical), true);
  project.electrical.wires = project.electrical.wires.filter(({ to }) => to.terminal !== "X11-1");
  assert.equal(energized(project.electrical), false, "an open output return blocks the output");
  field.nominalVoltageV = 12;
  assert.equal(energized(diagram), false, "output undervoltage blocks the output");
}
const cpu1212InputPins = ["X10-1", "X10-3", "X10-5", "X10-7", "X10-9", "X10-2", "X10-4", "X10-6"];
for (const [model, inputCommonPolarity, input, output, inputCommon, inputPin, outputPin, inputAddress, outputAddress] of [
  ...cpu1212InputPins.flatMap((pin, index) => ["negative", "positive"].flatMap((polarity) =>
    ["X10-8", "X10-10"].map((common) =>
      ["siemensS71212CG2Relay", polarity, "I" + (index + 1), "Q1", common, pin, "X11-3", "I0." + index, "Q0.0"]))),
  ["siemensS71214CG2Relay", "negative", "I14", "Q10", "X10-16", "X10-12", "X11-12", "I1.5", "Q1.1"],
  ["siemensS71214CG2Relay", "positive", "I14", "Q10", "X10-16", "X10-12", "X11-12", "I1.5", "Q1.1"],
]) {
  const cpu = createElectricalComponent(model, 1);
  const cpuSupply = createElectricalComponent("supply24vdc", 1);
  const loadSupply = createElectricalComponent("supply24vdc", 2);
  const positive = createElectricalComponent("junction", 1);
  const negative = createElectricalComponent("junction", 2);
  const field = { ...createElectricalComponent("pushbuttonNO", 1), tag:"FieldSwitch" };
  const lamp = createElectricalComponent("pilotLamp", 1);
  const common = inputCommonPolarity === "negative" ? negative : positive;
  const signal = common === negative ? positive : negative;
  cpu.ioMap[input] = { tag:"Start", address:inputAddress };
  cpu.ioMap[output] = { tag:"Lamp", address:outputAddress };
  const diagram = { components:[cpu,cpuSupply,loadSupply,positive,negative,field,lamp], wires:[] };
  const wire = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(diagram, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    diagram.wires.push(result.wire);
    return result.wire.id;
  };
  wire(cpuSupply, "+", positive, "1");
  wire(cpuSupply, "−", negative, "1");
  wire(positive, "2", cpu, "X80-1");
  wire(negative, "2", cpu, "X80-5");
  const commonWire = wire(common, "3", cpu, inputCommon);
  wire(signal, "3", field, "13");
  wire(field, "14", cpu, inputPin);
  const loadWire = wire(loadSupply, "+", cpu, "X11-2");
  wire(cpu, outputPin, lamp, "X1");
  wire(lamp, "X2", loadSupply, "−");
  const project = normalizeImportedProject(JSON.parse(JSON.stringify({
    name:`Relay CPU with ${inputCommonPolarity} common`,
    tags:[{ name:"Start", type:"BOOL", role:"input" }, { name:"Lamp", type:"BOOL", role:"output" }],
    io:{ inputs:["Start"], outputs:["Lamp"] },
    rungs:[{ id:"lamp", branches:[[{ tag:"Start", mode:"NO" }]], coil:"Lamp" }], electrical:diagram
  })));
  const run = (pressed) => {
    const inputs = simulateElectricalDiagram(project.electrical, { FieldSwitch:pressed }).inputs;
    const { outputs } = scan(project, inputs);
    return [inputs.Start, outputs.Lamp, simulateElectricalDiagram(project.electrical, { FieldSwitch:pressed }, outputs).energized[lamp.id]];
  };
  assert.deepEqual(run(false), [false,false,false]);
  assert.deepEqual(run(true), [true,true,true], [model, input, inputPin, inputCommon, inputCommonPolarity].join(" "));
  const savedWires = project.electrical.wires;
  project.electrical.wires = savedWires.filter(({ id }) => id !== loadWire);
  assert.deepEqual(run(true), [true,true,false], "a disconnected relay feed leaves the PLC command active");
  project.electrical.wires = savedWires;
  project.electrical.wires = project.electrical.wires.filter(({ id }) => id !== commonWire);
  assert.deepEqual(run(true), [false,false,false], "a disconnected common cannot produce a true logic input");
}
{
  const cpu = createElectricalComponent("siemensS71212CG2Relay", 1);
  const cpuSupply = createElectricalComponent("supply24vdc", 1);
  const loadSupply = createElectricalComponent("supply24vdc", 2);
  const outputPins = ["X11-3", "X11-5", "X11-7", "X11-4", "X11-6", "X11-8"];
  const lamps = outputPins.map((_, index) => createElectricalComponent("pilotLamp", index + 1));
  const returnRail = createElectricalComponent("dcPowerRail", 1);
  const diagram = { components:[cpu, cpuSupply, loadSupply, returnRail, ...lamps], wires:[] };
  const wire = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(diagram, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    assert.equal(result.ok, true, result.error);
    diagram.wires.push(result.wire);
  };
  assert.equal(cpu.terminals.length, 23);
  assert.ok(!cpu.terminals.includes("X80-3"));
  wire(loadSupply, "+", cpu, "X11-2");
  wire(loadSupply, "−", returnRail, "1");
  lamps.forEach((lamp, index) => {
    cpu.ioMap["Q" + (index + 1)] = { tag:"Lamp" + index, address:"Q0." + index };
    wire(cpu, outputPins[index], lamp, "X1");
    wire(lamp, "X2", returnRail, String(index + 2));
  });
  const energized = (outputs) => {
    const result = simulateElectricalDiagram(diagram, {}, outputs);
    return lamps.map((lamp) => result.energized[lamp.id]);
  };
  const allOutputs = Object.fromEntries(lamps.map((_, index) => ["Lamp" + index, true]));
  const allOff = lamps.map(() => false);
  assert.deepEqual(energized(allOutputs), allOff, "an unpowered CPU cannot actuate any relay");
  wire(cpuSupply, "+", cpu, "X80-1");
  wire(cpuSupply, "−", cpu, "X80-5");
  assert.deepEqual(energized({}), allOff, "idle outputs keep the relay contacts open");
  lamps.forEach((_, index) => {
    assert.deepEqual(energized({ ["Lamp" + index]:true }), lamps.map((_, channel) => channel === index),
      "each output drives only its corresponding physical terminal");
  });
  assert.deepEqual(energized(allOutputs), lamps.map(() => true), "the external feed can supply all six active contacts");
  diagram.wires.shift();
  assert.deepEqual(energized(allOutputs), allOff, "CPU power cannot feed an unwired relay common");
  wire(loadSupply, "+", cpu, "X11-1");
  assert.deepEqual(energized(allOutputs), lamps.map(() => true), "either 1L terminal feeds the shared relay common");
}
const fusedTerminal = createElectricalComponent("phoenixPT4HesiFuse", 1);
assert.equal(Object.values(circuit(fusedTerminal.type,"pilotLamp").energized)[0],true);
const blownTerminal = updateElectricalComponentProperties(fusedTerminal, {tripped:true});
assert.equal(updateElectricalComponentProperties(blownTerminal, {tripped:false}).tripped,true);
assert.equal(Object.values(circuit(fusedTerminal.type,"pilotLamp",{tripped:true}).energized)[0],false);
const toggleOn = circuit("toggleSwitchNO","buzzer",{closed:true});
assert.equal(Object.values(circuit("phoenixPT25KnifeDisconnect","pilotLamp").energized)[0],true,"the closed knife conducts through both terminals");
assert.equal(Object.values(circuit("phoenixPT25KnifeDisconnect","pilotLamp",{closed:false}).energized)[0],false,"opening the knife breaks continuity");
assert.equal(Object.values(toggleOff.energized)[0],false,"maintained NO toggle starts open");
assert.equal(Object.values(toggleOn.energized)[0],true,"maintained NO toggle closes the buzzer circuit");
assert.equal(Object.values(circuit("toggleSwitchNC","heaterElement",{closed:true}).energized)[0],true,"maintained NC toggle starts closed");
for (const type of ["pressureSwitchNO","temperatureSwitchNO","floatSwitchNO"]) {
  assert.equal(Object.values(circuit(type,"buzzer",{signal:false}).energized)[0],false,`${type} is open without its signal`);
  assert.equal(Object.values(circuit(type,"buzzer",{signal:true}).energized)[0],true,`${type} closes on its simulated signal`);
}
assert.equal(Object.values(circuit("temperatureSwitchNC","heaterElement",{signal:false}).energized)[0],true,"NC temperature switch conducts in its normal state");
assert.equal(Object.values(circuit("temperatureSwitchNC","heaterElement",{signal:true}).energized)[0],false,"NC temperature switch opens on its simulated signal");
assert.equal(Object.values(circuit("emergencyStopNC","buzzer",{closed:true,tripped:false}).energized)[0],true,"latched E-stop conducts before actuation");
assert.equal(Object.values(circuit("emergencyStopNC","buzzer",{closed:true,tripped:true}).energized)[0],false,"latched E-stop remains open after trip");
assert.equal(Object.values(circuit("pushbuttonNO","heaterElement",{signal:true}).energized)[0],true,"pushbutton input controls a connected heater model");
{
  const cpu=createElectricalComponent("siemensS71212CG2",1);
  const source=createElectricalComponent("supply24vdc",1);
  const spec=electricalComponentCatalog[cpu.type];
  assert.deepEqual(spec.terminalLayout.slice(0,6),["X80-1","X80-2","X80-3","X80-4","X80-5","X80-6"],"all six physical X80 positions remain visible in manufacturer order");
  assert.equal(cpu.terminals.includes("X80-3"),false,"unassigned physical position is not a wireable component terminal");
  assert.equal(connectElectricalTerminals({components:[cpu,source],wires:[]},{componentId:cpu.id,terminal:"X80-3"},{componentId:source.id,terminal:"+"}).ok,false,"an unassigned X80 position cannot start a wire");
  const root={dataset:{},innerHTML:"",querySelector:()=>null,querySelectorAll:()=>[]};
  renderElectricalWorkspace(root,{tags:[],electrical:{components:[cpu,source],wires:[]}});
  assert.match(root.innerHTML,/physical position X80-3 is unassigned and cannot be wired/u,"unassigned position is visibly explained");
  assert.doesNotMatch(root.innerHTML,/data-terminal="X80-3"/u,"unassigned position has no wire interaction");
  assert.match(root.innerHTML,/data-terminal="X80-4"/u,"assigned X80 positions remain connectable");
}
console.log("PASS: added supply, maintained switches, sensor contacts, latched E-stop, neutral/common rails, buzzer, heater, symbols, terminals, and circuit behavior");
