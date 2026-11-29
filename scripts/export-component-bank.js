import { mkdir, readFile, writeFile } from "node:fs/promises";
import { electricalComponentCatalog } from "../src/electrical.js";
import { industrialProductCatalog, validateIndustrialCatalog } from "../src/industrial-catalog.js";
import { supportedFbdTypes } from "../src/fbd-validation.js";
import { supportedProcessTypes } from "../src/process.js";
import { supportedLadderInstructions } from "../src/validation.js";
import { compileStructuredText, executeStructuredText } from "../src/structured-text.js";
import { scan, scanSFC } from "../src/engine.js";

const output = new URL("../docs/component-bank/", import.meta.url);
const validation = validateIndustrialCatalog();
if (!validation.ok) throw new Error(validation.errors.join("\n"));

const structuredTextExamples = {
  assignment: { source: "Result := Input;", cases: [[3, 3]] },
  conditional: {
    source: "IF Input > 0 THEN Result := 1; ELSIF Input = 0 THEN Result := 0; ELSE Result := -1; END_IF;",
    cases: [[7, 1], [0, 0], [-5, -1]],
  },
  arithmetic: { source: "Result := (Input + 2 - 1) * 3 / 2 MOD 4;", cases: [[3, 2]] },
  boolean: { source: "Result := NOT (Input >= 0 AND Input <= 10) OR (Input <> 8 XOR Input < 2);", cases: [[-1, true], [1, false]] },
};
for (const [name, { source, cases }] of Object.entries(structuredTextExamples)) {
  const compiled = compileStructuredText(source, ["Input", "Result"]);
  if (!compiled.ok) throw new Error(`Structured Text inventory example ${name}: ${compiled.errors.join("\n")}`);
  for (const [input, expected] of cases) {
    const types = { Input: "REAL", Result: typeof expected === "boolean" ? "BOOL" : "REAL" };
    const { outputs } = executeStructuredText(compiled, { Input: input }, {}, ["Result"], types);
    if (outputs.Result !== expected) throw new Error(`Structured Text inventory example ${name}: Input ${input} expected Result ${expected}, got ${outputs.Result}`);
  }
}

const structuredTextProgram = {
  source: `FUNCTION IsReady : BOOL
VAR_INPUT Count : INT; END_VAR
IsReady := Count >= 2;
END_FUNCTION
FUNCTION_BLOCK Accumulator
VAR_INPUT Enable : BOOL; END_VAR
VAR_OUTPUT Count : INT; END_VAR
IF Enable THEN Count := Count + 1; END_IF;
END_FUNCTION_BLOCK
PROGRAM Control
VAR First : Accumulator; Second : Accumulator; END_VAR
First(Enable := Start); Second(Enable := Other);
Motor := IsReady(First.Count);
OtherCount := Second.Count;
END_PROGRAM`,
  types: { Start: "BOOL", Other: "BOOL", Motor: "BOOL", OtherCount: "INT" },
  scans: [
    { inputs: { Start: true, Other: false }, outputs: { Motor: false, OtherCount: 0 } },
    { inputs: { Start: false, Other: true }, outputs: { Motor: false, OtherCount: 1 } },
    { inputs: { Start: true, Other: false }, outputs: { Motor: true, OtherCount: 1 } },
  ],
};
const program = compileStructuredText(structuredTextProgram.source, Object.keys(structuredTextProgram.types));
if (!program.ok) throw new Error(`Structured Text program inventory: ${program.errors.join("\n")}`);
let programState = { outputs: {}, programState: {} };
for (const [index, { inputs, outputs }] of structuredTextProgram.scans.entries()) {
  const outputNames = Object.keys(outputs);
  programState = executeStructuredText(program, inputs, programState.outputs, outputNames, structuredTextProgram.types, programState.programState);
  if (programState.errors.length || outputNames.some((name) => programState.outputs[name] !== outputs[name])) {
    throw new Error(`Structured Text program inventory scan ${index + 1}: ${JSON.stringify(programState.errors.length ? programState.errors : programState.outputs)}`);
  }
}

const ladderExample = {
  project: {
    rungs: [
      { id: "count", contacts: [{ tag: "Pulse", mode: "NO" }], coil: "Counted", counter: { tag: "Parts", type: "CTU", preset: 1 } },
      { id: "reset", contacts: [{ tag: "Reset", mode: "NO" }], coil: "ResetActive", res: { counterTag: "Parts" } },
      {
        id: "scale", contacts: [{ tag: "Enable", mode: "NO" }], coil: "ScaleActive",
        scale: { inputTag: "Raw", outputTag: "Pressure", rawMin: 0, rawMax: 27648, scaledMin: 0, scaledMax: 100 },
      },
    ],
  },
  scans: [
    { inputs: { Pulse: true, Reset: false, Enable: true, Raw: 13824 }, count: 1, pressure: 50 },
    { inputs: { Pulse: false, Reset: false, Enable: true, Raw: 30000 }, count: 1, pressure: 100 },
    { inputs: { Pulse: false, Reset: true, Enable: false, Raw: 13824 }, count: 0, pressure: 0 },
  ],
};
let ladderState = {};
for (const [index, { inputs, count, pressure }] of ladderExample.scans.entries()) {
  ladderState = scan(ladderExample.project, inputs, ladderState);
  if (ladderState.counters.Parts?.count !== count || ladderState.outputs.Pressure !== pressure) {
    throw new Error(`Ladder inventory example scan ${index + 1}: expected count ${count} and pressure ${pressure}`);
  }
}

const sfcExample = {
  model: {
    initialStep: "idle",
    outputs: ["Motor"],
    steps: [{ id: "run", actions: ["Motor"] }, { id: "idle", actions: [] }],
    transitions: [
      { from: "idle", to: "run", condition: "Start", mode: "NO" },
      { from: "run", to: "idle", condition: "Permit", mode: "NC" },
    ],
  },
  scans: [
    { inputs: { Start: false, Permit: true }, activeStep: "idle", outputs: { Motor: false } },
    { inputs: { Start: true, Permit: true }, activeStep: "run", outputs: { Motor: true } },
    { inputs: { Start: false, Permit: true }, activeStep: "run", outputs: { Motor: true } },
    { inputs: { Start: false, Permit: false }, activeStep: "idle", outputs: { Motor: false } },
  ],
};
let sfcState = {};
for (const [index, { inputs, activeStep, outputs }] of sfcExample.scans.entries()) {
  sfcState = scanSFC(sfcExample.model, inputs, sfcState);
  if (sfcState.activeStep !== activeStep || sfcState.outputs.Motor !== outputs.Motor) {
    throw new Error(`SFC inventory example scan ${index + 1}: expected ${activeStep}, Motor=${outputs.Motor}; got ${sfcState.activeStep}, Motor=${sfcState.outputs.Motor}`);
  }
}

const referenceRecords = industrialProductCatalog.map(({ manufacturer, identifier, family, category, attributes, source, simulation }) => ({
  id: `reference:${manufacturer}:${identifier}`,
  manufacturer, orderCode: identifier, family, function: category,
  layer: category === "Programming software" ? "vendor-software" : "hardware-reference",
  terminalSchedule: null, channelMapping: null, commonGroups: null, isolationGroups: null,
  properties: attributes, sourceEvidence: source,
  readiness: { placeable: false, terminalMap: "not-captured", simulation }
}));

const relayCpuWorkflowEvidence = {
  scope: "educational simulation",
  testCommand: "node --test tests/industrial-components.test.js",
  input: {
    channels: 8, commonTerminals: ["X10-8", "X10-10"], commonPolarities: ["negative", "positive"],
    cases: 32, path: "Wired switch to input tag, Ladder scan, relay contact, and lamp",
    verification: "https://github.com/HephzibahBehulahHQ/AdigunSPs/pull/453"
  },
  output: {
    channels: 6, commonTerminals: ["X11-1", "X11-2"],
    path: "Mapped output tag to its physical relay terminal and independently supplied lamp",
    verification: "https://github.com/HephzibahBehulahHQ/AdigunSPs/pull/452"
  }
};

const acRelayWorkflowEvidence = (input, output) => ({
  scope: "educational simulation",
  testCommand: "node --test tests/industrial-components.test.js",
  power: "The modeled AC CPU gates the DC field input and independently supplied relay load. An 80 V AC supply leaves both inactive.",
  input: { channel: input, commonPolarity: "negative" },
  output: { channel: output, command: "simulated output tag" }
});
const analogWorkflowEvidence = (input, output) => ({
  scope: "educational simulation",
  testCommand: "node --test tests/industrial-components.test.js",
  ...(input && { input }),
  ...(output && { output })
});
const analogInput = (channel) => ({
  channel, path: "Wired field voltage or current to PLC input counts",
  samples: [{ volts: 5, counts: 13824 }, { milliamps: 12, counts: 13824, range: "4–20 mA" }]
});
const analogOutput = (currentChannel) => ({
  voltageChannel: "AQ1", currentChannel,
  path: "Commanded PLC output counts to wired voltage and current indicators",
  samples: [{ counts: -13824, volts: -5 }, { counts: 13824, milliamps: 12 }],
  cases: ["missing CPU assignment", "open current return", "module undervoltage"]
});
const timedExpansionWorkflow = {
  scope: "educational simulation",
  testCommand: "node --test tests/industrial-components.test.js",
  path: "Field switch to SM 1221 input, Ladder TON, SM 1222 relay, load and command alarm",
  input: { model: "siemensSM1221G2DI16", channel: "I9", address: "I1.0", terminal: "X11-3" },
  output: { model: "siemensSM1222G2Relay16", channel: "Q9", address: "Q1.0", terminal: "X11-5" },
  cases: ["project wire and binding round trip", "200 ms on-delay", "open load feed with active command alarm", "release clears timer and alarm"]
};
const signalBoardWorkflowEvidence = (fieldVolts, commonPolarities, rejectedCase) => ({
  scope: "educational simulation",
  testCommand: "node --test tests/industrial-components.test.js",
  path: "Wired pushbutton through the Ladder scan to a simulated lamp after project re-import",
  fieldVolts,
  input: { channel: "I4", terminal: "X19-9", commonPolarities },
  output: { channel: "Q4", terminal: "X19-10" },
  cases: [rejectedCase, "open CPU supply", "open field return"]
});
const sourcingModuleWorkflowEvidence = {
  scope: "educational simulation",
  testCommand: "node --test tests/industrial-components.test.js",
  path: "Simulated output tags to lamps on two independently powered sourcing banks",
  outputs: [{ channel: "Q1", terminal: "X10-3" }, { channel: "Q9", terminal: "X11-3" }],
  cases: ["missing CPU assignment", "open return on one bank", "undervoltage on one bank"]
};
const mixedDigitalWorkflowEvidence = (terminal, cases) => ({
  scope: "educational simulation",
  testCommand: "node --test tests/industrial-components.test.js",
  path: "Wired switch through the Ladder scan to a simulated lamp after project re-import",
  input: { channel: "I8", address: "I1.7", terminal: "X10-10" },
  output: { channel: "Q8", address: "Q1.5", terminal },
  cases: ["open output return", "loss of CPU power", ...cases]
});
const hmiPowerWorkflowEvidence = (positive, negative, ground) => ({
  scope: "educational simulation",
  testCommand: "node --test tests/industrial-components.test.js",
  path: "Wired HMI DC supply to simulated panel power state after project re-import",
  terminals: { positive, negative, ...(ground && { ground }) },
  testedVoltages: [{ volts: 19.1, powered: false }, { volts: 19.2, powered: true },
    { volts: 28.8, powered: true }, { volts: 28.9, powered: false }],
  cases: ["open supply return", "reversed polarity", ...(ground ? ["functional ground used as return"] : [])]
});
const workflowEvidenceByModel = new Map([
  ...[400, 700, 1000, 1200].map((size) =>
    ["siemensMtp" + size + "UnifiedBasic", hmiPowerWorkflowEvidence("X80-1", "X80-2")]),
  ...[6200, 6400, 6500, 6600, 6700].map((series) =>
    ["schneiderHMIST" + series, hmiPowerWorkflowEvidence("+", "-", "FG")]),
  ["phoenixPlcRsc24Dc21", {
    scope: "educational simulation",
    testCommand: "node --test tests/industrial-components.test.js",
    path: "Field switch through Siemens Ladder and PLC output to the wired relay coil and lamp",
    cases: ["switch on and off after project re-import", "open coil return preserves PLC command while lamp turns off"]
  }],
  ["phoenixPT25Twin", {
    scope: "educational simulation",
    testCommand: "node --test tests/industrial-components.test.js",
    path: "Shared terminal node feeds two wired lamps",
    cases: ["open branch leaves its lamp off", "both branches energized", "wire persistence on project re-import"]
  }],
  ["phoenixPT25Quattro", {
    scope: "educational simulation",
    testCommand: "node --test tests/industrial-components.test.js",
    path: "Shared terminal node feeds three wired lamps",
    cases: ["all three branches energized", "opening the feed disables all three lamps"]
  }],
  ["phoenixPT4HesiFuse", {
    scope: "educational simulation",
    testCommand: "node --test tests/industrial-components.test.js",
    path: "Fused terminal in series with a wired lamp",
    cases: ["conducts before trip", "tripped fuse blocks load"]
  }],
  ["siemensS71212CG2", {
    scope: "educational simulation",
    testCommand: "node --test tests/electrical.test.js",
    input: { channel: "I1", address: "I0.0", terminal: "X10-1", commonTerminal: "X10-8" },
    output: { channel: "Q1", address: "Q0.0", terminal: "X11-3", path: "Commanded output tag to wired lamp" },
    cases: ["CPU power loss disables input", "open 2M return disables output"]
  }],
  ["siemensS71214CG2Relay", {
    scope: "educational simulation",
    testCommand: "node --test tests/industrial-components.test.js",
    path: "Wired switch through Ladder to a relay-fed lamp after project re-import",
    input: { channel: "I14", address: "I1.5", terminal: "X10-12", commonTerminal: "X10-16", commonPolarities: ["negative", "positive"] },
    output: { channel: "Q10", address: "Q1.1", terminal: "X11-12" },
    cases: ["open input common disables input", "open relay load feed preserves PLC command"]
  }],
  ["siemensS71214CG2Transistor", {
    scope: "educational simulation",
    testCommand: "node --test tests/industrial-components.test.js",
    output: { channel: "Q10", address: "Q1.1", terminal: "X11-12", path: "Commanded output tag to wired lamp with independent field supply" },
    cases: ["missing CPU supply", "open output return", "output supply undervoltage", "project re-import"]
  }],
  ["siemensSB1231G2TC4", analogWorkflowEvidence({
    path: "Thermocouple and millivolt sources to PLC counts after project re-import",
    samples: [{ channel: "AI1", celsius: 25.3, counts: 253 }, { channel: "AI4", millivolts: 40, counts: 13824 }],
    cases: ["signed temperature and out-of-range limits", "open thermocouple return", "loss of CPU power"]
  })],
  ["siemensSB1231G2RTD2", analogWorkflowEvidence({
    channel: "AI2", path: "Wired RTD or resistance source to PLC counts after project re-import",
    samples: [{ leads: 2, ohms: 150, counts: 13824 }, { leads: 3, celsius: 25.3, counts: 2530 }, { leads: 4, celsius: 25.3, counts: 253 }],
    cases: ["open excitation return reports wire break", "loss of CPU power"]
  })],
  ["siemensSB1233G2AI2AQ2", analogWorkflowEvidence({
    channel: "AI2", path: "Wired voltage to PLC counts",
    samples: [{ volts: 2.5, counts: 13824 }, { volts: 5, counts: 27648 }]
  }, {
    channel: "AQ2", path: "PLC scan copies input counts to a wired current indicator",
    samples: [{ counts: 13824, milliamps: 12 }, { counts: 27648, milliamps: 20 }],
    cases: ["open output return preserves PLC command", "loss of CPU supply", "open board return"]
  })],
  ["siemensSB1221G2DI8", {
    scope: "educational simulation",
    testCommand: "node --test tests/industrial-components.test.js",
    path: "Wired switch through board input and Ladder scan to a CPU relay and lamp after project re-import",
    input: { channel: "I8", address: "I1.7", terminal: "X19-10", commonTerminal: "X19-2" },
    cases: ["open input common", "loss of CPU power"]
  }],
  ["siemensSB1222G2DQ8", {
    scope: "educational simulation",
    testCommand: "node --test tests/industrial-components.test.js",
    path: "Ladder output to high-side and low-side simulated lamp loads after project re-import",
    output: { channel: "Q8", address: "Q1.5", terminal: "X19-10" },
    cases: ["true drives L+", "false drives M", "missing scan output leaves channel open", "open board return", "loss of CPU power"]
  }],
  ["siemensSM1223G2DI8DQ8", mixedDigitalWorkflowEvidence("X11-10", [])],
  ["siemensSM1223G2DI8Relay8", mixedDigitalWorkflowEvidence("X11-12", ["open external relay load feed"])],
  ["siemensSM1222G2Transistor16", sourcingModuleWorkflowEvidence],
  ["siemensSB1223G2DI4DQ4", signalBoardWorkflowEvidence(24, ["negative", "positive"], "wrong common polarity")],
  ["siemensSB1223G2DI4DQ4_5V", signalBoardWorkflowEvidence(5, ["positive"], "24 V field supply rejected")],
  ["siemensSM1221G2DI16", timedExpansionWorkflow],
  ["siemensSM1222G2Relay16", timedExpansionWorkflow],
  ["siemensSM1231G2AI8", analogWorkflowEvidence(analogInput("AI8"))],
  ["siemensSB1231G2AI4", analogWorkflowEvidence(analogInput("AI4"))],
  ["siemensSM1232G2AQ8", analogWorkflowEvidence(null, analogOutput("AQ8"))],
  ["siemensSB1232G2AQ4", analogWorkflowEvidence(null, analogOutput("AQ4"))],
  ["siemensSM1233G2AI4AQ4", analogWorkflowEvidence({
    channel: "AI4", path: "Wired voltage to PLC input counts alongside active outputs",
    samples: [{ volts: 2.5, counts: 13824, range: "±5 V" }]
  }, analogOutput("AQ4"))],
  ["siemensS71212CG2Relay", relayCpuWorkflowEvidence],
  ["siemensS71212CG2AcRelay", acRelayWorkflowEvidence("I1", "Q1")],
  ["siemensS71214CG2AcRelay", acRelayWorkflowEvidence("I14", "Q10")]
]);

const modelRecords = Object.entries(electricalComponentCatalog).map(([type, model]) => {
  const { terminals, terminalLayout, terminalLabels, terminalNotes, channels, commonGroups, inputGroups, relayOutputGroups, sourcingOutputGroups, manufacturer, partNumber,
    source, simulationLimitations, ...properties } = model;
  const modelDesignation = partNumber ?? null;
  // Legacy designations can be model names or family references. Keep them as reported.
  return {
    id: `model:${type}`, manufacturer: manufacturer ?? null,
    orderCode: source && !["ifmPN2070", "wegW22XBCMotor"].includes(type) ? modelDesignation : null,
    modelDesignation, family: model.name, function: model.kind, layer: "schematic-model",
    terminalSchedule: (terminalLayout ?? terminals).map((terminal) => ({
      id: terminal, connectable: terminals.includes(terminal),
      label: terminalLabels?.[terminal] ?? terminal, note: terminalNotes?.[terminal] ?? null
    })),
    channelMapping: channels ?? null,
    commonGroups: commonGroups ?? inputGroups ?? relayOutputGroups ?? sourcingOutputGroups ?? (channels?.inputCommonPins ? { inputCommonPins: channels.inputCommonPins,
      ...(channels.relayCommonPins && { relayCommonPins: channels.relayCommonPins }),
      ...(channels.outputReturnPin && { outputSupply: { positive: channels.outputSupplyPin, return: channels.outputReturnPin } }),
    } : null),
    isolationGroups: inputGroups ?? relayOutputGroups ?? sourcingOutputGroups ?? null, properties, sourceEvidence: source ?? null,
    readiness: { placeable: true, terminalMap: source?.terminalMapPages || source?.terminalMapSection ? "verified-topology" : source ? "source-linked-model" : "educational-model",
      simulation: { status: "educational", model: type, limitations: simulationLimitations ?? null,
        ...(workflowEvidenceByModel.has(type) && { workflowEvidence: workflowEvidenceByModel.get(type) }) } }
  };
});

const records = [...referenceRecords, ...modelRecords];
const modelsById = new Map(modelRecords.map((record) => [record.id, record]));
const catalogCategories = new Map();
for (const record of referenceRecords) {
  if (record.layer !== "hardware-reference") continue;
  const category = record.function;
  const counts = catalogCategories.get(category) ?? { references: 0, exactEditableModels: 0, verifiedTerminalMaps: 0 };
  counts.references++;
  const model = modelsById.get(`model:${record.readiness.simulation.model}`);
  if (model?.manufacturer === record.manufacturer && model.orderCode === record.orderCode) {
    counts.exactEditableModels++;
    if (model.readiness.terminalMap === "verified-topology") counts.verifiedTerminalMaps++;
  }
  catalogCategories.set(category, counts);
}
const hardwareByCatalogCategory = Object.fromEntries([...catalogCategories].sort(([left], [right]) => left.localeCompare(right, "en")));
const digitalIoBySignalGroup = { input:0, output:0, "mixed input/output":0, unclassified:0 };
for (const { function:category, properties } of referenceRecords) {
  if (category !== "Digital I/O modules") continue;
  const { catalogSignalGroup, digitalInputs, digitalOutputs, relayOutputs } = properties;
  const input = digitalInputs > 0;
  const output = digitalOutputs > 0 || relayOutputs > 0;
  const signalGroup = Object.hasOwn(digitalIoBySignalGroup, catalogSignalGroup) ? catalogSignalGroup
    : input && output ? "mixed input/output" : input ? "input" : output ? "output" : "unclassified";
  digitalIoBySignalGroup[signalGroup]++;
}
const analogIoBySignalGroup = { input:0, output:0, "mixed input/output":0, unclassified:0 };
for (const { function:category, properties } of referenceRecords) {
  if (category !== "Analog I/O modules") continue;
  const { catalogSignalGroup, direction, analogInputs, analogOutputs } = properties;
  const input = analogInputs > 0;
  const output = analogOutputs > 0;
  const explicitDirection = catalogSignalGroup ?? direction;
  const group = Object.hasOwn(analogIoBySignalGroup, explicitDirection) ? explicitDirection
    : input && output ? "mixed input/output" : input ? "input" : output ? "output" : "unclassified";
  analogIoBySignalGroup[group]++;
}
const fields = ["id", "layer", "manufacturer", "orderCode", "modelDesignation", "family", "function", "terminalSchedule",
  "channelMapping", "commonGroups", "isolationGroups", "properties", "sourceEvidence", "readiness"];
const cell = (value) => {
  if (value == null) return "";
  const raw = typeof value === "string" ? value : JSON.stringify(value);
  const text = /^[=+@\-\t\r\n]/.test(raw) ? `'${raw}` : raw;
  return `"${text.replaceAll('"', '""')}"`;
};
const totals = {
  vendorReferences: referenceRecords.length,
  vendorHardwareReferences: referenceRecords.filter(({ layer }) => layer === "hardware-reference").length,
  vendorSoftwareReferences: referenceRecords.filter(({ layer }) => layer === "vendor-software").length,
  placeableSchematicModels: modelRecords.length,
  educationalSimulationProfiles: modelRecords.length,
  sourceLinkedSchematicModels: modelRecords.filter(({ sourceEvidence }) => sourceEvidence).length,
  distinctHardwareOrderCodes: new Set(records.filter(({ layer, orderCode }) => layer !== "vendor-software" && orderCode)
    .map(({ manufacturer, orderCode }) => `${manufacturer.trim().toLowerCase()}|${orderCode.trim().toUpperCase()}`)).size,
  verifiedTerminalTopologies: modelRecords.filter(({ readiness }) => readiness.terminalMap === "verified-topology").length,
  mountingAccessoryReferences: referenceRecords.filter(({ function: category }) => category === "Mounting accessories").length,
  fbdBlockTypes: supportedFbdTypes.length,
  processModelTypes: supportedProcessTypes.length,
};
const softwareAndProcess = {
  ladderInstructions: supportedLadderInstructions,
  ladderExample,
  fbdBlockTypes: supportedFbdTypes,
  structuredTextExamples,
  structuredTextProgram,
  sfcExample,
  processModelTypes: supportedProcessTypes,
};
const json = `{\n  "schema": "adigunsps-component-bank-v1",\n  "totals": ${JSON.stringify(totals)},\n  "hardwareByCatalogCategory": ${JSON.stringify(hardwareByCatalogCategory)},\n  "digitalIoBySignalGroup": ${JSON.stringify(digitalIoBySignalGroup)},\n  "analogIoBySignalGroup": ${JSON.stringify(analogIoBySignalGroup)},\n  "softwareAndProcess": ${JSON.stringify(softwareAndProcess)},\n  "records": [\n${records.map((record) => `    ${JSON.stringify(record)}`).join(",\n")}\n  ]\n}\n`;
const csv = `${fields.join(",")}\n${records.map((record) => fields.map((field) => cell(record[field])).join(",")).join("\n")}\n`;
const check = process.argv.includes("--check");
if (!check) await mkdir(output, { recursive: true });
for (const [name, data] of [["inventory.json", json], ["inventory.csv", csv]]) {
  const file = new URL(name, output);
  if (check) {
    if ((await readFile(file, "utf8")).replaceAll("\r\n", "\n") !== data) throw new Error(`${name} is stale. Run node scripts/export-component-bank.js.`);
  } else await writeFile(file, data);
}
console.log(JSON.stringify(totals));
