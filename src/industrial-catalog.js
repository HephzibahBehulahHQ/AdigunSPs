import { finderCatalogGroups } from "./finder-catalog-data.js";
import { doepkeCatalogGroups } from "./doepke-catalog-data.js";

const capturedOn = "2026-10-30";
const siemensCatalog = "https://mall.industry.siemens.com/tstcloud/Api/Catalog/ExportInformation?catalogItemId=S7_1200&lang=en";
const siemens1500Catalog = "https://mall.industry.siemens.com/tstcloud/Api/Catalog/ExportInformation?catalogItemId=S7_1500&lang=en";
const omronDatasheet = "https://assets.omron.eu/downloads/latest/datasheet/en/e3z_compact_photoelectric_sensor_with_built-in_amplifier_datasheet_en.pdf?v=7";

const siemensCpus = [
  ["6ES7211-1AE40-0XB0","CPU 1211C","DC/DC/DC","6 DI, 4 DO, 2 AI","SIMATIC S7-1200 CPU 1211C DC/DC/DC"],
  ["6ES7212-1AE40-0XB0","CPU 1212C","DC/DC/DC","8 DI, 6 DO, 2 AI","SIMATIC S7-1200 CPU 1212C DC/DC/DC"],
  ["6ES7212-1BE40-0XB0","CPU 1212C","AC/DC/relay","8 DI, 6 DO, 2 AI","SIMATIC S7-1200 CPU 1212C AC/DC/Relay"],
  ["6ES7212-1HE40-0XB0","CPU 1212C","DC/DC/relay","8 DI, 6 DO, 2 AI","SIMATIC S7-1200 CPU 1212C DC/DC/Relay"],
  ["6ES7212-1AF40-0XB0","CPU 1212FC","DC/DC/DC","8 DI, 6 DO, 2 AI","SIMATIC S7-1200 CPU 1212FC DC/DC/DC"],
  ["6ES7212-1HF40-0XB0","CPU 1212FC","DC/DC/relay","8 DI, 6 DO, 2 AI","SIMATIC S7-1200 CPU 1212FC DC/DC/Relay"],
  ["6ES7214-1AG40-0XB0","CPU 1214C","DC/DC/DC","14 DI, 10 DO, 2 AI","SIMATIC S7-1200 CPU 1214C DC/DC/DC"],
  ["6ES7214-1BG40-0XB0","CPU 1214C","AC/DC/relay","14 DI, 10 DO, 2 AI","SIMATIC S7-1200 CPU 1214C AC/DC/Relay"],
  ["6ES7214-1HG40-0XB0","CPU 1214C","DC/DC/relay","14 DI, 10 DO, 2 AI","SIMATIC S7-1200 CPU 1214C DC/DC/Relay"],
  ["6ES7214-1AF40-0XB0","CPU 1214FC","DC/DC/DC","14 DI, 10 DO, 2 AI","SIMATIC S7-1200 CPU 1214FC DC/DC/DC"],
  ["6ES7214-1HF40-0XB0","CPU 1214FC","DC/DC/relay","14 DI, 10 DO, 2 AI","SIMATIC S7-1200 CPU 1214FC DC/DC/Relay"],
  ["6ES7215-1AG40-0XB0","CPU 1215C","DC/DC/DC","14 DI, 10 DO, 2 AI, 2 AO","SIMATIC S7-1200 CPU 1215C DC/DC/DC"],
  ["6ES7215-1HG40-0XB0","CPU 1215C","DC/DC/relay","14 DI, 10 DO, 2 AI, 2 AO","SIMATIC S7-1200 CPU 1215C DC/DC/Relay"],
  ["6ES7217-1AG40-0XB0","CPU 1217C","DC/DC/DC","14 DI, 10 DO, 2 AI, 2 AO","SIMATIC S7-1200 CPU 1217C DC/DC/DC"],
].map(([identifier,family,variant,io,description]) => ({
  manufacturer:"Siemens", identifier, family, category:"PLC controllers",
  attributes:{description,variant,onboardIo:io},
  source:{url:siemensCatalog,title:"SIMATIC S7-1200 product overview",retrievedOn:capturedOn},
  simulation:{status:"reference-only",model:null,limitations:"No Siemens CPU firmware, terminal-level wiring profile, electrical behavior, or device compatibility is implemented."},
}));

const siemensModules = [
  {identifier:"6ES7221-1BF32-0XB0",family:"SM 1221",category:"Digital I/O modules",attributes:{description:"SIMATIC S7-1200 digital input module",digitalInputs:8,inputVoltage:"24 V DC",inputType:"Sink/source"},url:"https://mall.industry.siemens.com/mall/en/gb/Catalog/Product/6ES72211BF320XB0",title:"SM 1221, 8 DI, 24 V DC"},
  {identifier:"6ES7221-1BH32-0XB0",family:"SM 1221",category:"Digital I/O modules",attributes:{description:"SIMATIC S7-1200 digital input module",digitalInputs:16,inputVoltage:"24 V DC",inputType:"Sink/source"},url:"https://mall.industry.siemens.com/mall/en/gb/Catalog/Product/6ES72211BH320XB0",title:"SM 1221, 16 DI, 24 V DC"},
  {identifier:"6ES7223-1BH32-0XB0",family:"SM 1223",category:"Digital I/O modules",attributes:{description:"SIMATIC S7-1200 digital input/output module",digitalInputs:8,digitalOutputs:8,inputVoltage:"24 V DC, sink/source",output:"24 V DC transistor, 0.5 A"},url:"https://mall.industry.siemens.com/mall/en/fr/Catalog/Product/6ES7223-1BH32-0XB0",title:"SM 1223, 8 DI / 8 DO"},
  {identifier:"6ES7223-1BL32-0XB0",family:"SM 1223",category:"Digital I/O modules",attributes:{description:"SIMATIC S7-1200 digital input/output module",digitalInputs:16,digitalOutputs:16,inputVoltage:"24 V DC, sink/source",output:"24 V DC transistor, 0.5 A"},url:"https://mall.industry.siemens.com/mall/en/de/Catalog/Product/6ES7223-1BL32-0XB0",title:"SM 1223, 16 DI / 16 DO"},
  {identifier:"6ES7222-1HF32-0XB0",family:"SM 1222",category:"Digital I/O modules",attributes:{description:"SIMATIC S7-1200 digital output module",digitalOutputs:8,outputType:"Relay"},url:"https://mall.industry.siemens.com/tstcloud/Api/Catalog/ExportInformation?catalogItemId=S7_1200&lang=en",title:"SIMATIC S7-1200 product overview · SM 1222 8 DO relay"},
  {identifier:"6ES7222-1HH32-0XB0",family:"SM 1222",category:"Digital I/O modules",attributes:{description:"SIMATIC S7-1200 digital output module",digitalOutputs:16,outputType:"Relay"},url:"https://mall.industry.siemens.com/tstcloud/Api/Catalog/ExportInformation?catalogItemId=S7_1200&lang=en",title:"SIMATIC S7-1200 product overview · SM 1222 16 DO relay"},
  {identifier:"6ES7222-1BF32-0XB0",family:"SM 1222",category:"Digital I/O modules",attributes:{description:"SIMATIC S7-1200 digital output module",digitalOutputs:8,output:"24 V DC transistor"},url:"https://mall.industry.siemens.com/tstcloud/Api/Catalog/ExportInformation?catalogItemId=S7_1200&lang=en",title:"SIMATIC S7-1200 product overview · SM 1222 8 DO transistor"},
  {identifier:"6ES7222-1BH32-0XB0",family:"SM 1222",category:"Digital I/O modules",attributes:{description:"SIMATIC S7-1200 digital output module",digitalOutputs:16,output:"24 V DC transistor, 0.5 A"},url:"https://mall.industry.siemens.com/mall/en/riederpyown/Catalog/Product?SiepCountryCode=OE&mlfb=6ES7222-1BH32-0XB0",title:"SM 1222, 16 DO, 24 V DC transistor"},
].map(({url,title,...item})=>({
  manufacturer:"Siemens",...item,
  source:{url,title,retrievedOn:"2026-11-01"},
  simulation:{status:"reference-only",model:null,limitations:"No Siemens module terminal layout, configuration, compatibility, isolation, or electrical behavior is implemented; generic I/O simulation is separate."},
}));

const siemensPowerSupplies = [{
  manufacturer:"Siemens",identifier:"6EP1332-1SH71",family:"PM 1207",category:"Power supplies",
  attributes:{description:"SIMATIC S7-1200 PM 1207 stabilized power supply",input:"120/230 V AC",output:"24 V DC",ratedCurrent:"2.5 A"},
  source:{url:"https://mall.industry.siemens.com/mall/NO/NO/Catalog/Product/?mlfb=6EP1332-1SH71",title:"PM 1207 power supply product data",retrievedOn:"2026-11-01"},
  simulation:{status:"reference-only",model:null,limitations:"The educational 24 V source model does not represent this Siemens power supply, its input range, regulation, protection, or compatibility."},
}];

// Manufacturer overview rows below preserve only the official description and SKU.
// They are references, not claims of electrical characteristics or simulator support.
const siemensOverviewRows = [
  ["6ES7211-1BE40-0XB0","CPU 1211C","PLC controllers","CPU 1211C, AC/DC/Relay, 6DI/4DO/2AI"],
  ["6ES7211-1HE40-0XB0","CPU 1211C","PLC controllers","CPU 1211C, DC/DC/Relay, 6DI/4DO/2AI"],
  ["6AG1212-1AE40-4XB0","CPU 1212C","PLC controllers","SIPLUS S7-1200 CPU 1212C DC/DC/DC"],
  ["6AG1212-1BE40-4XB0","CPU 1212C","PLC controllers","SIPLUS S7-1200 CPU 1212C AC/DC/RLY"],
  ["6AG1212-1HE40-4XB0","CPU 1212C","PLC controllers","SIPLUS S7-1200 CPU 1212C DC/DC/RLY"],
  ["6AG2212-1AE40-1XB0","CPU 1212C","PLC controllers","SIPLUS S7-1200 CPU 1212C DC/DC/DC RAIL"],
  ["6AG1212-1AE40-2XB0","CPU 1212C","PLC controllers","SIPLUS S7-1200 CPU 1212C DC/DC/DC"],
  ["6AG1212-1BE40-2XB0","CPU 1212C","PLC controllers","SIPLUS S7-1200 CPU 1212C AC/DC/RLY"],
  ["6AG1212-1HE40-2XB0","CPU 1212C","PLC controllers","SIPLUS S7-1200 CPU 1212C DC/DC/RLY"],
  ["6AG1214-1AF40-5XB0","CPU 1214FC","PLC controllers","SIPLUS S7-1200 CPU 1214FC DC/DC/DC"],
  ["6AG1214-1HF40-5XB0","CPU 1214FC","PLC controllers","SIPLUS S7-1200 CPU 1214FC DC/DC/RLY"],
  ["6AG1214-1AG40-4XB0","CPU 1214C","PLC controllers","SIPLUS S7-1200 CPU 1214C DC/DC/DC"],
  ["6AG1214-1AG40-5XB0","CPU 1214C","PLC controllers","SIPLUS S7-1200 CPU 1214C DC/DC/DC"],
  ["6AG1214-1BG40-4XB0","CPU 1214C","PLC controllers","SIPLUS S7-1200 CPU 1214C AC/DC/RLY"],
  ["6AG1214-1BG40-5XB0","CPU 1214C","PLC controllers","SIPLUS S7-1200 CPU 1214C AC/DC/RLY"],
  ["6AG1214-1HG40-4XB0","CPU 1214C","PLC controllers","SIPLUS S7-1200 CPU 1214C DC/DC/RLY"],
  ["6AG1214-1HG40-5XB0","CPU 1214C","PLC controllers","SIPLUS S7-1200 CPU 1214C DC/DC/RLY"],
  ["6AG2214-1AG40-1XB0","CPU 1214C","PLC controllers","SIPLUS S7-1200 CPU 1214C DC/DC/DC RAIL"],
  ["6AG1214-1AG40-2XB0","CPU 1214C","PLC controllers","SIPLUS S7-1200 CPU 1214C DC/DC/DC"],
  ["6AG1214-1BG40-2XB0","CPU 1214C","PLC controllers","SIPLUS S7-1200 CPU 1214C AC/DC/RLY"],
  ["6AG1214-1HG40-2XB0","CPU 1214C","PLC controllers","SIPLUS S7-1200 CPU 1214C DC/DC/RLY"],
  ["6ES7215-1BG40-0XB0","CPU 1215C","PLC controllers","CPU 1215C, AC/DC/RLY, 14DI/10DO/2AI/2AO"],
  ["6ES7215-1HF40-0XB0","CPU 1215FC","PLC controllers","CPU 1215 FC, DC/DC/RLY, 14DI/10DO/2AI/2AO"],
  ["6AG1215-1AF40-5XB0","CPU 1215FC","PLC controllers","SIPLUS S7-1200 CPU 1215FC DC/DC/DC"],
  ["6AG1215-1AG40-4XB0","CPU 1215C","PLC controllers","SIPLUS S7-1200 CPU 1215C DC/DC/DC"],
  ["6AG1215-1AG40-5XB0","CPU 1215C","PLC controllers","SIPLUS S7-1200 CPU 1215C DC/DC/DC"],
  ["6AG1215-1BG40-4XB0","CPU 1215C","PLC controllers","SIPLUS S7-1200 CPU 1215C AC/DC/RLY"],
  ["6AG1215-1BG40-5XB0","CPU 1215C","PLC controllers","SIPLUS S7-1200 CPU 1215C AC/DC/RLY"],
  ["6AG1215-1HG40-4XB0","CPU 1215C","PLC controllers","SIPLUS S7-1200 CPU 1215C DC/DC/RLY"],
  ["6AG1215-1HG40-5XB0","CPU 1215C","PLC controllers","SIPLUS S7-1200 CPU 1215C DC/DC/RLY"],
  ["6AG1215-1AG40-2XB0","CPU 1215C","PLC controllers","SIPLUS S7-1200 CPU 1215C DC/DC/DC"],
  ["6AG1215-1BG40-2XB0","CPU 1215C","PLC controllers","SIPLUS S7-1200 CPU 1215C AC/DC/RLY"],
  ["6AG1215-1HG40-2XB0","CPU 1215C","PLC controllers","SIPLUS S7-1200 CPU 1215C DC/DC/RLY"],
  ["6AG1217-1AG40-5XB0","CPU 1217C","PLC controllers","SIPLUS S7-1200 CPU 1217C DC/DC/DC"],
  ["6AG1217-1AG40-2XB0","CPU 1217C","PLC controllers","SIPLUS S7-1200 CPU 1217C DC/DC/DC"],
  ["6ES7221-3BD30-0XB0","SB 1221","Digital I/O modules","Signal Board SB 1221, 4 DI 24VDC 200KHz","input"],
  ["6ES7221-3AD30-0XB0","SB 1221","Digital I/O modules","Signal Board SB 1221, 4 DI 5VDC 200KHz","input"],
  ["6AG1221-3AD30-5XB0","SB 1221","Digital I/O modules","SIPLUS S7-1200 SB 1221 4DI 5VDC","input"],
  ["6AG1221-3BD30-5XB0","SB 1221","Digital I/O modules","SIPLUS S7-1200 SB 1221 4DI 24VDC","input"],
  ["6ES7222-1BD30-0XB0","SB 1222","Digital I/O modules","Signal Board SB1222, 4 DQ 24VDC 200KHz","output"],
  ["6ES7222-1AD30-0XB0","SB 1222","Digital I/O modules","Signal Board SB1222, 4 DQ 5VDC 200KHz","output"],
  ["6AG1222-1AD30-5XB0","SB 1222","Digital I/O modules","SIPLUS S7-1200 SB 1222 4DQ 5VDC","output"],
  ["6AG1222-1BD30-5XB0","SB 1222","Digital I/O modules","SIPLUS S7-1200 SB 1222 4DQ 24VDC","output"],
  ["6ES7223-0BD30-0XB0","SB 1223","Digital I/O modules","Signal Board SB 1223, 2 DI/2 DO","mixed input/output"],
  ["6ES7223-3BD30-0XB0","SB 1223","Digital I/O modules","Signal Board SB 1223, 2DI/2DQ 24V 200KHz","mixed input/output"],
  ["6ES7223-3AD30-0XB0","SB 1223","Digital I/O modules","Signal Board SB 1223, 2DI/2DQ 5V 200KHz","mixed input/output"],
  ["6AG2223-0BD30-1XB0","SB 1223","Digital I/O modules","SIPLUS S7-1200 SB 1223 2DI/2DQ RAIL","mixed input/output"],
  ["6AG1223-0BD30-4XB0","SB 1223","Digital I/O modules","SIPLUS S7-1200 SB 1223 2DI/2DQ 24VDC","mixed input/output"],
  ["6AG1223-0BD30-5XB0","SB 1223","Digital I/O modules","SIPLUS S7-1200 SB 1223 2DI/2DQ 24VDC","mixed input/output"],
  ["6AG1223-3AD30-5XB0","SB 1223","Digital I/O modules","SIPLUS S7-1200 SB 1223 2DI/2DQ 5VDC","mixed input/output"],
  ["6AG1223-3BD30-5XB0","SB 1223","Digital I/O modules","SIPLUS S7-1200 SB 1223 2DI/2DQ, 24VDC","mixed input/output"],
  ["6ES7231-4HA30-0XB0","SB 1231","Analog I/O modules","Signal Board SB 1231, 1 AI"],
  ["6ES7231-5PA30-0XB0","SB 1231","Analog I/O modules","Signal Board SB 1231 RTD"],
  ["6ES7231-5QA30-0XB0","SB 1231","Analog I/O modules","Signal Board SB 1231 TC, 1 AI"],
  ["6AG1231-5PA30-5XB0","SB 1231","Analog I/O modules","SIPLUS S7-1200 SB 1231 1AI RTD"],
  ["6ES7232-4HA30-0XB0","SB 1232","Analog I/O modules","Signal Board SB 1232, 1 AO"],
  ["6AG1232-4HA30-4XB0","SB 1232","Analog I/O modules","SIPLUS S7-1200 SB 1232 1AQ"],
  ["6AG1232-4HA30-5XB0","SB 1232","Analog I/O modules","SIPLUS S7-1200 SB 1232 1AQ"],
  ["6ES7241-1CH30-1XB0","CB 1241","Communications modules","Communication Board CB 1241, RS485"],
  ["6AG2241-1CH30-1XB0","CB 1241","Communications modules","SIPLUS S7-1200 CB 1241 RS485 T1 RAIL"],
  ["6AG1241-1CH30-5XB1","CB 1241","Communications modules","SIPLUS S7-1200 CB 1241 RS485"],
  ["6ES7297-0AX30-0XA0","BB 1297","Accessories","Battery Board BB 1297 for CPU 12xx"],
  ["6ES7222-1XF32-0XB0","SM 1222","Digital I/O modules","Digital Output SM 1222, 8 DO, Changeover","output"],
  ["6ES7222-1BH32-1XB0","SM 1222","Digital I/O modules","Digital Output SM 1222, 16 DO, 24V DC sink","output"],
  ["6AG1222-1BF32-4XB0","SM 1222","Digital I/O modules","SIPLUS S7-1200 SM 1222 8DQ","output"],
  ["6AG1222-1BH32-4XB0","SM 1222","Digital I/O modules","SIPLUS S7-1200 SM 1222 16DQ","output"],
  ["6AG1222-1HF32-4XB0","SM 1222","Digital I/O modules","SIPLUS S7-1200 SM 1222 8DQ RLY","output"],
  ["6AG1222-1HH32-4XB0","SM 1222","Digital I/O modules","SIPLUS S7-1200 SM 1222 16DQ RLY","output"],
  ["6AG1222-1XF32-4XB0","SM 1222","Digital I/O modules","SIPLUS S7-1200 SM 1222 8DQ RLY","output"],
  ["6AG2222-1HF32-1XB0","SM 1222","Digital I/O modules","SIPLUS S7-1200 SM 1222 8DQ RLY RAIL","output"],
  ["6AG1222-1BF32-2XB0","SM 1222","Digital I/O modules","SIPLUS S7-1200 SM 1222 8DQ","output"],
  ["6AG1222-1BH32-2XB0","SM 1222","Digital I/O modules","SIPLUS S7-1200 SM 1222 16DQ","output"],
  ["6AG1222-1HF32-2XB0","SM 1222","Digital I/O modules","SIPLUS S7-1200 SM 1222 8DQ RLY","output"],
  ["6AG1222-1HH32-2XB0","SM 1222","Digital I/O modules","SIPLUS S7-1200 SM 1222 16DQ RLY","output"],
  ["6AG1222-1XF32-2XB0","SM 1222","Digital I/O modules","SIPLUS S7-1200 SM 1222 8DQ RLY","output"],
  ["6AG2222-1BF32-1XB0","SM 1222","Digital I/O modules","SIPLUS S7-1200 SM 1222 8DQ RAIL","output"],
  ["6ES7223-1PH32-0XB0","SM 1223","Digital I/O modules","Digital I/O SM 1223, 8DI/8DO","mixed input/output"],
  ["6ES7223-1PL32-0XB0","SM 1223","Digital I/O modules","Digital I/O SM 1223, 16DI/16DO","mixed input/output"],
  ["6ES7223-1QH32-0XB0","SM 1223","Digital I/O modules","Digital I/O SM 1223, 8DI AC/8DO relay","mixed input/output"],
  ["6ES7223-1BL32-1XB0","SM 1223","Digital I/O modules","Digital I/O SM 1223, 16DI/16DO sink","mixed input/output"],
  ["6AG2223-1BH32-1XB0","SM 1223","Digital I/O modules","SIPLUS S7-1200 SM 1223 8DI/8DQ RAIL","mixed input/output"],
  ["6AG1223-1BL32-4XB0","SM 1223","Digital I/O modules","SIPLUS S7-1200 SM 1223 16DI/16DQ","mixed input/output"],
  ["6AG2223-1PL32-1XB0","SM 1223","Digital I/O modules","SIPLUS S7-1200 SM 1223 16DI/16DQ RAIL","mixed input/output"],
  ["6ES7226-6BA32-0XB0","SM 1226","Digital I/O modules","Digital Input SM 1226, F-DI 16x 24VDC","input"],
  ["6ES7226-6DA32-0XB0","SM 1226","Digital I/O modules","Digital Output SM 1226, F-DQ 4x 24VDC","output"],
  ["6ES7226-6RA32-0XB0","SM 1226","Digital I/O modules","Digital Output SM 1226, F-DQ 2x Relay","output"],
  ["6AG1226-6DA32-5XB0","SM 1226","Digital I/O modules","SIPLUS S7-1200 SM 1226 F-DQ 4x24VDC","output"],
  ["6AG1226-6RA32-5XB0","SM 1226","Digital I/O modules","SIPLUS S7-1200 SM 1226 F-DQ 2xRelay","output"],
  ["6ES7231-4HD32-0XB0","SM 1231","Analog I/O modules","Analog Input SM 1231, 4AI"],
  ["6ES7231-4HF32-0XB0","SM 1231","Analog I/O modules","Analog Input SM 1231, 8AI"],
  ["6ES7231-5ND32-0XB0","SM 1231","Analog I/O modules","Analog Input SM 1231, 4AI 16bit"],
  ["6ES7231-5PD32-0XB0","SM 1231","Analog I/O modules","S7-1200 analog Input SM 1231 RTD, 4 AI"],
  ["6ES7231-5PF32-0XB0","SM 1231","Analog I/O modules","S7-1200 analog Input SM 1231 RTD, 8 AI"],
  ["6ES7231-5QD32-0XB0","SM 1231","Analog I/O modules","S7-1200 analog Input SM 1231 TC, 4 AI"],
  ["6ES7231-5QF32-0XB0","SM 1231","Analog I/O modules","S7-1200 analog Input SM 1231 TC, 8 AI"],
  ["6ES7238-5XA32-0XB0","SM 1238","Analog I/O modules","SM 1238 Energy Meter 480V AC"],
  ["6AG1231-4HD32-4XB0","SM 1231","Analog I/O modules","SIPLUS S7-1200 SM 1231 4AI 13Bit"],
  ["6AG1231-4HF32-4XB0","SM 1231","Analog I/O modules","SIPLUS S7-1200 SM 1231 8AI 13Bit"],
  ["6AG1231-5ND32-4XB0","SM 1231","Analog I/O modules","SIPLUS S7-1200 SM 1231 4AI 16Bit"],
  ["6AG1231-5PD32-4XB0","SM 1231","Analog I/O modules","SIPLUS S7-1200 SM 1231 4AI RTD 16Bit"],
  ["6AG1231-5PF32-4XB0","SM 1231","Analog I/O modules","SIPLUS S7-1200 SM 1231 8AI RTD 16Bit"],
  ["6AG1231-5QD32-4XB0","SM 1231","Analog I/O modules","SIPLUS S7-1200 SM 1231 4AI TC 16Bit"],
  ["6AG1231-5QF32-4XB0","SM 1231","Analog I/O modules","SIPLUS S7-1200 SM 1231 8AI TC 16Bit"],
  ["6AG2231-5PD32-1XB0","SM 1231","Analog I/O modules","SIPLUS S7-1200 SM 1231 RTD RAIL"],
  ["6AG1231-5PD32-2XB0","SM 1231","Analog I/O modules","SIPLUS S7-1200 SM 1231 4AI RTD 16Bit"],
  ["6AG1231-5PF32-2XB0","SM 1231","Analog I/O modules","SIPLUS S7-1200 SM 1231 8AI RTD 16Bit"],
  ["6ES7232-4HD32-0XB0","SM 1232","Analog I/O modules","Analog Output SM 1232, 4AO"],
  ["6ES7232-4HB32-0XB0","SM 1232","Analog I/O modules","Analog Output SM 1232, 2AO"],
  ["6AG1232-4HB32-4XB0","SM 1232","Analog I/O modules","SIPLUS S7-1200 SM 1232 2AQ 13Bit"],
  ["6AG1232-4HD32-4XB0","SM 1232","Analog I/O modules","SIPLUS S7-1200 SM 1232 4AQ 14Bit"],
  ["6AG2232-4HD32-1XB0","SM 1232","Analog I/O modules","SIPLUS S7-1200 SM 1232 4AQ RAIL"],
  ["6AG1232-4HD32-2XB0","SM 1232","Analog I/O modules","SIPLUS S7-1200 SM 1232 4AQ 14Bit"],
  ["6ES7234-4HE32-0XB0","SM 1234","Analog I/O modules","Analog I/O SM 1234, 4AI/2AO"],
  ["6AG1234-4HE32-4XB0","SM 1234","Analog I/O modules","SIPLUS S7-1200 SM 1234 4AI/2AQ 13Bit"],
  ["6AG2234-4HE32-1XB1","SM 1234","Analog I/O modules","SIPLUS S7-1200 SM 1234 4AI/2AQ RAIL"],
  ["6AG1234-4HE32-2XB0","SM 1234","Analog I/O modules","SIPLUS S7-1200 SM 1234 4AI/2AQ 13Bit"],
  ["6ES7274-1XF30-0XA0","SIM 1274","Accessories","S7-1200 Simulator Module SIM1274, 8 Inputs"],
  ["6ES7274-1XH30-0XA0","SIM 1274","Accessories","S7-1200 Simulator Module SIM1274, 14 Inputs"],
  ["6ES7274-1XK30-0XA0","SIM 1274","Accessories","S7-1200 Simulator S7-1217, 14 inputs"],
  ["6ES7274-1XA30-0XA0","Potentiometer module","Accessories","S7-1200 Potentiometer Module, 2 Pot Input"],
  ["6ES7278-4BD32-0XB0","SM 1278","Communications modules","S7-1200 SM1278, 4 X IO-Link Master"],
  ["6ES7241-1AH32-0XB0","CM 1241","Communications modules","Communication Module CM 1241, RS232"],
  ["6ES7241-1CH32-0XB0","CM 1241","Communications modules","Communication Module CM 1241, RS422/485"],
  ["6GK7242-5DX30-0XE0","CM 1242-5","Communications modules","Communication module CM 1242-5"],
  ["3RK7243-2AA30-0XB0","CM 1243-2","Communications modules","CM 1243-2 (AS-I V3.0)"],
  ["6GK7243-5DX30-0XE0","CM 1243-5","Communications modules","Communication module CM 1243-5"],
  ["6GT2002-0LA00","RF120C","Communications modules","Communication module RF120C"],
  ["6GK7242-7KX31-0XE0","CP 1242-7","Communications modules","Communication processor CP 1242-7"],
  ["6GK7243-1BX30-0XE0","CP 1243-1","Communications modules","Communication processor CP 1243-1"],
  ["6GK7243-7KX30-0XE0","CP 1243-7","Communications modules","Communication processor CP 1243-7 LTE EU"],
  ["6GK7243-7SX30-0XE0","CP 1243-7","Communications modules","Communication processor CP 1243-7 LTE US"],
  ["6GK7243-8RX30-0XE0","CP 1243-8","Communications modules","Communication processor CP 1243-8 IRC"],
  ["3RK7271-1AA30-0AA0","DCM 1271","Communications modules","DCM 1271 (AS-I data decoupler)"],
  ["6GK7277-1AA10-0AA0","CSM 1277","Communications modules","Compact Switch Module CSM 1277"],
  ["6AG1242-5DX30-2XE0","CM 1242-5","Communications modules","SIPLUS S7-1200 CM 1242-5"],
  ["6AG1243-5DX30-2XE0","CM 1243-5","Communications modules","SIPLUS S7-1200 CM 1243-5"],
  ["6AG2242-5DX30-1XE0","CM 1242-5","Communications modules","SIPLUS S7-1200 CM 1242-5 RAIL"],
  ["6AG2243-5DX30-1XE0","CM 1243-5","Communications modules","SIPLUS S7-1200 CM 1243-5 RAIL"],
  ["6AG1241-1AH32-4XB0","CM 1241","Communications modules","SIPLUS S7-1200 CM 1241 RS232"],
  ["6AG1241-1CH32-4XB0","CM 1241","Communications modules","SIPLUS S7-1200 CM 1241 RS422/485"],
  ["6AG1277-1AA10-4AA0","CSM 1277","Communications modules","SIPLUS NET CSM 1277"],
  ["6AG1278-4BD32-4XB0","SM 1278","Communications modules","SIPLUS S7-1200 SM 1278 IO-Link Master"],
  ["6AG2241-1AH32-1XB0","CM 1241","Communications modules","SIPLUS S7-1200 CM1241 RS232 RAIL"],
  ["6AG2241-1CH32-1XB0","CM 1241","Communications modules","SIPLUS S7-1200 CM1241 RS422/485 RAIL"],
  ["6AG1243-2AA30-7XB0","CM 1243-2","Communications modules","SIPLUS S7-1200 CM 1243-2"],
  ["6AG1241-1AH32-2XB0","CM 1241","Communications modules","SIPLUS S7-1200 CM1241 RS232"],
  ["6AG1241-1CH32-2XB0","CM 1241","Communications modules","SIPLUS S7-1200 CM 1241 RS422/485"],
  ["6AG1243-1BX30-2AX0","CP 1243-1","Communications modules","SIPLUS S7-1200 CP 1243-1"],
  ["6AG1277-1AA10-2AA0","CSM 1277","Communications modules","SIPLUS NET CSM 1277"],
  ["6AG1278-4BD32-2XB0","SM 1278","Communications modules","SIPLUS S7-1200 SM 1278 IO-Link Master"],
  ["6AG2243-1BX30-1XE0","CP 1243-1","Communications modules","SIPLUS S7-1200 CP 1243-1 T1 RAIL"],
  ["7MH4960-2AA01","SIWAREX WP231","Technology modules","SIWAREX WP231 Weighing module"],
  ["7MH4960-4AA01","SIWAREX WP241","Technology modules","SIWAREX WP241 Weighing module"],
  ["7MH4960-6AA01","SIWAREX WP251","Technology modules","SIWAREX WP251 Weighing module"],
  ["6AT8007-1AA10-0AA0","SM 1281","Technology modules","SM1281 Condition Monitoring"],
  ["6AG1332-1SH71-4AA0","PM 1207","Power supplies","SIPLUS POWER MODULE PM1207"],
  ["6AG1332-1SH71-7AA0","PM 1207","Power supplies","SIPLUS POWER MODULE PM1207"],
  ["6ES7954-8LC04-0AA0","SIMATIC S7 memory card","Accessories","SIMATIC S7 memory card, 4 MB"],
  ["6ES7954-8LE04-0AA0","SIMATIC S7 memory card","Accessories","SIMATIC S7 Memory Card, 12 MB"],
  ["6ES7954-8LF04-0AA0","SIMATIC S7 memory card","Accessories","SIMATIC S7 Memory Card, 24 MB"],
  ["6ES7954-8LL04-0AA0","SIMATIC S7 memory card","Accessories","SIMATIC S7 Memory Card, 256 MB"],
  ["6ES7954-8LP04-0AA0","SIMATIC S7 memory card","Accessories","SIMATIC S7 Memory Card, 2 GB"],
  ["6ES7954-8LT04-0AA0","SIMATIC S7 memory card","Accessories","SIMATIC S7 Memory Card, 32 GB"],
];
const siemensOverviewProducts = siemensOverviewRows.map(([identifier,family,category,officialDescription,catalogSignalGroup])=>({
  manufacturer:"Siemens",identifier,family,category,
  attributes:{officialDescription, ...(catalogSignalGroup ? { catalogSignalGroup } : {}) },
  source:{url:siemensCatalog,title:"Siemens product overview for SIMATIC S7-1200 (export 2025-10-02)",retrievedOn:"2026-11-01"},
  simulation:{status:"reference-only",model:null,limitations:"The Siemens export provides this product name and order code only; this application does not simulate or verify its terminal layout, electrical ratings, environmental grade, compatibility, or behavior."},
}));

const siemens1500Rows = [
  ["6ES7511-1AK02-0AB0","PLC controllers","CPU 1511-1PN, 150KB Program, 1MB Data"],
  ["6ES7511-1FK02-0AB0","PLC controllers","CPU 1511F-1PN, 225KB prog, 1MB data"],
  ["6ES7513-1AL02-0AB0","PLC controllers","CPU 1513-1 PN, 300KB Prog., 1,5MB Data"],
  ["6ES7513-1FL02-0AB0","PLC controllers","CPU 1513F-1 PN, 450KB Prog., 1,5MB data"],
  ["6ES7515-2AM02-0AB0","PLC controllers","CPU 1515-2 PN, 500KB Prog., 3MB Data"],
  ["6ES7515-2FM02-0AB0","PLC controllers","CPU 1515F-2 PN, 750KB Prog.,3MB Data"],
  ["6ES7516-3AN02-0AB0","PLC controllers","CPU 1516-3 PN/DP, 1MB Prog., 5MB Data"],
  ["6ES7516-3FN02-0AB0","PLC controllers","CPU 1516F-3 PN/DP, 1,5MB Prog, 5MB Data"],
  ["6ES7517-3AP00-0AB0","PLC controllers","CPU 1517-3 PN/DP, 2MB Prog./8MB Data"],
  ["6ES7517-3FP00-0AB0","PLC controllers","CPU 1517F-3 PN/DP, 3MB Prog., 8MB Data"],
  ["6ES7518-4AP00-0AB0","PLC controllers","CPU 1518-4 PN/DP, 6 MB Prog., 60MB Data"],
  ["6ES7518-4FP00-0AB0","PLC controllers","CPU 1518F-4 PN/DP, 9 MB Prog, 60MB Data"],
  ["6ES7521-1BH10-0AA0","Digital I/O modules","S7-1500, DI 16x24VDC BA", "input"],
  ["6ES7521-1BH50-0AA0","Digital I/O modules","S7-1500, DI 16x24VDC SRC BA", "input"],
  ["6ES7521-7BH00-0AB0","Digital I/O modules","S7-1500, DI 16X24VDC HS", "input"],
  ["6ES7521-1BH00-0AB0","Digital I/O modules","S7-1500, DI 16x24VDC HF", "input"],
  ["6ES7521-7TH00-0AB0","Digital I/O modules","S7-1500, DI 16XNAMUR HF", "input"],
  ["6ES7521-1FH00-0AA0","Digital I/O modules","S7-1500, DI 16x230VAC BA", "input"],
  ["6ES7521-7EH00-0AB0","Digital I/O modules","S7-1500, DI 16 x 24...125V UC HF", "input"],
  ["6ES7521-1BL10-0AA0","Digital I/O modules","S7-1500, DI 32x24VDC BA", "input"],
  ["6ES7521-1BL00-0AB0","Digital I/O modules","S7-1500, DI 32x24VDC HF", "input"],
  ["6ES7521-1BP00-0AA0","Digital I/O modules","S7-1500, DI 64x24VDC SNK/SRC BA", "input"],
  ["6ES7522-1BF00-0AB0","Digital I/O modules","S7-1500, DQ 8x24VDC/2A HF", "output"],
  ["6ES7522-5FF00-0AB0","Digital I/O modules","S7-1500, DQ 8x230VAC/2A ST (Triac)", "output"],
  ["6ES7522-5HF00-0AB0","Digital I/O modules","S7-1500, DQ 8x230VAC/5A ST (Relay)", "output"],
  ["6ES7522-1BH10-0AA0","Digital I/O modules","S7-1500, DQ 16x24VDC/0.5A BA", "output"],
  ["6ES7522-1BH01-0AB0","Digital I/O modules","S7-1500, DQ 16x24V DC/0.5A HF", "output"],
  ["6ES7522-5FH00-0AB0","Digital I/O modules","S7-1500, DQ 16x230VAC/1A ST (Triac)", "output"],
  ["6ES7522-5HH00-0AB0","Digital I/O modules","S7-1500, DQ 16x230VAC/2A ST (Relay)", "output"],
  ["6ES7522-5EH00-0AB0","Digital I/O modules","S7-1500, DQ 16x24...48VUC/125VDC/0.5A ST", "output"],
  ["6ES7522-1BL10-0AA0","Digital I/O modules","S7-1500, DQ 32x24VDC/0.5A BA", "output"],
  ["6ES7522-1BL01-0AB0","Digital I/O modules","S7-1500, DQ 32x24VDC/0.5A HF", "output"],
  ["6ES7523-1BL00-0AA0","Digital I/O modules","S7-1500, DI 16x24VDC/DQ 16x24VDC/0.5A BA", "mixed input/output"],
  ["6ES7523-1BP50-0AA0","Digital I/O modules","S7-1500, DI 32x24VDC/DQ 32x24VDC/0.3A BA", "mixed input/output"],
  ["6ES7526-1BH00-0AB0","Digital I/O modules","ET 200MP, F-DI 16X24VDC", "input"],
  ["6ES7526-2BF00-0AB0","Digital I/O modules","ET 200MP, F-DQ 8x24VDC 2A PPM", "output"],
  ["6AG1526-1BH00-2AB0","Digital I/O modules","SIPLUS S7-1500 F-DI 16x24VDC", "input"],
  ["6AG1526-2BF00-2AB0","Digital I/O modules","SIPLUS S7-1500 F-DQ 8x24VDC/2A", "output"],
  ["6ES7531-7QD00-0AB0","Analog I/O modules","S7-1500, AI 4xU/I/RTD/TC ST"],
  ["6ES7531-7QF00-0AB0","Analog I/O modules","S7-1500, AI 8xU/I/R/RTD BA"],
  ["6ES7531-7KF00-0AB0","Analog I/O modules","S7-1500, AI 8xU/I/RTD/TC ST"],
  ["6ES7531-7NF10-0AB0","Analog I/O modules","S7-1500, AI 8xU/I HS"],
  ["6ES7531-7PF00-0AB0","Analog I/O modules","S7-1500, AI 8 X U/R/RTD/TC HF"],
  ["6ES7531-7NF00-0AB0","Analog I/O modules","S7-1500, AI 8xU/I HF"],
  ["6ES7531-7TF00-0AB0","Analog I/O modules","S7-1500, AI 8xHART HF"],
  ["6ES7531-7LH00-0AB0","Analog I/O modules","S7-1500, AI 16xU BA"],
  ["6ES7532-5NB00-0AB0","Analog I/O modules","S7-1500, AQ 2xU/I ST"],
  ["6ES7532-5HD00-0AB0","Analog I/O modules","S7-1500, AQ 4xU/I ST"],
  ["6ES7532-5ND00-0AB0","Analog I/O modules","S7-1500, AQ 4xU/I HF"],
  ["6ES7532-5HF00-0AB0","Analog I/O modules","S7-1500, AQ 8xU/I HS"],
  ["6ES7532-8TF00-0AB0","Analog I/O modules","S7-1500, AQ 8xHART HF"],
  ["6ES7534-7QE00-0AB0","Analog I/O modules","S7-1500, AI 4x U/I/RTD/TC/AQ 2x U/I ST"],
  ["6ES7540-1AD00-0AA0","Communications modules","S7-1500, CM PTP RS232 BA"],
  ["6ES7540-1AB00-0AA0","Communications modules","S7-1500, CM PTP RS422/485 BA"],
  ["6ES7541-1AD00-0AB0","Communications modules","S7-1500, CM PTP RS232 HF"],
  ["6ES7541-1AB00-0AB0","Communications modules","S7-1500, CM PTP RS422/485 HF"],
  ["6GK7542-5DX10-0XE0","Communications modules","S7-1500, CM 1542-5"],
  ["6GK7542-1AX10-0XE0","Communications modules","Communication module CM 1542-1"],
  ["6ES7547-1JF00-0AB0","Communications modules","S7-1500, CM 8xIO-Link"],
  ["6GK7543-1AX00-0XE0","Communications modules","S7-1500, CP 1543-1"],
  ["6ES7550-1AA01-0AB0","Technology modules","S7-1500, TM Count 2x24V"],
  ["6ES7551-1AB01-0AB0","Technology modules","S7-1500, TM PosInput 2"],
  ["6ES7552-1AA00-0AB0","Technology modules","S7-1500, TM Timer DIDQ 16x24V"],
  ["6ES7553-1AA00-0AB0","Technology modules","S7-1500, TM PTO4"],
  ["6ES7554-1AA00-0AB0","Technology modules","S7-1500, TM FAST"],
  ["6ES7556-1AA00-0AB0","Technology modules","S7-1500, TM NPU"],
  ["6ES7558-1AA00-0AB0","Technology modules","S7-1500, TM MFP"],
  ["7MH4980-1AA01","Technology modules","Weighing module TM SIWAREX WP521 ST"],
  ["7MH4980-2AA01","Technology modules","Weighing module TM SIWAREX WP522 ST"],
  ["6ES7505-0KA00-0AB0","Power supplies","S7-1500, PS 25W 24V DC"],
  ["6ES7505-0RA00-0AB0","Power supplies","S7-1500, PS 60W 24/48/60V DC"],
  ["6ES7505-0RB00-0AB0","Power supplies","S7-1500, PS 60W 24/48/60V DC HF"],
  ["6ES7507-0RA00-0AB0","Power supplies","S7-1500, PS 60W 120/230V AC/DC"],
  ["6EP1332-4BA00","Power supplies","SIMATIC PM1507/1AC/24VDC/3A"],
  ["6EP1333-4BA00","Power supplies","SIMATIC PM1507/1AC/24VDC/8A"],
].map(([identifier,category,officialDescription,catalogSignalGroup])=>({
  manufacturer:"Siemens",identifier,family:"SIMATIC S7-1500",category,attributes:{officialDescription, ...(catalogSignalGroup ? { catalogSignalGroup } : {}) },
  source:{url:siemens1500Catalog,title:"Siemens product overview for SIMATIC S7-1500 (export 2024-09-29)",retrievedOn:"2026-11-02",exportDate:"2024-09-29"},
  simulation:{status:"reference-only",model:null,limitations:"The Siemens export provides this product name and order code only; this application does not simulate or verify its terminal layout, electrical ratings, environmental grade, compatibility, or behavior."},
}));

const siemensEt200spCatalog = "https://mall.industry.siemens.com/tstcloud/Api/Catalog/ExportInformation?catalogItemId=ET200_SP&lang=en";
const siemensEt200spRows = [
  ["6ES7155-6AR01-0AN0","Interface modules","ET 200SP, IM 155-6 PN Basic"],
  ["6ES7155-6AU02-0BN0","Interface modules","ET 200SP, IM 155-6 PN ST"],
  ["6ES7155-6AU01-0BN0","Interface modules","ET 200SP, IM155-6PN ST"],
  ["6ES7155-6AA02-0BN0","Interface modules","ET 200SP, IM 155-6 PN ST incl. BA 2xRJ45"],
  ["6ES7155-6AA01-0BN0","Interface modules","ET 200SP, IM155-6PN ST incl. BA 2xRJ45"],
  ["6ES7155-6AU00-0DN0","Interface modules","ET 200SP, IM155-6PN HS"],
  ["6ES7155-6AU01-0CN0","Interface modules","ET 200SP, IM155-6PN/2 HF"],
  ["6ES7155-6AU30-0CN0","Interface modules","ET 200SP, IM155-6PN/3 HF"],
  ["6ES7155-6BA01-0CN0","Interface modules","ET 200SP, IM155-6DP HF incl. DP-Connector"],
  ["6ES7155-6MU01-0CN0","Interface modules","ET 200SP, IM 155-6 MF HF"],
  ["6ES7155-6AU00-0HM0","Interface modules","ET 200SP, IM 155-6 PN R1"],
  ["6ES7155-6AW02-0BN0","Interface modules","ET 200SP, IM 155-6 PN ST for BaseCarrier"],
  ["6AG1155-6AU01-2CN0","Interface modules","SIPLUS ET 200SP IM155-6PN HF"],
  ["6AG1155-6AU01-7BN0","Interface modules","SIPLUS ET 200SP IM155-6PN ST"],
  ["6AG1155-6AU00-7HM0","Interface modules","SIPLUS ET 200SP IM155-6PN R1"],
  ["6ES7510-1DK03-0AB0","PLC controllers","CPU 1510SP-1 PN, 200KB program, 1MB data"],
  ["6ES7510-1SK03-0AB0","PLC controllers","CPU 1510SP F-1 PN, 300KB program, 1MB data"],
  ["6ES7512-1DM03-0AB0","PLC controllers","CPU 1512SP-1 PN, 400KB program, 2MB data"],
  ["6ES7512-1SM03-0AB0","PLC controllers","CPU 1512SP F-1 PN, 600KB program, 2MB data"],
  ["6ES7514-2DN03-0AB0","PLC controllers","CPU 1514SP-2 PN, 600KB program, 3.5MB data"],
  ["6ES7514-2SN03-0AB0","PLC controllers","CPU 1514SP F-2 PN, 900KB program, 3.5MB data"],
  ["6ES7514-2VN03-0AB0","PLC controllers","CPU 1514SP T-2 PN, 900KB program, 3.5MB data"],
  ["6ES7514-2WN03-0AB0","PLC controllers","CPU 1514SP TF-2 PN, 900KB program, 3.5MB data"],
  ["6ES7131-6BF01-0AA0","Digital I/O modules","ET 200SP DI 8x 24V DC Basic, PU 1", "input"],
  ["6ES7131-6BF01-0BA0","Digital I/O modules","ET 200SP DI 8x 24V DC ST, PU 1", "input"],
  ["6ES7131-6BF00-0CA0","Digital I/O modules","ET 200SP DI 8x 24V DC HF, PU 1", "input"],
  ["6ES7131-6BF00-0DA0","Digital I/O modules","ET 200SP DI 8x24VDC High Speed", "input"],
  ["6ES7131-6BH01-0BA0","Digital I/O modules","ET 200SP DI 16x 24V DC ST, PU 1", "input"],
  ["6ES7131-6BH60-0AA0","Digital I/O modules","ET 200SP DI 16x24VDC SRC BA", "input"],
  ["6ES7131-6BF61-0AA0","Digital I/O modules","ET 200SP DI 8x 24V DC SRC BA", "input"],
  ["6ES7131-6CF00-0AU0","Digital I/O modules","ET 200SP DI 8x 24VAC..48VUC BA, PU 1", "input"],
  ["6ES7131-6FD01-0BB1","Digital I/O modules","ET 200SP DI 4x 120..230V AC ST", "input"],
  ["6ES7131-6TF00-0CA0","Digital I/O modules","ET 200SP DI 8xNAMUR HF", "input"],
  ["6ES7136-6BA00-0CA0","Digital I/O modules","ET 200SP electronic module F-DI 8x24VDC HF", "input"],
  ["6ES7136-6BA01-0CA0","Digital I/O modules","ET 200SP F-DI 8x24V DC HF", "input"],
  ["6ES7132-6BD21-0BA0","Digital I/O modules","ET 200SP DQ 4x24VDC/2A ST, PU 1", "output"],
  ["6ES7132-6BD21-0CA0","Digital I/O modules","ET 200SP DQ 4x24VDC/2A HF, PU 1", "output"],
  ["6ES7132-6BD20-0DA0","Digital I/O modules","ET 200SP DQ 4x24VDC/2A High Speed, PU 1", "output"],
  ["6ES7132-6BF01-0BA0","Digital I/O modules","ET 200SP DQ 8x24VDC/0.5A ST", "output"],
  ["6ES7132-6BF00-0CA0","Digital I/O modules","ET 200SP DQ 8x24VDC/0.5A HF", "output"],
  ["6ES7132-6BH00-0CA0","Digital I/O modules","ET 200SP DQ 16x24VDC/0.5A HF, PU 1", "output"],
  ["6ES7132-6BH60-0AA0","Digital I/O modules","ET 200SP DQ 16x24VDC/0.5A SINK BA, PU 1", "output"],
  ["6ES7132-6FD00-0BB1","Digital I/O modules","ET 200SP DQ 4x24..230VAC/2A ST", "output"],
  ["6ES7132-6FD00-0CU0","Digital I/O modules","ET 200SP DQ 4x24..230VAC/2A HF, PU 1", "output"],
  ["6ES7132-6GD51-0BA0","Digital I/O modules","ET 200SP relay output RQ CO 4x24VDC/2A ST", "output"],
  ["6ES7132-6HC50-0BU0","Digital I/O modules","ET 200SP relay output RQ CO 3x120VDC..230VAC/5A ST", "output"],
  ["6ES7132-6HD01-0BB1","Digital I/O modules","ET 200SP relay output RQ NO 4x120VDC..230VAC/5A", "output"],
  ["6ES7133-6BH00-0BA0","Digital I/O modules","ET 200SP DI8x + DQ8x 24V DC/0.5A ST", "mixed input/output"],
  ["6ES7134-6FB00-0BA1","Analog I/O modules","ET 200SP AI 2xU Standard, PU 1"],
  ["6ES7134-6FF00-0AA1","Analog I/O modules","ET 200SP AI 8xU Basic"],
  ["6ES7134-6GB00-0BA1","Analog I/O modules","ET 200SP AI 2xI 2-/4-Wire ST, PU 1"],
  ["6ES7134-6GD01-0BA1","Analog I/O modules","ET 200SP AI 4xI 2-/4-Wire ST, PU 1"],
  ["6ES7134-6GF00-0AA1","Analog I/O modules","ET 200SP AI 8xI 2-/4-Wire Basic"],
  ["6ES7134-6HB00-0CA1","Analog I/O modules","ET 200SP AI 2xU/I 2-, 4-Wire HF"],
  ["6ES7134-6HB00-0DA1","Analog I/O modules","ET 200SP AI 2xU/I 2-, 4-Wire HS"],
  ["6ES7134-6HD01-0BA1","Analog I/O modules","ET 200SP AI 4xU/I 2-Wire ST, PU 1"],
  ["6ES7134-6JD00-0DA1","Analog I/O modules","ET 200SP AI 4xTC HS"],
  ["6ES7134-6JD00-0CA1","Analog I/O modules","ET 200SP AI 4xRTD/TC 2-/3-/4-Wire HF"],
  ["6ES7134-6JF00-0CA1","Analog I/O modules","ET 200SP AI 8xRTD/TC 2-Wire HF"],
  ["6ES7134-6TD00-0CA1","Analog I/O modules","ET 200SP AI 4xI 2-Wire 4...20mA HART"],
  ["6ES7134-6PA01-0BU0","Analog I/O modules","ET 200SP AI Energy Meter CT ST"],
  ["6ES7134-6PA01-0CU0","Analog I/O modules","ET 200SP AI Energy Meter CT HF"],
  ["6ES7134-6PA21-0BU0","Analog I/O modules","ET 200SP AI Energy Meter RC ST"],
  ["6ES7134-6PA21-0CU0","Analog I/O modules","ET 200SP AI Energy Meter RC HF"],
  ["6ES7135-6FB00-0BA1","Analog I/O modules","ET 200SP AQ 2xU Standard, PU 1"],
  ["6ES7135-6GB00-0BA1","Analog I/O modules","ET 200SP AQ 2xI Standard, PU 1"],
  ["6ES7135-6HB00-0CA1","Analog I/O modules","ET 200SP AQ 2xU/I High Feature"],
  ["6ES7135-6HB00-0DA1","Analog I/O modules","ET 200SP AQ 2xU/I High Speed"],
  ["6ES7135-6HD00-0BA1","Analog I/O modules","ET 200SP AQ 4xU/I ST"],
  ["6ES7135-6TD00-0CA0","Analog I/O modules","ET 200SP AQ 4xI HART HF"],
  ["6ES7136-6AA00-0CA1","Analog I/O modules","ET 200SP F-AI 4xI 0(4)..20mA HF"],
  ["6ES7136-6AB00-0CA1","Analog I/O modules","ET 200SP F-AI 4xU 0..10V HF"],
  ["6ES7136-6PA00-0BC0","Power modules","ET 200SP F-PM-E PPM, 24V DC"],
  ["6ES7138-6BA01-0BA0","Technology modules","ET 200SP TM Posinput 1"],
  ["6ES7138-6CG00-0BA0","Technology modules","ET 200SP TM Timer DIDQ 10x24V"],
  ["6ES7138-6AA01-0BA0","Technology modules","ET 200SP TM Count 1x24V"],
  ["6ES7138-6DB00-0BB1","Technology modules","ET 200SP TM Pulse 2x24V"],
  ["6ES7138-6EB00-0BA0","Technology modules","ET 200SP TM PTO 2x24V"],
  ["6FE1242-6TM10-0BB1","Technology modules","SIMATIC ET 200SP TM ECC 2xPWM ST"],
  ["6FE1242-6TM20-0BB1","Technology modules","SIMATIC ET 200SP TM ECC PL ST"],
  ["6GK7542-6VX00-0XE0","Communications modules","Communication processor CP 1542SP-1 IRC"],
  ["6GK7542-6UX00-0XE0","Communications modules","Communication processor CP 1542SP-1"],
  ["6GK7543-6WX00-0XE0","Communications modules","Communication processor CP 1543SP-1"],
  ["6ES7545-5DA00-0AB0","Communications modules","ET 200SP CM DP for ET 200SP CPU"],
  ["3RK7137-6SA00-0BC1","Communications modules","CM AS-I MASTER ST ET 200SP (AS-I V3.0)"],
  ["3RK7136-6SC00-0BC1","Communications modules","F-CM AS-I SAFETY ST ET 200SP"],
  ["6ES7137-6CA00-0BU0","Communications modules","ET 200SP CM 1x DALI"],
  ["6ES7137-6AA01-0BA0","Communications modules","ET 200SP CM PTP, PU 1"],
  ["6ES7137-6EA00-0BA0","Communications modules","ET 200SP CM CAN"],
  ["6ES7137-6BD00-0BA0","Communications modules","ET 200SP CM 4x IO-Link ST"],
  ["6ES7193-6TP00-0TN0","Terminal and mounting accessories","ET 200SP PotDis-TB n.c. G, PU 1"],
  ["6ES7193-6TP00-0TP0","Terminal and mounting accessories","ET 200SP PotDis-TB BR W, PU 1"],
  ["6ES7193-6TP00-0TP1","Terminal and mounting accessories","ET 200SP PotDis-TB P1 R, PU 1"],
  ["6ES7193-6TP00-0TP2","Terminal and mounting accessories","ET 200SP PotDis-TB P2 B, PU 1"],
  ["6EP7133-6AB00-0BN0","Power supplies","SIMATIC ET 200SP PS 1AC/24VDC/5A"],
  ["6EP7133-6AE00-0BN0","Power supplies","SIMATIC ET 200SP PS 1AC/24VDC/10A"],
];
const siemensKnownIdentifiers = new Set([
  ...siemensCpus,...siemensModules,...siemensPowerSupplies,...siemensOverviewProducts,...siemens1500Rows,
].map((item)=>`${item.manufacturer}|${item.identifier}`));
const siemensEt200spProducts = siemensEt200spRows
  .map(([identifier,category,officialDescription,catalogSignalGroup])=>({
    manufacturer:"Siemens",identifier,family:"SIMATIC ET 200SP",category,attributes:{officialDescription, ...(catalogSignalGroup ? { catalogSignalGroup } : {}) },
    source:{url:siemensEt200spCatalog,title:"Siemens product overview for SIMATIC ET 200SP (export 2025-10-14)",retrievedOn:"2026-11-02",exportDate:"2025-10-14"},
    simulation:{status:"reference-only",model:null,limitations:"The Siemens export provides this product name and order code only; this application does not simulate or verify its terminal layout, electrical ratings, environmental grade, compatibility, or behavior."},
  }))
  .filter((item)=>{
    const key=`${item.manufacturer}|${item.identifier}`;
    if(siemensKnownIdentifiers.has(key))return false;
    siemensKnownIdentifiers.add(key);
    return true;
  });
const siemensLogo8Catalog = "https://mall.industry.siemens.com/tstcloud/Api/Catalog/ExportInformation?catalogItemId=LOGO8&lang=en";
const siemensLogo8Rows = [
  ["6ED1052-1MD08-0BA2","PLC controllers","LOGO! 12/24RCE, 8DI (4AI)/4DO, 400 Blocks"],
  ["6ED1052-2MD08-0BA2","PLC controllers","LOGO! 12/24RCEO, 8DI (4AI)/4DO, 400 Blocks"],
  ["6ED1052-1FB08-0BA2","PLC controllers","LOGO! 230RCE, 8DI/4DO, 400 Blocks"],
  ["6ED1052-2FB08-0BA2","PLC controllers","LOGO! 230RCEO, 8DI/4DO, 400 Blocks"],
  ["6ED1052-1HB08-0BA2","PLC controllers","LOGO! 24RCE, 8DI/4DO, 400 Blocks"],
  ["6ED1052-2HB08-0BA2","PLC controllers","LOGO! 24RCEO, 8DI/4DO, 400 Blocks"],
  ["6ED1052-1CC08-0BA2","PLC controllers","LOGO! 24CE, 8DI (4AI)/4DO, 400 Blocks"],
  ["6ED1052-2CC08-0BA2","PLC controllers","LOGO! 24CEo, 8DI (4AI)/4DO, 400 Blocks"],
  ["6AG1052-1MD08-7BA1","PLC controllers","SIPLUS LOGO! 12/24RCE"],
  ["6AG1052-2MD08-7BA1","PLC controllers","SIPLUS LOGO! 12/24RCEO"],
  ["6AG1052-1FB08-7BA1","PLC controllers","SIPLUS LOGO! 230RCE"],
  ["6AG1052-2FB08-7BA1","PLC controllers","SIPLUS LOGO! 230RCEO"],
  ["6AG1052-1CC08-7BA1","PLC controllers","SIPLUS LOGO! 24CE"],
  ["6AG1052-2CC08-7BA1","PLC controllers","SIPLUS LOGO! 24CEO"],
  ["6AG1052-1HB08-7BA1","PLC controllers","SIPLUS LOGO! 24RCE"],
  ["6AG1052-2HB08-7BA1","PLC controllers","SIPLUS LOGO! 24RCEO (AC)"],
  ["6ED1055-1CB00-0BA2","Digital I/O modules","LOGO! DM8 24 expansion module, 4DI/4DO", "mixed input/output"],
  ["6ED1055-1CB10-0BA2","Digital I/O modules","LOGO! DM16 24 expansion module, 8DI/8DO", "mixed input/output"],
  ["6ED1055-1FB00-0BA2","Digital I/O modules","LOGO! DM8 230R expansion module, 4DI/4DO", "mixed input/output"],
  ["6ED1055-1FB10-0BA2","Digital I/O modules","LOGO! DM16 230R expansion module, 8DI/8DO", "mixed input/output"],
  ["6ED1055-1HB00-0BA2","Digital I/O modules","LOGO! DM8 24R expansion module, 4DI/4DO", "mixed input/output"],
  ["6ED1055-1MB00-0BA2","Digital I/O modules","LOGO! DM8 12/24R expansion module, 4DI/DO", "mixed input/output"],
  ["6ED1055-1NB10-0BA2","Digital I/O modules","LOGO! DM16 24R expansion module, 8DI/8DO", "mixed input/output"],
  ["6AG1055-1CB00-7BA2","Digital I/O modules","SIPLUS LOGO! DM8 24 V8", "mixed input/output"],
  ["6AG1055-1FB00-7BA2","Digital I/O modules","SIPLUS LOGO! DM8 230R V8", "mixed input/output"],
  ["6AG1055-1HB00-7BA2","Digital I/O modules","SIPLUS LOGO! DM8 24R V8", "mixed input/output"],
  ["6AG1055-1MB00-7BA2","Digital I/O modules","SIPLUS LOGO! DM8 12/24R V8", "mixed input/output"],
  ["6AG1055-1NB10-7BA2","Digital I/O modules","SIPLUS LOGO! DM16 24R V8", "mixed input/output"],
  ["6ED1055-1MA00-0BA2","Analog I/O modules","LOGO! AM2 expansion module, 12/24V, 2AI"],
  ["6ED1055-1MD00-0BA2","Analog I/O modules","LOGO! AM2 RTD, 2AI, -50..+200°C"],
  ["6ED1055-1MM00-0BA2","Analog I/O modules","LOGO! AM2 AQ, 2AQ, 0-10V, 0/4-20mA"],
  ["6AG1055-1MA00-7BA2","Analog I/O modules","SIPLUS LOGO! AM2 V8"],
  ["6AG1055-1MD00-7BA2","Analog I/O modules","SIPLUS LOGO! AM2 RTD"],
  ["6AG1055-1MM00-7BA2","Analog I/O modules","SIPLUS LOGO! AM2 AQ V8"],
  ["6GK7177-1MA20-0AA0","Communications modules","LOGO! CSM12/24"],
  ["6GK7142-7BX00-0AX0","Communications modules","Communication module LOGO! CMR2020"],
  ["6GK7142-7EX00-0AX0","Communications modules","Communication module LOGO! CMR2040"],
  ["6BK1700-0BA20-0AA0","Communications modules","LOGO! CMK2000"],
  ["6ED1055-5MC08-0BA2","Communications modules","LOGO! CIM"],
  ["6ED1055-4MH08-0BA1","HMI devices","LOGO! TD text display, 6 lines"],
  ["6EP3320-6SB00-0AY0","Power supplies","LOGO!Power 1AC/12VDC/0.9A"],
  ["6EP3321-6SB00-0AY0","Power supplies","LOGO!Power 1AC/12VDC/1.9A"],
  ["6EP3322-6SB00-0AY0","Power supplies","LOGO!Power 1AC/12VDC/4.5A"],
  ["6EP3330-6SB00-0AY0","Power supplies","LOGO!Power 1AC/24VDC/0.6A"],
  ["6EP3331-6SB00-0AY0","Power supplies","LOGO!Power 1AC/24VDC/1.3A"],
  ["6EP3332-6SB00-0AY0","Power supplies","LOGO!Power 1AC/24VDC/2.5A"],
  ["6EP3333-6SB00-0AY0","Power supplies","LOGO!Power 1AC/24VDC/4A"],
  ["6EP3333-6SC00-0AY0","Power supplies","LOGO!Power 1AC/24VDC/4A/EX"],
  ["6AG1331-6SB00-7AY0","Power supplies","SIPLUS LOGO!Power 24V 1.3A"],
  ["6AG1333-6SB00-7AY0","Power supplies","SIPLUS LOGO!Power 24V 4A"],
  ["6ED1058-0BA08-0YA1","Programming software","LOGO! Soft Comfort V8"],
  ["6AG1057-1AA00-0AA2","Mounting accessories","LOGO! 8 TE M button mounting kit"],
  ["6AG1057-1AA00-0AA3","Mounting accessories","LOGO! 4 TE button mounting kit"],
  ["6ED1057-1DA00-0BA0","Mounting accessories","LOGO! TD mounting accessories"],
  ["6EP4683-6LB00-0AY0","Power modules","LOGO! ICL230/1AC100-240V/5A"],
  ["6ED1057-3BA01-0AA8","Starter kits","LOGO! Starter Kit 12/24RCE V8.3"],
  ["6ED1057-3BA03-0AA8","Starter kits","LOGO! Starter Kit 230RCE V8.3"],
  ["6ED1057-3BA11-0AA8","Starter kits","LOGO! TD Starter Kit 12/24 V8.3"],
];
const siemensEt200spExpansionRows = [
  ["6ES7193-6BP00-0BA0","Base units","ET 200SP BaseUnit Type A0, BU15-P16+A0+2B"],
  ["6ES7193-6BP00-0DA0","Base units","ET 200SP BaseUnit Type A0, BU15-P16+A0+2D"],
  ["6ES7193-6BP20-0BA0","Base units","ET 200SP BaseUnit Type A0, BU15-P16+A10+2B"],
  ["6ES7193-6BP20-0DA0","Base units","ET 200SP BaseUnit Type A0, BU15-P16+A10+2D"],
  ["6ES7193-6BP00-0BA1","Base units","ET 200SP BaseUnit Type A1, BU15-P16+A0+2B/T"],
  ["6ES7193-6BP00-0DA1","Base units","ET 200SP BaseUnit Type A1, BU15-P16+A0+2D/T"],
  ["6ES7193-6BP40-0BA1","Base units","ET 200SP BaseUnit Type A1, BU15-P16+A0+12B/T"],
  ["6ES7193-6BP40-0DA1","Base units","ET 200SP BaseUnit Type A1, BU15-P16+A0+12D/T"],
  ["6ES7193-6BP20-0BB0","Base units","ET 200SP BaseUnit Type B0, BU20-P12+A4+0B"],
  ["6ES7193-6BP20-0BB1","Base units","ET 200SP BaseUnit Type B1, BU20-P12+A0+4B, PU 1"],
  ["6ES7193-6BP20-0DC0","Base units","ET 200SP BaseUnit Type C0, BU20-P6+A2+4D"],
  ["6ES7193-6BP20-0BC1","Base units","ET 200SP BaseUnit Type C1, BU20-P6+A2+4B"],
  ["6ES7193-6BP00-0BD0","Base units","ET 200SP BaseUnit Type D0, BU20-P12+A0+0B"],
  ["6ES7193-6BP20-0BF0","Base units","ET 200SP BaseUnit Type F0, BU20-P8+A4+0B"],
  ["6ES7193-6BN00-0NE0","Base units","ET 200SP BaseUnit BU-Send"],
  ["3RK1908-0AP00-0AP0","Base units","ET 200SP BU with infeed 24V and 500V"],
  ["3RK1908-0AP00-0BP0","Base units","ET 200SP BU with infeed 24V"],
  ["3RK1908-0AP00-0CP0","Base units","ET 200SP BU with infeed 500V"],
  ["3RK1908-0AP00-0DP0","Base units","ET 200SP BU without infeed"],
  ["3RK1908-0AP00-0GP0","Base units","ET 200SP BU F-DI-infeed and 500V"],
  ["3RK1908-0AP00-0HP0","Base units","ET 200SP BU F-DI-forwarding infeed 500V"],
  ["3RK1908-0AP00-0JP0","Base units","ET 200SP BU F-DI-forwarding"],
  ["3RK1908-0AP00-0KP0","Base units","ET 200SP BU F-DI-infeed"],
  ["6ES7193-6UP00-0BP1","Base units","ET 200SP PotDis-BU type P1, dark-colored, PU 1"],
  ["6ES7193-6UP00-0BP2","Base units","ET 200SP PotDis-BU type P2, dark-colored, PU 1"],
  ["6ES7193-6UP00-0DP1","Base units","ET 200SP PotDis-BU type P1, light-colored, PU 1"],
  ["6ES7193-6UP00-0DP2","Base units","ET 200SP PotDis-BU type P2, light-colored, PU 1"],
  ["6AG1193-6BP20-2BF0","Base units","SIPLUS ET 200SP BU20-P8+A4+0B"],
  ["6AG1193-6BP20-7DC0","Base units","SIPLUS ET 200SP BU20-P6+A2+4D"],
  ["6AG1193-6BP00-7BA0","Base units","SIPLUS ET 200SP BU15-P16+A0+2B"],
  ["6AG1193-6BP00-7BA1","Base units","SIPLUS ET 200SP BU15-P16+A0+2B/T"],
  ["6AG1193-6BP00-7BD0","Base units","SIPLUS ET 200SP BU20-P12+A0+0B"],
  ["6AG1193-6BP00-7DA0","Base units","SIPLUS ET 200SP BU15-P16+A0+2D"],
  ["6AG1193-6BP00-7DA1","Base units","SIPLUS ET 200SP BU15-P16+A0+2D/T"],
  ["6AG1193-6BP20-7BA0","Base units","SIPLUS ET 200SP BU15-P16+A10+2B"],
  ["6AG1193-6BP20-7BB0","Base units","SIPLUS ET 200SP BU20-P12+A4+0B"],
  ["6AG1193-6BP20-7BB1","Base units","SIPLUS ET 200SP BU20-P12+A0+4B Type B1"],
  ["6AG1193-6BP20-7DA0","Base units","SIPLUS ET 200SP BU15-P16+A10+2D"],
  ["6AG1193-6BP40-7BA1","Base units","SIPLUS ET 200SP BU15-P16+A0+12B/T"],
  ["6AG1193-6BP40-7DA1","Base units","SIPLUS ET 200SP BU15-P16+A0+12D/T"],
  ["6AG2193-6BP00-4BA0","Base units","SIPLUS ET 200SP BU15-P16+A0+2B TX RAIL"],
  ["6AG2193-6BP00-4BD0","Base units","SIPLUS ET 200SP BU20-P12+A0+0B TX RAIL"],
  ["6AG2193-6BP00-4DA0","Base units","SIPLUS ET 200SP BU15-P16+A0+2D TX RAIL"],
  ["6AG2193-6BP00-4DA1","Base units","SIPLUS ET 200SP BU15-P16+A0+2D/T TX RAIL"],
  ["6AG2193-6BP20-4BA0","Base units","SIPLUS ET 200SP BU15-P16+A10+2B TX RAIL"],
  ["6AG2193-6BP20-4BB1","Base units","SIPLUS ET 200SP BU20-P12+A0+4B TX RAIL"],
  ["6AG2193-6BP20-4BF0","Base units","SIPLUS ET 200SP BU20-P8+A4+0B TX RAIL"],
  ["6AG2193-6BP20-4DA0","Base units","SIPLUS ET 200SP BU15-P16+A10+2D TX RAIL"],
  ["6AG2193-6BP20-4DC0","Base units","SIPLUS ET 200SP BU20-P6+A2+4D TX RAIL"],
  ["6ES7193-6AR00-0AA0","Communications modules","ET 200SP Busadapter BA 2xRJ45"],
  ["6ES7193-6AF00-0AA0","Communications modules","ET 200SP Busadapter BA 2xFC"],
  ["6ES7193-6AP00-0AA0","Communications modules","ET 200SP Busadapter BA 2xSCRJ"],
  ["6ES7193-6AP20-0AA0","Communications modules","ET 200SP Busadapter BA SCRJ/RJ45"],
  ["6ES7193-6AP40-0AA0","Communications modules","ET 200SP Busadapter BA SCRJ/FC"],
  ["6ES7193-6AM00-0AA0","Communications modules","SIMATIC Busadapter BA 2xM12"],
  ["6ES7193-6AG00-0AA0","Communications modules","SIMATIC Busadapter BA 2xLC"],
  ["6ES7193-6AG20-0AA0","Communications modules","SIMATIC Busadapter BA LC/RJ45"],
  ["6ES7193-6AG40-0AA0","Communications modules","SIMATIC Busadapter BA LC/FC"],
  ["6ES7193-6AG50-0AA0","Communications modules","SIMATIC Busadapter BA 2xLC-LD"],
  ["6ES7193-6AG60-0AA0","Communications modules","SIMATIC Busadapter BA LC-LD/RJ45"],
  ["6ES7193-6AG70-0AA0","Communications modules","SIMATIC Busadapter BA LC-LD/M12"],
  ["6AG1193-6AG00-2AA0","Communications modules","SIPLUS ET 200SP Busadapter BA 2xLC"],
  ["6AG1193-6AG20-2AA0","Communications modules","SIPLUS ET 200SP Busadapter BA LC/RJ45"],
  ["6AG1193-6AP00-2AA0","Communications modules","SIPLUS ET 200SP Busadapter BA 2xSCRJ PN"],
  ["6AG1193-6AF00-7AA0","Communications modules","SIPLUS ET 200SP Busadapter BA 2xFC PN"],
  ["6AG1193-6AM00-7AA0","Communications modules","SIPLUS ET 200SP Busadapter BA 2xM12"],
  ["6AG1193-6AR00-7AA0","Communications modules","SIPLUS ET 200SP Busadapter BA 2xRJ45"],
  ["6AG2193-6AF00-4AA0","Communications modules","SIPLUS ET 200SP Busadapter BA 2xFC TX RAIL"],
  ["6AG2193-6AM00-4AA0","Communications modules","SIPLUS ET 200SP Busadapter BA 2xM12 RAIL"],
  ["6AG2193-6AR00-4AA0","Communications modules","SIPLUS ET 200SP Busadapter BA 2xRJ45 TX RAIL"],
];
const siemensEt200spExpansionProducts = siemensEt200spExpansionRows
  .map(([identifier,category,officialDescription])=>({
    manufacturer:"Siemens",identifier,family:"SIMATIC ET 200SP",category,attributes:{officialDescription},
    source:{url:siemensEt200spCatalog,title:"Siemens product overview for SIMATIC ET 200SP expansion hardware (export 2025-10-14)",retrievedOn:"2026-11-02",exportDate:"2025-10-14"},
    simulation:{status:"reference-only",model:null,limitations:"The Siemens export provides this product name and order code only; this application does not simulate or verify its terminal layout, electrical ratings, environmental grade, compatibility, or behavior."},
  }))
  .filter((item)=>{
    const key=`${item.manufacturer}|${item.identifier}`;
    if(siemensKnownIdentifiers.has(key))return false;
    siemensKnownIdentifiers.add(key);
    return true;
  });
const siemensLogo8Known = new Set([...siemensKnownIdentifiers,...siemensEt200spProducts,...siemensEt200spExpansionProducts].map((item)=>`${item.manufacturer}|${item.identifier}`));
const siemensLogo8Products = siemensLogo8Rows
  .map(([identifier,category,officialDescription,catalogSignalGroup])=>({
    manufacturer:"Siemens",identifier,family:"LOGO! 8",category,attributes:{officialDescription, ...(catalogSignalGroup ? { catalogSignalGroup } : {}) },
    source:{url:siemensLogo8Catalog,title:"Siemens product overview for LOGO! 8 (export 2025-10-08)",retrievedOn:"2026-11-02",exportDate:"2025-10-08"},
    simulation:{status:"reference-only",model:null,limitations:"The Siemens export provides this product name and order code only; this application does not simulate or verify its terminal layout, electrical ratings, environmental grade, compatibility, or behavior."},
  }))
  .filter((item)=>{
    const key=`${item.manufacturer}|${item.identifier}`;
    if(siemensLogo8Known.has(key))return false;
    siemensLogo8Known.add(key);
    return true;
  });

const siemensEt200alSource = {
  url: "https://mall.industry.siemens.com/tst/Api/Catalog/ExportInformation?catalogItemId=ET200_AL&lang=en",
  title: "Siemens SIMATIC ET 200AL product overview", retrievedOn: "2026-11-24", exportDate: "2025-10-10",
};

const siemensEt200alProducts = [
  ["6ES7157-1AB00-0AB0", "Communications modules", "IM 157-1 interface for PROFINET"],
  ["6ES7157-1AA00-0AB0", "Communications modules", "IM 157-1 interface for PROFIBUS DP"],
  ["6ES7157-1MA00-0AB0", "Communications modules", "IM 157-1 MultiFieldbus interface"],
  ["6ES7141-5AF00-0BA0", "Digital I/O modules", "8 digital inputs across four M12 ports", "input"],
  ["6ES7141-5AH00-0BA0", "Digital I/O modules", "16 digital inputs across eight M12 ports", "input"],
  ["6ES7141-5BF00-0BA0", "Digital I/O modules", "8 digital inputs across eight M8 ports", "input"],
  ["6ES7142-5AF00-0BA0", "Digital I/O modules", "8 digital outputs across eight M12 ports", "output"],
  ["6ES7143-5AF00-0BA0", "Digital I/O modules", "4 configurable digital channels and 4 outputs across four M12 ports", "mixed input/output"],
  ["6ES7143-5BF00-0BA0", "Digital I/O modules", "4 configurable digital channels and 4 outputs across eight M8 ports", "mixed input/output"],
  ["6ES7143-5BF50-0BA0", "Digital I/O modules", "8 configurable digital channels across eight M8 ports", "mixed input/output"],
  ["6ES7143-5AH00-0BA0", "Digital I/O modules", "16 configurable digital channels across eight M12 ports", "mixed input/output"],
  ["6ES7146-5FF00-0BA0", "Digital I/O modules", "4 fail-safe digital inputs and 2 fail-safe digital outputs across four M12 ports", "mixed input/output"],
  ["6ES7144-5KD00-0BA0", "Analog I/O modules", "Four analog inputs for voltage, current or resistance temperature sensors"],
  ["6ES7144-5KD50-0BA0", "Analog I/O modules", "Four analog inputs for resistance temperature sensors or thermocouples"],
  ["6ES7145-5ND00-0BA0", "Analog I/O modules", "Four analog outputs for voltage or current"],
  ["6ES7147-5JD00-0BA0", "Communications modules", "IO-Link master with four M12 ports"],
  ["6ES7147-5JD01-0BA0", "Communications modules", "IO-Link master with four M12 ports"],
  ["6ES7147-5JJ00-0BA0", "Communications modules", "IO-Link master with eight M12 ports"],
  ["6ES7141-5BF00-0BL0", "Digital I/O modules", "IO-Link device with 8 digital inputs and M8 ports", "input"],
  ["6ES7141-5AH00-0BL0", "Digital I/O modules", "IO-Link device with 16 digital inputs and M12 ports", "input"],
  ["6ES7142-5AF00-0BL0", "Digital I/O modules", "IO-Link device with 8 digital outputs and M12 ports", "output"],
  ["6ES7143-5BF00-0BL0", "Digital I/O modules", "IO-Link device with 4 configurable digital channels and 4 outputs", "mixed input/output"],
  ["6ES7143-5AH00-0BL0", "Digital I/O modules", "IO-Link device with 16 configurable digital channels", "mixed input/output"],
].map(([identifier, category, description, catalogSignalGroup]) => ({
  manufacturer: "Siemens", identifier, category, family: "SIMATIC ET 200AL", attributes: { description, ...(catalogSignalGroup ? { catalogSignalGroup } : {}) },
  source: siemensEt200alSource,
  simulation: { status: "reference-only", model: null, limitations: "Manufacturer order reference. Connector wiring, bus communication, device behavior and safety functions are outside the simulation." },
}));

const siemensEt200alCables = [
  ["6ES7194-2LH02-0AA0", 0.19, "Straight"],
  ["6ES7194-2LH03-0AA0", 0.3, "Straight"],
  ["6ES7194-2LH10-0AA0", 1, "Straight"],
  ["6ES7194-2LH20-0AA0", 2, "Straight"],
  ["6ES7194-2LH50-0AA0", 5, "Straight"],
  ["6ES7194-2LN10-0AA0", 10, "Straight"],
  ["6ES7194-2LN15-0AA0", 15, "Straight"],
  ["6ES7194-2MH02-0AA0", 0.19, "Straight"],
  ["6ES7194-2MH03-0AA0", 0.3, "Straight"],
  ["6ES7194-2MH10-0AA0", 1, "Straight"],
  ["6ES7194-2MH20-0AA0", 2, "Straight"],
  ["6ES7194-2MH50-0AA0", 5, "Straight"],
  ["6ES7194-2MN10-0AA0", 10, "Straight"],
  ["6ES7194-2MN15-0AA0", 15, "Straight"],
  ["6ES7194-2LH03-0AB0", 0.3, "Angled"],
  ["6ES7194-2LH10-0AB0", 1, "Angled"],
  ["6ES7194-2LH20-0AB0", 2, "Angled"],
  ["6ES7194-2LH50-0AB0", 5, "Angled"],
  ["6ES7194-2LN10-0AB0", 10, "Angled"],
  ["6ES7194-2LN15-0AB0", 15, "Angled"],
  ["6ES7194-2MH03-0AB0", 0.3, "Angled"],
  ["6ES7194-2MH10-0AB0", 1, "Angled"],
  ["6ES7194-2MH20-0AB0", 2, "Angled"],
  ["6ES7194-2MH50-0AB0", 5, "Angled"],
  ["6ES7194-2MN10-0AB0", 10, "Angled"],
  ["6ES7194-2MN15-0AB0", 15, "Angled"],
  ["6ES7194-2LH20-0AC0", 2, ""],
  ["6ES7194-2LH50-0AC0", 5, ""],
  ["6ES7194-2LN10-0AC0", 10, ""],
  ["6ES7194-2LN15-0AC0", 15, ""],
  ["6ES7194-2MH20-0AC0", 2, ""],
  ["6ES7194-2MH50-0AC0", 5, ""],
  ["6ES7194-2MN10-0AC0", 10, ""],
  ["6ES7194-2MN15-0AC0", 15, ""],
  ["6ES7194-2LH02-0AD0", 0.2, ""],
  ["6ES7194-2MH02-0AD0", 0.2, ""],
].map(([identifier, lengthM, termination]) => ({
  manufacturer: "Siemens", identifier, category: "Accessories", family: "SIMATIC ET 200AL interconnect",
  attributes: {
    description: "ET-Connection interconnect cable",
    lengthM,
    ...(termination && { termination }),
  },
  source: siemensEt200alSource,
  simulation: { status: "reference-only", model: null, limitations: "Manufacturer order reference. Connector pinout and bus transmission are outside the simulation." },
}));

const siemensEt200alPowerCables = [
  ["6ES7194-2LH02-1AA0", 0.19, "Straight"],
  ["6ES7194-2LH03-1AA0", 0.3, "Straight"],
  ["6ES7194-2LH10-1AA0", 1, "Straight"],
  ["6ES7194-2LH20-1AA0", 2, "Straight"],
  ["6ES7194-2LH50-1AA0", 5, "Straight"],
  ["6ES7194-2LN10-1AA0", 10, "Straight"],
  ["6ES7194-2LN15-1AA0", 15, "Straight"],
  ["6ES7194-2MH02-1AA0", 0.19, "Straight"],
  ["6ES7194-2MH03-1AA0", 0.3, "Straight"],
  ["6ES7194-2MH10-1AA0", 1, "Straight"],
  ["6ES7194-2MH20-1AA0", 2, "Straight"],
  ["6ES7194-2MH50-1AA0", 5, "Straight"],
  ["6ES7194-2MN10-1AA0", 10, "Straight"],
  ["6ES7194-2MN15-1AA0", 15, "Straight"],
  ["6ES7194-2LH03-1AB0", 0.3, "Angled"],
  ["6ES7194-2LH10-1AB0", 1, "Angled"],
  ["6ES7194-2LH20-1AB0", 2, "Angled"],
  ["6ES7194-2LH50-1AB0", 5, "Angled"],
  ["6ES7194-2LN10-1AB0", 10, "Angled"],
  ["6ES7194-2LN15-1AB0", 15, "Angled"],
  ["6ES7194-2MH03-1AB0", 0.3, "Angled"],
  ["6ES7194-2MH10-1AB0", 1, "Angled"],
  ["6ES7194-2MH20-1AB0", 2, "Angled"],
  ["6ES7194-2MH50-1AB0", 5, "Angled"],
  ["6ES7194-2MN10-1AB0", 10, "Angled"],
  ["6ES7194-2MN15-1AB0", 15, "Angled"],
  ["6ES7194-2LH20-1AC0", 2, ""],
  ["6ES7194-2LH50-1AC0", 5, ""],
  ["6ES7194-2LN10-1AC0", 10, ""],
  ["6ES7194-2LN15-1AC0", 15, ""],
  ["6ES7194-2MH20-1AC0", 2, ""],
  ["6ES7194-2MH50-1AC0", 5, ""],
  ["6ES7194-2MN10-1AC0", 10, ""],
  ["6ES7194-2MN15-1AC0", 15, ""],
].map(([identifier, lengthM, termination]) => ({
  manufacturer: "Siemens", identifier, category: "Accessories", family: "SIMATIC ET 200AL power cabling",
  attributes: { description: "M8 supply cable", lengthM, ...(termination && { termination }) },
  source: siemensEt200alSource,
  simulation: { status: "reference-only", model: null, limitations: "Manufacturer order reference. Pinout, cable impedance, and current ratings are outside the simulation." },
}));

const unifiedComfortSource = {
  url: "https://mall.industry.siemens.com/tstcloud/Api/Catalog/ExportInformation?catalogItemId=UnifiedComfortPanel&lang=en",
  title: "Siemens SIMATIC HMI Unified Comfort Panels product overview",
  exportDate: "2025-10-01", retrievedOn: "2026-11-24",
};
const unifiedComfortPanels = [
  ["6AV2128-3GB06-0AX1", "MTP700", "Standard"],
  ["6AV2128-3GB36-0AX1", "MTP700", "Neutral"],
  ["6AV2128-3GB40-0AX0", "MTP700", "Hygienic"],
  ["6AV2128-3GB70-0AX0", "MTP700", "Hygienic Neutral"],
  ["6AV2128-3KB06-0AX1", "MTP1000", "Standard"],
  ["6AV2128-3KB36-0AX1", "MTP1000", "Neutral"],
  ["6AV2128-3KB40-0AX0", "MTP1000", "Hygienic"],
  ["6AV2128-3KB70-0AX0", "MTP1000", "Hygienic Neutral"],
  ["6AV2128-3MB06-0AX1", "MTP1200", "Standard"],
  ["6AV2128-3MB36-0AX1", "MTP1200", "Neutral"],
  ["6AV2128-3MB40-0AX0", "MTP1200", "Hygienic"],
  ["6AV2128-3MB70-0AX0", "MTP1200", "Hygienic Neutral"],
  ["6AV2128-3QB06-0AX1", "MTP1500", "Standard"],
  ["6AV2128-3QB36-0AX1", "MTP1500", "Neutral"],
  ["6AV2128-3QB40-0AX0", "MTP1500", "Hygienic"],
  ["6AV2128-3QB70-0AX0", "MTP1500", "Hygienic Neutral"],
  ["6AV2128-3UB06-0AX1", "MTP1900", "Standard"],
  ["6AV2128-3UB36-0AX1", "MTP1900", "Neutral"],
  ["6AV2128-3UB40-0AX0", "MTP1900", "Hygienic"],
  ["6AV2128-3UB70-0AX0", "MTP1900", "Hygienic Neutral"],
  ["6AV2128-3XB06-0AX1", "MTP2200", "Standard"],
  ["6AV2128-3XB36-0AX1", "MTP2200", "Neutral"],
  ["6AV2128-3XB40-0AX0", "MTP2200", "Hygienic"],
  ["6AV2128-3XB70-0AX0", "MTP2200", "Hygienic Neutral"],
].map(([identifier, panel, variant]) => ({
  manufacturer: "Siemens", identifier, category: "HMI devices", family: "SIMATIC Unified Comfort",
  attributes: { panel, variant }, source: unifiedComfortSource,
  simulation: { status: "reference-only", model: null, limitations: "Manufacturer order reference. Panel wiring, display hardware, and vendor HMI runtime are outside the simulation." },
}));

const panasonicControllerReferences = [
  {
    family:"FP0R", url:"https://industry.panasonic.com/ap/en/products/fasys/plc/plc/fp0r",
    identifiers:[
      "AFP0RC10CRM", "AFP0RC10RM", "AFP0RC14CRM", "AFP0RC14RM", "AFP0RC10RU",
      "AFP0RC10RS", "AFP0RC10CRU", "AFP0RC10CRS", "AFP0RC10MRU", "AFP0RC10MRS",
      "AFP0RC14RU", "AFP0RC14RS", "AFP0RC14CRU", "AFP0RC14CRS", "AFP0RC14MRU",
      "AFP0RC14MRS", "AFP0RC16T", "AFP0RC16P", "AFP0RC16CT", "AFP0RC16CP",
      "AFP0RC16MT", "AFP0RC16MP", "AFP0RC32T", "AFP0RC32P", "AFP0RC32CT",
      "AFP0RC32CP", "AFP0RC32MT", "AFP0RC32MP", "AFP0RT32CT", "AFP0RT32CP",
      "AFP0RT32MT", "AFP0RT32MP", "AFP0RF32CT", "AFP0RF32CP", "AFP0RF32MT",
      "AFP0RF32MP",
    ],
  },
  {
    family:"FP-XH", url:"https://industry.panasonic.com/global/en/products/fasys/plc/plc/fp-xh",
    identifiers:[
      "AFPXHC14R", "AFPXHC14RD", "AFPXHC14T", "AFPXHC14TD", "AFPXHC14P",
      "AFPXHC14PD", "AFPXHC30R", "AFPXHC30RD", "AFPXHC30T", "AFPXHC30TD",
      "AFPXHC30P", "AFPXHC30PD", "AFPXHC60R", "AFPXHC60RD", "AFPXHC60T",
      "AFPXHC60TD", "AFPXHC60P", "AFPXHC60PD",
    ],
  },
  {
    family:"FP7", url:"https://industry.panasonic.com/global/en/products/fasys/plc/plc/fp7",
    identifiers:[
      "AFP7CPS2R", "AFP7CPS4RE", "AFP7CPS3RE", "AFP7CPS3R", "AFP7CPS4RES",
      "AFP7CPS3RES", "AFP7CPS3RS",
    ],
  },
  {
    family:"FP0H", url:"https://industry.panasonic.com/global/en/products/fasys/plc/plc/fp0h",
    identifiers:[
      "AFP0HC32T", "AFP0HC32P", "AFP0HC32ET", "AFP0HC32EP",
    ],
  },
  {
    family:"FP-e", url:"https://industry.panasonic.com/global/en/products/fasys/plc/plc/fp-e",
    identifiers:[
      "AFPE224300", "AFPE224302", "AFPE224305", "AFPE214325", "AFPE214322",
    ],
  },
].flatMap(({ family, url, identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"Panasonic Industry", identifier, family, category:"PLC controllers",
  attributes:{ description:`Panasonic ${family} programmable controller` },
  source:{ url, title:`Panasonic Industry ${family} controller lineup`, retrievedOn:"2026-11-28" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Terminal wiring, physical I/O, and controller runtime are outside this catalog entry." },
})));

const deltaControllerReferences = [
  {
    family:"DVP", url:"https://filecenter.deltaww.com/Products/download/06/060303/Catalogue/DELTA_IA-PLC_DVP_TP_C_EN_20240814.pdf",
    identifiers:[
      "DVP28SV11T2", "DVP14SS211R", "DVP28SV311T", "DVP28SV311R", "DVP28SV311S",
      "DVP28SV11R2", "DVP28SV11S2", "DVP24SV11T2", "DVP28SS211R", "DVP28SS211T",
      "DVP28SS211S", "DVP14SS211T", "DVP12SS211S", "DVP28SA211R", "DVP28SA211T",
      "DVP28SA211S", "DVP12SA211R", "DVP12SA211T", "DVP20SX311T", "DVP20SX211R",
      "DVP20SX211T", "DVP20SX211S", "DVP26SE11R", "DVP26SE11T", "DVP26SE11S",
      "DVP12SE11R", "DVP12SE11T", "DVP80ES300T", "DVP32ES311T", "DVP32ES300T",
      "DVP32ES300R", "DVP48ES300T", "DVP48ES300R", "DVP64ES300T", "DVP64ES300R",
      "DVP80ES300R", "DVP16ES200R", "DVP16ES200T", "DVP24ES200R", "DVP24ES200T",
      "DVP32ES200R", "DVP32ES200T", "DVP32ES211T", "DVP40ES200R", "DVP40ES200T",
      "DVP60ES200R", "DVP60ES200T", "DVP80ES200R", "DVP80ES200T", "DVP22EX300T",
      "DVP36EX300T", "DVP20EX200R", "DVP20EX200T", "DVP30EX200R", "DVP30EX200T",
    ],
  },
  {
    family:"AS", url:"https://filecenter.deltaww.com/Products/download/06/060301/Catalogue/DELTA_IA-PLC_AS_C_EN_20250107.pdf",
    identifiers:[
      "AS332T-A", "AS228T-A", "AS332P-A", "AS324MT-A", "AS320T-B",
      "AS320P-B", "AS300N-A", "AS228P-A", "AS228R-A", "AS218TX-A",
      "AS218PX-A", "AS218RX-A", "AS132T-A", "AS132P-A", "AS132R-A",
      "AS148T-A", "AS148P-A", "AS148R-A", "AS164T-A", "AS164P-A",
      "AS164R-A",
    ],
  },
  {
    family:"AH", url:"https://filecenter.deltaww.com/Products/download/06/060301/Catalogue/DELTA_IA-PLC_ALL_OM_EN_20190815.pdf",
    identifiers:[
      "AHCPU500-EN", "AHCPU510-EN", "AHCPU511-EN", "AHCPU520-EN", "AHCPU521-EN",
      "AHCPU530-EN",
    ],
  },
].flatMap(({ family, url, identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"Delta Electronics", identifier, family, category:"PLC controllers",
  attributes:{ description:`Delta ${family} programmable controller` },
  source:{ url, title:`Delta Electronics ${family} controller catalog`, retrievedOn:"2026-11-28" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Terminal wiring, physical I/O, and controller runtime are outside this catalog entry." },
})));

const schneiderModiconControllerReferences = [
  {
    family:"Modicon M221",
    url:"https://download.se.com/files?p_Doc_Ref=EIO0000000976&p_File_name=M221-UserGuide-EN-EIO0000000976-05.pdf",
    title:"Schneider Electric M221 programming guide · product codes",
    identifiers:[
      "TM221M16R", "TM221ME16R", "TM221M16T", "TM221ME16T", "TM221M32TK",
      "TM221ME32TK", "TM221C16R", "TM221CE16R", "TM221C16T", "TM221CE16T",
      "TM221C16U", "TM221CE16U", "TM221C24R", "TM221C24T", "TM221CE24T",
      "TM221C24U", "TM221CE24U", "TM221C40R", "TM221CE40R", "TM221C40T",
      "TM221CE40T", "TM221C40U", "TM221CE40U",
    ],
  },
  {
    family:"Modicon M241",
    url:"https://product-help.schneider-electric.com/Machine%20Expert/V2.1/fr/SoGloRef/SoGloRef/D-SE-0080416.html",
    title:"Schneider Electric Machine Expert · M241 product offer",
    identifiers:[
      "TM241C24R", "TM241C24T", "TM241C24U", "TM241C40R", "TM241C40T",
      "TM241C40U", "TM241CE24R", "TM241CE24T", "TM241CE24U", "TM241CE40R",
      "TM241CE40T", "TM241CE40U", "TM241CEC24R", "TM241CEC24T", "TM241CEC24U",
    ],
  },
  {
    family:"Modicon M251",
    url:"https://product-help.schneider-electric.com/Machine%20Expert/V2.1/fr/SoGloRef/SoGloRef/D-SE-0080416.html",
    title:"Schneider Electric Machine Expert · M251 product offer",
    identifiers:[
      "TM251MESC", "TM251MESE",
    ],
  },
  {
    family:"Modicon M262",
    url:"https://product-help.schneider-electric.com/Machine%20Expert/V2.1/fr/SoGloRef/SoGloRef/D-SE-0080416.html",
    title:"Schneider Electric Machine Expert · M262 product offer",
    identifiers:[
      "TM262L10MESE8T", "TM262L20MESE8T", "TM262M05MESS8T", "TM262M15MESS8T", "TM262M25MESS8T",
      "TM262M35MESS8T",
    ],
  },
  {
    family:"Modicon M340",
    url:"https://download.se.com/files?p_Doc_Ref=UK_DOC_M340_M580_X80&p_File_Name=UK_DoC_M340_M580_May2022.docx.pdf&p_enDocType=Declaration+of+conformity",
    title:"Schneider Electric M340 and M580 declaration · processor references",
    identifiers:[
      "BMXP341000", "BMXP341000H", "BMXP342000", "BMXP342010", "BMXP3420102",
      "BMXP342020", "BMXP342020H", "BMXP342030", "BMXP3420302", "BMXP3420302H",
    ],
  },
  {
    family:"Modicon M580",
    url:"https://download.se.com/files?p_Doc_Ref=UK_DOC_M340_M580_X80&p_File_Name=UK_DoC_M340_M580_May2022.docx.pdf&p_enDocType=Declaration+of+conformity",
    title:"Schneider Electric M340 and M580 declaration · processor references",
    identifiers:[
      "BMEP581020", "BMEP582020", "BMEP582040", "BMEP583020", "BMEP583040",
      "BMEP584020", "BMEP584040", "BMEP585040", "BMEP586040", "BMEH582040",
      "BMEH584040", "BMEH586040",
    ],
  },
].flatMap(({ family, url, title, identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"Schneider Electric", identifier, family, category:"PLC controllers",
  attributes:{ description:`${family} programmable controller` },
  source:{ url, title, retrievedOn:"2026-11-28" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Terminal wiring, physical I/O, and controller runtime are outside this catalog entry." },
})));

const mitsubishiControllerReferences = [
  {
    family:"MELSEC FX3S", url:"https://www.mitsubishielectric.com/fa/document/technews/plc_fx/fam-a-0115/fama0115a.pdf",
    title:"Mitsubishi Electric technical bulletin FAM-A-0115 · FX3S main units",
    identifiers:[
      "FX3S-10MR/ES", "FX3S-10MT/ES", "FX3S-10MT/ESS", "FX3S-10MR/DS",
      "FX3S-10MT/DS", "FX3S-10MT/DSS", "FX3S-14MR/ES", "FX3S-14MT/ES",
      "FX3S-14MT/ESS", "FX3S-14MR/DS", "FX3S-14MT/DS", "FX3S-14MT/DSS",
      "FX3S-20MR/ES", "FX3S-20MT/ES", "FX3S-20MT/ESS", "FX3S-20MR/DS",
      "FX3S-20MT/DS", "FX3S-20MT/DSS", "FX3S-30MR/ES", "FX3S-30MT/ES",
      "FX3S-30MT/ESS", "FX3S-30MR/DS", "FX3S-30MT/DS", "FX3S-30MT/DSS",
      "FX3S-30MR/ES-2AD", "FX3S-30MT/ES-2AD", "FX3S-30MT/ESS-2AD",
    ],
  },
  {
    family:"MELSEC FX3G", url:"https://www.mitsubishielectric.com/fa/document/technews/plc_fx/fam-a-0091/fama0091c.pdf",
    title:"Mitsubishi Electric technical bulletin FAM-A-0091 · FX3G and FX3GC main units",
    identifiers:[
      "FX3G-24MT/ESS", "FX3G-60MR/ES", "FX3G-14MR/ES", "FX3G-14MT/ES",
      "FX3G-14MT/ESS", "FX3G-24MR/ES", "FX3G-24MT/ES", "FX3G-40MR/ES",
      "FX3G-40MT/ES", "FX3G-40MT/ESS", "FX3G-60MT/ES", "FX3G-60MT/ESS",
      "FX3G-14MR/DS", "FX3G-14MT/DS", "FX3G-14MT/DSS", "FX3G-24MR/DS",
      "FX3G-24MT/DS", "FX3G-24MT/DSS", "FX3G-40MR/DS", "FX3G-40MT/DS",
      "FX3G-40MT/DSS", "FX3G-60MR/DS", "FX3G-60MT/DS", "FX3G-60MT/DSS",
    ],
  },
  {
    family:"MELSEC FX3GC", url:"https://www.mitsubishielectric.com/fa/document/technews/plc_fx/fam-a-0091/fama0091c.pdf",
    title:"Mitsubishi Electric technical bulletin FAM-A-0091 · FX3G and FX3GC main units",
    identifiers:[
      "FX3GC-32MT/D", "FX3GC-32MT/DSS",
    ],
  },
  {
    family:"MELSEC FX3U", url:"https://www.mitsubishielectric.com/fa/document/technews/plc_fx/fam-a-0116/fama0116b.pdf",
    title:"Mitsubishi Electric technical bulletin FAM-A-0116 · FX3U and FX3UC main units",
    identifiers:[
      "FX3U-48MR/ES", "FX3U-16MR/ES", "FX3U-16MT/ES", "FX3U-16MT/ESS",
      "FX3U-32MR/ES", "FX3U-32MT/ES", "FX3U-32MT/ESS", "FX3U-48MT/ES",
      "FX3U-48MT/ESS", "FX3U-64MR/ES", "FX3U-64MT/ES", "FX3U-64MT/ESS",
      "FX3U-80MR/ES", "FX3U-80MT/ES", "FX3U-80MT/ESS", "FX3U-128MR/ES",
      "FX3U-128MT/ES", "FX3U-128MT/ESS", "FX3U-16MR/DS", "FX3U-16MT/DS",
      "FX3U-16MT/DSS", "FX3U-32MR/DS", "FX3U-32MT/DS", "FX3U-32MT/DSS",
      "FX3U-48MR/DS", "FX3U-48MT/DS", "FX3U-48MT/DSS", "FX3U-64MR/DS",
      "FX3U-64MT/DS", "FX3U-64MT/DSS", "FX3U-80MR/DS", "FX3U-80MT/DS",
      "FX3U-80MT/DSS", "FX3U-32MR/UA1", "FX3U-64MR/UA1",
    ],
  },
  {
    family:"MELSEC FX3UC", url:"https://www.mitsubishielectric.com/fa/document/technews/plc_fx/fam-a-0116/fama0116b.pdf",
    title:"Mitsubishi Electric technical bulletin FAM-A-0116 · FX3U and FX3UC main units",
    identifiers:[
      "FX3UC-96MT/DSS", "FX3UC-16MR/D-T", "FX3UC-16MR/DS-T", "FX3UC-16MT/D",
      "FX3UC-32MT/D", "FX3UC-64MT/D", "FX3UC-96MT/D", "FX3UC-16MT/DSS",
      "FX3UC-32MT/DSS", "FX3UC-64MT/DSS",
    ],
  },
  {
    family:"MELSEC iQ-F", url:"https://dl.mitsubishielectric.com/dl/fa/document/manual/plcf/sh082452eng/sh082452engp.pdf",
    identifiers:[
      "FX5U-32MR/ES", "FX5S-30MR/ES", "FX5S-30MT/ES", "FX5S-30MT/ESS", "FX5S-40MR/ES",
      "FX5S-40MT/ES", "FX5S-40MT/ESS", "FX5S-60MR/ES", "FX5S-60MT/ES", "FX5S-60MT/ESS",
      "FX5S-80MR/ES", "FX5S-80MT/ES", "FX5S-80MT/ESS", "FX5S-30MR/DS", "FX5S-30MT/DSS",
      "FX5S-40MR/DS", "FX5S-40MT/DS", "FX5S-40MT/DSS", "FX5S-60MR/DS", "FX5S-60MT/DS",
      "FX5S-80MR/DS", "FX5S-80MT/DS", "FX5S-80MT/DSS", "FX5UJ-24MR/ES", "FX5UJ-24MT/ES",
      "FX5UJ-24MT/ESS", "FX5UJ-40MR/ES", "FX5UJ-40MT/ES", "FX5UJ-40MT/ESS", "FX5UJ-60MT/ES",
      "FX5UJ-60MT/ESS", "FX5UJ-24MR/DS", "FX5UJ-24MT/DS", "FX5UJ-24MT/DSS", "FX5UJ-40MR/DS",
      "FX5UJ-40MT/DS", "FX5UJ-40MT/DSS", "FX5UJ-60MR/DS", "FX5UJ-60MT/DS", "FX5UJ-60MT/DSS",
      "FX5U-32MT/ES", "FX5U-32MT/ESS", "FX5U-64MR/ES", "FX5U-64MT/ES", "FX5U-64MT/ESS",
      "FX5U-80MR/ES", "FX5U-80MT/ES", "FX5U-80MT/ESS", "FX5U-32MR/DS", "FX5U-32MT/DS",
      "FX5U-32MT/DSS", "FX5U-64MR/DS", "FX5U-64MT/DS", "FX5U-64MT/DSS", "FX5U-80MR/DS",
      "FX5U-80MT/DS", "FX5U-80MT/DSS", "FX5UC-32MT/D", "FX5UC-32MT/DSS", "FX5UC-32MT/DS-TS",
      "FX5UC-32MT/DSS-TS", "FX5UC-32MR/DS-TS", "FX5UC-64MT/D", "FX5UC-64MT/DSS", "FX5UC-96MT/D",
      "FX5UC-96MT/DSS",
    ],
  },
  {
    family:"MELSEC iQ-R", url:"https://www.mitsubishielectric.com/fa/products/cnt/plcr/pmerit/cpu/cpu.html",
    identifiers:[
      "R04CPU", "R08CPU", "R16CPU", "R32CPU", "R120CPU",
      "R00CPU", "R01CPU", "R02CPU", "R04ENCPU", "R08ENCPU",
      "R16ENCPU", "R32ENCPU", "R120ENCPU",
    ],
  },
  {
    family:"MELSEC Q", url:"https://fa-faq.mitsubishielectric.com/fa/products/cnt/plcq/pmerit/cpu/",
    identifiers:[
      "Q26UDVCPU", "Q13UDVCPU", "Q06UDVCPU", "Q04UDVCPU", "Q03UDVCPU",
      "Q100UDEHCPU", "Q50UDEHCPU", "Q02UCPU", "Q01UCPU", "Q00UCPU",
      "Q00UJCPU",
    ],
  },
  {
    family:"MELSEC L", url:"https://www.mitsubishielectric.com/fa/products/cnt/plcl/pmerit/cpu/index.html",
    identifiers:[
      "L02CPU", "L02CPU-P", "L06CPU", "L06CPU-P", "L26CPU",
      "L26CPU-P", "L26CPU-BT", "L26CPU-PBT",
    ],
  },
].flatMap(({ family, url, title, identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"Mitsubishi Electric", identifier, family, category:"PLC controllers",
  attributes:{ description:`${family} programmable controller CPU` },
  source:{ url, title:title ?? `Mitsubishi Electric ${family} CPU specifications`, retrievedOn:"2026-11-28" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Terminal wiring, physical I/O, and controller runtime are outside this catalog entry." },
})));

const omronControllerReferences = [
  {
    family:"CP2E", url:"https://www.ia.omron.com/products/family/3777/lineup.html",
    identifiers:[
      "CP2E-E14DR-A", "CP2E-E20DR-A", "CP2E-E30DR-A", "CP2E-E40DR-A", "CP2E-E60DR-A",
      "CP2E-N14DR-A", "CP2E-N14DR-D", "CP2E-N14DT-A", "CP2E-N14DT-D", "CP2E-N20DR-A",
      "CP2E-N20DR-D", "CP2E-N20DT-A", "CP2E-N20DT-D", "CP2E-N30DR-A", "CP2E-N30DR-D",
      "CP2E-N30DT-A", "CP2E-N30DT-D", "CP2E-N40DR-A", "CP2E-N40DR-D", "CP2E-N40DT-A",
      "CP2E-N40DT-D", "CP2E-N60DR-A", "CP2E-N60DR-D", "CP2E-N60DT-A", "CP2E-N60DT-D",
      "CP2E-S30DR-A", "CP2E-S30DT-D", "CP2E-S40DR-A", "CP2E-S40DT-D", "CP2E-S60DR-A",
      "CP2E-S60DT-D",
    ],
  },
  {
    family:"CP1L", url:"https://www.ia.omron.com/products/family/1916/lineup.html",
    identifiers:[
      "CP1L-EL20DR-D", "CP1L-EL20DT-D", "CP1L-EM30DR-D", "CP1L-EM30DT-D", "CP1L-EM40DR-D",
      "CP1L-EM40DT-D", "CP1L-L10DR-A", "CP1L-L10DR-D", "CP1L-L10DT-A", "CP1L-L10DT-D",
      "CP1L-L14DR-A", "CP1L-L14DR-D", "CP1L-L14DT-A", "CP1L-L14DT-D", "CP1L-L20DR-A",
      "CP1L-L20DR-D", "CP1L-L20DT-A", "CP1L-L20DT-D", "CP1L-M30DR-A", "CP1L-M30DR-D",
      "CP1L-M30DT-A", "CP1L-M30DT-D", "CP1L-M40DR-A", "CP1L-M40DR-D", "CP1L-M40DT-A",
      "CP1L-M40DT-D", "CP1L-M60DR-A", "CP1L-M60DR-D", "CP1L-M60DT-A", "CP1L-M60DT-D",
    ],
  },
  {
    family:"CP1H", url:"https://www.ia.omron.com/products/family/1778/lineup.html",
    identifiers:[
      "CP1H-X40DR-A", "CP1H-X40DT-D", "CP1H-XA40DR-A", "CP1H-XA40DT-D", "CP1H-Y20DT-D",
    ],
  },
  {
    family:"NX102", url:"https://www.ia.omron.com/products/family/3705/lineup.html",
    identifiers:[
      "NX102-1200", "NX102-1100", "NX102-1000", "NX102-9000", "NX102-1220",
      "NX102-1120", "NX102-1020", "NX102-9020",
    ],
  },
  {
    family:"NX701", url:"https://www.ia.omron.com/products/family/3436/lineup.html",
    identifiers:[
      "NX701-1700", "NX701-1600",
    ],
  },
  {
    family:"CJ2H", url:"https://www.ia.omron.com/products/family/1993/lineup.html",
    identifiers:[
      "CJ2H-CPU68-EIP", "CJ2H-CPU67-EIP", "CJ2H-CPU66-EIP", "CJ2H-CPU65-EIP", "CJ2H-CPU64-EIP",
    ],
  },
  {
    family:"CJ2M", url:"https://www.ia.omron.com/products/family/2712/lineup.html",
    identifiers:[
      "CJ2M-CPU35", "CJ2M-CPU34", "CJ2M-CPU33", "CJ2M-CPU32", "CJ2M-CPU31",
      "CJ2M-CPU15", "CJ2M-CPU14", "CJ2M-CPU13", "CJ2M-CPU12", "CJ2M-CPU11",
    ],
  },
  {
    family:"NX502", url:"https://www.ia.omron.com/products/family/3900/lineup.html",
    identifiers:[
      "NX502-1700", "NX502-1600", "NX502-1500", "NX502-1400", "NX502-1300",
    ],
  },
  {
    family:"NJ101", url:"https://www.ia.omron.com/products/family/3438/lineup.html",
    identifiers:[
      "NJ101-1000", "NJ101-9000",
    ],
  },
  {
    family:"NJ501 Robot", url:"https://www.ia.omron.com/products/family/3798/lineup.html",
    identifiers:[
      "NJ501-R500", "NJ501-R520", "NJ501-R400", "NJ501-R420", "NJ501-R300",
      "NJ501-R320",
    ],
  },
  {
    family:"NJ Database", url:"https://www.ia.omron.com/products/family/3196/lineup.html",
    identifiers:[
      "NJ501-1520", "NJ501-1420", "NJ501-1320", "NJ101-1020", "NJ101-9020",
    ],
  },
  {
    family:"NJ501 Robotics", url:"https://www.ia.omron.com/products/family/3387/lineup.html",
    identifiers:[
      "NJ501-4500", "NJ501-4400", "NJ501-4300", "NJ501-4310", "NJ501-4320",
    ],
  },
  {
    family:"NX1P2", url:"https://www.ia.omron.com/products/family/3650/lineup.html",
    identifiers:[
      "NX1P2-1140DT", "NX1P2-1140DT1", "NX1P2-1040DT", "NX1P2-1040DT1", "NX1P2-9024DT",
      "NX1P2-9024DT1",
    ],
  },
].flatMap(({ family, url, identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"Omron", identifier, family, category:"PLC controllers",
  attributes:{ description:`Omron ${family} CPU unit` },
  source:{ url, title:`Omron ${family} CPU unit lineup`, retrievedOn:"2026-11-28" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Terminal wiring, physical I/O, and controller runtime are outside this catalog entry." },
})));

const additionalOperatorPanelReferences = [
  {
    manufacturer:"Schneider Electric", family:"Harmony GTO",
    url:"https://download.se.com/files?p_Doc_Ref=DIA5ED2130616EN&p_File_name=DIA5ED2130616EN_v4.0.pdf",
    identifiers:[
      "HMIGTO4310", "HMIGTO5310", "HMIGTO6310", "HMIGTO2315", "HMIGTO5315",
      "HMIGTO6315", "HMIGTO1300", "HMIGTO1310", "HMIGTO2300", "HMIGTO2310",
      "HMIGTO3510",
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Harmony ST6", modelPrefix:"schneider",
    url:"https://productinfo.se.com/harmony_st6/harmony-st6-user-manual/English/EIO0000003527-05.pdf",
    identifiers:[
      "HMIST6400", "HMIST6500", "HMIST6200", "HMIST6600", "HMIST6700",
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Harmony GTU",
    url:"https://download.se.com/files?filename=Instruction+sheet&p_Doc_Ref=NHA68360",
    identifiers:[
      "HMIDT351", "HMIDT542", "HMIDT551", "HMIDT642", "HMIDT643",
      "HMIDT651", "HMIDT732", "HMIDT752", "HMIDT952",
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Harmony STU",
    url:"https://download.se.com/files?p_Doc_Ref=DIA5ED2130607EN&p_File_Name=DIA5ED2130607EN.pdf&p_enDocType=Catalog",
    identifiers:[
      "HMISTU655", "HMISTU655W", "HMISTU855", "HMISTU855W",
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Harmony GXU",
    url:"https://download.se.com/files?p_Doc_Ref=EIO0000002073&p_File_Name=EIO0000002073.03.pdf&p_enDocType=User+guide",
    identifiers:[
      "HMIGXU3512", "HMIGXU5512", "HMIGXU3500", "HMIGXU5500",
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Harmony STO",
    url:"https://download.se.com/files?p_File_Name=DIA5ED2130607EN.pdf",
    identifiers:[
      "HMISTO715", "HMISTO735", "HMISTO705",
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Harmony STW6",
    url:"https://productinfo.se.com/harmony_stw6/harmony-stw6-user-manual/English/EIO0000003790-05.pdf",
    identifiers:[
      "HMISTW6400", "HMISTW6500", "HMISTW6200", "HMISTW6600", "HMISTW6700",
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Harmony STM6",
    url:"https://productinfo.se.com/harmony_stm6/harmony-stm6-user-manual-2/English/EIO0000004129-03.pdf",
    identifiers:[
      "HMISTM6200", "HMISTM6400",
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Harmony GTUX",
    url:"https://productinfo.se.com/harmony_gtux/harmony-gtux-user-manual/English/EIO0000003565_05.pdf",
    identifiers:[
      "HMIDT35X", "HMIDT65X", "HMIDT75X",
    ],
  },
  {
    manufacturer:"Delta Electronics", family:"DOP-100",
    url:"https://filecenter.deltaww.com/Products/download/06/060302/Manual/DELTA_IA-HMI_DOPSoft_UM_EN_20181101.pdf",
    identifiers:[
      "DOP-103BQ", "DOP-107BV", "DOP-110WS", "DOP-103WQ", "DOP-107CV",
      "DOP-107EG", "DOP-107EV", "DOP-107WV", "DOP-110CS",
    ],
  },
  {
    manufacturer:"Delta Electronics", family:"DOP-100",
    url:"https://filecenter.deltaww.com/Products/download/06/Catalogue/DELTA_IABG_C_EN_20210329_s.pdf",
    identifiers:[
      "DOP-112WX", "DOP-107IV", "DOP-108IG", "DOP-110IG", "DOP-110IS",
    ],
  },
  {
    manufacturer:"Delta Electronics", family:"DOP-B",
    url:"https://filecenter.deltaww.com/Products/download/06/060301/Catalogue/DELTA_IA-PLC_ALL_OM_TC_20190802.pdf",
    identifiers:[
      "DOP-B07S415", "DOP-B07S515", "DOP-B08E515", "DOP-B08S515", "DOP-B10E515",
      "DOP-B10S411", "DOP-B10S511", "DOP-B10S615", "DOP-B03E211", "DOP-B03S210",
      "DOP-B03S211", "DOP-B05S111", "DOP-B07E415", "DOP-B07S410", "DOP-B07S411",
    ],
  },
  {
    manufacturer:"Delta Electronics", family:"DOP-B",
    url:"https://filecenter.deltaww.com/Products/download/06/060301/Catalogue/DELTA_IA-PLC_ALL_OM_EN_20190815.pdf",
    identifiers:[
      "DOP-B10E615", "DOP-B07E515",
    ],
  },
  {
    manufacturer:"Delta Electronics", family:"DOP-W",
    url:"https://filecenter.deltaww.com/Products/download/06/060302/Manual/DELTA_IA-HMI_DOP-W105B-W127B-W157B_Q_TC-EN-SC-TUR_20160714.pdf",
    identifiers:[
      "DOP-W105B", "DOP-W157B", "DOP-W127B",
    ],
  },
  {
    manufacturer:"Delta Electronics", family:"DOP-300S",
    url:"https://filecenter.deltaww.com/Products/download/06/060302/Manual/DELTA_IA-HMI-DOP300_IoT_OM_EN_20241223.pdf",
    identifiers:[
      "DOP-107SV",
    ],
  },
  {
    manufacturer:"B&R Industrial Automation", family:"Automation Panel multi-touch",
    url:"https://www.br-automation.com/en-us/products/hmi/automation-panel-multi-touch/panels/",
    identifiers:[
      "5AP933.156B-00", "5AP933.185B-00", "5AP933.215C-00", "5AP933.240C-00",
    ],
  },
  {
    manufacturer:"B&R Industrial Automation", family:"Automation Panel single-touch",
    url:"https://www.br-automation.com/en-us/products/hmi/automation-panel-single-touch/panels/",
    identifiers:[
      "5AP920.1505-01", "5AP920.1906-01", "5AP980.1043-01", "5AP980.1505-01", "5AP981.1043-01",
      "5AP982.1043-01", "5AP923.1215-00", "5AP923.1505-00", "5AP923.1505-I00", "5AP923.1505-I01",
      "5AP923.1906-00",
    ],
  },
  {
    manufacturer:"B&R Industrial Automation", family:"Power Panel FT50",
    url:"https://www.br-automation.com/en/products/hmi/power-panel-t-series-and-c-series/power-panel-t-series/power-panel-ft50/",
    identifiers:[
      "6PFT50.0502-10B", "6PFT50.070G-10B", "6PFT50.101E-10B", "6PFT50.156B-10B", "6PFT50.215C-10B",
    ],
  },
  {
    manufacturer:"B&R Industrial Automation", family:"Power Panel T50 mobile",
    url:"https://www.br-automation.com/en/products/mobile-automation/power-panel-t50-mobile/",
    identifiers:[
      "6PMT50.0502-19B", "6PMT50.0702-19B", "6PMT50.101E-19B",
    ],
  },
].flatMap(({ manufacturer, family, url, identifiers, modelPrefix }) => identifiers.map((identifier) => ({
  manufacturer, identifier, family, category:"HMI devices",
  attributes:{ description:`${family} operator interface` },
  source:{ url, title:`${manufacturer} ${family} product documentation`, retrievedOn:"2026-11-28" },
  simulation:modelPrefix
    ? { status:"educational-model", model:`${modelPrefix}${identifier}`, limitations:"Ideal power-presence model for the documented three-terminal connector. Panel runtime is outside the model." }
    : { status:"reference-only", model:null, limitations:"Reference for product lookup. Panel wiring, physical interfaces, and operator-panel runtime are outside this catalog entry." },
})));

const brPowerPanelReferences = [
  {
    family:"Power Panel T50", url:"https://www.br-automation.com/en-us/products/hmi/power-panel-t-series-and-c-series/power-panel-t-series/power-panel-t50/",
    identifiers:[
      "6PPT50.0502-10A", "6PPT50.0502-10B", "6PPT50.0502-16A", "6PPT50.0502-16B",
      "6PPT50.0702-10A", "6PPT50.0702-10B", "6PPT50.0702-16A", "6PPT50.0702-16B",
      "6PPT50.101E-10A", "6PPT50.101E-10B", "6PPT50.101E-16A", "6PPT50.101E-16B",
      "6PPT50.121E-10A", "6PPT50.121E-10B", "6PPT50.121E-16A", "6PPT50.121E-16B",
      "6PPT50.156B-10A", "6PPT50.156B-10B", "6PPT50.156B-16A", "6PPT50.156B-16B",
    ],
  },
  {
    family:"Power Panel T80", url:"https://www.br-automation.com/en-us/products/hmi/power-panel-t-series-and-c-series/power-panel-t-series/power-panel-t80/",
    identifiers:[
      "6PPT80.0702-10A", "6PPT80.0702-10B", "6PPT80.0702-16A", "6PPT80.0702-16B",
      "6PPT80.101E-10A", "6PPT80.101E-10B", "6PPT80.101E-16A", "6PPT80.101E-16B",
      "6PPT80.121E-10A", "6PPT80.121E-10B", "6PPT80.121E-16A", "6PPT80.121E-16B",
      "6PPT80.156B-10A", "6PPT80.156B-10B", "6PPT80.156B-16A", "6PPT80.156B-16B",
    ],
  },
  {
    family:"Power Panel T30", url:"https://www.br-automation.com/en-us/products/hmi/power-panel-t-series-and-c-series/power-panel-t-series/power-panel-t30/",
    identifiers:[
      "6PPT30.043F-20B", "6PPT30.043F-20W", "6PPT30.043K-20B", "6PPT30.043K-20W",
      "6PPT30.0573-20B", "6PPT30.0573-20W", "6PPT30.057L-20B", "6PPT30.057L-20W",
      "6PPT30.0702-20B", "6PPT30.0702-20W", "6PPT30.070M-20B", "6PPT30.070M-20W",
      "6PPT30.101G-20B", "6PPT30.101G-20W", "6PPT30.101N-20B", "6PPT30.101N-20W",
    ],
  },
  {
    family:"Power Panel C50", url:"https://www.br-automation.com/en/products/hmi/power-panel-t-series-and-c-series/power-panel-c-series/power-panel-c50/",
    identifiers:[
      "4PPC50.0702-10A", "4PPC50.0702-10B", "4PPC50.0702-11A", "4PPC50.0702-11B",
      "4PPC50.0702-12A", "4PPC50.0702-12B", "4PPC50.0702-13A", "4PPC50.0702-13B",
      "4PPC50.101E-10A", "4PPC50.101E-10B", "4PPC50.101E-11A", "4PPC50.101E-11B",
      "4PPC50.101E-12A", "4PPC50.101E-12B", "4PPC50.101E-13A", "4PPC50.101E-13B",
      "4PPC50.121E-10A", "4PPC50.121E-10B", "4PPC50.121E-11A", "4PPC50.121E-11B",
      "4PPC50.121E-12A", "4PPC50.121E-12B", "4PPC50.121E-13A", "4PPC50.121E-13B",
      "4PPC50.156B-10A", "4PPC50.156B-10B", "4PPC50.156B-11A", "4PPC50.156B-11B",
      "4PPC50.156B-12A", "4PPC50.156B-12B", "4PPC50.156B-13A", "4PPC50.156B-13B",
    ],
  },
  {
    family:"Power Panel C70", url:"https://www.br-automation.com/en/products/hmi/power-panel-t-series-and-c-series/power-panel-c-series/power-panel-c70/",
    identifiers:[
      "4PPC70.0573-20B", "4PPC70.0573-20W", "4PPC70.0573-21B", "4PPC70.0573-21W",
      "4PPC70.0573-22B", "4PPC70.0573-22W", "4PPC70.0573-23B", "4PPC70.0573-23W",
      "4PPC70.057L-20B", "4PPC70.057L-20W", "4PPC70.057L-21B", "4PPC70.057L-21W",
      "4PPC70.057L-22B", "4PPC70.057L-22W", "4PPC70.057L-23B", "4PPC70.057L-23W",
      "4PPC70.0702-20B", "4PPC70.0702-20W", "4PPC70.0702-21B", "4PPC70.0702-21W",
      "4PPC70.0702-22B", "4PPC70.0702-22W", "4PPC70.0702-23B", "4PPC70.0702-23W",
      "4PPC70.070M-20B", "4PPC70.070M-20W", "4PPC70.070M-21B", "4PPC70.070M-21W",
      "4PPC70.070M-22B", "4PPC70.070M-22W", "4PPC70.070M-23B", "4PPC70.070M-23W",
      "4PPC70.101G-20B", "4PPC70.101G-20W", "4PPC70.101G-21B", "4PPC70.101G-21W",
      "4PPC70.101G-22B", "4PPC70.101G-22W", "4PPC70.101G-23B", "4PPC70.101G-23W",
      "4PPC70.101N-20B", "4PPC70.101N-20W", "4PPC70.101N-21B", "4PPC70.101N-21W",
      "4PPC70.101N-22B", "4PPC70.101N-22W", "4PPC70.101N-23B",
    ],
  },
  {
    family:"Power Panel C80", url:"https://www.br-automation.com/en/products/hmi/power-panel-t-series-and-c-series/power-panel-c-series/power-panel-c80/",
    identifiers:[
      "4PPC80.0573-10A", "4PPC80.0573-10B", "4PPC80.0573-11A", "4PPC80.0573-11B",
      "4PPC80.0573-12A", "4PPC80.0573-12B", "4PPC80.0573-13A", "4PPC80.0573-13B",
      "4PPC80.0702-10A", "4PPC80.0702-10B", "4PPC80.0702-11A", "4PPC80.0702-11B",
      "4PPC80.0702-12A", "4PPC80.0702-12B", "4PPC80.0702-13A", "4PPC80.0702-13B",
      "4PPC80.101E-10A", "4PPC80.101E-10B", "4PPC80.101E-11A", "4PPC80.101E-11B",
      "4PPC80.101E-12A", "4PPC80.101E-12B", "4PPC80.101E-13A", "4PPC80.101E-13B",
      "4PPC80.121E-10A", "4PPC80.121E-10B", "4PPC80.121E-11A", "4PPC80.121E-11B",
      "4PPC80.121E-12A", "4PPC80.121E-12B", "4PPC80.121E-13A", "4PPC80.121E-13B",
      "4PPC80.156B-10A", "4PPC80.156B-10B", "4PPC80.156B-11A", "4PPC80.156B-11B",
      "4PPC80.156B-12A", "4PPC80.156B-12B", "4PPC80.156B-13A", "4PPC80.156B-13B",
    ],
  },
  {
    family:"Power Panel C650", url:"https://www.br-automation.com/en/products/hmi/power-panel-t-series-and-c-series/power-panel-c-series/power-panel-c650/",
    identifiers:[
      "4PPC650.0702-020", "4PPC650.101E-020",
    ],
  },
].flatMap(({ family, url, identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"B&R Industrial Automation", identifier, family, category:"HMI devices",
  attributes:{ description:`B&R ${family} operator panel` },
  source:{ url, title:`B&R ${family} product lineup`, retrievedOn:"2026-11-28" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Panel wiring, physical interfaces, and panel or controller runtime are outside this catalog entry." },
})));

const omronWeintekPanelReferences = [
  {
    manufacturer:"Omron", family:"NA Series (-V2)", url:"https://www.ia.omron.com/products/family/3960/lineup.html",
    identifiers:[
      "NA5-15W101B-V2", "NA5-15W101S-V2", "NA5-12W101B-V2", "NA5-12W101S-V2", "NA5-9W001B-V2",
      "NA5-9W001S-V2", "NA5-7W001B-V2", "NA5-7W001S-V2",
    ],
  },
  {
    manufacturer:"Omron", family:"NS-B Series", url:"https://www.ia.omron.com/products/family/3983/lineup.html",
    identifiers:[
      "NB15W-TW01B-V1-S", "NB10W-TW01B-V1-S", "NB7W-TW01B-V1-S",
    ],
  },
  {
    manufacturer:"Omron", family:"NB Series (-V1)", url:"https://www.ia.omron.com/products/family/3894/lineup.html",
    identifiers:[
      "NB7W-TW00B-V1", "NB7W-TW01B-V1", "NB10W-TW01B-V1",
    ],
  },
  {
    manufacturer:"Weintek", family:"cMT X", url:"https://www.weintek.com/Download/Specification",
    identifiers:[
      "cMT1106X", "cMT2058XH", "cMT2078X", "cMT2102X", "cMT2108X2",
      "cMT2128X", "cMT2158X", "cMT2166X", "cMT2168X", "cMT3072XH2",
      "cMT3072XH3", "cMT3072XHT", "cMT3072XP", "cMT3092X", "cMT3102X",
      "cMT3106XM", "cMT3108XH", "cMT3108XP", "cMT3152X", "cMT3162X",
      "cMT3218XP",
    ],
  },
  {
    manufacturer:"Weintek", family:"iP Series", url:"https://www.weintek.com/Download/Specification",
    identifiers:[
      "MT8052iP", "MT8072iP", "MT8106iP",
    ],
  },
].flatMap(({ manufacturer, family, url, identifiers }) => identifiers.map((identifier) => ({
  manufacturer, identifier, family, category:"HMI devices",
  attributes:{ description:`${manufacturer} ${family} operator panel` },
  source:{ url, title:`${manufacturer} ${family} panel ordering information`, retrievedOn:"2026-11-28" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Panel wiring, physical interfaces, and operator-panel runtime are outside this catalog entry." },
})));

const proFacePanelReferences = [
  {
    family:"GP6000",
    url:"https://www.pro-face.com/otasuke/ql/GP6000_test/GP6000%20Series%20Standard%20Model%20User%20Guide/English/BM_GP6000%20Series%20Standard%20User%20Guide_DD00627115_files/ModelNumbersPartNumbers-97C29D1D.html",
    identifiers:[
      "PFXGP6300TAD", "PFXGP6400TAD", "PFXGP6500TAD", "PFXGP6500TADC",
      "PFXGP6500TAA", "PFXGP6500TMD", "PFXGP6500TMA", "PFXGP6600TAD",
      "PFXGP6600TADC", "PFXGP6600TADFZ26", "PFXGP6600TAA", "PFXGP6600TMD",
      "PFXGP6600TMA",
    ],
  },
  {
    family:"STM6000",
    url:"https://www.pro-face.com/otasuke/ql/STM6000/STM6000%20Series%20Hardware%20Manual/English/STM6000%20Series%20Hardware%20Manual_0000520148_files/ModelNumbersPartNumbersSTEP2_0000520157.html",
    identifiers:[
      "PFXSTM6200WAD", "PFXSTM6200WADE", "PFXSTM6400WAD", "PFXSTM6400WADE",
    ],
  },
  {
    family:"ET6000",
    url:"https://www.pro-face.com/otasuke/files/manual/ql/_ET6000/ET6000%20Series/English/ET6000%20Series%20Hardware%20Manual_0000486555_files/ModelNumbersPartNumbersREF_0000486420.html",
    identifiers:[
      "PFXET6400WAD", "PFXET6500WAD", "PFXET6600WAD", "PFXET6700WAD",
    ],
  },
  {
    family:"SP5000",
    url:"https://www.pro-face.com/otasuke/files/manual/gpproex/new/refer/mergedProjects/welcome/setup_mm_sp5000.htm",
    identifiers:[
      "PFXSP5500TPD", "PFXSP5600TPD", "PFXSP5660TPD", "PFXSP5700TPD",
      "PFXSP5700WCD", "PFXSP5800WCD", "PFXSP5400WAD", "PFXSP5500WAD",
      "PFXSP5600WAD", "PFXSP5600TAD", "PFXSP5490WAD", "PFXSP5690WAD",
      "PFXSP5790WAD",
    ],
  },
  {
    family:"ST6000",
    url:"https://www.pro-face.com/otasuke/files/manual/gpproex/test/WebhelpENG_build_20210118/mergedProjects/welcome/setup_mm_st6000.htm",
    identifiers:[
      "PFXST6200WADE", "PFXST6400WADE", "PFXST6500WADE", "PFXST6600WADE",
      "PFXST6700WADE",
    ],
  },
].flatMap(({ family, url, identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"Pro-face", identifier, family, category:"HMI devices",
  attributes:{ description:family === "SP5000" ? "HMI display module" : "HMI operator panel" },
  source:{ url, title:`Pro-face ${family} model numbers`, retrievedOn:"2026-11-24" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Panel wiring, physical interfaces, and operator-panel runtime are outside this catalog entry." },
})));

const rockwellDistributedAnalogIoReferences = [
  ["Compact 5000", "5069-TD001P-EN-P", "td/5069-td001_-en-p.pdf",
    ["5069-IF4IH","5069-IF8","5069-IY4","5069-IY4K"],
    ["5069-OF4","5069-OF4K","5069-OF4IH","5069-OF8"]],
  ["POINT I/O", "1734-SG001J-EN-P", "sg/1734-sg001_-en-p.pdf",
    ["1734-IE2C","1734-IE2CK","1734-IE2V","1734-IE2VK","1734-IE4C","1734-IE4CK","1734-IE8C","1734-IE8CK"],
    ["1734-OE2C","1734-OE2CK","1734-OE2V","1734-OE2VK","1734-OE4C","1734-OE4CK"]],
].flatMap(([family, publication, document, inputs, outputs]) =>
  [["input", inputs], ["output", outputs]].flatMap(([catalogSignalGroup, identifiers]) =>
    identifiers.map((identifier) => ({
      manufacturer:"Rockwell Automation", identifier, family, category:"Analog I/O modules",
      attributes:{ description:`${family} analog ${catalogSignalGroup} module`, catalogSignalGroup },
      simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Wiring, conversion and controller bus behavior are outside this entry." },
      source:{
        url:`https://literature.rockwellautomation.com/idc/groups/literature/documents/${document}`,
        title:`Rockwell Automation ${publication}, ${family} analog I/O specifications`, retrievedOn:"2026-11-28",
      },
    })),
  ),
);

const rockwellDistributedDigitalIoReferences = [
  {
    family:"Compact 5000", publication:"5069-TD001P-EN-P",
    url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/td/5069-td001_-en-p.pdf",
    groups:[
      ["input", [
        "5069-IA16", "5069-IB16", "5069-IB16F", "5069-IB16K", "5069-IB32",
        "5069-IB6F-3W", "5069-IB8S", "5069-IB8SK",
      ]],
      ["output", [
        "5069-OA16", "5069-OB8", "5069-OB16", "5069-OB16F", "5069-OB32",
        "5069-OB16K", "5069-OW4I", "5069-OW16", "5069-OX4I", "5069-OBV8S",
        "5069-OBV8SK",
      ]],
    ],
  },
  {
    family:"POINT I/O", publication:"1734-SG001J-EN-P",
    url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/sg/1734-sg001_-en-p.pdf",
    groups:[
      ["input", [
        "1734-IA2", "1734-IA4", "1734-IA4K", "1734-IM2", "1734-IM4",
        "1734-IB2", "1734-IB4", "1734-IB4K", "1734-IB4D", "1734-IB8",
        "1734-IB8K", "1734-IV2", "1734-IV4", "1734-IV8", "1734-IV8K",
        "1734-IB8S", "1734-IB8SK",
      ]],
      ["output", [
        "1734-OA2", "1734-OA4", "1734-OA4K", "1734-OB2", "1734-OB2E",
        "1734-OB2EP", "1734-OB4", "1734-OB4K", "1734-OB4E", "1734-OB8",
        "1734-OB8K", "1734-OB8E", "1734-OB8EK", "1734-OV2E", "1734-OV4E",
        "1734-OV8E", "1734-OV8EK", "1734-OW2", "1734-OW4", "1734-OW4K",
        "1734-OX2", "1734-OB8S", "1734-OB8SK", "1734-OBV2S", "1734-OBV2SK",
      ]],
      ["mixed input/output", [
        "1734-8CFG", "1734-8CFGDLX",
      ]],
    ],
  },
].flatMap(({ family, publication, url, groups }) => groups.flatMap(([catalogSignalGroup, identifiers]) => identifiers.map((identifier) => ({
  manufacturer:"Rockwell Automation", identifier, family, category:"Digital I/O modules",
  attributes:{ description:`${family} digital ${catalogSignalGroup} module`, catalogSignalGroup },
  source:{ url, title:`Rockwell Automation ${publication}, ${family} module specifications`, retrievedOn:"2026-11-28" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Field wiring, channel behavior, and controller bus operation are outside this catalog entry." },
}))));

const rockwellControlLogixDigitalIoReferences = [
  ["input", [
    "1756-IA8D", "1756-IA8DK", "1756-IA16", "1756-IA16K", "1756-IA16I",
    "1756-IA16IK", "1756-IA32", "1756-IA32K", "1756-IM16I", "1756-IM16IK",
    "1756-IN16", "1756-IN16K", "1756-IB16", "1756-IB16K", "1756-IB16XT",
    "1756-IB16D", "1756-IB16DK", "1756-IB16I", "1756-IB16IK", "1756-IB16IF",
    "1756-IB16IFK", "1756-IB16ISOE", "1756-IB16ISOEK", "1756-IB32", "1756-IB32K",
    "1756-IB32XT", "1756-IC16", "1756-IG16", "1756-IG16K", "1756-IH16I",
    "1756-IH16IK", "1756-IH16ISOE", "1756-IH16ISOEK", "1756-IV16", "1756-IV16K",
    "1756-IV32", "1756-IV32K", "1756-IT16", "1756-IT16K",
  ]],
  ["output", [
    "1756-OA8", "1756-OA8K", "1756-OA8D", "1756-OA8E", "1756-OA16",
    "1756-OA16K", "1756-OA16I", "1756-OA16IK", "1756-ON8", "1756-ON8K",
    "1756-OB8", "1756-OB8K", "1756-OB8EI", "1756-OB8EIK", "1756-OB16D",
    "1756-OB16DK", "1756-OB16E", "1756-OB16EK", "1756-OB16I", "1756-OB16IK",
    "1756-OB16IEF", "1756-OB16IEFK", "1756-OB16IEFS", "1756-OB16IEFSK", "1756-OB16IS",
    "1756-OB32", "1756-OB32K", "1756-OB32XT", "1756-OC8", "1756-OC8K",
    "1756-OG16", "1756-OG16K",
  ]],
].flatMap(([catalogSignalGroup, identifiers]) => identifiers.map((identifier) => ({
  manufacturer:"Rockwell Automation", identifier, family:"ControlLogix 1756", category:"Digital I/O modules",
  attributes:{ description:`ControlLogix 1756 digital ${catalogSignalGroup} module`, catalogSignalGroup },
  source:{ url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/td/1756-td002_-en-e.pdf", title:"Rockwell Automation 1756-TD002T-EN-E, Available 1756 I/O Modules", retrievedOn:"2026-11-28" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Field wiring, channel behavior, and controller bus operation are outside this catalog entry." },
})));

const mitsubishiDigitalIoReferences = [
  {
    family:"MELSEC-L", channelGroup:"input", retrievedOn:"2026-11-29",
    url:"https://dl.mitsubishielectric.com/dl/fa/document/manual/plc/sh080888eng/sh080888engj.pdf",
    identifiers:[
      "LX10", "LX28", "LX40C6", "LX41C4", "LX42C4",
    ],
  },
  {
    family:"MELSEC-L", channelGroup:"output", retrievedOn:"2026-11-29",
    url:"https://dl.mitsubishielectric.com/dl/fa/document/manual/plc/sh080888eng/sh080888engj.pdf",
    identifiers:[
      "LY10R2", "LY18R2A", "LY20S6", "LY28S1A", "LY40NT5P",
      "LY41NT1P", "LY42NT1P", "LY40PT5P", "LY41PT1P", "LY42PT1P",
    ],
  },
  {
    family:"MELSEC-L", channelGroup:"mixed input/output", retrievedOn:"2026-11-29",
    url:"https://dl.mitsubishielectric.com/dl/fa/document/manual/plc/sh080888eng/sh080888engj.pdf",
    identifiers:[
      "LH42C4NT1P", "LH42C4PT1P",
    ],
  },
  {
    family:"MELSEC iQ-R", channelGroup:"input",
    url:"https://www.mitsubishielectric.com/fa/products/cnt/plcr/pmerit/io/spec.html",
    identifiers:[
      "RX40C7-TS", "RX40C7", "RX41C4-TS", "RX41C4", "RX42C4",
      "RX70C4", "RX71C4", "RX72C4", "RX40PC6H", "RX40NC6H",
      "RX41C6HS", "RX61C6HS", "RX40NC6B", "RX40NC6S-TS", "RX28",
      "RX10-TS", "RX10",
    ],
  },
  {
    family:"MELSEC iQ-R", channelGroup:"output",
    url:"https://www.mitsubishielectric.com/fa/products/cnt/plcr/pmerit/io/spec.html",
    identifiers:[
      "RY40NT5P-TS", "RY40NT5P", "RY41NT2P-TS", "RY41NT2P", "RY42NT2P",
      "RY40PT5P-TS", "RY40PT5P", "RY41PT1P-TS", "RY41PT1P", "RY42PT1P",
      "RY41NT2H", "RY41PT2H", "RY40PT5B", "RY48PT20S-TS", "RY18R2A",
      "RY10R2-TS", "RY10R2", "RY20S6",
    ],
  },
  {
    family:"MELSEC iQ-R", channelGroup:"mixed input/output",
    url:"https://www.mitsubishielectric.com/fa/products/cnt/plcr/pmerit/io/spec.html",
    identifiers:[
      "RH42C4NT2P",
    ],
  },
  {
    family:"MELSEC Q", channelGroup:"input",
    url:"https://www.mitsubishielectric.com/fa/products/cnt/plcq/pmerit/io/index.html",
    identifiers:[
      "QX28", "QX70H", "QX70", "QX40", "QX40-TS",
      "QX40-S1", "QX40H", "QX80", "QX80H", "QX80-TS",
      "QX50", "QX10", "QX10-TS", "QX71", "QX41",
      "QX41-S1", "QX41-S2", "QX81", "QX81-S2", "QX72",
      "QX42", "QX42-S1", "QX82", "QX82-S1",
    ],
  },
  {
    family:"MELSEC Q", channelGroup:"output",
    url:"https://www.mitsubishielectric.com/fa/products/cnt/plcq/pmerit/io/index.html",
    identifiers:[
      "QY18A", "QY68A", "QY10", "QY10-TS", "QY22",
      "QY40P", "QY40P-TS", "QY50", "QY80", "QY80-TS",
      "QY71", "QY41H", "QY41P", "QY81P", "QY42P",
      "QY82P",
    ],
  },
  {
    family:"MELSEC Q", channelGroup:"mixed input/output",
    url:"https://www.mitsubishielectric.com/fa/products/cnt/plcq/pmerit/io/index.html",
    identifiers:[
      "QX48Y57", "QH42P", "QX41Y41P",
    ],
  },
  {
    family:"MELSEC iQ-F", channelGroup:"input",
    url:"https://www.mitsubishielectric.com/fa/products/cnt/plcf/pmerit/io/index.html",
    identifiers:[
      "FX5-16EX/ES",
    ],
  },
  {
    family:"MELSEC iQ-F", channelGroup:"output",
    url:"https://www.mitsubishielectric.com/fa/products/cnt/plcf/pmerit/io/index.html",
    identifiers:[
      "FX5-16EYR/ES", "FX5-16EYT/ES", "FX5-16EYT/ESS",
    ],
  },
  {
    family:"MELSEC iQ-F", channelGroup:"mixed input/output",
    url:"https://www.mitsubishielectric.com/fa/products/cnt/plcf/pmerit/io/index.html",
    identifiers:[
      "FX5-32ER/ES", "FX5-32ET/ES", "FX5-32ET/ESS", "FX5-32ER/DS", "FX5-32ET/DS",
      "FX5-32ET/DSS", "FX5-16ER/ES", "FX5-16ET/ES", "FX5-16ET/ESS",
    ],
  },
].flatMap(({ family, channelGroup, url, identifiers, retrievedOn = "2026-11-28" }) => identifiers.map((identifier) => ({
  manufacturer:"Mitsubishi Electric", identifier, family, category:"Digital I/O modules",
  attributes:{ description:`${family} digital ${channelGroup} module`, catalogSignalGroup:channelGroup },
  source:{ url, title:`Mitsubishi Electric ${family} digital I/O product lineup`, retrievedOn },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Field wiring, channel behavior, and controller bus operation are outside this catalog entry." },
})));

const omronDigitalIoReferences = [
  {
    family:"NX", channelGroup:"input",
    url:"https://www.ia.omron.com/products/family/3185/lineup.html",
    identifiers:[
      "NX-ID3317", "NX-ID3343", "NX-ID3344", "NX-ID3417", "NX-ID3443",
      "NX-ID3444", "NX-ID4342", "NX-ID4442", "NX-ID5342", "NX-ID5442",
      "NX-ID6342", "NX-ID6442", "NX-ID5142", "NX-ID6142", "NX-IA3117",
    ],
  },
  {
    family:"NX", channelGroup:"output",
    url:"https://www.ia.omron.com/products/family/3185/lineup.html",
    identifiers:[
      "NX-OD2154", "NX-OD2258", "NX-OD3121", "NX-OD3153", "NX-OD3256",
      "NX-OD3257", "NX-OD3268", "NX-OD4121", "NX-OD4256", "NX-OD5121",
      "NX-OD5256", "NX-OD6121", "NX-OD6256", "NX-OC2633", "NX-OC2733",
      "NX-OC4633",
    ],
  },
  {
    family:"NX", channelGroup:"mixed input/output",
    url:"https://www.ia.omron.com/products/family/3185/lineup.html",
    identifiers:[
      "NX-MD6121", "NX-MD6256",
    ],
  },
  {
    family:"CJ", channelGroup:"input",
    url:"https://www.ia.omron.com/products/family/2054/lineup.html",
    identifiers:[
      "CJ1W-ID201", "CJ1W-ID211", "CJ1W-ID212", "CJ1W-ID231", "CJ1W-ID232",
      "CJ1W-ID233", "CJ1W-ID261", "CJ1W-ID262", "CJ1W-IA201", "CJ1W-IA111",
    ],
  },
  {
    family:"CJ", channelGroup:"output",
    url:"https://www.ia.omron.com/products/family/2055/lineup.html",
    identifiers:[
      "CJ1W-OC201", "CJ1W-OC211", "CJ1W-OA201", "CJ1W-OA201-1", "CJ1W-OD201",
      "CJ1W-OD203", "CJ1W-OD211", "CJ1W-OD213", "CJ1W-OD231", "CJ1W-OD233",
      "CJ1W-OD234", "CJ1W-OD261", "CJ1W-OD263", "CJ1W-OD202", "CJ1W-OD204",
      "CJ1W-OD212", "CJ1W-OD232", "CJ1W-OD262",
    ],
  },
].flatMap(({ family, channelGroup, url, identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"Omron", identifier, family, category:"Digital I/O modules",
  attributes:{ description:`Omron ${family} digital ${channelGroup} unit`, catalogSignalGroup:channelGroup },
  source:{ url, title:`Omron ${family} digital I/O lineup`, retrievedOn:"2026-11-28" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Field wiring, channel behavior, and controller bus operation are outside this catalog entry." },
})));

const beckhoffFieldDigitalReferences = [
  {
    family:"EtherCAT Box", channelGroup:"input",
    url:"https://www.beckhoff.com/en-us/products/i-o/ethercat-box/tabular-product-overview/",
    identifiers:[
      "EP1839-0022", "EP1839-0042", "EP1008-0001", "EP1008-0002", "EP1809-0021",
      "EP1809-0022", "EP1008-0701", "EP1008-0022", "EP1809-0042", "EP1018-0001",
      "EP1018-0002", "EP1819-0021", "EP1819-0022", "EP1018-4002", "EP1819-0005",
      "EP1816-0003", "EP1816-0703", "EP1816-0008", "EP1816-3008", "EP1816-1008",
      "EP1098-0001", "EP1258-0001", "EP1258-0002", "EP1258-0502", "EP1518-0002",
      "EP1908-0002", "EP1918-0002", "EPX1058-0022",
    ],
  },
  {
    family:"EtherCAT Box", channelGroup:"output",
    url:"https://www.beckhoff.com/en-us/products/i-o/ethercat-box/tabular-product-overview/",
    identifiers:[
      "EP2008-0001", "EP2008-0002", "EP2839-0022", "EP2008-0701", "EP2008-0022",
      "EP2809-0021", "EP2809-0022", "EP2816-0003", "EP2816-0004", "EP2816-0008",
      "EP2816-0010", "EP2817-0008", "EP2809-0042", "EP2839-0042", "EP2028-0001",
      "EP2028-0002", "EP2038-0001", "EP2038-0002", "EP2028-0032", "EP2038-0042",
      "EP2918-0032", "EP2624-0002", "EP2534-0002",
    ],
  },
  {
    family:"EtherCAT Box", channelGroup:"mixed input/output",
    url:"https://www.beckhoff.com/en-us/products/i-o/ethercat-box/tabular-product-overview/",
    identifiers:[
      "EP1859-0042", "EP1957-0022", "EP2308-0001", "EP2308-0002", "EP2318-0001",
      "EP2318-0002", "EP2316-0003", "EP2316-0008", "EP2328-0001", "EP2328-0002",
      "EP2338-0001", "EP2338-0002", "EP2339-0021", "EP2339-0022", "EP2338-1001",
      "EP2338-1002", "EP2339-0121", "EP2338-2002", "EP2349-0021", "EP2349-0022",
      "EP2338-3002", "EP2339-0003", "EP2339-0703", "EP2339-0042",
    ],
  },
  {
    family:"Bus Terminal", channelGroup:"input",
    url:"https://www.beckhoff.com/en-us/products/i-o/bus-terminals/kl1xxx-digital-input/tabular-product-overview/",
    identifiers:[
      "KL1124", "KL1002", "KL1104", "KL1804", "KL1808",
      "KL1809", "KM1002", "KL1402", "KL1302", "KL1404",
      "KL1304", "KL1408", "KM1004", "KL1052", "KL1154",
      "KL1184", "KL1488", "KL1889", "KM1008", "KL1212",
      "KL1362", "KL1862", "KL1862-0010", "KL1012",
      "KL1412", "KL1114", "KL1814", "KL1418", "KL1819",
      "KM1012", "KL1312", "KL1314", "KM1014", "KL1414",
      "KL1434", "KM1018", "KL1164", "KL1194", "KL1498",
      "KL1872", "KL1232", "KL1382", "KL1904", "KM1644",
      "KL1501", "KL1512", "KL1032", "KL1712-0060", "KL1712",
      "KL1702", "KL1722", "KL1704", "KL1352",
    ],
  },
  {
    family:"Bus Terminal", channelGroup:"output",
    url:"https://www.beckhoff.com/en-us/products/i-o/bus-terminals/kl2xxx-digital-output/tabular-product-overview/",
    identifiers:[
      "KL2124", "KL2012", "KL2114", "KL2808", "KL2809",
      "KM2002", "KL2032", "KL2134", "KM2004", "KL2404",
      "KL2408", "KM2008", "KL2212", "KL2819", "KM2042",
      "KL2184", "KL2488", "KL2889", "KL2872",
      "KL2872-0010", "KL2022", "KL2424", "KL2828", "KL2432",
      "KL2434", "KL2442", "KL2904", "KL2784", "KL2794",
      "KL2798", "KL2701", "KL2702", "KL2641", "KL2602",
      "KL2622", "KL2634", "KM2604", "KL2602-0010", "KL2622-0010",
      "KM2614", "KL2652", "KM2642", "KL2631", "KL2612",
      "KL2692", "KM2652", "KL2712", "KL2722", "KL2732",
      "KL2502", "KL2512", "KL2535", "KL2545", "KL2521",
      "KL2751", "KL2761",
    ],
  },
  {
    family:"Bus Terminal", channelGroup:"mixed input/output",
    url:"https://www.beckhoff.com/en-us/products/i-o/bus-terminals/kl1xxx-digital-input/kl1859.html",
    identifiers:["KL1859"],
  },
].flatMap(({ family, channelGroup, url, identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"Beckhoff", identifier, family, category:"Digital I/O modules",
  attributes:{ description:`Beckhoff ${family} digital ${channelGroup} module`, catalogSignalGroup:channelGroup },
  source:{ url, title:`Beckhoff ${family} tabular product overview`, retrievedOn:"2026-11-28" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Field wiring, channel behavior, network communication, and safety validation are outside this catalog entry." },
})));

const modiconDigitalIoReferences = [
  {
    family:"Twido", signal:"input",
    url:"https://www.se.com/fr/fr/faqs/FA17373/",
    identifiers:[
      "TWDDAI8DT", "TWDDDI16DK", "TWDDDI16DT", "TWDDDI32DK",
      "TWDDDI8DT",
    ],
  },
  {
    family:"Twido", signal:"output",
    url:"https://www.se.com/fr/fr/faqs/FA17373/",
    identifiers:[
      "TWDDDO16TK", "TWDDDO16UK", "TWDDDO32TK", "TWDDDO32UK",
      "TWDDDO8TT", "TWDDDO8UT", "TWDDRA16RT", "TWDDRA8RT",
    ],
  },
  {
    family:"Twido", signal:"mixed input/output",
    url:"https://www.se.com/fr/fr/faqs/FA17373/",
    identifiers:[
      "TWDDMM24DRF", "TWDDMM8DRT",
    ],
  },
  {
    family:"Modicon STB", signal:"input",
    url:"https://iportal.se.com/Contents/docs/IP%2020%20DISTRIBUTED%20INPUTS_OUTPUTS%20MODICON%20STB_CATALOG.PDF",
    identifiers:[
      "STBDDI3425K", "STBDDI3615K", "STBDDI3725KS", "STBDDI3725KC", "STBDDI3725",
      "STBDDI3230K", "STBDDI3420K", "STBDDI3610K", "STBDAI5230K", "STBDAI5260K",
      "STBDAI7220K",
    ],
  },
  {
    family:"Modicon STB", signal:"output",
    url:"https://iportal.se.com/Contents/docs/IP%2020%20DISTRIBUTED%20INPUTS_OUTPUTS%20MODICON%20STB_CATALOG.PDF",
    identifiers:[
      "STBDDO3415K", "STBDDO3605K", "STBDDO3705KS", "STBDDO3705KC", "STBDDO3705",
      "STBDDO3200K", "STBDDO3230K", "STBDDO3410K", "STBDDO3600K", "STBDRC3210K",
      "STBDRA3290K", "STBDAO5260K", "STBDAO8210K",
    ],
  },
  {
    family:"Modicon TM5 Compact", signal:"mixed input/output",
    url:"https://download.se.com/files?p_Doc_Ref=DIA3ED2131204EN",
    identifiers:["TM5C12D8T", "TM5C24D12R", "TM5C24D18T"],
  },
  {
    family:"Modicon TM5 Compact", signal:"mixed input/output",
    url:"https://download.se.com/files?p_Doc_Ref=EIO0000001058",
    identifiers:["TM5C12D6T6L"],
  },
  {
    family:"Modicon TM7", signal:"input",
    url:"https://download.se.com/files?p_Doc_Ref=DIA3ED2140405EN",
    identifiers:["TM7BDI8B", "TM7BDI16B", "TM7BDI16A"],
  },
  {
    family:"Modicon TM7", signal:"output",
    url:"https://download.se.com/files?p_Doc_Ref=DIA3ED2140405EN",
    identifiers:["TM7BDO8TAB"],
  },
  {
    family:"Modicon TM7", signal:"mixed input/output",
    url:"https://download.se.com/files?p_Doc_Ref=DIA3ED2140405EN",
    identifiers:["TM7BDM8B", "TM7BDM16A", "TM7BDM16B"],
  },
  {
    family:"Modicon TM5", signal:"input",
    url:"https://download.se.com/files?p_Doc_Ref=EIO0000001058",
    identifiers:[
      "TM5SDI2D", "TM5SDI2DF", "TM5SDI4D", "TM5SDI6D", "TM5SDI12D",
      "TM5SDI2A", "TM5SDI4A", "TM5SDI6U",
    ],
  },
  {
    family:"Modicon TM5", signal:"output",
    url:"https://download.se.com/files?p_Doc_Ref=EIO0000001058",
    identifiers:[
      "TM5SDO2T", "TM5SDO4T", "TM5SDO4TA", "TM5SDO6T", "TM5SDO8TA",
      "TM5SDO12T", "TM5SDO2R", "TM5SDO4R", "TM5SDO2S",
    ],
  },
  {
    family:"Modicon TM5", signal:"input",
    url:"https://download.se.com/files?p_Doc_Ref=DIA3ED2131204EN",
    identifiers:[
      "TM5SDI16D",
    ],
  },
  {
    family:"Modicon TM5", signal:"output",
    url:"https://download.se.com/files?p_Doc_Ref=DIA3ED2131204EN",
    identifiers:[
      "TM5SDO16T",
    ],
  },
  {
    family:"Modicon TM5", signal:"mixed input/output",
    url:"https://download.se.com/files?p_Doc_Ref=DIA3ED2131204EN",
    identifiers:[
      "TM5SDM12DT", "TM5SDM8DTS", "TM5SMM6D2L",
    ],
  },
  {
    family:"Modicon X80", signal:"input",
    url:"https://download.se.com/files?p_Doc_Ref=EIO0000002626",
    identifiers:[
      "BMXDAI1602H", "BMXDAI1603H", "BMXDAI1604H", "BMXDAI1614H", "BMXDAI1615H",
      "BMXDDI1602H", "BMXDDI1603H", "BMXDDI3203H", "BMXDDI3232H", "BMXDDI3202KH",
    ],
  },
  {
    family:"Modicon X80", signal:"output",
    url:"https://download.se.com/files?p_Doc_Ref=EIO0000002626",
    identifiers:[
      "BMXDAO1615H", "BMXDDO3202H", "BMXDRA0805", "BMXDRA0805H", "BMXDRA0815H",
      "BMXDRA1605H", "BMXDRC0805H",
    ],
  },
  {
    family:"Modicon X80", signal:"output",
    url:"https://ckm-content.se.com/ckmContent/sfc/servlet.shepherd/document/download/0698V00000mTZV7QAO",
    identifiers:[
      "BMXDDO3202KC", "BMXDDO6402KC",
    ],
  },
  {
    family:"Modicon Premium", signal:"input",
    url:"https://iportal.se.com/Contents/docs/SQD-TSXTLYEX_User%20guide.pdf",
    identifiers:[
      "TSXDEY08D2", "TSXDEY16D2", "TSXDEY16D3", "TSXDEY16A2", "TSXDEY16A3",
      "TSXDEY16A4", "TSXDEY16A5", "TSXDEY16FK", "TSXDEY32D2K", "TSXDEY32D3K",
      "TSXDEY64D2K",
    ],
  },
  {
    family:"Modicon Premium", signal:"output",
    url:"https://iportal.se.com/Contents/docs/SQD-TSXTLYEX_User%20guide.pdf",
    identifiers:[
      "TSXDSY08T2", "TSXDSY08T22", "TSXDSY08T31", "TSXDSY16T2", "TSXDSY16T3",
      "TSXDSY08R5", "TSXDSY08R4D", "TSXDSY08R5A", "TSXDSY16R5", "TSXDSY08S5",
      "TSXDSY16S5", "TSXDSY16S4", "TSXDSY32T2K", "TSXDSY64T2K",
    ],
  },
  {
    family:"Modicon Premium", signal:"mixed input/output",
    url:"https://iportal.se.com/Contents/docs/SQD-TSXTLYEX_User%20guide.pdf",
    identifiers:[
      "TSXDMY28FK", "TSXDMY28RFK",
    ],
  },
  {
    family:"Modicon Premium", signal:"input",
    url:"https://iportal.se.com/Contents/docs/MODICON%20PREMIUM%20AUTOMATION%20CATALOGUE.PDF",
    identifiers:[
      "TSXDEY08D2C", "TSXDEY16D2C", "TSXDEY16D3C", "TSXDEY16A2C", "TSXDEY16A3C",
      "TSXDEY16A4C", "TSXDEY16A5C", "TSXDEY16FKC", "TSXDEY32D2KC", "TSXDEY32D3KC",
      "TSXDEY64D2KC",
    ],
  },
  {
    family:"Modicon Premium", signal:"output",
    url:"https://iportal.se.com/Contents/docs/MODICON%20PREMIUM%20AUTOMATION%20CATALOGUE.PDF",
    identifiers:[
      "TSXDSY08T2C", "TSXDSY08T22C", "TSXDSY08T31C", "TSXDSY16T2C", "TSXDSY16T3C",
      "TSXDSY08R5C", "TSXDSY08R4DC", "TSXDSY08R5AC", "TSXDSY16R5C", "TSXDSY16S4C",
      "TSXDSY32T2KC", "TSXDSY64T2KC",
    ],
  },
  {
    family:"Modicon Premium", signal:"mixed input/output",
    url:"https://iportal.se.com/Contents/docs/MODICON%20PREMIUM%20AUTOMATION%20CATALOGUE.PDF",
    identifiers:[
      "TSXDMY28FKC", "TSXDMY28RFKC",
    ],
  },
  {
    family:"Modicon Quantum", signal:"input",
    url:"https://download.se.com/files?p_Doc_Ref=35010516K01000",
    identifiers:[
      "140DAI34000", "140DAI44000", "140DAI54000", "140DAI54300", "140DAI74000",
      "140DDI84100", "140DDI67300", "140DAI35300", "140DAI45300", "140DAI55300",
      "140DAI75300", "140DDI15310", "140DDI35300", "140DDI35310", "140DDI85300",
      "140DSI35300", "140DII33000", "140SDI95300S",
    ],
  },
  {
    family:"Modicon Quantum", signal:"output",
    url:"https://download.se.com/files?p_Doc_Ref=35010516K01000",
    identifiers:[
      "140DDO15310", "140DDO35300", "140DDO35301", "140DDO35310", "140DDO36400",
      "140DDO84300", "140DDO88500", "140DAO84000", "140DAO84010", "140DAO84210",
      "140DAO84220", "140DAO85300", "140DRA84000", "140DRC83000", "140DVO85300",
      "140DIO33000", "140SDO95300S",
    ],
  },
  {
    family:"Modicon Quantum", signal:"mixed input/output",
    url:"https://download.se.com/files?p_Doc_Ref=35010516K01000",
    identifiers:[
      "140DDM39000", "140DDM69000", "140DAM59000",
    ],
  },
  {
    family:"Modicon Momentum", signal:"input",
    url:"https://download.se.com/files?p_Doc_Ref=31001697K01000&p_File_Name=31001697_K01_000_22.pdf&p_enDocType=User+guide",
    identifiers:[
      "170ADI34000", "170ADI35000", "170ADI54050", "170ADI74050",
    ],
  },
  {
    family:"Modicon Momentum", signal:"output",
    url:"https://download.se.com/files?p_Doc_Ref=31001697K01000&p_File_Name=31001697_K01_000_22.pdf&p_enDocType=User+guide",
    identifiers:[
      "170ADO34000", "170ADO35000", "170ADO53050", "170ADO54050", "170ADO73050",
      "170ADO74050", "170ADO83030",
    ],
  },
  {
    family:"Modicon Momentum", signal:"mixed input/output",
    url:"https://download.se.com/files?p_Doc_Ref=31001697K01000&p_File_Name=31001697_K01_000_22.pdf&p_enDocType=User+guide",
    identifiers:[
      "170ADM35010", "170ADM35011", "170ADM35015", "170ADM37010", "170ADM39010",
      "170ADM39030", "170ADM39031", "170ADM54080", "170ADM69050", "170ADM69051",
      "170ADM85010", "170ARM37030",
    ],
  },
  {
    family:"Modicon Momentum", signal:"input",
    url:"https://www.se.com/no/no/faqs/FA198167/",
    identifiers:[
      "170ADI35000C",
    ],
  },
  {
    family:"Modicon Momentum", signal:"output",
    url:"https://www.se.com/no/no/faqs/FA198167/",
    identifiers:[
      "170ADO34000C",
    ],
  },
  {
    family:"Modicon Momentum", signal:"mixed input/output",
    url:"https://www.se.com/no/no/faqs/FA198167/",
    identifiers:[
      "170ADM35010C", "170ADM39030C",
    ],
  },
  {
    family:"Modicon X80", signal:"input",
    url:"https://download.se.com/files?p_Doc_Ref=DIA6ED2131203EN&p_File_Name=DIA6ED2131203EN.pdf&p_enDocType=Catalog",
    identifiers:[
      "BMXDAI0805", "BMXDAI0814", "BMXDDI1602", "BMXDDI1603", "BMXDDI1604T",
      "BMXDAI1602", "BMXDAI1603", "BMXDAI1604", "BMXDAI1614", "BMXDAI16142",
      "BMXDAI1615", "BMXDDI6402K", "BMXDDI6402KH", "BMXDDI3203", "BMXDDI3232",
      "BMXDDI3202K",
    ],
  },
  {
    family:"Modicon X80", signal:"output",
    url:"https://download.se.com/files?p_Doc_Ref=DIA6ED2131203EN&p_File_Name=DIA6ED2131203EN.pdf&p_enDocType=Catalog",
    identifiers:[
      "BMXDDO1602", "BMXDDO1602H", "BMXDDO1612", "BMXDDO1612H", "BMXDDO3202",
      "BMXDAO1605", "BMXDAO1615", "BMXDDO3202K", "BMXDDO6402K", "BMXDRA0804T",
      "BMXDRA0815", "BMXDRC0805", "BMXDRA1605",
    ],
  },
  {
    family:"Modicon X80", signal:"mixed input/output",
    url:"https://download.se.com/files?p_Doc_Ref=DIA6ED2131203EN&p_File_Name=DIA6ED2131203EN.pdf&p_enDocType=Catalog",
    identifiers:[
      "BMXDDM16022", "BMXDDM16025", "BMXDDM3202K", "BMXDDM16022H", "BMXDDM16025H",
    ],
  },
  {
    family:"Modicon TM2", signal:"input",
    url:"https://download.se.com/files?p_Doc_Ref=DIA3ED2160102EN",
    identifiers:[
      "TM2DDI8DT", "TM2DAI8DT", "TM2DDI16DT", "TM2DDI16DK", "TM2DDI32DK",
    ],
  },
  {
    family:"Modicon TM2", signal:"output",
    url:"https://download.se.com/files?p_Doc_Ref=EIO0000003313&p_File_Name=M221-Hardware-Guide-EN-EIO0000003313-04.pdf&p_enDocType=User+guide",
    identifiers:[
      "TM2DRA8RT", "TM2DRA16RT", "TM2DDO8UT", "TM2DDO8TT", "TM2DDO16UK", "TM2DDO16TK",
      "TM2DDO32UK", "TM2DDO32TK",
    ],
  },
  {
    family:"Modicon TM2", signal:"mixed input/output",
    url:"https://download.se.com/files?p_Doc_Ref=EIO0000003313&p_File_Name=M221-Hardware-Guide-EN-EIO0000003313-04.pdf&p_enDocType=User+guide",
    identifiers:[
      "TM2DMM8DRT", "TM2DMM24DRF",
    ],
  },
  {
    family:"Modicon TM3", signal:"input",
    url:"https://download.se.com/files?p_Doc_Ref=EIO0000003313&p_File_Name=M221-Hardware-Guide-EN-EIO0000003313-04.pdf&p_enDocType=User+guide",
    identifiers:[
      "TM3DI8A", "TM3DI8", "TM3DI8G", "TM3DI16", "TM3DI16G", "TM3DI16K",
      "TM3DI32K",
    ],
  },
  {
    family:"Modicon TM3", signal:"output",
    url:"https://download.se.com/files?p_Doc_Ref=EIO0000003313&p_File_Name=M221-Hardware-Guide-EN-EIO0000003313-04.pdf&p_enDocType=User+guide",
    identifiers:[
      "TM3DQ8R", "TM3DQ8RG", "TM3DQ8T", "TM3DQ8TG", "TM3DQ8U", "TM3DQ8UG",
      "TM3DQ16R", "TM3DQ16RG", "TM3DQ16T", "TM3DQ16TG", "TM3DQ16U", "TM3DQ16UG",
      "TM3DQ16TK", "TM3DQ16UK", "TM3DQ32TK", "TM3DQ32UK",
    ],
  },
  {
    family:"Modicon TM3", signal:"mixed input/output",
    url:"https://download.se.com/files?p_Doc_Ref=EIO0000003313&p_File_Name=M221-Hardware-Guide-EN-EIO0000003313-04.pdf&p_enDocType=User+guide",
    identifiers:[
      "TM3DM8R", "TM3DM8RG", "TM3DM24R", "TM3DM24RG",
    ],
  },
].flatMap(({ family, signal, url, identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"Schneider Electric", identifier, family, category:"Digital I/O modules",
  attributes:{ description:`Digital ${signal} module`, catalogSignalGroup:signal },
  source:{ url, title:`Schneider Electric ${family} ordering documentation`, retrievedOn:"2026-11-29" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Terminal wiring and signal behavior are outside this catalog entry." },
})));

const siemensLegacyDigitalReferences = [
  {
    family:"SIMATIC S7-200 SMART", signal:"input", title:"Siemens S7-200 SMART system manual",
    url:"https://cache.industry.siemens.com/dl/files/610/109745610/att_1154700/v1/s7-200_SMART_system_manual_en-US.pdf",
    identifiers:[
      "6ES7288-2DE08-0AA0",
      "6ES7288-2DE16-0AA0",
    ],
  },
  {
    family:"SIMATIC S7-200 SMART", signal:"output", title:"Siemens S7-200 SMART system manual",
    url:"https://cache.industry.siemens.com/dl/files/610/109745610/att_1154700/v1/s7-200_SMART_system_manual_en-US.pdf",
    identifiers:[
      "6ES7288-2DT08-0AA0",
      "6ES7288-2DR08-0AA0",
      "6ES7288-2QR16-0AA0",
      "6ES7288-2QT16-0AA0",
    ],
  },
  {
    family:"SIMATIC S7-200 SMART", signal:"mixed input/output", title:"Siemens S7-200 SMART system manual",
    url:"https://cache.industry.siemens.com/dl/files/610/109745610/att_1154700/v1/s7-200_SMART_system_manual_en-US.pdf",
    identifiers:[
      "6ES7288-2DT16-0AA0",
      "6ES7288-2DR16-0AA0",
      "6ES7288-2DT32-0AA0",
      "6ES7288-2DR32-0AA0",
      "6ES7288-5DT04-0AA0",
    ],
  },
  {
    family:"SIMATIC S7-200 EM 221", signal:"input", title:"Siemens S7-200 system manual ordering list",
    url:"https://cache.industry.siemens.com/dl/files/154/1109154/att_21074/v1/S7-200_e.pdf",
    identifiers:[
      "6ES7221-1BF00-0XA0", "6ES7221-1EF00-0XA0", "6ES7221-1BF10-0XA0", "6ES7221-1JF00-0XA0",
    ],
  },
  {
    family:"SIMATIC S7-200 EM 222", signal:"output", title:"Siemens S7-200 system manual ordering list",
    url:"https://cache.industry.siemens.com/dl/files/154/1109154/att_21074/v1/S7-200_e.pdf",
    identifiers:[
      "6ES7222-1BF00-0XA0", "6ES7222-1HF00-0XA0", "6ES7222-1EF00-0XA0",
    ],
  },
  {
    family:"SIMATIC S7-200 EM 223", signal:"mixed input/output", title:"Siemens S7-200 system manual ordering list",
    url:"https://cache.industry.siemens.com/dl/files/154/1109154/att_21074/v1/S7-200_e.pdf",
    identifiers:[
      "6ES7223-1BF00-0XA0", "6ES7223-1HF00-0XA0", "6ES7223-1EF00-0XA0", "6ES7223-1PH00-0XA0",
      "6ES7223-1BH00-0XA0",
    ],
  },
  {
    family:"SIMATIC S7-200 EM 221", signal:"input", title:"Siemens S7-200 system manual ordering list",
    url:"https://cache.industry.siemens.com/dl/files/582/1109582/att_22063/v1/s7200_system_manual_en-US.pdf",
    identifiers:[
      "6ES7221-1BF22-0XA0", "6ES7221-1EF22-0XA0", "6ES7221-1BH22-0XA0",
    ],
  },
  {
    family:"SIMATIC S7-200 EM 222", signal:"output", title:"Siemens S7-200 system manual ordering list",
    url:"https://cache.industry.siemens.com/dl/files/582/1109582/att_22063/v1/s7200_system_manual_en-US.pdf",
    identifiers:[
      "6ES7222-1BF22-0XA0", "6ES7222-1HF22-0XA0", "6ES7222-1EF22-0XA0", "6ES7222-1BD22-0XA0",
      "6ES7222-1HD22-0XA0",
    ],
  },
  {
    family:"SIMATIC S7-200 EM 223", signal:"mixed input/output", title:"Siemens S7-200 system manual ordering list",
    url:"https://cache.industry.siemens.com/dl/files/582/1109582/att_22063/v1/s7200_system_manual_en-US.pdf",
    identifiers:[
      "6ES7223-1BF22-0XA0", "6ES7223-1HF22-0XA0", "6ES7223-1BH22-0XA0", "6ES7223-1PH22-0XA0",
      "6ES7223-1BL22-0XA0", "6ES7223-1PL22-0XA0", "6ES7223-1BM22-0XA0", "6ES7223-1PM22-0XA0",
    ],
  },
  {
    family:"SIMATIC ET 200pro", signal:"input", title:"Siemens ET 200pro module ordering documentation",
    url:"https://cache.industry.siemens.com/dl/files/852/21210852/att_857898/v1/et200pro_operating_instructions_en-US_en-US.pdf",
    identifiers:[
      "6ES7141-4BF00-0AA0", "6ES7141-4BF00-0AB0", "6ES7141-4BH00-0AA0",
    ],
  },
  {
    family:"SIMATIC ET 200pro", signal:"output", title:"Siemens ET 200pro module ordering documentation",
    url:"https://cache.industry.siemens.com/dl/files/852/21210852/att_857898/v1/et200pro_operating_instructions_en-US_en-US.pdf",
    identifiers:[
      "6ES7142-4BD00-0AA0", "6ES7142-4BD00-0AB0", "6ES7142-4BF00-0AA0",
    ],
  },
  {
    family:"SIMATIC ET 200pro", signal:"mixed input/output", title:"Siemens ET 200pro module ordering documentation",
    url:"https://cache.industry.siemens.com/dl/files/852/21210852/att_857898/v1/et200pro_operating_instructions_en-US_en-US.pdf",
    identifiers:[
      "6ES7143-4BF50-0AA0", "6ES7143-4BF00-0AA0",
    ],
  },
  {
    family:"SIMATIC ET 200eco PN", signal:"input", title:"Siemens ET 200eco PN module ordering documentation",
    url:"https://mall.industry.siemens.com/tst/Api/Catalog/ExportInformation?catalogItemId=ET200_ECOPN&lang=en",
    identifiers:[
      "6ES7141-6BF00-0AB0", "6ES7141-6BG00-0AB0", "6ES7141-6BG00-0BB0", "6ES7141-6BH00-0AB0",
      "6ES7141-6BH00-0BB0",
    ],
  },
  {
    family:"SIMATIC ET 200eco PN", signal:"output", title:"Siemens ET 200eco PN module ordering documentation",
    url:"https://mall.industry.siemens.com/tst/Api/Catalog/ExportInformation?catalogItemId=ET200_ECOPN&lang=en",
    identifiers:[
      "6ES7142-6BF00-0AB0", "6ES7142-6BF50-0AB0", "6ES7142-6BG00-0BB0", "6ES7142-6BG00-0AB0",
      "6ES7142-6BH00-0AB0", "6ES7142-6BR00-0AB0", "6ES7142-6BR00-0BB0",
    ],
  },
  {
    family:"SIMATIC ET 200eco PN", signal:"mixed input/output", title:"Siemens ET 200eco PN module ordering documentation",
    url:"https://mall.industry.siemens.com/tst/Api/Catalog/ExportInformation?catalogItemId=ET200_ECOPN&lang=en",
    identifiers:[
      "6ES7143-6BH00-0BB0",
    ],
  },
  {
    family:"SIMATIC ET 200S", signal:"input", title:"Siemens ET 200S module ordering list",
    url:"https://support.industry.siemens.com/cs/attachments/63097785/EtherNet_IP_Modules_List_201200717.pdf",
    identifiers:[
      "6ES7131-4BB01-0AA0", "6ES7131-4BB01-0AB0", "6ES7131-4BD01-0AA0", "6ES7131-4BD01-0AB0",
      "6ES7131-4BD51-0AA0", "6ES7131-4BF00-0AA0", "6ES7131-4CD02-0AB0", "6ES7131-4EB00-0AB0",
      "6ES7131-4FB00-0AB0", "6ES7131-4RD00-0AB0",
    ],
  },
  {
    family:"SIMATIC ET 200S", signal:"output", title:"Siemens ET 200S module ordering list",
    url:"https://support.industry.siemens.com/cs/attachments/63097785/EtherNet_IP_Modules_List_201200717.pdf",
    identifiers:[
      "6ES7132-4BB01-0AA0", "6ES7132-4BB01-0AB0", "6ES7132-4BB31-0AA0", "6ES7132-4BB31-0AB0",
      "6ES7132-4BD00-0AB0", "6ES7132-4BD02-0AA0", "6ES7132-4BD30-0AB0", "6ES7132-4BD32-0AA0",
      "6ES7132-4BD50-0AA0", "6ES7132-4BF00-0AA0", "6ES7132-4FB01-0AB0", "6ES7132-4HB01-0AB0",
      "6ES7132-4HB12-0AB0", "6ES7132-4HB50-0AB0",
    ],
  },
  {
    family:"SIMATIC S7-400 SM 421", signal:"input", url:"https://cache.industry.siemens.com/dl/files/740/1117740/att_903877/v1/module_data_en_en-US.pdf",
    identifiers:[
      "6ES7421-1BL01-0AA0", "6ES7421-7BH01-0AB0", "6ES7421-5EH00-0AA0", "6ES7421-7DH00-0AB0",
      "6ES7421-1FH20-0AA0", "6ES7421-1EL00-0AA0",
    ],
  },
  {
    family:"SIMATIC S7-400 SM 421", signal:"input", url:"https://cache.industry.siemens.com/dl/files/653/19539653/att_29053/v1/425rfh_e.pdf",
    identifiers:[
      "6ES7421-1FH00-0AA0", "6ES7421-1BL00-0AA0",
    ],
  },
  {
    family:"SIMATIC S7-400 SM 422", signal:"output", url:"https://cache.industry.siemens.com/dl/files/740/1117740/att_903877/v1/module_data_en_en-US.pdf",
    identifiers:[
      "6ES7422-1BH11-0AA0", "6ES7422-1BH10-0AA0", "6ES7422-5EH10-0AB0", "6ES7422-1BL00-0AA0",
      "6ES7422-7BL00-0AB0", "6ES7422-1FF00-0AA0", "6ES7422-5EH00-0AB0", "6ES7422-1HH00-0AA0",
    ],
  },
  {
    family:"SIMATIC S7-400 SM 422", signal:"output", url:"https://cache.industry.siemens.com/dl/files/653/19539653/att_29053/v1/425rfh_e.pdf",
    identifiers:[
      "6ES7422-1FH00-0AB0",
    ],
  },
].flatMap(({ family, signal, url, title = "SIMATIC S7-400 module documentation", identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"Siemens", identifier, family, category:"Digital I/O modules",
  attributes:{ description:`Digital ${signal} module`, catalogSignalGroup:signal },
  source:{ url, title, retrievedOn:"2026-11-29" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Terminal wiring and signal behavior are outside this catalog entry." },
})));

const siemensS7300DigitalReferences = [
  {
    family:"SIMATIC S7-300 SM 321", signal:"input",
    identifiers:[
      "6ES7321-1BP00-0AA0", "6ES7321-1BL00-0AA0", "6ES7321-1EL00-0AA0", "6ES7321-1BH02-0AA0", "6ES7321-1BH10-0AA0",
      "6ES7321-7BH01-0AB0", "6ES7321-7EH00-0AB0", "6ES7321-1BH50-0AA0", "6ES7321-1CH00-0AA0", "6ES7321-1CH20-0AA0",
      "6ES7321-1FH00-0AA0", "6ES7321-1FF01-0AA0", "6ES7321-1FF10-0AA0",
    ],
  },
  {
    family:"SIMATIC S7-300 SM 322", signal:"output",
    identifiers:[
      "6ES7322-1BP00-0AA0", "6ES7322-1BP50-0AA0", "6ES7322-1BL00-0AA0", "6ES7322-1FL00-0AA0", "6ES7322-1BH01-0AA0",
      "6ES7322-8BH10-0AB0", "6ES7322-1BH10-0AA0", "6ES7322-5GH00-0AB0", "6ES7322-1FH00-0AA0", "6ES7322-1BF01-0AA0",
      "6ES7322-8BF00-0AB0", "6ES7322-1CF00-0AA0", "6ES7322-1FF01-0AA0", "6ES7322-5FF00-0AB0", "6ES7322-1HH01-0AA0",
      "6ES7322-1HF01-0AA0", "6ES7322-5HF00-0AB0", "6ES7322-1HF10-0AA0",
    ],
  },
  {
    family:"SIMATIC S7-300 SM 323", signal:"mixed input/output",
    identifiers:[
      "6ES7323-1BL00-0AA0", "6ES7323-1BH01-0AA0",
    ],
  },
].flatMap(({ family, signal, identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"Siemens", identifier, family, category:"Digital I/O modules",
  attributes:{ description:`Digital ${signal} module`, catalogSignalGroup:signal },
  source:{ url:"https://cache.industry.siemens.com/dl/files/629/8859629/att_55794/v1/s7300_module_data_manual_en-US_en-US.pdf", title:"SIMATIC S7-300 Module Data, digital modules", retrievedOn:"2026-11-29" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Terminal wiring and signal behavior are outside this catalog entry." },
})));

const siemensEt200spHaDigitalReferences = [
  {
    url:"https://cache.industry.siemens.com/dl/files/465/109983465/att_1316537/v1/RCM_ET_200SP_HA_02_2025-signed.pdf", signal:"input",
    identifiers:[
      "6DL1131-6BH00-0EH1", "6DL1131-6BH00-0PH1", "6DL1131-6BH60-0PH1", "6DL1131-6BL00-0PH1",
      "6DL1131-6DF00-0EK0", "6DL1131-6DF00-0PK0", "6DL1131-6GF00-0EK0", "6DL1131-6GF00-0PK0",
      "6DL1131-6TH00-0PH1",
    ],
  },
  {
    url:"https://cache.industry.siemens.com/dl/files/465/109983465/att_1316537/v1/RCM_ET_200SP_HA_02_2025-signed.pdf", signal:"output",
    identifiers:[
      "6DL1132-6BF20-0PK0", "6DL1132-6BH00-0EH1", "6DL1132-6BH00-0PH1", "6DL1132-6BL00-0PH1",
      "6DL1132-6HD50-0EK0", "6DL1132-6HD50-0PK0",
    ],
  },
  {
    url:"https://cache.industry.siemens.com/dl/files/465/109983465/att_1316537/v1/RCM_ET_200SP_HA_02_2025-signed.pdf", signal:"mixed input/output",
    identifiers:[
      "6DL1133-6EW00-0EH1", "6DL1133-6EW00-0PH1",
    ],
  },
  {
    url:"https://cache.industry.siemens.com/dl/files/173/109761173/att_1137661/v1/RCM_ET_200SP_HA_04_2023-signed.pdf", signal:"input",
    identifiers:[
      "6DL1131-6BL00-0EH1",
    ],
  },
  {
    url:"https://cache.industry.siemens.com/dl/files/173/109761173/att_1137661/v1/RCM_ET_200SP_HA_04_2023-signed.pdf", signal:"output",
    identifiers:[
      "6DL1132-6BL00-0EH1",
    ],
  },
  {
    url:"https://support.industry.siemens.com/cs/attachments/109987886/E223122-Vol1-Sec25-20250424_CertificateofCompliance.pdf", signal:"input",
    identifiers:[
      "6DL1136-6BA00-0PH1",
    ],
  },
  {
    url:"https://support.industry.siemens.com/cs/attachments/109987886/E223122-Vol1-Sec25-20250424_CertificateofCompliance.pdf", signal:"output",
    identifiers:[
      "6DL1136-6DA00-0PH1",
    ],
  },
].flatMap(({ url, signal, identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"Siemens", identifier, family:"SIMATIC ET 200SP HA", category:"Digital I/O modules",
  attributes:{ description:`ET 200SP HA digital ${signal} module`, catalogSignalGroup:signal },
  source:{ url, title:"SIMATIC ET 200SP HA ordering evidence", retrievedOn:"2026-11-29" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Terminal wiring, signal behavior and safety functions are outside this catalog entry." },
})));

const brDigitalIoReferences = [
  {
    family:"Coated X20", url:"https://www.br-automation.com/en/products/io-systems/coated-x20-systems/digital-inputs/", signal:"input",
    identifiers:[
      "X20cDI4371", "X20cDI4375", "X20cDI4760", "X20cDI6371",
      "X20cDI9371", "X20cDI9372", "X20cDIF371",
    ],
  },
  {
    family:"X67", url:"https://www.br-automation.com/en/products/io-systems/x67-system/digital-input-modules/", signal:"input",
    identifiers:[
      "X67DI1371", "X67DI1371.L08", "X67DI1371.L12", "X67DI1372",
    ],
  },
  {
    family:"X67", url:"https://www.br-automation.com/en-gb/products/io-systems/x67-system/digital-output-modules/", signal:"output",
    identifiers:[
      "X67DO1332", "X67DO9332.L12",
    ],
  },
  {
    family:"X67", url:"https://www.br-automation.com/en-gb/products/io-systems/x67-system/digital-output-modules/", signal:"mixed input/output",
    identifiers:[
      "X67DM1321", "X67DM1321.L08", "X67DM1321.L12", "X67DM1321.L12-1",
      "X67DM9321", "X67DM9321.L12", "X67DM9331.L12", "X67DV1311.L08",
    ],
  },
  {
    family:"X20", url:"https://www.br-automation.com/en/products/io-systems/x20-system/digital-inputs/", signal:"input",
    identifiers:[
      "X20DI0471", "X20DI2371", "X20DI2372", "X20DI2377", "X20DI4371", "X20DI4372",
      "X20DI4375", "X20DI4653", "X20DI4760", "X20DI6371", "X20DI6372", "X20DI6373",
      "X20DI6553", "X20DI8371", "X20DI9371", "X20DI9372", "X20DID371", "X20DIF371",
      "X20DIF372",
    ],
  },
  {
    family:"X20", url:"https://www.br-automation.com/en/products/io-systems/x20-system/digital-outputs/", signal:"output",
    identifiers:[
      "X20CM4323", "X20CM8323", "X20DO2321", "X20DO2322", "X20DO2623", "X20DO2633",
      "X20DO2649", "X20DO4321", "X20DO4322", "X20DO4332", "X20DO4332-1", "X20DO4529",
      "X20DO4613", "X20DO4623", "X20DO4633", "X20DO4649", "X20DO4F49", "X20DO6321",
      "X20DO6322", "X20DO6325", "X20DO6529", "X20DO6639", "X20DO8232", "X20DO8322",
      "X20DO8323", "X20DO8331", "X20DO8332", "X20DO8332-1", "X20DO9321", "X20DO9322",
      "X20DOD322", "X20DOF321", "X20DOF322",
    ],
  },
  {
    family:"X20", url:"https://www.br-automation.com/en/products/io-systems/x20-system/digital-inputs/", signal:"mixed input/output",
    identifiers:[
      "X20DM9324", "X20DMF320",
    ],
  },
  {
    family:"Coated X20", url:"https://www.br-automation.com/en/products/io-systems/coated-x20-systems/digital-outputs/", signal:"output",
    identifiers:[
      "X20cDO2633", "X20cDO4332", "X20cDO4332-1", "X20cDO4649", "X20cDO6529", "X20cDO6639",
      "X20cDO8332", "X20cDO9321", "X20cDO9322", "X20cDOF322",
    ],
  },
  {
    family:"Coated X20", url:"https://www.br-automation.com/en/products/io-systems/coated-x20-systems/digital-outputs/", signal:"mixed input/output",
    identifiers:[
      "X20cDM9324",
    ],
  },
].flatMap(({ family, url, signal, identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"B&R Industrial Automation", identifier, family, category:"Digital I/O modules",
  attributes:{ description:`Digital ${signal} module`, catalogSignalGroup:signal },
  source:{ url, title:`B&R ${family} digital I/O lineup`, retrievedOn:"2026-11-29" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Terminal wiring and signal behavior are outside this catalog entry." },
})));

const icpDasDigitalIoReferences = [
  {
    family:"I-8K and I-87K PAC I/O", url:"https://www.icpdas.com/en/product/guide%2BRemote__I_O__Module__and__Unit%2BPAC__I_O__Modules%2BI-8K_I-87K__Series__%28High__Profile%29",
    groups:[
      ["input", [
        "I-8040W-G", "I-87040W-G", "I-8040W-A1-G", "I-8040PW-G", "I-87040PW-G", "I-8046W-G", "I-87046W-G",
        "I-8048W-G", "I-8051W-G", "I-87051W-G", "I-8052W-G", "I-87052W-G", "I-8053W-G", "I-8053W-A1-G",
        "I-8053PW-G", "I-87053W-G", "I-87053PW-G", "I-87053W-A2-G", "I-87053W-A5-G", "I-87053W-E5-G", "I-87053W-AC1-G",
        "I-87059W-G", "I-8058W-G", "I-87058W-G",
      ]],
      ["output", [
        "I-87037W-G", "I-8037W-G", "I-8041AW-G", "I-8041W-G", "I-87041W-G", "I-8041PW-G", "I-87041PW-G",
        "I-8056W-G", "I-8057W-G", "I-87057W-G", "I-8057PW-G", "I-87057PW-G", "I-8060W-G", "I-87061W-G",
        "I-87061PW-G", "I-8064W-G", "I-87064W-G", "I-8068W-G", "I-87068W-2A-G", "I-87068W-G", "I-87065W-G",
        "I-87066W-G", "I-87069W-G", "I-8069W-G", "I-87069PW-G",
      ]],
      ["mixed input/output", [
        "I-8042W-G", "I-87042W-G", "I-8050W-G", "I-8054W-G", "I-87054W-G", "I-8055W-G", "I-87055W-G",
        "I-8063W-G", "I-87063W-G",
      ]],
    ],
  },
  {
    family:"ET-7000 and ET-7200", url:"https://www.icpdas.com/root/product/solutions/remote_io/ethernet_io/ethernet_io_selection.html",
    groups:[
      ["input", [
        "ET-7051", "PET-7051", "ET-7251", "PET-7251", "ET-7053", "PET-7053", "ET-7253",
        "PET-7253", "ET-7258", "PET-7258", "ET-7259", "PET-7259",
      ]],
      ["output", [
        "ET-7042", "ET-7042-UT", "PET-7042", "ET-7242", "ET-7242-UT", "PET-7242", "ET-7245",
        "PET-7245", "ET-7261", "PET-7261", "ET-7066", "PET-7066", "ET-7067", "PET-7067",
        "ET-7267", "PET-7267",
      ]],
      ["mixed input/output", [
        "ET-7044", "PET-7044", "ET-7244", "PET-7244", "ET-7050", "PET-7050", "ET-7250A",
        "PET-7250A", "ET-7052", "PET-7052", "ET-7252", "PET-7252", "ET-7255", "PET-7255",
        "ET-7060", "PET-7060", "ET-7260", "PET-7260", "ET-7065", "PET-7065",
      ]],
    ],
  },
  {
    family:"I-7000 and M-7000", url:"https://www.icpdas.com/root/product/solutions/remote_io/rs-485/i-7000_m-7000/i-7000_m-7000_selection.html",
    groups:[
      ["input", [
        "I-7051", "M-7051", "M-7053", "I-7041", "I-7041P", "M-7041", "M-7041P",
        "M-7041-A5", "M-7046", "I-7052", "M-7052",
      ]],
      ["output", [
        "I-7042", "I-7043", "M-7043", "I-7045", "M-7045", "I-7045-NPN", "M-7045-NPN",
      ]],
      ["mixed input/output", [
        "I-7044", "I-7050", "M-7050", "I-7050A", "I-7055", "M-7055", "I-7055-NPN",
        "M-7055-NPN", "M-7055U",
      ]],
    ],
  },
].flatMap(({ family, url, groups }) => groups.flatMap(([signal, identifiers]) => identifiers.map((identifier) => ({
  manufacturer:"ICP DAS", identifier, family, category:"Digital I/O modules",
  attributes:{ description:`Digital ${signal} module`, catalogSignalGroup:signal },
  source:{ url, title:`ICP DAS ${family} selection guide`, retrievedOn:"2026-11-29" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Terminal wiring and signal behavior are outside this catalog entry." },
}))));

const wagoDigitalIoReferences = [
  {
    family:"I/O System 750", url:"https://www.wago.com/wagoweb/documentation/navigate/ni0d___e.htm", signal:"output",
    identifiers:[
      "750-501", "750-502", "750-504", "750-506", "750-507", "750-508", "750-508/020-001",
      "750-508/040-000", "750-509", "750-511", "750-512", "750-513", "750-514", "750-515",
      "750-516", "750-517", "750-517/040-000", "750-519", "750-522", "750-523", "750-527",
      "750-528", "750-530", "750-531", "750-532", "750-534", "750-535", "750-535/040-000",
      "750-536", "750-537", "750-537/040-000", "750-538", "750-539",
    ],
  },
  {
    family:"I/O System 753", url:"https://www.wago.com/wagoweb/documentation/navigate/nipd___e.htm", signal:"output",
    identifiers:[
      "753-501", "753-502", "753-504", "753-506", "753-507", "753-508", "753-509",
      "753-512", "753-513", "753-514", "753-516", "753-517", "753-530", "753-531",
      "753-534", "753-536", "753-537", "753-540",
    ],
  },
  {
    family:"I/O System 750", url:"https://www.wago.com/wagoweb/documentation/navigate/ni0d___e.htm", signal:"input",
    identifiers:[
      "750-400", "750-401", "750-402", "750-403", "750-405", "750-406", "750-407",
      "750-408", "750-409", "750-410", "750-411", "750-412", "750-414", "750-415",
      "750-418", "750-421", "750-422", "750-423", "750-424", "750-425", "750-427",
      "750-427/040-000", "750-428", "750-429/040-001", "750-430", "750-430/040-000", "750-431", "750-431/040-000",
      "750-432", "750-433", "750-435", "750-436", "750-437", "750-438", "750-439",
      "750-439/040-000",
    ],
  },
  {
    family:"I/O System 753", url:"https://www.wago.com/wagoweb/documentation/navigate/nipd___e.htm", signal:"input",
    identifiers:[
      "753-400", "753-401", "753-402", "753-403", "753-405", "753-406", "753-408",
      "753-409", "753-410", "753-411", "753-412", "753-415", "753-418", "753-421",
      "753-422", "753-423", "753-424", "753-425", "753-427", "753-428", "753-429",
      "753-430", "753-431", "753-432", "753-433", "753-434", "753-436", "753-437",
      "753-440",
    ],
  },
].flatMap(({ family, url, signal, identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"WAGO", identifier, family, category:"Digital I/O modules",
  attributes:{ description:`Digital ${signal} module`, catalogSignalGroup:signal },
  source:{ url, title:`WAGO ${family} product index`, retrievedOn:"2026-11-29" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Terminal wiring and signal behavior are outside this catalog entry." },
})));

const beckhoffSignalTerminalReferences = [
  {
    category:"Digital I/O modules", signal:"digital input",
    url:"https://www.beckhoff.com/en-us/products/i-o/ethercat-terminals/el-ed1xxx-digital-input/tabular-product-overview/",
    identifiers:[
      "EL1252-0050", "EL1124", "EL1262-0010", "EL1262-0050", "EL1252-0060", "EL1144",
      "EL1002", "EL1004", "EL1008", "EL1809", "EL1004-0020", "EL1409",
      "EL1104", "EL1429", "EL1024", "EL1804", "EL1808", "EL1084",
      "EL1088", "EL1889", "EL1489", "EL1862",
      "EL1862-0010", "EL1417", "EL1012", "EL1014", "EL1018", "EL1899",
      "EL1252-0010", "EL1034", "EL1819", "EL1114", "EL1814", "EL1094",
      "EL1098", "EL1872", "EL1872-0010", "EL1202", "EL1252", "EL1254",
      "EL1258", "EL1262", "EL1264", "EL1258-0010", "EL1502",
      "EL1512", "EL1904", "EL1918", "EL1134", "EL1712", "EL1712-0020",
      "EL1702", "EL1722", "EL1702-0020", "EL1382", "EL1052", "EL1054",
      "ELX1052", "ELX1054", "ELX1058", "ED1008", "ED1809", "ED1829",
      "ED1889", "ED1839", "ED1837", "ED1897", "ED1819",
    ],
  },
  {
    category:"Digital I/O modules", signal:"digital output",
    url:"https://www.beckhoff.com/en-us/products/i-o/ethercat-terminals/el-ed2xxx-digital-output/tabular-product-overview/",
    identifiers:[
      "EL2124", "EL2024-0010", "EL2002", "EL2004", "EL2008", "EL2809",
      "EL2409", "EL2407", "EL2014", "EL2068", "EL2819", "EL2869",
      "EL2808", "EL2084", "EL2088", "EL2889", "EL2489", "EL2878-0005",
      "EL2872", "EL2872-0010", "EL2022", "EL2024", "EL2828", "EL2032",
      "EL2034", "EL2838", "EL2044", "EL2042", "EL2202", "EL2202-0100",
      "EL2212", "EL2252", "EL2258", "EL2262", "ELX2002", "ELX2008",
      "ELX2792", "EL2911", "EL2912", "EL2904", "EL2784", "EL2788",
      "EL2794", "EL2798", "EL2602", "EL2602-0010", "EL2612", "EL2622",
      "EL2624", "EL2622-0010", "EL2634", "EL2652", "EL2712", "EL2722",
      "EL2502", "EL2502-0010", "EL2535", "EL2535-0002", "EL2535-0005", "EL2535-0050",
      "EL2535-0100", "EL2535-0103", "EL2521", "EL2522", "EL2521-0024", "EL2521-0025",
      "EL2521-0124", "EL2564", "EL2564-0010", "EL2574", "EL2595", "EL2596",
      "EL2596-0010", "EL2642", "ELM2742-0000", "ELM2744-0000", "ELM2642-0000", "ELM2644-0000",
      "ED2008", "ED2809", "ED2807", "ED2889", "ED2887", "ED2032",
      "ED2034", "ED2828", "ED2838", "ED2504",
    ],
  },
  {
    category:"Analog I/O modules", signal:"analog output",
    url:"https://www.beckhoff.com/en-us/products/i-o/ethercat-terminals/el-ed4xxx-analog-output/tabular-product-overview/",
    identifiers:[
      "EL4001", "EL4002", "EL4004", "EL4008", "EL4102", "EL4104",
      "EL4031", "EL4032", "EL4034", "EL4038", "EL4132", "EL4134",
      "EL4732", "EL4011", "EL4012", "EL4014", "EL4018", "EL4112",
      "EL4114", "EL4712", "EL4021", "EL4022", "EL4024", "EL4028",
      "EL4122", "EL4124", "EL4072", "EL4074", "EL4078", "EL4172",
      "EL4374", "EL4112-0010", "ELX4181", "ELX4154", "ELX4184", "ED4072",
      "ED4074", "ED4078", "ED4172", "ED4174",
    ],
  },
  {
    category:"Digital I/O modules", signal:"digital mixed input/output",
    url:"https://www.beckhoff.com/en-us/products/i-o/ethercat-terminals/el-ed1xxx-digital-input/tabular-product-overview/",
    identifiers:["EL1859", "EL1852", "EL1259", "ED1859"],
  },
].flatMap(({ category, signal, url, identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"Beckhoff", identifier, family:identifier.replace(/(\d)\d{3}(?:-\d{4})?$/, "$1xxx"), category,
  attributes:{ description:`EtherCAT ${signal} terminal`,
    catalogSignalGroup:identifier === "EL4374" ? "mixed input/output" : signal.slice(signal.indexOf(" ") + 1) },
  source:{ url, title:`Beckhoff EtherCAT ${signal} terminal product overview`, retrievedOn:"2026-11-24" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Terminal wiring, signal behavior and EtherCAT operation are outside this catalog entry." },
})));

const beckhoffAnalogInputReferences = [
  ["EL3xxx", [
    "EL3061", "EL3062", "EL3064", "EL3068", "EL3161", "EL3162",
    "EL3164", "EL3001", "EL3002", "EL3004", "EL3008", "EL3101",
    "EL3102", "EL3104", "EL3602", "EL3702", "EL3602-0010", "EL3702-0015",
    "EL3602-0002", "EL3062-0030", "EL3041", "EL3042", "EL3044", "EL3048",
    "EL3141", "EL3142", "EL3144", "EL3142-0010", "EL3184", "EL3011",
    "EL3012", "EL3014", "EL3111", "EL3112", "EL3114", "EL3612",
    "EL3742", "EL3182", "EL3051", "EL3052", "EL3054", "EL3058",
    "EL3151", "EL3152", "EL3154", "EL3021", "EL3022", "EL3024",
    "EL3121", "EL3122", "EL3124", "EL3621-0020", "EL3124-0090", "EL3112-0011",
    "EL3072", "EL3074", "EL3078", "EL3172", "EL3174", "EL3172-0020",
    "EL3174-0002", "EL3174-0090", "EL3174-0032", "EL3008-0003", "EL3008-0005", "EL3174-0042",
    "EL3751", "EL3751-0004", "EL3751-0024", "EL3201", "EL3202", "EL3204",
    "EL3208", "EL3201-0010", "EL3202-0010", "EL3204-0162", "EL3208-0010", "EL3204-0200",
    "EL3214", "EL3218", "EL3214-0090", "EL3311", "EL3312", "EL3314",
    "EL3318", "EL3314-0002", "EL3314-0010", "EL3314-0090", "EL3314-0092", "EL3351",
    "EL3356", "EL3356-0010", "EL3356-0090", "EL3681", "EL3692", "EL3255",
    "EL3632", "EL3403", "EL3423", "EL3443", "EL3446", "EL3443-0010",
    "EL3446-0011", "EL3443-0011", "EL3443-0013", "EL3475", "EL3443-0020", "EL3444",
    "EL3475-0200", "EL3453", "EL3453-0020", "EL3453-0100", "EL3483", "EL3483-0060",
    "EL3773", "EL3783", "EL3783-0100",
  ]],
  ["ELM3xxx", [
    "ELM3002-0000", "ELM3004-0000", "ELM3002-0205", "ELM3002-0305", "ELM3002-0405", "ELM3102-0000",
    "ELM3104-0000", "ELM3104-0020", "ELM3146-0000", "ELM3142-0000", "ELM3144-0000", "ELM3148-0000",
    "ELM3102-0100", "ELM3702-0000", "ELM3704-0000", "ELM3702-0101", "ELM3704-0001", "ELM3704-0020",
    "ELM3244-0000", "ELM3246-0000", "ELM3344-0000", "ELM3348-0000", "ELM3344-0003", "ELM3348-0003",
    "ELM3704-1001", "ELM3502-0000", "ELM3504-0000", "ELM3542-0000", "ELM3544-0000", "ELM3602-0000",
    "ELM3604-0000", "ELM3602-0002", "ELM3604-0002",
  ]],
  ["ELX3xxx", [
    "ELX3181", "ELX3152", "ELX3184", "ELX3158", "ELX3152-0090", "ELX3202",
    "ELX3204", "ELX3202-0090", "ELX3204-0090", "ELX3312", "ELX3314", "ELX3312-0090",
    "ELX3314-0090", "ELX3351", "ELX3252", "ELX3351-0090", "ELX3632",
  ]],
  ["ED3xxx", [
    "ED3072", "ED3074", "ED3078", "ED3172", "ED3174", "ED3274",
    "ED3361", "ED3362", "ED3361-0100", "ED3362-0100",
  ]],
].flatMap(([family, identifiers]) => identifiers.map((identifier) => ({
  manufacturer:"Beckhoff", identifier, family, category:"Analog I/O modules",
  attributes:{ description:"EtherCAT analog input terminal", direction:"input" },
  source:{
    url:"https://www.beckhoff.com/en-us/products/i-o/ethercat-terminals/el-ed3xxx-analog-input/tabular-product-overview/",
    title:"Beckhoff EL/ED3xxx EtherCAT analog input terminal product overview",
    retrievedOn:"2026-11-24",
  },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Terminal wiring, signal scaling, measurements and EtherCAT operation are outside this catalog entry." },
})));

const phoenixTerminalBlockReferences = [
  ["3208100","PT 1,5/S"],
  ["3208139","PT 1,5/S PE"],
  ["3208155","PT 1,5/S-TWIN"],
  ["3208197","PT 1,5/S-QUATTRO"],
  ["3211757","PT 4"],
  ["3211766","PT 4-PE"],
  ["3211903","PT 4-HESILED 24"],
  ["3211771","PT 4-TWIN"],
  ["3211797","PT 4-QUATTRO"],
  ["1078960","PTV 2,5"],
  ["1078962","PTV 2,5 BU"],
  ["1078963","PTV 2,5-PE"],
  ["1078966","PTV 2,5-TWIN"],
  ["1078971","PTV 2,5-TWIN BU"],
  ["1078991","PTV 2,5-TWIN-PE"],
  ["1078999","PTV 2,5-QUATTRO"],
  ["1079006","PTV 2,5-QUATTRO BU"],
  ["1079012","PTV 2,5-QUATTRO-PE"],
  ["1079072","PTV 2,5-QUATTRO-TG"],
  ["1079070","PTV 2,5-QUATTRO-MT"],
  ["1088728","PTV 4"],
  ["1088729","PTV 4 BU"],
  ["1088730","PTV 4-PE"],
  ["1088739","PTV 4-MT"],
  ["1088741","PTV 4-TG"],
  ["1088742","PTV 4-HESI"],
  ["1088743","PTV 4-HESILED 24"],
  ["1088745","PTV 4-HESILA 250"],
  ["1088731","PTV 4-TWIN"],
  ["1088732","PTV 4-TWIN BU"],
  ["1088733","PTV 4-TWIN-PE"],
  ["1088734","PTV 4-QUATTRO"],
  ["1088735","PTV 4-QUATTRO BU"],
  ["1088736","PTV 4-QUATTRO-PE"],
  ["3044076","UT 2,5"],
  ["3044092","UT 2,5-PE"],
  ["3044513","UT 2,5-TWIN"],
  ["3044542","UT 2,5-QUATTRO"],
  ["3044665","UTTB 2,5-PE","https://www.phoenixcontact.com/en-us/products/ground-terminal-block-uttb-25-pe-3044665"],
  ["3214259","UT 2,5-3L"],
  ["3044102","UT 4"],
  ["3044128","UT 4-PE"],
  ["3046032","UT 4-HESI"],
  ["3046090","UT 4-HESILED 24"],
  ["3044364","UT 4-TWIN"],
  ["3044571","UT 4-QUATTRO"],
  ["3044131","UT 6"],
].map(([identifier, family, productUrl]) => ({
  manufacturer:"Phoenix Contact", identifier, family, category:"Terminal systems",
  attributes:{ description:`Phoenix Contact ${family} terminal block` },
  source:{
    url:productUrl ?? "https://assets.phoenixcontact.com/file/85eab754-99c0-4560-ba25-7907a3899b46/media/original?CCC_QuickReferenceGuide_A4_2020_LR.pdf=",
    title:productUrl ? "Phoenix Contact UTTB 2,5-PE product data" : "Phoenix Contact Quick Reference Guide · Modular Terminal Blocks",
    retrievedOn:"2026-11-24",
  },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Conductor paths, ratings, disconnection and fuse behavior are outside this catalog entry." },
}));

const rockwellClassicControllerReferences = [
  {
    family:"MicroLogix 1000", url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/um/1761-um001_-en-p.pdf",
    identifiers:[
      "1761-L16BWA", "1761-L32BWA", "1761-L16AWA", "1761-L32AWA", "1761-L20AWA",
      "1761-L10BWA", "1761-L20BWA", "1761-L10BWB", "1761-L16BWB", "1761-L20BWB",
      "1761-L32BWB", "1761-L16BBB", "1761-L32BBB", "1761-L32AAA",
    ],
  },
  {
    family:"MicroLogix 1100", url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/um/1763-um001_-en-p.pdf",
    identifiers:[
      "1763-L16BBB", "1763-L16AWA", "1763-L16BWA", "1763-L16DWD",
    ],
  },
  {
    family:"MicroLogix 1200", url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/um/1762-um001_-en-p.pdf",
    identifiers:[
      "1762-L24BWA", "1762-L24BXB", "1762-L40BWA", "1762-L40BXB", "1762-L24BWAR",
      "1762-L24BXBR", "1762-L40BWAR", "1762-L40BXBR", "1762-L24AWA", "1762-L24AWAR",
      "1762-L40AWA", "1762-L40AWAR",
    ],
  },
  {
    family:"MicroLogix 1400", url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/in/1766-in001_-en-p.pdf",
    identifiers:[
      "1766-L32BWA", "1766-L32BWAA", "1766-L32BXB", "1766-L32BXBA", "1766-L32AWA",
      "1766-L32AWAA",
    ],
  },
  {
    family:"SLC 500", url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/ct/slc500-ct007_-en-e.pdf",
    identifiers:[
      "1747-L532", "1747-L533", "1747-L541", "1747-L542", "1747-L543",
      "1747-L551", "1747-L552", "1747-L553",
    ],
  },
].flatMap(({ family, url, identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"Rockwell Automation", identifier, family, category:"PLC controllers",
  attributes:{ description:`Allen-Bradley ${family} programmable controller` },
  source:{ url, title:`Rockwell Automation ${family} controller documentation`, retrievedOn:"2026-11-28" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Terminal wiring, physical I/O, and controller runtime are outside this catalog entry." },
})));

const rockwellControlLogixReferences = [
  ["ControlLogix 5590", [
    "1756-L902TS", "1756-L905TS", "1756-L908TS", "1756-L915TS", "1756-L925TS",
    "1756-L950TS", "1756-L980TS", "1756-L902TSXT", "1756-L905TSXT", "1756-L908TSXT",
    "1756-L915TSXT", "1756-L925TSXT", "1756-L950TSXT", "1756-L980TSXT", "1756-L905TPSXT",
    "1756-L915TPSXT", "1756-L950TPSXT", "1756-L980TPSXT",
  ]],
  ["ControlLogix 5580", [
    "1756-L81E", "1756-L82E", "1756-L83E", "1756-L84E", "1756-L85E",
    "1756-L81EK", "1756-L82EK", "1756-L83EK", "1756-L84EK", "1756-L85EK",
    "1756-L81EXT", "1756-L82EXT", "1756-L83EXT", "1756-L84EXT", "1756-L85EXT",
    "1756-L81E-NSE", "1756-L82E-NSE", "1756-L83E-NSE", "1756-L84E-NSE", "1756-L85E-NSE",
    "1756-L81E-NSEXT", "1756-L82E-NSEXT", "1756-L83E-NSEXT", "1756-L84E-NSEXT", "1756-L85E-NSEXT",
    "1756-L81EP", "1756-L83EP", "1756-L85EP", "1756-L81EPXT", "1756-L83EPXT",
    "1756-L85EPXT",
  ]],
  ["GuardLogix 5580", [
    "1756-L81ES", "1756-L82ES", "1756-L83ES", "1756-L84ES", "1756-L85ES",
    "1756-L81ESK", "1756-L82ESK", "1756-L83ESK", "1756-L84ESK", "1756-L81EXTS",
    "1756-L82EXTS", "1756-L83EXTS", "1756-L84EXTS", "1756-L81ESXT", "1756-L82ESXT",
    "1756-L83ESXT", "1756-L84ESXT",
  ]],
  ["ControlLogix 5570", [
    "1756-L71", "1756-L72", "1756-L73", "1756-L74", "1756-L75",
    "1756-L71K", "1756-L72K", "1756-L73K", "1756-L74K", "1756-L75K",
    "1756-L73XT", "1756-L72EROM", "1756-L73EROM",
  ]],
  ["GuardLogix 5570", [
    "1756-L71S", "1756-L72S", "1756-L73S", "1756-L71SK", "1756-L72SK",
    "1756-L73SK", "1756-L73SXT", "1756-L72EROMS", "1756-L73EROMS",
  ]],
].flatMap(([family, identifiers]) => identifiers.map((identifier) => ({
  manufacturer:"Rockwell Automation", identifier, family, category:"PLC controllers",
  attributes:{ description:`Allen-Bradley ${family} controller` },
  source:{
    url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/td/1756-td001_-en-p.pdf",
    title:"Rockwell Automation publication 1756-TD001 · Controller catalog numbers",
    retrievedOn:"2026-11-28",
  },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Controller runtime, physical I/O, safety functions and safety validation are outside this catalog entry." },
})));

const rockwellCompactLogixReferences = [
  ["CompactLogix 5380", [
    "5069-L306ER", "5069-L306ERM", "5069-L310ER", "5069-L310ERM",
    "5069-L310ER-NSE", "5069-L320ER", "5069-L320ERM", "5069-L320ERP",
    "5069-L330ER", "5069-L330ERM", "5069-L340ER", "5069-L340ERM",
    "5069-L340ERP", "5069-L350ERM", "5069-L380ERM", "5069-L3100ERM",
    "5069-L310ERMK", "5069-L320ERMK", "5069-L330ERMK", "5069-L350ERMK",
  ]],
  ["Compact GuardLogix 5380 SIL 2", [
    "5069-L306ERS2", "5069-L306ERMS2", "5069-L310ERS2", "5069-L310ERMS2",
    "5069-L320ERS2", "5069-L320ERMS2", "5069-L330ERS2", "5069-L330ERMS2",
    "5069-L340ERS2", "5069-L340ERMS2", "5069-L350ERS2", "5069-L350ERMS2",
    "5069-L380ERS2", "5069-L380ERMS2", "5069-L3100ERS2", "5069-L3100ERMS2",
    "5069-L310ERS2K", "5069-L310ERMS2K", "5069-L320ERS2K", "5069-L320ERMS2K",
    "5069-L330ERS2K", "5069-L330ERMS2K", "5069-L350ERS2K", "5069-L350ERMS2K",
  ]],
  ["Compact GuardLogix 5380 SIL 3", [
    "5069-L306ERMS3", "5069-L310ERMS3", "5069-L320ERMS3", "5069-L330ERMS3",
    "5069-L340ERMS3", "5069-L350ERMS3", "5069-L380ERMS3", "5069-L3100ERMS3",
    "5069-L310ERMS3K", "5069-L320ERMS3K", "5069-L330ERMS3K", "5069-L350ERMS3K",
  ]],
  ["CompactLogix 5480", [
    "5069-L430ERMW", "5069-L450ERMW", "5069-4100ERMW", "5069-L4200ERMW",
  ]],
].flatMap(([family, identifiers]) => identifiers.map((identifier) => ({
  manufacturer:"Rockwell Automation", identifier, family, category:"PLC controllers",
  attributes:{ description:`Allen-Bradley ${family} controller` },
  source:{
    url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/td/5069-td002_-en-p.pdf",
    title:"Rockwell Automation publication 5069-TD002 · Controller catalog numbers",
    retrievedOn:"2026-11-24",
  },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Controller runtime, physical I/O, safety functions and safety validation are outside this catalog entry." },
})));

const rockwellMicro800References = [
  ["Micro810", [
    "2080-LC10-12AWA",
    "2080-LC10-12DWD",
    "2080-LC10-12QBB",
    "2080-LC10-12QWB",
  ]],
  ["Micro820", [
    "2080-LC20-20AWB",
    "2080-LC20-20AWBR",
    "2080-LC20-20QBB",
    "2080-LC20-20QBBK",
    "2080-LC20-20QBBR",
    "2080-LC20-20QWB",
    "2080-LC20-20QWBR",
  ]],
  ["Micro820", [
    "2080-L20E-20AWB",
    "2080-L20E-20AWBR",
    "2080-L20E-20QBB",
    "2080-L20E-20QBBK",
    "2080-L20E-20QBBR",
    "2080-L20E-20QWB",
    "2080-L20E-20QWBR",
  ]],
  ["Micro850", [
    "2080-L50E-24AWB",
    "2080-L50E-24QBB",
    "2080-L50E-24QVB",
    "2080-L50E-24QWB",
    "2080-L50E-48AWB",
    "2080-L50E-48QBB",
    "2080-L50E-48QVB",
    "2080-L50E-48QWB",
    "2080-L50E-48QWBK",
  ]],
  ["Micro870", [
    "2080-L70E-24AWB",
    "2080-L70E-24QWB",
    "2080-L70E-24QWBK",
    "2080-L70E-24QWBN",
  ]],
].flatMap(([family, identifiers]) => identifiers.map((identifier) => ({
  manufacturer:"Rockwell Automation", identifier, family, category:"PLC controllers",
  attributes:{ description:`Allen-Bradley ${family} programmable controller` },
  source:{
    url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/td/2080-td001_-en-p.pdf",
    title:"Rockwell Automation Micro800 Programmable Controllers technical data",
    retrievedOn:"2026-11-24",
  },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Micro800 physical I/O, terminal wiring and controller runtime are outside this catalog entry." },
})));

const rockwellPanelViewReferences = [
  {
    family:"PanelView 800",
    url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/ca/ec-ca100_-en-p.pdf",
    title:"Rockwell Automation Connected Components selection guide · PanelView 800",
    identifiers:[
    "2711R-T4T", "2711R-T7T", "2711R-T10T",
    ],
  },
  {
    family:"PanelView Plus 7 Standard",
    url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/td/2711p-td008_-en-p.pdf",
    title:"Rockwell Automation PanelView Plus 7 Standard Terminals technical data",
    identifiers:[
    "2711P-T4W21D8S", "2711P-T4W22D8S", "2711P-T4W21D8S-B", "2711P-T4W22D8S-B",
    "2711P-T6C21D8S", "2711P-T6C22D8S", "2711P-T6C21D8S-B", "2711P-T6C22D8S-B",
    "2711P-T7C21D8S", "2711P-T7C22D8S", "2711P-T7C21D8S-B", "2711P-T7C22D8S-B",
    "2711P-T9W21D8S", "2711P-T9W22D8S", "2711P-T9W21D8S-B", "2711P-T9W22D8S-B",
    "2711P-T10C21D8S", "2711P-T10C22D8S", "2711P-T10C21D8S-B", "2711P-T10C22D8S-B",
    "2711P-T12W21D8S", "2711P-T12W22D8S", "2711P-T12W21D8S-B", "2711P-T12W22D8S-B",
    "2711P-T15C21D8S", "2711P-T15C22D8S", "2711P-T15C21D8S-B", "2711P-T15C22D8S-B",
    ],
  },
  {
    family:"PanelView Plus 7 Performance",
    url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/td/2711p-td009_-en-p.pdf",
    title:"Rockwell Automation PanelView Plus 7 Performance Terminals technical data",
    identifiers:[
    "2711P-T12W22D9P", "2711P-T7C22D9P", "2711P-B7C22D9P", "2711P-T9W22D9P",
    "2711P-T10C22D9P", "2711P-B10C22D9P", "2711P-T15C22D9P", "2711P-B15C22D9P",
    "2711P-T19C22D9P", "2711P-T7C22D9PK", "2711P-T9W22D9PK", "2711P-T10C22D9PK",
    "2711P-T12W22D9PK", "2711P-T15C22D9PK", "2711P-T19C22D9PK", "2711P-B15C22D9PK",
    "2711P-T7C22D9P-B", "2711P-B7C22D9P-B", "2711P-T9W22D9P-B", "2711P-T10C22D9P-B",
    "2711P-B10C22D9P-B", "2711P-T12W22D9P-B", "2711P-T15C22D9P-B", "2711P-B15C22D9P-B",
    "2711P-T19C22D9P-B", "2711P-T7C22A9P", "2711P-B7C22A9P", "2711P-T9W22A9P",
    "2711P-T10C22A9P", "2711P-B10C22A9P", "2711P-T12W22A9P", "2711P-T15C22A9P",
    "2711P-B15C22A9P", "2711P-T19C22A9P", "2711P-T7C22A9P-B", "2711P-B7C22A9P-B",
    "2711P-T9W22A9P-B", "2711P-T10C22A9P-B", "2711P-B10C22A9P-B", "2711P-T12W22A9P-B",
    "2711P-T15C22A9P-B", "2711P-B15C22A9P-B", "2711P-T19C22A9P-B",
    ],
  },
].flatMap(({ family, url, title, identifiers }) => identifiers.map((identifier) => ({
  manufacturer:"Rockwell Automation", identifier, family, category:"HMI devices",
  attributes:{ description:`Allen-Bradley ${family} operator terminal` },
  source:{ url, title, retrievedOn:"2026-11-24" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. PanelView terminal wiring, physical interfaces and runtime are outside this catalog entry." },
})));

const unifiedPanelOperatingReferences = [
  ["6AV2123-3DB32-0AW0", "MTP400", "Basic", "Standard", 4, "siemensMtp400UnifiedBasic"],
  ["6AV2123-3GB32-0AW0", "MTP700", "Basic", "Standard", 7, "siemensMtp700UnifiedBasic"],
  ["6AV2123-3KB32-0AW0", "MTP1000", "Basic", "Standard", 10, "siemensMtp1000UnifiedBasic"],
  ["6AV2123-3MB32-0AW0", "MTP1200", "Basic", "Standard", 12, "siemensMtp1200UnifiedBasic"],
  ["6AV2128-3GB06-0AX0", "MTP700", "Comfort", "Standard", 7],
  ["6AV2128-3GB36-0AX0", "MTP700", "Comfort", "Neutral", 7],
  ["6AV2128-3KB06-0AX0", "MTP1000", "Comfort", "Standard", 10],
  ["6AV2128-3KB36-0AX0", "MTP1000", "Comfort", "Neutral", 10],
  ["6AV2128-3MB06-0AX0", "MTP1200", "Comfort", "Standard", 12],
  ["6AV2128-3MB36-0AX0", "MTP1200", "Comfort", "Neutral", 12],
  ["6AV2128-3QB06-0AX0", "MTP1500", "Comfort", "Standard", 15],
  ["6AV2128-3QB36-0AX0", "MTP1500", "Comfort", "Neutral", 15],
  ["6AV2128-3UB06-0AX0", "MTP1900", "Comfort", "Standard", 19],
  ["6AV2128-3UB36-0AX0", "MTP1900", "Comfort", "Neutral", 19],
  ["6AV2128-3XB06-0AX0", "MTP2200", "Comfort", "Standard", 22],
  ["6AV2128-3XB36-0AX0", "MTP2200", "Comfort", "Neutral", 22],
].map(([identifier, panel, series, variant, displayInches, model]) => ({
  manufacturer: "Siemens", identifier, category: "HMI devices", family: `SIMATIC Unified ${series}`,
  attributes: { panel, variant, displayInches },
  source: {
    url: `https://docs.tia.siemens.cloud/r/unified_${series.toLowerCase()}_panels_enus_21/preface/scope`,
    title: `Siemens Unified ${series} panel operating instructions scope`, retrievedOn: "2026-11-24",
  },
  simulation: model
    ? { status:"educational-model", model, limitations:"Ideal power presence on X80. Display hardware, application runtime, and communication are outside the simulation." }
    : { status:"reference-only", model:null, limitations:"Panel wiring, display hardware, and vendor HMI runtime are outside the simulation." },
}));

const basicKeylessDocument = "https://support.industry.siemens.com/cs/attachments/109780221/hmi_tp400_tp700_tp900_basic_keyless_product_information_en-US.pdf";
const mobilePanelDocument = "https://support.industry.siemens.com/cs/attachments/109477873/hmi_mobile_panels_2nd_generation_product_information_de-DE.pdf";
const basicMobilePanelReferences = [
  ["Basic", basicKeylessDocument, "Siemens Basic Keyless OEM product information", [
    ["6AV2123-2DB03-0AX0", "KTP400 Basic"], ["6AV2123-2GB03-0AX0", "KTP700 Basic"], ["6AV2123-2JB03-0AX0", "KTP900 Basic"],
  ]],
  ["Basic", "https://cache.industry.siemens.com/dl/files/146/109744146/att_1029327/v1/KG_ST80-STPC_Deutsch-2020.pdf", "Siemens ST 80 HMI catalog", [
    ["6AV2123-2MB03-0AX0", "KTP1200 Basic"], ["6AV2123-2MA03-0AX0", "KTP1200 Basic DP"],
  ]],
  ["Basic Keyless OEM", basicKeylessDocument, "Siemens Basic Keyless OEM product information", [
    ["6AV2143-6DB00-0AA0", "TP400 Basic OEM"], ["6AV2143-6GB00-0AA0", "TP700 Basic Keyless"], ["6AV2143-6JB00-0AA0", "TP900 Basic Keyless"],
  ]],
  ["Mobile 2nd Generation", mobilePanelDocument, "Siemens Mobile Panels 2nd Generation product information", [
    ["6AV2125-2DB23-0AX0", "KTP400F Mobile"], ["6AV2125-2GB03-0AX0", "KTP700 Mobile"], ["6AV2125-2GB23-0AX0", "KTP700F Mobile"],
    ["6AV2125-2JB03-0AX0", "KTP900 Mobile"], ["6AV2125-2JB23-0AX0", "KTP900F Mobile"],
  ]],
].flatMap(([series, url, title, panels]) => panels.map(([identifier, panel]) => ({
  manufacturer:"Siemens", identifier, family:`SIMATIC ${panel}`, category:"HMI devices",
  attributes:{ panel, series }, source:{ url, title, retrievedOn:"2026-11-24" },
  simulation:{ status:"reference-only", model:null, limitations:"Panel wiring, display hardware, vendor HMI runtime, and safety interface behavior are outside the simulation." },
})));

const classicComfortPanelReferences = [
  ["KP400", "Keys", 4, ["6AV2124-1DC01-0AX0"]],
  ["KTP400", "Touch and keys", 4, ["6AV2124-2DC01-0AX0"]],
  ["KP700", "Keys", 7, ["6AV2124-1GC01-0AX0"]],
  ["TP700", "Touch", 7, ["6AV2124-0GC01-0AX0"]],
  ["KP900", "Keys", 9, ["6AV2124-1JC01-0AX0"]],
  ["TP900", "Touch", 9, ["6AV2124-0JC01-0AX0"]],
  ["KP1200", "Keys", 12, ["6AV2124-1MC01-0AX0"]],
  ["TP1200", "Touch", 12, ["6AV2124-0MC01-0AX0"]],
  ["KP1500", "Keys", 15, ["6AV2124-1QC02-0AX0", "6AV2124-1QC02-0AX1", "6AV2124-1QC02-0AX2"]],
  ["TP1500", "Touch", 15, ["6AV2124-0QC02-0AX0", "6AV2124-0QC02-0AX1", "6AV2124-0QC02-0AX2"]],
  ["TP1900", "Touch", 19, ["6AV2124-0UC02-0AX0", "6AV2124-0UC02-0AX1"]],
  ["TP2200", "Touch", 22, ["6AV2124-0XC02-0AX0", "6AV2124-0XC02-0AX1"]],
].flatMap(([panel, input, displayInches, identifiers]) => identifiers.map((identifier) => {
  const isV21 = identifier.endsWith("-0AX2");
  return {
    manufacturer:"Siemens", identifier, family:`SIMATIC ${panel} Comfort`, category:"HMI devices",
    attributes:{ panel, input, displayInches, ...(isV21 && { variant:"Comfort V2.1" }) },
    source:{
      url:isV21
        ? "https://support.industry.siemens.com/cs/attachments/download/109822224/hmi_comfort_panels_v2.1_product_information_en-US.pdf"
        : "https://support.industry.siemens.com/cs/attachments/download/49313233/HWComfortPanelsenUS_en-US.pdf",
      title:isV21 ? "Siemens Comfort Panels V2.1 product information" : "Siemens Comfort Panels operating instructions", retrievedOn:"2026-11-24",
    },
    simulation:{ status:"reference-only", model:null, limitations:"Panel wiring, display hardware, and vendor HMI runtime are outside the simulation." },
  };
}));

const legacySiemensCpuReferences = [
  ["S7-400 H", "CPU 412-3H", ["6ES7412-3HJ14-0AB0"]],
  ["S7-400 H", "CPU 414-4H", ["6ES7414-4HJ00-0AB0", "6ES7414-4HJ04-0AB0", "6ES7414-4HM14-0AB0"]],
  ["S7-400 H", "CPU 417-4H", ["6ES7417-4HL00-0AB0", "6ES7417-4HL01-0AB0", "6ES7417-4HL04-0AB0", "6ES7417-4HT14-0AB0"]],
  ["S7-400 H", "CPU 412-5H", ["6ES7412-5HK06-0AB0"]],
  ["S7-400 H", "CPU 414-5H", ["6ES7414-5HM06-0AB0"]],
  ["S7-400 H", "CPU 416-5H", ["6ES7416-5HS06-0AB0"]],
  ["S7-400 H", "CPU 417-5H", ["6ES7417-5HT06-0AB0"]],
  ["S7-400 H", "CPU 410-5H", ["6ES7410-5HX08-0AB0"]],
  ["M7", "CPU 388-4", ["6ES7388-4BN00-0AC0"]],
  ["M7", "CPU 486-3", ["6ES7486-3AA00-0AB0"]],
  ["M7", "CPU 488-3", ["6ES7488-3AA00-0AB0"]],
  ["C7", "C7-626 P/DP", ["6ES7626-DG03-0AE3", "6ES7626-DG04-0AE3"]],
  ["C7", "C7-633 DP", ["6ES7633-2BF01-0AE3", "6ES7633-2BF02-0AE3"]],
  ["C7", "C7-634 DP", ["6ES7634-2BF01-0AE3", "6ES7634-2BF02-0AE3"]],
  ["C7", "C7-635 OP", ["6ES7635-2EC00-0AE3", "6ES7635-2EC01-0AE3", "6ES7635-2EC02-0AE3"]],
  ["C7", "C7-635 TB", ["6ES7635-2EB00-0AE3", "6ES7635-2EB01-0AE3", "6ES7635-2EB02-0AE3"]],
  ["C7", "C7-636 Key", ["6ES7636-2EC00-0AE3"]],
  ["C7", "C7-636 Touch", ["6ES7636-2EB00-0AE3"]],
  ["Distributed Controller", "IM151-7 CPU", ["6ES7151-7AA10-0AB0", "6ES7151-7AA11-0AB0", "6ES7151-7AA13-0AB0", "6ES7151-7AA20-0AB0", "6ES7151-7AA21-0AB0"]],
  ["Distributed Controller", "IM151-7F CPU", ["6ES7151-7FA00-0AB0", "6ES7151-7FA01-0AB0", "6ES7151-7FA20-0AB0", "6ES7151-7FA21-0AB0"]],
  ["Distributed Controller", "IM151-8 PN/DP CPU", ["6ES7151-8AB00-0AB0", "6ES7151-8AB01-0AB0"]],
  ["Distributed Controller", "IM151-8F PN/DP CPU", ["6ES7151-8FB00-0AB0", "6ES7151-8FB01-0AB0"]],
  ["Distributed Controller", "IM154-8 PN/DP CPU", ["6ES7154-8AB01-0AB0"]],
  ["Distributed Controller", "IM154-8F PN/DP CPU", ["6ES7154-8FB01-0AB0"]],
  ["Distributed Controller", "IM154-8FX PN/DP CPU", ["6ES7154-8FX00-0AB0"]],
  ["Distributed Controller", "CPU 1510SP-1 PN", ["6ES7510-1DJ00-0AB0", "6ES7510-1DJ01-0AB0"]],
  ["Distributed Controller", "CPU 1510SP F-1 PN", ["6ES7510-1SJ00-0AB0", "6ES7510-1SJ01-0AB0"]],
  ["Distributed Controller", "CPU 1512SP-1 PN", ["6ES7512-1DK00-0AB0", "6ES7512-1DK01-0AB0"]],
  ["Distributed Controller", "CPU 1512SP F-1 PN", ["6ES7512-1SK00-0AB0", "6ES7512-1SK01-0AB0"]],
  ["Distributed Controller", "CPU 1516PRO-2 PN", ["6ES7516-2PN00-0AB0"]],
  ["Distributed Controller", "CPU 1516PRO F-2 PN", ["6ES7516-2GN00-0AB0"]],
  ["S7-300", "CPU 313C-2 DP", ["6ES7313-6CE00-0AB0", "6ES7313-6CE01-0AB0", "6ES7313-6CF03-0AB0", "6ES7313-6CG04-0AB0"]],
  ["S7-300", "CPU 314C-2 DP", ["6ES7314-6CF00-0AB0", "6ES7314-6CF01-0AB0", "6ES7314-6CF02-0AB0", "6ES7314-6CG03-0AB0", "6ES7314-6CH04-0AB0"]],
  ["S7-300", "CPU 314C-2 PN/DP", ["6ES7314-6EH04-0AB0"]],
  ["S7-300", "CPU 315-2 DP", ["6ES7315-2AF83-0AB0", "6ES7315-2AF03-0AB0", "6ES7315-2AG10-0AB0", "6ES7315-2AH14-0AB0"]],
  ["S7-300", "CPU 315-2 PN/DP", ["6ES7315-2EG10-0AB0", "6ES7315-2EH13-0AB0", "6ES7315-2EH14-0AB0"]],
  ["S7-300", "CPU 315F-2 DP", ["6ES7315-6FF00-0AB0", "6ES7315-6FF01-0AB0", "6ES7315-6FF04-0AB0"]],
  ["S7-300", "CPU 315F-2 PN/DP", ["6ES7315-2FH10-0AB0", "6ES7315-2FH13-0AB0", "6ES7315-2FJ14-0AB0"]],
  ["S7-300", "CPU 316-2 DP", ["6ES7316-2AG00-0AB0"]],
  ["S7-300", "CPU 317-2 DP", ["6ES7317-2AJ10-0AB0", "6ES7317-2AK14-0AB0"]],
  ["S7-300", "CPU 317-2 PN/DP", ["6ES7317-2EJ10-0AB0", "6ES7317-2EK13-0AB0", "6ES7317-2EK14-0AB0"]],
  ["S7-300", "CPU 317F-2 DP", ["6ES7317-6FF00-0AB0", "6ES7317-6FF03-0AB0", "6ES7317-6FF04-0AB0"]],
  ["S7-300", "CPU 317F-2 PN/DP", ["6ES7317-2FJ10-0AB0", "6ES7317-2FK13-0AB0", "6ES7317-2FK14-0AB0"]],
  ["S7-300", "CPU 318-2 DP", ["6ES7318-2AJ00-0AB0"]],
  ["S7-300", "CPU 319-3 PN/DP", ["6ES7318-3EL00-0AB0", "6ES7318-3EL01-0AB0"]],
  ["S7-300", "CPU 319F-3 PN/DP", ["6ES7318-3FL00-0AB0", "6ES7318-3FL01-0AB0"]],
  ["S7-300", "CPU 315T-2 DP", ["6ES7315-6TG10-0AB0", "6ES7315-6TH13-0AB0"]],
  ["S7-300", "CPU 315T-3 PN/DP", ["6ES7315-7TJ10-0AB0"]],
  ["S7-300", "CPU 317T-2 DP", ["6ES7317-6TJ10-0AB0", "6ES7317-6TK13-0AB0"]],
  ["S7-300", "CPU 317T-3 PN/DP", ["6ES7317-7TK10-0AB0"]],
  ["S7-300", "CPU 317TF-2 DP", ["6ES7317-6TF14-0AB0"]],
  ["S7-300", "CPU 317TF-3 PN/DP", ["6ES7317-7UL10-0AB0"]],
  ["S7-400", "CPU 412-1", ["6ES7412-1XF03-0AB0", "6ES7412-1XF04-0AB0", "6ES7412-1XJ05-0AB0", "6ES7412-1XJ07-0AB0"]],
  ["S7-400", "CPU 412-2 DP", ["6ES7412-2XG00-0AB0", "6ES7412-2XG04-0AB0", "6ES7412-2XJ05-0AB0", "6ES7412-2XK07-0AB0"]],
  ["S7-400", "CPU 412-2 PN", ["6ES7412-2EK06-0AB0", "6ES7412-2EK07-0AB0"]],
  ["S7-400", "CPU 414-2 DP", ["6ES7414-2XG03-0AB0", "6ES7414-2XG04-0AB0", "6ES7414-2XK05-0AB0", "6ES7414-2XL07-0AB0"]],
  ["S7-400", "CPU 414-3 DP", ["6ES7414-3XJ00-0AB0", "6ES7414-3XJ04-0AB0", "6ES7414-3XM05-0AB0", "6ES7414-3XM07-0AB0"]],
  ["S7-400", "CPU 414-3 PN/DP", ["6ES7414-3EM05-0AB0", "6ES7414-3EM06-0AB0", "6ES7414-3EM07-0AB0"]],
  ["S7-400", "CPU 414F-3 PN/DP", ["6ES7414-3FM06-0AB0", "6ES7414-3FM07-0AB0"]],
  ["S7-400", "CPU 416-2 DP", ["6ES7416-2XK02-0AB0", "6ES7416-2XK04-0AB0", "6ES7416-2XN05-0AB0", "6ES7416-2XP07-0AB0"]],
  ["S7-400", "CPU 416F-2 DP", ["6ES7416-2FK02-0AB0", "6ES7416-2FK04-0AB0", "6ES7416-2FN05-0AB0", "6ES7416-2FP07-0AB0"]],
  ["S7-400", "CPU 416-3 DP", ["6ES7416-3XL00-0AB0", "6ES7416-3XL04-0AB0", "6ES7416-3XR05-0AB0", "6ES7416-3XS07-0AB0"]],
  ["S7-400", "CPU 416-3 PN/DP", ["6ES7416-3ER05-0AB0", "6ES7416-3ES06-0AB0", "6ES7416-3ES07-0AB0"]],
  ["S7-400", "CPU 416F-3 PN/DP", ["6ES7416-3FR05-0AB0", "6ES7416-3FS06-0AB0", "6ES7416-3FS07-0AB0"]],
  ["S7-400", "CPU 417-4", ["6ES7417-4XL00-0AB0", "6ES7417-4XL04-0AB0", "6ES7417-4XT05-0AB0", "6ES7417-4XT07-0AB0"]],
  ["S7-400", "CPU 410 SMART", ["6ES7410-5HN08-0AB0"]],
  ["S7-400", "CPU 410E", ["6ES7410-5HM08-0AB0"]],
].flatMap(([series, cpu, identifiers]) => identifiers.map((identifier) => ({
  manufacturer: "Siemens", identifier, family: `SIMATIC ${series} ${cpu}`, category: "PLC controllers",
  attributes: { series, cpu, documentedFeature: "S7 routing" },
  source: {
    url: "https://support.industry.siemens.com/cs/attachments/584459/584459_overview_cpus_en.pdf",
    title: "Siemens S7 routing CPU overview, entry 584459", retrievedOn: "2026-11-24",
  },
  simulation: { status: "reference-only", model: null, limitations: "Terminal mapping, CPU firmware, and S7 routing are outside the simulation." },
})));

const siemensG2CpuReferences = [
  ["6ES7212-1BG50-0XB0", "1212C", "AC/DC/RLY", "siemensS71212CG2AcRelay"],
  ["6ES7212-1AG50-0XB0", "1212C", "DC/DC/DC", "siemensS71212CG2"],
  ["6ES7214-1BH50-0XB0", "1214C", "AC/DC/RLY", "siemensS71214CG2AcRelay"],
  ["6ES7214-1AH50-0XB0", "1214C", "DC/DC/DC", "siemensS71214CG2Transistor"],
  ["6ES7214-1HH50-0XB0", "1214C", "DC/DC/RLY", "siemensS71214CG2Relay"],
  ["6ES7212-1AF50-0XB0", "1212FC", "DC/DC/DC"],
  ["6ES7212-1HF50-0XB0", "1212FC", "DC/DC/RLY"],
  ["6ES7214-1AF50-0XB0", "1214FC", "DC/DC/DC"],
  ["6ES7214-1HF50-0XB0", "1214FC", "DC/DC/RLY"],
].map(([identifier, cpu, variant, model]) => ({
  manufacturer:"Siemens", identifier, family:`SIMATIC S7-1200 G2 CPU ${cpu}`, category:"PLC controllers",
  attributes:{ variant, failsafe:cpu.endsWith("FC") },
  source:{
    url:"https://docs.tia.siemens.cloud/r/simatic_s7_1200_g2_manual_collection_enus_20/ordering-information/cpus",
    title:"Siemens SIMATIC S7-1200 G2 CPU ordering information", retrievedOn:"2026-11-24",
  },
  simulation:model
    ? { status:"educational-model", model, limitations:variant === "DC/DC/DC"
      ? "Ideal DC-powered CPU with externally supplied DC inputs and sourcing output power. Vendor firmware and electrical ratings are outside the simulation."
      : `Ideal ${variant.startsWith("AC") ? "AC" : "DC"}-powered CPU with externally supplied DC inputs and relay loads. Vendor firmware and electrical ratings are outside the simulation.` }
    : { status:"reference-only", model:null, limitations:"Manufacturer order reference. Terminal layout, controller firmware and fail-safe functions are outside the simulation." },
}));

const siemensG2ExpansionReferences = [
  ["6ES7223-5BH50-0XB0", "SM 1223", "Digital", { digitalInputs: 8, digitalOutputs: 8, outputType: "24 V DC sourcing" }, "siemensSM1223G2DI8DQ8"],
  ["6ES7223-5PH50-0XB0", "SM 1223", "Digital", { digitalInputs: 8, relayOutputs: 8 }, "siemensSM1223G2DI8Relay8"],
  ["6ES7233-4HF50-0XB0", "SM 1233", "Analog", { analogInputs: 4, analogOutputs: 4 }, "siemensSM1233G2AI4AQ4"],
  ["6ES7221-3BF50-0XB0", "SB 1221", "Digital", { digitalInputs: 8, inputVoltageV: 24, frequencyKHz: 100 }, "siemensSB1221G2DI8"],
  ["6ES7222-5BF50-0XB0", "SB 1222", "Digital", { digitalOutputs: 8, outputVoltageV: 24, frequencyKHz: 100, outputType: "Push-pull" }, "siemensSB1222G2DQ8"],
  ["6ES7223-7BF50-0XB0", "SB 1223", "Digital", { digitalInputs: 4, digitalOutputs: 4, ratedVoltageV: 24, frequencyKHz: 100 }, "siemensSB1223G2DI4DQ4"],
  ["6ES7223-7AF50-0XB0", "SB 1223", "Digital", { digitalInputs: 4, digitalOutputs: 4, ratedVoltageV: 5, frequencyKHz: 200 }, "siemensSB1223G2DI4DQ4_5V"],
  ["6ES7231-4HD50-0XB0", "SB 1231", "Analog", { analogInputs: 4 }, "siemensSB1231G2AI4"],
  ["6ES7232-4HD50-0XB0", "SB 1232", "Analog", { analogOutputs: 4 }, "siemensSB1232G2AQ4"],
  ["6ES7233-4HD50-0XB0", "SB 1233", "Analog", { analogInputs: 2, analogOutputs: 2 }, "siemensSB1233G2AI2AQ2"],
  ["6ES7231-5QD50-0XB0", "SB 1231", "Analog", { analogInputs: 4, inputType: "Thermocouple" }, "siemensSB1231G2TC4"],
  ["6ES7231-5PB50-0XB0", "SB 1231", "Analog", { analogInputs: 2, inputType: "RTD" }, "siemensSB1231G2RTD2"],
].map(([identifier, family, domain, attributes, model]) => {
  const sourceSection = family.startsWith("SB") ? "signal-boards-sbs" : "signal-modules-sms";
  const sourceUrl = ["RTD", "Thermocouple"].includes(attributes.inputType)
    ? "https://docs.tia.siemens.cloud/r/fail_safe_modules_manual_collection_enus_20/device-specific-information/s7-1200-fail-safe-modules/s7-1200-g2-programmable-logic-controller/ordering-information/signal-boards-sbs"
    : `https://docs.tia.siemens.cloud/r/simatic_s7_1200_g2_manual_collection_enus_20/ordering-information/${sourceSection}`;
  return {
    manufacturer: "Siemens", identifier, family: `SIMATIC S7-1200 G2 ${family}`, category: `${domain} I/O modules`,
    attributes,
    source: {
      url: sourceUrl,
      title: `Siemens SIMATIC S7-1200 G2 ${family} ordering information`, retrievedOn: "2026-11-24",
    },
    simulation: model
      ? { status: "educational-model", model, limitations: attributes.inputType === "RTD" ? "Ideal platinum Celsius encoding or resistance conversion on wired sense and excitation paths with a powered linked CPU." : attributes.inputType === "Thermocouple" ? "Ideal compensated Celsius encoding or nominal millivolt conversion with a powered linked CPU and wired differential input." : domain === "Digital" ? "Ideal digital channel behavior with a powered linked CPU and the required field wiring." : "Ideal differential input and voltage/current output behavior on a powered linked CPU and module." }
      : { status: "reference-only", model: null, limitations: "Terminal mapping, channel bindings, and electrical behavior are outside the simulation." },
  };
});

const omronVariants = [
  ["T61","Through-beam","15 m","NPN","pre-wired"],["T81","Through-beam","15 m","PNP","pre-wired"],
  ["T62","Through-beam","30 m","NPN","pre-wired"],["T82","Through-beam","30 m","PNP","pre-wired"],
  ["T61A","Through-beam","10 m","NPN","pre-wired"],["T81A","Through-beam","10 m","PNP","pre-wired"],
  ["T66","Through-beam","15 m","NPN","M8 connector"],["T86","Through-beam","15 m","PNP","M8 connector"],
  ["T67","Through-beam","30 m","NPN","M8 connector"],["T87","Through-beam","30 m","PNP","M8 connector"],
  ["T66A","Through-beam","10 m","NPN","M8 connector"],["T86A","Through-beam","10 m","PNP","M8 connector"],
  ["R61","Retro-reflective with MSR","4 m with E39-R1S reflector","NPN","pre-wired"],["R81","Retro-reflective with MSR","4 m with E39-R1S reflector","PNP","pre-wired"],
  ["R66","Retro-reflective with MSR","4 m with E39-R1S reflector","NPN","M8 connector"],["R86","Retro-reflective with MSR","4 m with E39-R1S reflector","PNP","M8 connector"],
  ["D61","Diffuse-reflective","100 mm on 100 × 100 mm white paper","NPN","pre-wired"],["D81","Diffuse-reflective","100 mm on 100 × 100 mm white paper","PNP","pre-wired"],
  ["D62","Diffuse-reflective","1 m on 300 × 300 mm white paper","NPN","pre-wired"],["D82","Diffuse-reflective","1 m on 300 × 300 mm white paper","PNP","pre-wired"],
  ["D66","Diffuse-reflective","100 mm on 100 × 100 mm white paper","NPN","M8 connector"],["D86","Diffuse-reflective","100 mm on 100 × 100 mm white paper","PNP","M8 connector"],
  ["D67","Diffuse-reflective","1 m on 300 × 300 mm white paper","NPN","M8 connector"],["D87","Diffuse-reflective","1 m on 300 × 300 mm white paper","PNP","M8 connector"],
  ["L61","Narrow-beam reflective","90 + 30 mm (datasheet notation)","NPN","pre-wired"],["L81","Narrow-beam reflective","90 + 30 mm (datasheet notation)","PNP","pre-wired"],
  ["L66","Narrow-beam reflective","90 + 30 mm (datasheet notation)","NPN","M8 connector"],["L86","Narrow-beam reflective","90 + 30 mm (datasheet notation)","PNP","M8 connector"],
].map(([suffix,method,distance,output,connection])=>({suffix,method,distance,output,connection}));
const omronSensors = omronVariants.map(({suffix,method:categoryName,distance,output,connection}) => {
  const modelId=`E3Z-${suffix}`;
  return {
    manufacturer:"OMRON",identifier:modelId,family:"E3Z",category:"Photoelectric sensors",
    attributes:{sensingMethod:categoryName,sensingDistance:distance,output,connection,supply:"12–24 V DC",outputCurrentMax:"100 mA",connectorPins:"1 +V; 2 unused; 3 0 V; 4 output"},
    source:{url:omronDatasheet,title:"E3Z Compact Photoelectric Sensor with Built-in Amplifier",revision:"v7",retrievedOn:capturedOn},
    simulation:{status:"reference-only",model:null,limitations:"Output polarity, optical sensing, response timing, and the four-pin wiring are not implemented; use the generic sensor only as a manually toggled logical input."},
  };
});

const finderSource = {
  url: "https://www.findernet.com/en/worldwide/support/general-catalog/",
  archiveUrl: "https://cdn.findernet.com/app/uploads/FINBMECAT_ENG_20260824_3996421788343213.zip",
  title: "Finder English BMEcat export", exportDate: "2026-09-02", retrievedOn: "2026-11-24",
};
const finderSimulation = {
  status: "reference-only", model: null,
  limitations: "Manufacturer order reference. Terminals, electrical ratings, device operation, and safety behavior are outside the simulation.",
};
const finderProducts = finderCatalogGroups.flatMap(([category, family, identifiers]) => identifiers.map((identifier) => ({
  manufacturer: "Finder", identifier, category, family, attributes: {
    officialDescription: family,
    ...(category === "Digital I/O modules" ? { catalogSignalGroup:"mixed input/output" } : {}),
  },
  source: finderSource, simulation: finderSimulation,
})));

const doepkeSource = {
  url: "https://www.doepke.de/en/bmecat/",
  archiveUrl: "https://www.doepke.de/fileadmin//user_upload/BME/Doepke-BMEcat2005-50-ETIM-100_PL2027-01-01_ml_2026-10-28.zip",
  title: "Doepke ETIM 10.0 BMEcat product export", exportDate: "2026-10-28", retrievedOn: "2026-11-24",
};
const doepkeSimulation = {
  status: "reference-only", model: null,
  limitations: "Manufacturer order reference. Terminal assignments, device ratings, trip characteristics, and protective behavior are outside the simulation.",
};
const doepkeProducts = doepkeCatalogGroups.flatMap(([category, family, etimClass, identifiers]) => identifiers.map((identifier) => ({
  manufacturer: "Doepke", identifier, category, family, attributes: { etimClass },
  source: doepkeSource, simulation: doepkeSimulation,
})));

const additionalAnalogIoReferences = [
  {
    manufacturer:"Acromag", family:"BusWorks 900EN", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-analog-i-o/961en-962en-ethernet-analog-input-modules/", retrievedOn:"2026-11-29",
    groups:[["input", ["961EN-4006", "961EN-6006", "962EN-4006", "962EN-6006"]]],
  },
  {
    manufacturer:"Acromag", family:"BusWorks 900EN", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-analog-i-o/967en-ethernet-analog-input-modules/", retrievedOn:"2026-11-29",
    groups:[["input", ["967EN-4C08", "967EN-4008"]]],
  },
  {
    manufacturer:"Acromag", family:"BusWorks 900EN", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/968en-ethernet-analog-input-module/", retrievedOn:"2026-11-29",
    groups:[["input", ["968EN-4C08", "968EN-4008"]]],
  },
  {
    manufacturer:"Acromag", family:"BusWorks 900EN", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-temperature-input/965en-ethernet-temperature-input-modules/", retrievedOn:"2026-11-29",
    groups:[["input", ["965EN-4004", "965EN-4006", "965EN-6004", "965EN-6006"]]],
  },
  {
    manufacturer:"Acromag", family:"BusWorks 900EN", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-temperature-input/966en-ethernet-temperature-input-modules/", retrievedOn:"2026-11-29",
    groups:[["input", ["966EN-4004", "966EN-4006", "966EN-6004", "966EN-6006"]]],
  },
  {
    manufacturer:"Acromag", family:"BusWorks 900MB", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/modbus-rtu-io-modules/924mb-thermocouple-millivolt-modbus-rtu-input-module-with-limit-alarms/", retrievedOn:"2026-11-29",
    groups:[["input", ["924MB-0900"]]],
  },
  {
    manufacturer:"Acromag", family:"BusWorks 900MB", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/modbus-rtu-io-modules/913mb-914mb-dc-current-voltage-modbus-rtu-input-module-with-limit-alarms/", retrievedOn:"2026-11-29",
    groups:[["input", ["913MB-0900", "914MB-0900"]]],
  },
  {
    manufacturer:"Acromag", family:"BusWorks 900MB", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/modbus-rtu-io-modules/modbus-rtu-analog-i-o/932mb-934mb-rtd-resistance-modbus-rtu-input-modules-with-limit-alarms-or-discrete-outputs/", retrievedOn:"2026-11-29",
    groups:[["input", ["932MB-0900", "934MB-0900"]]],
  },
  {
    manufacturer:"ICP DAS", family:"tM", url:"https://www.icpdas.com/web/product/download/io_and_unit/rs-485/tm/document/manual/tm-series_user_manual_en.pdf", retrievedOn:"2026-11-29",
    groups:[["input", ["tM-AD2", "tM-AD5", "tM-AD5C", "tM-AD8", "tM-AD8C", "tM-TH8", "tM-AD4P2C2"]]],
  },
  {
    manufacturer:"ICP DAS", family:"tET and tPET", url:"https://www.icpdas.com/web/product/download/io_and_unit/ethernet/tet_tpet/document/data_sheet/tET-AD2_tPET-AD2_en.pdf", retrievedOn:"2026-11-29",
    groups:[["input", ["tET-AD2", "tPET-AD2"]]],
  },
  {
    manufacturer:"ICP DAS", family:"PET-7000", url:"https://www.icpdas.com/root/support/catalog/pdf/Catalog/remote_io/Ch3%20Ethernet_%20IO_Products.pdf", retrievedOn:"2026-11-29",
    groups:[["input", ["PET-7005-48V", "PET-7015-48V", "PET-7017-48V", "PET-7017-10-48V", "PET-7018Z-48V", "PET-7002-48V"]]],
  },
  {
    manufacturer:"B&R Industrial Automation", family:"X20", url:"https://www.br-automation.com/en/products/safety-technology/x20-system/analog-input-modules/", retrievedOn:"2026-11-29",
    groups:[["input", ["X20SA4430", "X20ST4492"]]],
  },
  {
    manufacturer:"WAGO", family:"I/O System 753", url:"https://www.wago.com/wagoweb/documentation/navigate/nipd___e.htm", retrievedOn:"2026-11-29",
    groups:[["input", [
      "753-452", "753-453", "753-454", "753-455", "753-456", "753-457", "753-459",
      "753-461", "753-465", "753-466", "753-467", "753-469", "753-472", "753-474",
      "753-475", "753-476", "753-477", "753-478", "753-479", "753-480", "753-482",
      "753-483", "753-492",
    ]]],
  },
  {
    manufacturer:"Acromag", family:"BusWorks XT", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-analog-i-o/xt1210-8-channel-differential-analog-current-input-module/", retrievedOn:"2026-11-29",
    groups:[["input", [
      "XT1211-000", "XT1212-000", "XT1213-000",
    ]]],
  },
  {
    manufacturer:"Acromag", family:"BusWorks XT", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-analog-i-o/xt1220-8-channel-differential-analog-voltage-input-module/", retrievedOn:"2026-11-29",
    groups:[["input", [
      "XT1221-000", "XT1222-000", "XT1223-000",
    ]]],
  },
  {
    manufacturer:"Acromag", family:"BusWorks XT", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-analog-i-o/xt1230-16-channel-single-ended-analog-current-input-module/", retrievedOn:"2026-11-29",
    groups:[["input", [
      "XT1231-000", "XT1232-000", "XT1233-000",
    ]]],
  },
  {
    manufacturer:"Acromag", family:"BusWorks XT", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-analog-i-o/xt1240-16-channel-single-ended-analog-dc-voltage-input-module/", retrievedOn:"2026-11-29",
    groups:[["input", [
      "XT1241-000", "XT1242-000", "XT1243-000",
    ]]],
  },
  {
    manufacturer:"Acromag", family:"BusWorks NT", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-analog-i-o/nt2210-ethernet-analog-i-o-modules/", retrievedOn:"2026-11-29",
    groups:[["input", [
      "NTE2211-1111", "NTX2211-0011",
    ]]],
  },
  {
    manufacturer:"Acromag", family:"BusWorks NT", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-analog-i-o/nt2220-ethernet-analog-i-o-modules/", retrievedOn:"2026-11-29",
    groups:[["input", [
      "NTE2221-1111", "NTX2221-0011",
    ]]],
  },
  {
    manufacturer:"Acromag", family:"BusWorks NT", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-analog-i-o/nt2240-ethernet-analog-i-o-modules/", retrievedOn:"2026-11-29",
    groups:[["input", [
      "NTE2241-1111", "NTX2241-0011",
    ]]],
  },
  {
    manufacturer:"Advantech", family:"ADAM-4000 and ADAM-4100", url:"https://buy.advantech.com/I-O-Devices-Communication/Remote-I-O-Modules-RS-485-I-O-Modules/Remote_RS-485_IO_Modules.products.htm?country=United+States&f=ALA&token=639145688918006277", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["ADAM-4015-CE", "ADAM-4015-F", "ADAM-4017-F", "ADAM-4117-B", "ADAM-4117-C", "ADAM-4118-B", "ADAM-4118-C"]],
    ],
  },
  {
    manufacturer:"Advantech", family:"ADAM-4000", url:"https://advdownload.advantech.com/productfile/PIS/ADAM-4017%2B/file/ADAM-4017_4018_4019_DS%28092223%2920230928142137.pdf", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["ADAM-4017+-F", "ADAM-4018+-F", "ADAM-4019+-F"]],
    ],
  },
  {
    manufacturer:"Advantech", family:"ADAM-5000", url:"https://buy.advantech.com/I-O-Devices-Communication/Programmable-Controllers-PACS-ADAM-I-O-Modules/PAC_IO_Modules.products.htm", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["ADAM-5017-A4E", "ADAM-5017H-BE", "ADAM-5017P-AE", "ADAM-5018P-AE"]],
    ],
  },
  {
    manufacturer:"Advantech", family:"ADAM-3600 and ADAM-5000", url:"https://buy.advantech.com/I-O-Devices-Communication/Programmable-Controllers-PACS-ADAM-I-O-Modules-Analog-I-O/PAC_IO_Modules_AIO.products.htm?country=United+States&f=ALA&token=639264132852934302", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["ADAM-3617-AE", "ADAM-5013-A2E"]],
    ],
  },
  {
    manufacturer:"Advantech", family:"ADAM-6000 and ADAM-6200", url:"https://buy.advantech.com/Product/ProductList.aspx?category=Remote_Ethernet_IO_Modules&display=Matrix", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["ADAM-6015-DE", "ADAM-6017-D", "ADAM-6217-B"]],
      ["mixed input/output", ["ADAM-6022-A1E", "ADAM-6024-D"]],
    ],
  },
  {
    manufacturer:"Advantech", family:"ADAM-6000", url:"https://buy.advantech.com/I-O-Devices-Communication/Remote-I-O-Modules-Ethernet-I-O-Modules/Remote_Ethernet_IO_Modules.products.htm?country=United+States&f=ALA&token=639089734085232805", retrievedOn:"2026-11-29",
    groups:[
      ["mixed input/output", ["ADAM-6024-A1E"]],
    ],
  },
  {
    manufacturer:"B&R Industrial Automation", family:"X20", url:"https://www.br-automation.com/en/products/io-systems/x20-system/analog-inputs/", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["X20AI1744", "X20AI1744-10", "X20AI1744-3", "X20AIA744", "X20AIB744"]],
    ],
  },
  {
    manufacturer:"B&R Industrial Automation", family:"X20", url:"https://www.br-automation.com/en/products/io-systems/x20-system/temperature-measurement/", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["X20AT2222", "X20AT2311", "X20AT2402", "X20AT4222", "X20AT4232", "X20AT6402", "X20ATA312", "X20ATA492", "X20ATB312", "X20ATC402"]],
    ],
  },
  {
    manufacturer:"B&R Industrial Automation", family:"Coated X20", url:"https://www.br-automation.com/en/products/io-systems/coated-x20-systems/analog-inputs/", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["X20cAI1744-3", "X20cAI2438", "X20cAI4622", "X20cAI4632-1"]],
    ],
  },
  {
    manufacturer:"B&R Industrial Automation", family:"Coated X20", url:"https://www.br-automation.com/en-gb/products/io-systems/coated-x20-systems/temperature-measurement/", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["X20cAT2311", "X20cAT4222", "X20cAT6402"]],
    ],
  },
  {
    manufacturer:"B&R Industrial Automation", family:"X67", url:"https://www.br-automation.com/en-us/products/io-systems/x67-system/analog-input-modules/", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["X67AI1223", "X67AI1233", "X67AI1323", "X67AI1333", "X67AI2744", "X67AI4850", "X67UM1352"]],
      ["mixed input/output", ["X67AM1223", "X67AM1323"]],
    ],
  },
  {
    manufacturer:"B&R Industrial Automation", family:"X67", url:"https://www.br-automation.com/en-ca/products/io-systems/x67-system/temperature-modules/", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["X67AT1311", "X67AT1322", "X67AT1402"]],
    ],
  },
  {
    manufacturer:"WAGO", family:"I/O System 750", url:"https://www.wago.com/wagoweb/documentation/navigate/ni0d___e.htm", retrievedOn:"2026-11-29",
    groups:[
      ["input", [
        "750-450", "750-451", "750-452", "750-453", "750-454", "750-455", "750-455/020-000",
        "750-456", "750-457", "750-457/040-000", "750-458", "750-459", "750-460", "750-461",
        "750-461/020-000", "750-462", "750-463", "750-464", "750-464/020-000", "750-465", "750-466",
        "750-467", "750-468", "750-468/040-000", "750-469", "750-470", "750-471", "750-471/040-000",
        "750-472", "750-473", "750-474", "750-475", "750-475/020-000", "750-476", "750-477",
        "750-478", "750-479", "750-480", "750-481/003-000", "750-481/040-000", "750-482", "750-482/000-001",
        "750-483", "750-483/040-000", "750-484", "750-484/000-001", "750-484/040-000", "750-485", "750-486",
        "750-486/040-000", "750-487/003-000", "750-491", "750-492", "750-492/040-001", "750-496", "750-497",
        "750-498",
      ]],
    ],
  },
  {
    manufacturer:"ICP DAS", family:"ET-7000 and ET-7200", url:"https://www.icpdas.com/root/product/solutions/remote_io/ethernet_io/ethernet_io_selection.html", retrievedOn:"2026-11-29",
    groups:[
      ["input", [
        "ET-7005", "PET-7005", "ET-7015", "PET-7015", "ET-7215", "PET-7215", "ET-7017",
        "PET-7017", "ET-7217", "PET-7217", "ET-7017-10", "PET-7017-10", "ET-7217-10", "PET-7217-10",
        "ET-7018Z", "PET-7018Z", "ET-7218Z", "PET-7218Z", "ET-7019Z", "PET-7019Z", "ET-7219Z",
        "PET-7219Z", "ET-7002", "PET-7002", "ET-7202", "PET-7202", "ET-7016", "PET-7016",
      ]],
      ["mixed input/output", [
        "ET-7204", "PET-7204", "ET-7026", "PET-7026", "ET-7226", "PET-7226",
      ]],
    ],
  },
  {
    manufacturer:"ICP DAS", family:"I-8K and I-87K PAC I/O", url:"https://www.icpdas.com/en/product/guide%2BRemote__I_O__Module__and__Unit%2BPAC__I_O__Modules%2BI-8K_I-87K__Series__%28High__Profile%29", retrievedOn:"2026-11-29",
    groups:[
      ["input", [
        "I-87017W-A5", "I-87017W-RMS", "I-8017HW", "I-8017HCW", "I-8017DW", "I-87017RCW", "I-87017W",
        "I-87017RW", "I-87017DW", "I-87017ZW", "I-8018W-G/S1", "I-8018W-16-G/S1", "I-87018W", "I-87018RW",
        "I-87018PW-G/S", "I-87018ZW-G/S", "I-87018ZW-G/S2", "I-87019RW", "I-87019PW-G/S", "I-87019ZW-G/S", "I-87019ZW-G/S2",
        "I-87005W", "I-87013W", "I-8015W", "I-8015W-12", "I-87015W", "I-87015PW", "I-87016W",
      ]],
    ],
  },
  {
    manufacturer:"ICP DAS", family:"I-7000 and M-7000", url:"https://www.icpdas.com/root/product/solutions/remote_io/rs-485/i-7000_m-7000/i-7000_m-7000_selection.html", retrievedOn:"2026-11-29",
    groups:[
      ["input", [
        "I-7018P", "I-7018BL", "I-7018", "I-7018R", "M-7018", "M-7018R", "M-7018-16",
        "I-7018Z", "M-7018Z", "I-7019R", "M-7019R", "M-7019Z", "I-7012", "I-7012F",
        "I-7014D", "I-7017", "I-7017F", "M-7017", "I-7017Z", "M-7017Z", "I-7017R",
        "M-7017R", "I-7017R-A5", "M-7017R-A5", "I-7017C", "I-7017RC", "I-7017FC", "M-7017C",
        "M-7017RC", "M-7017mC-16", "M-7017RMS", "I-7015", "I-7015P", "M-7015", "M-7015P",
        "M-7002", "M-7003",
      ]],
    ],
  },
  {
    manufacturer:"Acromag", family:"BusWorks 900EN", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/972en-973en-ethernet-analog-output-modules/", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["972EN-4004", "972EN-4006", "972EN-6004", "972EN-6006", "973EN-4004", "973EN-4006", "973EN-6004", "973EN-6006"]],
    ],
  },
  {
    manufacturer:"Acromag", family:"BusWorks XT", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-analog-i-o/xt1530-analog-output-digital-i-o-ethernet-modules/", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["XT1531-000", "XT1532-000", "XT1533-000"]],
    ],
  },
  {
    manufacturer:"Acromag", family:"BusWorks XT", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-analog-i-o/xt1540-analog-output-digital-i-o-ethernet-modules/", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["XT1541-000", "XT1542-000", "XT1543-000"]],
    ],
  },
  {
    manufacturer:"Acromag", family:"BusWorks NT", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-analog-i-o/nt2310-ethernet-analog-output-modules/", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["NTE2311-1111", "NTX2311-0011"]],
    ],
  },
  {
    manufacturer:"Acromag", family:"BusWorks NT", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-analog-i-o/nt2320-ethernet-analog-output-modules-with-8-process-voltage-outputs/", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["NTE2321-1111", "NTX2321-0011"]],
    ],
  },
  {
    manufacturer:"Acromag", family:"BusWorks NT", url:"https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-multi-function-i-o/nt2510-and-nt2530-ethernet-multi-function-i-o-modules/", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["NTE2512-1111", "NTX2512-0011", "NTE2532-1111", "NTX2532-0011"]],
      ["mixed input/output", ["NTE2511-1111", "NTX2511-0011", "NTE2531-1111", "NTX2531-0011"]],
    ],
  },
  {
    manufacturer:"ICP DAS", family:"I-7000 and M-7000", url:"https://www.icpdas.com/root/product/solutions/remote_io/rs-485/i-7000_m-7000/i-7000_m-7000_selection.html", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["I-7021", "I-7021P", "I-7022", "M-7022"]],
      ["mixed input/output", ["M-7026"]],
    ],
  },
  {
    manufacturer:"ICP DAS", family:"M-7000", url:"https://www.icpdas.com/root/product/solutions/remote_io/rs-485/i-7000_m-7000/m-7028.html", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["M-7028-G", "M-7028D-G"]],
    ],
  },
  {
    manufacturer:"ICP DAS", family:"ECAT-2000", url:"https://www.icpdas.com/en/product/guide%2BIndustrial__Communication%2BEtherCAT%2BIO", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["ECAT-2024", "ECAT-2028", "ECAT-2028C"]],
    ],
  },
  {
    manufacturer:"Mitsubishi Electric", family:"MELSEC CC-Link IE", url:"https://fa-faq.mitsubishielectric.com/fa/id_en/products/cnt/plcnet/pmerit/cclink_ie/lineup/block_type.html", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["NZ2GN2S-60AD4", "NZ2GN2B-60AD4", "NZ2GF2BN-60AD4", "NZ2GFCE-60ADV8", "NZ2GFCE-60ADI8", "NZ2GF2B-60TCTT4", "NZ2GF2B-60TCRT4"]],
      ["output", ["NZ2GN2S-60DA4", "NZ2GN2B-60DA4", "NZ2GF2BN-60DA4", "NZ2GFCE-60DAV8", "NZ2GFCE-60DAI8"]],
    ],
  },
  {
    manufacturer:"Mitsubishi Electric", family:"MELSEC CC-Link", url:"https://dl.mitsubishielectric.com/dl/fa/document/catalog/plcnet/l08038e/l08038ei.pdf", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["AJ65SBT-64AD", "AJ65SBT2B-64AD", "AJ65BT-64AD", "AJ65SBT2B-64TD", "AJ65SBT2B-64RD3", "AJ65BT-68TD", "AJ65BT-64RD3", "AJ65BT-64RD4"]],
      ["output", ["AJ65SBT-62DA", "AJ65SBT2B-64DA", "AJ65BT-64DAV", "AJ65BT-64DAI"]],
    ],
  },
  {
    manufacturer:"ICP DAS", family:"I-8K and I-87K PAC I/O", url:"https://www.icpdas.com/en/product/guide%2BRemote__I_O__Module__and__Unit%2BPAC__I_O__Modules%2BI-8K_I-87K__Series__%28High__Profile%29", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["I-8014CW", "I-8014W"]],
      ["output", ["I-8024W", "I-87022W", "I-87024DW", "I-87024W", "I-87024RW", "I-8024UW", "I-87024UW", "I-8028UW", "I-87028UW", "I-87024CW", "I-87028CW", "I-87028CDW", "I-87028VW", "I-87028VW-20V"]],
      ["mixed input/output", ["I-8026W", "I-87026PW"]],
    ],
  },
  {
    manufacturer:"ICP DAS", family:"I-7000 and M-7000", url:"https://www.icpdas.com/web/product/download/io_and_unit/rs-485/document/data_sheet/I-7024%28R%29_M-7024%28R%29_M-7024L_en.pdf", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["I-7024", "I-7024-G", "I-7024R-G", "M-7024-G", "M-7024R-G", "M-7024L-G"]],
    ],
  },
  {
    manufacturer:"ICP DAS", family:"ET-7000 and ET-7200", url:"https://www.icpdas.com/web/product/download/io_and_unit/ethernet/et7000_et7200/document/data_sheet/ET-7x24_PET-7x24_en.pdf", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["ET-7024", "PET-7024", "ET-7224", "PET-7224"]],
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Modicon TM2", url:"https://product-help.se.com/docs/Machine%20Expert/V1.1/en/SoGloRef/SoGloRef/Expansion_Modules/Expansion_Modules-4.htm", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["TM2AMI2HT", "TM2AMI2LT", "TM2AMI4LT", "TM2AMI8HT", "TM2ARI8HT", "TM2ARI8LRJ", "TM2ARI8LT"]],
      ["output", ["TM2AMO1HT", "TM2AVO2HT"]],
      ["mixed input/output", ["TM2AMM3HT", "TM2AMM6HT", "TM2ALM3LT"]],
    ],
  },
  {
    manufacturer:"Siemens", family:"SIMATIC ET 200SP HA", url:"https://support.industry.siemens.com/cs/attachments/109987886/E223122-Vol1-Sec25-20250424_CertificateofCompliance.pdf", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["6DL1134-6AF00-0PH1", "6DL1134-6GH00-0PH1", "6DL1134-6UD00-0PK0"]],
      ["output", ["6DL1135-6TF00-0PH1", "6DL1135-6TF00-0EH1", "6DL1135-6UD00-0PK0"]],
    ],
  },
  {
    manufacturer:"Siemens", family:"SIMATIC ET 200SP HA", url:"https://support.industry.siemens.com/cs/attachments/109800496/S7pcshwb.pdf", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["6DL1134-6TH00-0PH1"]],
      ["output", ["6DL1135-6TB00-0HX1"]],
    ],
  },
  {
    manufacturer:"Siemens", family:"SIMATIC ET 200pro", url:"https://cache.industry.siemens.com/dl/files/829/109978829/att_1311875/v1/ACADE_2025_Siemens_Content_Update_Pack_1.0_parts_list.pdf", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["6ES7145-4FF00-0AB0", "6ES7145-4GF00-0AB0"]],
    ],
  },
  {
    manufacturer:"Siemens", family:"SIMATIC ET 200eco PN", url:"https://support.industry.siemens.com/cs/attachments/29999018/et200eco_pn_operating_instructions_en-US_en-US.pdf?download=true", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["6ES7145-6HD00-0AB0"]],
    ],
  },
  {
    manufacturer:"Mitsubishi Electric", family:"MELSEC-L", url:"https://www.mitsubishielectric.com/fa/products/cnt/plcl/pmerit/analog/index.html", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["L60MD4-G", "L60AD4", "L60ADVL8", "L60ADIL8", "L60RD8"]],
      ["output", ["L60DA4", "L60DAVL8", "L60DAIL8"]],
      ["mixed input/output", ["L60AD2DA2"]],
    ],
  },
  {
    manufacturer:"LS ELECTRIC", family:"MASTER-K K200S/K300S", url:"https://sol.ls-electric.com/uploads/document/17004633393950/Catalog%20for%20Master-K.pdf", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["G4F-DA1A", "G4F-DA2V", "G4F-DA3V", "G4F-DA2I", "G4F-DA3I", "G6F-DA2V", "G6F-DA2I"]],
    ],
  },
  {
    manufacturer:"LS ELECTRIC", family:"MASTER-K K1000S", url:"https://ssq.ls-electric.com/kr/ko/product/document/6542", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["G3F-DA3V", "G3F-DA3I"]],
    ],
  },
  {
    manufacturer:"LS ELECTRIC", family:"MASTER-K K80S/K120S", url:"https://sol.ls-electric.com/uploads/document/17004633393950/Catalog%20for%20Master-K.pdf", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["G7F-DA2I", "G7F-DA2V"]],
      ["input", ["G7F-AD2A", "G7F-AD2B"]],
      ["mixed input/output", ["G7F-ADHA", "G7F-ADHB", "G7F-ADHC"]],
    ],
  },
  {
    manufacturer:"LS ELECTRIC", family:"XGT", url:"https://ssq.ls-electric.com/kr/ko/dlcenter/document/11633", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["XGF-DA4S"]],
    ],
  },
  {
    manufacturer:"LS ELECTRIC", family:"XGT", url:"https://sol.ls-electric.com/uploads/document/17197971576250/XGF-DC4H_Manual_V1.4_202406_EN.pdf", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["XGF-DC4H"]],
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Modicon Momentum", url:"https://download.se.com/files?p_Doc_Ref=DCE_MOMENTUM", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["170AAO12000"]],
      ["input", ["170AAI03000", "170AAI14000"]],
      ["mixed input/output", ["170AMM09000", "170AMM09001", "170AMM11030"]],
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Modicon Momentum", url:"https://download.se.com/files?p_Doc_Ref=31001697K01000&p_File_Name=31001697_K01_000_22.pdf&p_enDocType=User+guide", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["170AAO92100"]],
    ],
  },
  {
    manufacturer:"OMRON", family:"GX", url:"https://www.ia.omron.com/data_pdf/cat/gx_ds_e_9_16_csm1003469.pdf?id=2953", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["GX-DA0271"]],
      ["input", ["GX-AD0471"]],
    ],
  },
  {
    manufacturer:"OMRON", family:"CRT1", url:"https://www.ia.omron.com/products/family/1825/specification.html", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["CRT1-DA02"]],
      ["input", ["CRT1-AD04"]],
    ],
  },
  {
    manufacturer:"OMRON", family:"CRT1", url:"https://www.ia.omron.com/products/family/2042/lineup.html", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["CRT1-VDA02ML", "CRT1-VDA02S"]],
      ["input", ["CRT1-VAD04ML", "CRT1-VAD04S"]],
    ],
  },
  {
    manufacturer:"OMRON", family:"DRT2", url:"https://www.ia.omron.com/products/family/147/lineup.html", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["DRT2-DA02"]],
      ["input", ["DRT2-AD04", "DRT2-AD04H"]],
    ],
  },
  {
    manufacturer:"OMRON", family:"SmartSlice GRT1", url:"https://www.ia.omron.com/data_pdf/cat/crt1_crt1b_componet_p056-e1_17_21_csm2176.pdf?id=2626", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["GRT1-DA2C", "GRT1-DA2V"]],
    ],
  },
  {
    manufacturer:"Siemens", family:"SIMATIC S7-300", url:"https://support.industry.siemens.com/cs/attachments/8859629/s7300_module_data_manual_en-US_en-US.pdf", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["6ES7332-5HB01-0AB0", "6ES7332-5HD01-0AB0", "6ES7332-5HF00-0AB0", "6ES7332-8TF01-0AB0", "6ES7332-7ND02-0AB0"]],
      ["input", ["6ES7331-7KB02-0AB0", "6ES7331-1KF02-0AB0", "6ES7331-7KF02-0AB0", "6ES7331-7NF00-0AB0", "6ES7331-7NF10-0AB0", "6ES7331-7PF11-0AB0", "6ES7331-7RD00-0AB0", "6ES7331-7SF00-0AB0", "6ES7331-7TB00-0AB0", "6ES7331-7TF01-0AB0"]],
    ],
  },
  {
    manufacturer:"Siemens", family:"SIPLUS S7-300", url:"https://support.industry.siemens.com/cs/attachments/8859629/s7300_module_data_manual_en-US_en-US.pdf", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["6AG1332-5HB01-2AB0", "6AG1332-5HD01-7AB0", "6AG1332-5HF00-2AB0", "6AG1332-8TF01-2AB0", "6AG1332-7ND02-4AB0"]],
      ["input", ["6AG1331-7KB02-2AB0", "6AG1331-1KF02-4AB0", "6AG1331-1KF02-7AB0", "6AG1331-7KF02-2AB0", "6AG1331-7NF00-2AB0", "6AG1331-7NF10-2AB0", "6AG1331-7PF11-4AB0", "6AG1331-7PF01-4AB0", "6AG1331-7RD00-2AB0", "6AG1331-7SF00-4AB0", "6AG1331-7TB00-7AB0", "6AG1331-7TF01-7AB0"]],
    ],
  },
  {
    manufacturer:"Siemens", family:"SIMATIC S7-300", url:"https://support.industry.siemens.com/cs/attachments/23060726/23060726_S7-300_Kabel_und_Zubehoer_Zuordnung_Stecker_Baugruppe_e.pdf", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["6ES7332-8TF00-0AB0", "6ES7332-5RD00-0AB0", "6ES7332-5TB00-0AB0"]],
    ],
  },
  {
    manufacturer:"Siemens", family:"SIMATIC S7-300", url:"https://sieportal.siemens.com/en-si/products-services/detail/6ES7332-5HD00-0AB0", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["6ES7332-5HD00-0AB0"]],
    ],
  },
  {
    manufacturer:"Siemens", family:"SIMATIC S7-300", url:"https://sieportal.siemens.com/de-ch/products-services/detail/6ES7334-0KE00-0AB0", retrievedOn:"2026-11-29",
    groups:[
      ["mixed input/output", ["6ES7334-0KE00-0AB0"]],
    ],
  },
  {
    manufacturer:"Siemens", family:"SIMATIC S7-400", url:"https://support.industry.siemens.com/cs/attachments/109761165/Khe_01_2016_03_S7-400.pdf", retrievedOn:"2026-11-29",
    groups:[
      ["input", ["6ES7431-0HH00-0AB0", "6ES7431-1KF00-0AB0", "6ES7431-1KF10-0AB0", "6ES7431-1KF20-0AB0", "6ES7431-7KF00-0AB0", "6ES7431-7KF10-0AB0", "6ES7431-7QH00-0AB0"]],
      ["output", ["6ES7432-1HF00-0AB0"]],
    ],
  },
  {
    manufacturer:"Siemens", family:"SIPLUS ET 200SP", url:"https://sieportal.siemens.com/es-hn/products-services/10170373", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["6AG1135-6GB00-7BA1", "6AG1135-6HD00-7BA1", "6AG1135-6HB00-2DA1", "6AG1135-6HB00-7CA1", "6AG1135-6TD00-2CA1"]],
    ],
  },
  {
    manufacturer:"Siemens", family:"SIMATIC ET 200S", url:"https://cache.industry.siemens.com/dl/files/040/25546040/att_54202/v1/et200s_2ao_u_st_manual_en-US.pdf", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["6ES7135-4FB01-0AB0"]],
    ],
  },
  {
    manufacturer:"Siemens", family:"SIMATIC ET 200S", url:"https://cache.industry.siemens.com/dl/files/054/25546054/att_78377/v1/et200s_2ao_i_st_manual_en-US.pdf", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["6ES7135-4GB01-0AB0"]],
    ],
  },
  {
    manufacturer:"Siemens", family:"SIMATIC ET 200S", url:"https://cache.industry.siemens.com/dl/files/047/25546047/att_68335/v1/et200s_2ao_u_hf_manual_en-US.pdf", retrievedOn:"2026-11-29",
    groups:[
      ["output", ["6ES7135-4LB02-0AB0"]],
    ],
  },
  {
    manufacturer:"LS ELECTRIC", family:"XGT", url:"https://sol.ls-electric.com/uploads/document/17736255881250/KR_Certification%20for%20XGT_%20XGB%202031.pdf",
    groups:[
      ["input", ["XGF-AV8A", "XGF-AC8A", "XGF-AD8A", "XGF-AD4S", "XGF-AD16A", "XGF-AW4S"]],
      ["output", ["XGF-DV4A", "XGF-DC4A", "XGF-DV4S", "XGF-DC4S", "XGF-DV8A", "XGF-DC8A"]],
      ["mixed input/output", ["XGF-AH6A"]],
    ],
  },
  {
    manufacturer:"LS ELECTRIC", family:"XGB", url:"https://sol.ls-electric.com/uploads/document/17736255881250/KR_Certification%20for%20XGT_%20XGB%202031.pdf",
    groups:[
      ["input", ["XBF-AD04A", "XBF-AD04C", "XBF-AD08A"]],
      ["output", ["XBF-DV04A", "XBF-DV04C", "XBF-DC04A", "XBF-DC04C"]],
      ["mixed input/output", ["XBF-AH04A"]],
    ],
  },
  {
    manufacturer:"Beckhoff", family:"EtherCAT EJ", url:"https://www.beckhoff.com/en-en/products/i-o/ethercat-plug-in-modules/tabular-product-overview/",
    groups:[
      ["input", ["EJ3004", "EJ3104", "EJ3108", "EJ3068", "EJ3048", "EJ3124-0090", "EJ3058", "EJ3114-0010"]],
      ["output", ["EJ4002", "EJ4004", "EJ4008", "EJ4132", "EJ4134", "EJ4018"]],
    ],
  },
  {
    manufacturer:"Beckhoff", family:"Fieldbus Box IP", url:"https://www.beckhoff.com/de-de/produkte/i-o/feldbus-box-und-io-link-box/kompakt-box/ip4xxx-bxxx-analog-ausgang/ip4112-bxxx.html",
    groups:[
      ["output", ["IP4112-B310", "IP4112-B318", "IP4112-B510", "IP4112-B518", "IP4112-B520"]],
    ],
  },
  {
    manufacturer:"Beckhoff", family:"Fieldbus Box IP", url:"https://www.beckhoff.com/en-us/support/service-products/i-o-service-products/ip4112-b200.html",
    groups:[
      ["output", ["IP4112-B200"]],
    ],
  },
  {
    manufacturer:"Beckhoff", family:"Fieldbus Box IP", url:"https://www.beckhoff.com/fr-fr/products/i-o/fieldbus-box-and-io-link-box/compact-box/ip4xxx-bxxx-analog-output/ip4132-bxxx.html",
    groups:[
      ["output", ["IP4132-B310", "IP4132-B318", "IP4132-B510", "IP4132-B520"]],
    ],
  },
  {
    manufacturer:"Beckhoff", family:"Extension Box IE", url:"https://www.beckhoff.com/en-us/products/i-o/fieldbus-box-and-io-link-box/extension-box/ie4xxx-analog-output/",
    groups:[
      ["output", ["IE4112", "IE4132"]],
    ],
  },
  {
    manufacturer:"AutomationDirect", family:"DirectLOGIC DL05/06", url:"https://cdn.automationdirect.com/static/manuals/gs3m/appxb.pdf",
    groups:[
      ["output", ["F0-04DAH-1", "F0-04DAH-2", "F0-08DAH-1", "F0-08DAH-2"]],
      ["mixed input/output", ["F0-2AD2DA-2", "F0-4AD2DA-1", "F0-4AD2DA-2"]],
    ],
  },
  {
    manufacturer:"AutomationDirect", family:"DirectLOGIC DL205", url:"https://cdn.automationdirect.com/static/manuals/gs3m/appxb.pdf",
    groups:[
      ["output", ["F2-02DAS-1", "F2-02DAS-2", "F2-08DA-1", "F2-02DA-2", "F2-08DA-2"]],
      ["mixed input/output", ["F2-8AD4DA-1", "F2-8AD4DA-2"]],
    ],
  },
  {
    manufacturer:"AutomationDirect", family:"DirectLOGIC DL205", url:"https://cdn.automationdirect.com/static/specs/cutsheet/F2-02DA-1_cutsheet.pdf",
    groups:[
      ["output", ["F2-02DA-1"]],
    ],
  },
  {
    manufacturer:"AutomationDirect", family:"DirectLOGIC DL305", url:"https://cdn.automationdirect.com/static/manuals/gs3m/appxb.pdf",
    groups:[
      ["output", ["F3-04DAS"]],
    ],
  },
  {
    manufacturer:"AutomationDirect", family:"DirectLOGIC DL405", url:"https://cdn.automationdirect.com/static/manuals/gs3m/appxb.pdf",
    groups:[
      ["output", ["F4-04DAS-1", "F4-04DAS-2", "F4-08DA-2", "F4-16DA-2"]],
    ],
  },
  {
    manufacturer:"AutomationDirect", family:"Terminator I/O", url:"https://cdn.automationdirect.com/static/manuals/gs3m/appxb.pdf",
    groups:[
      ["output", ["T1F-08DA-2", "T1F-16DA-2"]],
      ["mixed input/output", ["T1F-8AD4DA-1", "T1F-8AD4DA-2"]],
    ],
  },
  {
    manufacturer:"Rockwell Automation", family:"ControlLogix 1756", url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/ct/1756-ct019_-en-e.pdf",
    groups:[
      ["output", ["1756-OF4K", "1756-OF4XT", "1756-OF6CIK", "1756-OF6VIK", "1756-OF8HK", "1756-OF8I", "1756-OF8IH", "1756-OF8IHK", "1756-OF8IK", "1756-OF8K", "1756-OF8XT"]],
      ["mixed input/output", ["1756-IF4FXOF2F", "1756-IF4FXOF2FK"]],
    ],
  },
  {
    manufacturer:"Rockwell Automation", family:"ControlLogix 1756", url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/sp/migrat-sp005_-en-p.pdf",
    groups:[
      ["input", ["1756-IF8", "1756-IF8K", "1756-IF8H", "1756-IF8HK", "1756-IF8I", "1756-IF8IK", "1756-IF8IH", "1756-IF8IHK"]],
    ],
  },
  {
    manufacturer:"Rockwell Automation", family:"1771 I/O", url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/um/1771-um030_-en-p.pdf",
    groups:[
      ["output", ["1771-OFE1", "1771-OFE2", "1771-OFE3"]],
    ],
  },
  {
    manufacturer:"Emerson", family:"VersaMax", url:"https://www.emerson.com/is/content/emerson/en/corporate/industries/shared-assets/documents/versamax-modular-io-and-control.pdf",
    groups:[
      ["input", ["IC200ALG230", "IC200ALG240", "IC200ALG260", "IC200ALG261", "IC200ALG262", "IC200ALG263", "IC200ALG264", "IC200ALG620", "IC200ALG630"]],
      ["output", ["IC200ALG321", "IC200ALG322", "IC200ALG325", "IC200ALG326", "IC200ALG327", "IC200ALG331"]],
      ["mixed input/output", ["IC200ALG430", "IC200ALG431", "IC200ALG432"]],
    ],
  },
  {
    manufacturer:"Emerson", family:"PACSystems RSTi-EP", url:"https://www.emerson.com/is/content/emerson/en/systems-and-software/shared-assets/documents/PACSystems-RSTi-EP-IO-Slice_Product_Data_Sheet.pdf",
    groups:[
      ["input", ["EP-3124", "EP-3164", "EP-3264", "EP-32A4", "EP-3368", "EP-3468", "EP-3664"]],
      ["output", ["EP-4164", "EP-4264", "EP-42A2"]],
    ],
  },
  {
    manufacturer:"Advantech", family:"ADAM-5000", url:"https://buy.advantech.com/Buy-Online/bymodel-ADAM-5024.htm",
    groups:[
      ["output", ["ADAM-5024-A2E"]],
    ],
  },
  {
    manufacturer:"Advantech", family:"ADAM-6200", url:"https://buy.advantech.com/Buy-Online/bymodel-ADAM-6224.htm",
    groups:[
      ["output", ["ADAM-6224-B"]],
    ],
  },
  {
    manufacturer:"Turck", family:"TBEN-S2-4AO", url:"https://www.turck.com/de/en/shop/fieldbus-technology/i/o-modules/6814028",
    groups:[
      ["output", ["6814028"]],
    ],
  },
  ...[
    ["IC695ALG704", "output"],
    ["IC695ALG708", "output"],
    ["IC695ALG728", "output"],
    ["IC695ALG808", "output"],
    ["IC695ALG106", "input"],
    ["IC695ALG600", "input"],
    ["IC695ALG608", "input"],
    ["IC695ALG626", "input"],
    ["IC695ALG628", "input"],
  ].map(([identifier, direction]) => ({
    manufacturer:"Emerson", family:"PACSystems RX3i",
    url:`https://discreteautomation.emerson.com/product/emerson-sku-${identifier.toLowerCase()}`,
    groups:[[direction, [identifier]]],
  })),
  {
    manufacturer:"Schneider Electric", family:"Modicon TM5", url:"https://download.se.com/files?p_Doc_Ref=DIA3ED2131204EN",
    groups:[
      ["input", ["TM5SAI2L", "TM5SAI2H", "TM5SAI4L", "TM5SAI4H"]],
      ["output", ["TM5SAO2L", "TM5SAO2H", "TM5SAO4L", "TM5SAO4H"]],
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Modicon TM7", url:"https://download.se.com/files?p_Doc_Ref=DIA3ED2140405EN",
    groups:[
      ["input", ["TM7BAI4VLA", "TM7BAI4CLA"]],
      ["output", ["TM7BAO4VLA", "TM7BAO4CLA"]],
      ["mixed input/output", ["TM7BAM4VLA", "TM7BAM4CLA"]],
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Advantys STB", url:"https://www.se.com/fr/fr/faqs/FA222092/",
    groups:[
      ["output", ["STBAVO1250", "STBAVO1255", "STBAVO1265", "STBAVO0200", "STBACO0220", "STBACO8220", "STBACO1210", "STBACO1225", "STBACO0120"]],
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Modicon Edge I/O NTS", url:"https://download.se.com/files?p_Doc_Ref=DIA3ED2240601EN",
    groups:[
      ["input", ["NTSAMI0210", "NTSAMI0210H", "NTSAMI0400", "NTSAMI0420", "NTSAMI0800"]],
      ["output", ["NTSAMO0210", "NTSAMO0210H", "NTSAMO0400", "NTSAMO0400H"]],
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Modicon Edge I/O NTS", url:"https://download.se.com/files?p_Doc_Ref=EIO0000004794",
    groups:[
      ["output", ["NTSAHO0212H"]],
    ],
  },
  ...[
    ["750-552/025-000", "https://www.wago.com/global/i-o-systems/2-channel-analog-output/p/750-552_025-000"],
    ["750-554/025-000", "https://www.wago.com/gb/io-systems/2-channel-analog-output/p/750-554_025-000"],
    ["750-559/025-000", "https://www.wago.com/us/controllers-bus-couplers-i-o/4-channel-analog-output/p/750-559_025-000"],
  ].map(([identifier, url]) => ({
    manufacturer:"WAGO", family:"I/O System 750", url, groups:[["output", [identifier]]],
  })),
  ...[
    ["AO810V2", "3BSE038415R1", "output"],
    ["AO815", "3BSE052605R1", "output"],
    ["AO820", "3BSE008546R1", "output"],
    ["AO845A", "3BSE045584R1", "output"],
    ["AO890", "3BSC690072R1", "output"],
    ["AO895", "3BSC690087R1", "output"],
    ["AO801", "3BSE020514R1", "output"],
    ["AI810", "3BSE008516R1", "input"],
    ["AI815", "3BSE052604R1", "input"],
    ["AI820", "3BSE008544R1", "input"],
    ["AI825", "3BSE036456R1", "input"],
    ["AI830A", "3BSE040662R1", "input"],
    ["AI835A", "3BSE051306R1", "input"],
    ["AI843", "3BSE028925R1", "input"],
    ["AI845", "3BSE023675R1", "input"],
    ["AI890", "3BSC690071R1", "input"],
    ["AI893", "3BSC690141R1", "input"],
    ["AI895", "3BSC690086R1", "input"],
  ].map(([model, identifier, direction]) => ({
    manufacturer:"ABB", family:`S800 I/O ${model}`,
    url:"https://library.e.abb.com/public/69ed5bfd7f8b4303a7095d25945f8892/7PAA010273%20en%20H%20System%20800xA%206.2%20Product%20Catalog.pdf?x-sign=FdoH8pgkISGqRp2JVjYGJwLXXRpezXpE5hMWg9yuayFCvohtke7nGpvaijRKS8Fh",
    groups:[[direction, [identifier]]],
  })),
  {
    manufacturer:"OMRON", family:"CJ1W", url:"https://www.ia.omron.com/products/family/1645/specification.html",
    groups:[
      ["output", ["CJ1W-DA021", "CJ1W-DA041", "CJ1W-DA08V", "CJ1W-DA08C", "CJ1W-DA042V"]],
      ["input", ["CJ1W-AD041-V1", "CJ1W-AD081-V1", "CJ1W-AD042"]],
      ["mixed input/output", ["CJ1W-MAD42"]],
    ],
  },
  {
    manufacturer:"OMRON", family:"CS1W", url:"https://www.ia.omron.com/products/family/1667/lineup.html",
    groups:[
      ["output", ["CS1W-DA041", "CS1W-DA08V", "CS1W-DA08C"]],
    ],
  },
  {
    manufacturer:"OMRON", family:"CS1W", url:"https://www.ia.omron.com/products/family/1670/specification.html",
    groups:[
      ["mixed input/output", ["CS1W-MAD44"]],
    ],
  },
  {
    manufacturer:"OMRON", family:"CP1W", url:"https://www.ia.omron.com/products/family/3777/lineup.html",
    groups:[
      ["output", ["CP1W-DA021", "CP1W-DA041", "CP1W-DA042"]],
      ["mixed input/output", ["CP1W-MAD11", "CP1W-MAD42", "CP1W-MAD44"]],
    ],
  },
  {
    manufacturer:"B&R Industrial Automation", family:"X20",
    url:"https://www.br-automation.com/en/products/io-systems/x20-system/analog-inputs/",
    groups:[["input", [
      "X20AI2222", "X20AI2237", "X20AI2322", "X20AI2437", "X20AI2438",
      "X20AI2622", "X20AI2632", "X20AI2636", "X20AI4222", "X20AI4322",
      "X20AI4622", "X20AI4632", "X20AI4632-1", "X20AI4636", "X20AI8039",
      "X20AI8221", "X20AI8321",
    ]]],
  },
  {
    manufacturer:"B&R Industrial Automation", family:"X20",
    url:"https://www.br-automation.com/en-ca/products/io-systems/x20-system/analog-outputs/",
    groups:[["output", [
      "X20AO2437", "X20AO2438", "X20AO2622", "X20AO2632", "X20AO4622",
      "X20AO4632", "X20AO4632-1", "X20AO4635",
    ]]],
  },
  {
    manufacturer:"B&R Industrial Automation", family:"Coated X20",
    url:"https://www.br-automation.com/en-us/products/io-systems/coated-x20-systems/analog-outputs/",
    groups:[["output", [
      "X20cAO2437", "X20cAO2438", "X20cAO4622", "X20cAO4632",
    ]]],
  },
  {
    manufacturer:"B&R Industrial Automation", family:"Coated X20",
    url:"https://www.br-automation.com/en/products/io-systems/coated-x20-systems/analog-outputs/x20cao4632-1/",
    groups:[["output", [
      "X20cAO4632-1",
    ]]],
  },
  {
    manufacturer:"B&R Industrial Automation", family:"X67",
    url:"https://www.br-automation.com/en/products/io-systems/x67-system/analog-output-modules/",
    groups:[["output", [
      "X67AO1223", "X67AO1323",
    ]]],
  },
  {
    manufacturer:"Rockwell Automation", family:"Compact I/O 1769",
    url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/rm/5069-rm001_-en-p.pdf",
    groups:[["output", ["1769-OF2", "1769-OF2K", "1769-OF4", "1769-OF4K", "1769-OF4CI", "1769-OF4CIK", "1769-OF4VI", "1769-OF4VIK", "1769-OF8C", "1769-OF8CK", "1769-OF8V", "1769-OF8VK"]]],
  },
  {
    manufacturer:"Rockwell Automation", family:"Compact I/O 1769",
    url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/td/1769-td006_-en-p.pdf",
    groups:[["mixed input/output", ["1769-IF4XOF2", "1769-IF4XOF2K"]]],
  },
  {
    manufacturer:"Rockwell Automation", family:"FLEX I/O 1794",
    url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/um/1794-um062_-en-p.pdf",
    groups:[["output", ["1794-OE4", "1794-OE4XT", "1794-OE12"]], ["mixed input/output", ["1794-IE4XOE2", "1794-IE4XOE2XT", "1794-IE8XOE4"]]],
  },
  {
    manufacturer:"Rockwell Automation", family:"FLEX 5000",
    url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/td/5094-td001_-en-p.pdf",
    groups:[["output", ["5094-OF8", "5094-OF8XT"]]],
  },
  {
    manufacturer:"Rockwell Automation", family:"Micro800 Plug-in",
    url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/td/2080-td001_-en-p.pdf",
    groups:[["output", ["2080-OF2"]]],
  },
  {
    manufacturer:"Rockwell Automation", family:"Micro800 Expansion",
    url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/um/2080-um003_-en-p.pdf",
    groups:[["output", ["2085-OF4"]]],
  },
  ...[
    ["6827034", "BL20-2AO-I(4...20MA)", "output"],
    ["6827328", "BL20-E-4AO-U/I", "output"],
    ["6827332", "BL20-2AOH-I", "output"],
    ["6827179", "BL67-2AO-I", "output"],
    ["6827180", "BL67-2AO-V", "output"],
    ["6827333", "BL67-4AO-V", "output"],
    ["6827324", "BL67-2AI2AO-V/I", "mixed input/output"],
  ].map(([identifier, family, direction]) => ({
    manufacturer:"Turck", family, url:`https://www.turck.com/de/en/shop/fieldbus-technology/i/o-systems/${identifier}`,
    groups:[[direction, [identifier]]],
  })),
  {
    manufacturer:"Weidmüller", family:"u-remote UR20",
    url:"https://assets.dam.weidmueller.com/assets/api/33e50f96-985a-4229-98a0-977d4aca2409/original/1432780000_31_06-2025_MANU_UR20_de.pdf",
    groups:[
      ["output", ["2705630000", "2566100000", "2566970000", "1315680000", "2453880000", "1315730000", "2453870000", "1510690000", "1506930000"]],
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Modicon Quantum",
    url:"https://download.se.com/files?p_Doc_Ref=35013379K01000&p_File_Name=35013379_K01_000_05.pdf&p_enDocType=User+guide",
    groups:[
      ["output", ["140ACO02000", "140ACO13000", "140AVO02000"]],
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Modicon Premium",
    url:"https://download.se.com/files?p_Doc_Ref=1329378K02000&p_File_Name=W913293780402A_K02_000_05.pdf&p_enDocType=Quick+start+guide",
    groups:[
      ["output", ["TSXASY410", "TSXASY800"]],
    ],
  },
  {
    manufacturer:"Delta Electronics", family:"AS",
    url:"https://filecenter.deltaww.com/Products/download/06/060301/Manual/DELTA_IA-PLC_AS_HOM_EN_20241025.pdf",
    groups:[
      ["output", ["AS04DA-A"]],
      ["mixed input/output", ["AS06XA-A"]],
    ],
  },
  {
    manufacturer:"Delta Electronics", family:"DVP-S",
    url:"https://filecenter.deltaww.com/Products/download/06/060301/Catalogue/DELTA_IA-PLC_DVP_TP_C_EN_20230103.pdf",
    groups:[
      ["output", ["DVP04DA-S"]],
      ["mixed input/output", ["DVP06XA-S"]],
    ],
  },
  {
    manufacturer:"Delta Electronics", family:"DVP-S2",
    url:"https://filecenter.deltaww.com/Products/download/06/060301/Manual/DELTA_IA-PLC_DVP_MdM_EN_20240226.pdf",
    groups:[
      ["output", ["DVP04DA-S2"]],
      ["mixed input/output", ["DVP06XA-S2"]],
    ],
  },
  {
    manufacturer:"Delta Electronics", family:"DVP-EH",
    url:"https://filecenter.deltaww.com/Products/download/06/060301/Catalogue/DELTA_IA-PLC_DVP_TP_C_EN_20230103.pdf",
    groups:[
      ["output", ["DVP04DA-H2", "DVP04DA-H3"]],
      ["mixed input/output", ["DVP06XA-H2", "DVP06XA-H3"]],
    ],
  },
  {
    manufacturer:"AutomationDirect", family:"CLICK",
    url:"https://cdn.automationdirect.com/static/specs/clickio.pdf",
    groups:[
      ["output", ["C0-04DA-1", "C0-04DA-2"]],
      ["mixed input/output", ["C0-4AD2DA-1", "C0-4AD2DA-2"]],
    ],
  },
  {
    manufacturer:"WAGO", family:"I/O System 750",
    url:"https://www.wago.com/wagoweb/documentation/navigate/nm0dy__e.htm",
    groups:[["output", [
      "750-550","750-552","750-553","750-554","750-555","750-556","750-557",
      "750-559","750-560","750-562","750-563","750-564","750-585","750-597",
    ]]],
  },
  ...[
    ["753-550", "https://www.wago.com/global/i-o-systems/2-channel-analog-output/p/753-550"],
    ["753-552", "https://www.wago.com/sg/io-systems/2-channel-analog-output/p/753-552"],
    ["753-553", "https://www.wago.com/global/i-o-systems/4-channel-analog-output/p/753-553"],
    ["753-554", "https://www.wago.com/global/i-o-systems/2-channel-analog-output/p/753-554"],
    ["753-555", "https://www.wago.com/global/i-o-systems/4-channel-analog-output/p/753-555"],
    ["753-556", "https://www.wago.com/global/i-o-systems/2-channel-analog-output/p/753-556"],
    ["753-557", "https://www.wago.com/global/i-o-systems/4-channel-analog-output/p/753-557"],
    ["753-559", "https://www.wago.com/global/i-o-systems/4-channel-analog-output/p/753-559"],
  ].map(([identifier, url]) => ({
    manufacturer:"WAGO", family:"I/O System 753", url, groups:[["output", [identifier]]],
  })),
  {
    manufacturer:"Phoenix Contact", family:"Axioline F",
    url:"https://assets.phoenixcontact.com/file/01f57b3c-c01a-4f93-b739-3af74450ee1a/media/original",
    groups:[["output", ["2688527","2688080"]]],
  },
  {
    manufacturer:"Phoenix Contact", family:"Inline",
    url:"https://assets.phoenixcontact.com/file/76389dcb-120d-46a8-9607-fda4a2b631d2/media/original?Controller_for_building_infrastructure_1046900.pdf=",
    groups:[["output", ["2861315","2700775","2861467","2863083","2702497","2702498","2878036"]]],
  },
  ...[
    ["2701164", "en-us/products/io-component-ib-il-ao-48ubp-xc-pac"],
    ["2878049", "en-pc/products/inline-terminal-ib-il-ao-4-8-u-bp"],
    ["2878065", "en-dk/products/inline-terminal-ib-il-ao-4-8-u-bp-2mbd"],
    ["2863957", "en-us/products/io-component-ib-il-ao-2ubp-me"],
    ["2732732", "en-pc/products/inline-terminal-ib-il-ao-2-u-bp"],
    ["2862806", "en-pc/products/inline-terminal-ib-il-ao-2-sf"],
    ["2726298", "en-pc/products/inline-terminal-ib-il-ao-1-sf"],
    ["2878052", "en-ie/products/io-component-ib-il-ao-48ubp-2mbd-pac"],
    ["1098379", "en-nl/products/analog-module-ib-il-ao-4-u-sf-pac"],
  ].map(([identifier, path]) => ({
    manufacturer:"Phoenix Contact", family:"Inline", url:`https://www.phoenixcontact.com/${path}-${identifier}`,
    groups:[["output", [identifier]]],
  })),
  {
    manufacturer:"AutomationDirect", family:"BRX",
    url:"https://cdn.automationdirect.com/static/manuals/brxuserm/ch8.pdf",
    groups:[
      ["output", [
        "BX-04DA-1", "BX-08DA-1", "BX-04DA-2B", "BX-08DA-2B", "BX-04DA-3",
        "BX-08DA-3",
      ]],
      ["mixed input/output", [
        "BX-2AD2DA-1", "BX-4AD2DA-1", "BX-2AD2DA-2B", "BX-4AD2DA-2B", "BX-2AD2DA-3",
        "BX-4AD4DA-3", "BX-4RTD4DA-1", "BX-4THM4DA-1", "BX-4UT4DA-3",
      ]],
    ],
  },
  {
    manufacturer:"AutomationDirect", family:"Productivity1000",
    url:"https://cdn.automationdirect.com/static/manuals/p1userm/p1userm.html",
    groups:[
      ["output", [
        "P1-04DAL-1", "P1-04DAL-2", "P1-08DAL-1", "P1-08DAL-2",
      ]],
      ["mixed input/output", [
        "P1-4ADL2DAL-1", "P1-4ADL2DAL-2",
      ]],
    ],
  },
  {
    manufacturer:"AutomationDirect", family:"Productivity2000",
    url:"https://www.automationdirect.com/productivity/p2000/hardware/analog-outputs",
    groups:[
      ["output", [
        "P2-04DA", "P2-04DA-1", "P2-04DA-2", "P2-04DAL-1", "P2-04DAL-2",
        "P2-08DA-1", "P2-08DA-2", "P2-08DAL-1", "P2-08DAL-2", "P2-16DA-1",
        "P2-16DA-2", "P2-16DAL-1", "P2-16DAL-2",
      ]],
    ],
  },
  {
    manufacturer:"AutomationDirect", family:"Productivity3000",
    url:"https://cdn.automationdirect.com/static/manuals/p3userm/p3userm.pdf",
    groups:[
      ["output", [
        "P3-04DA", "P3-08DA-1", "P3-08DA-2", "P3-06DAS-1", "P3-06DAS-2",
        "P3-16DA-1", "P3-16DA-2",
      ]],
      ["mixed input/output", [
        "P3-8AD4DA-1", "P3-8AD4DA-2",
      ]],
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Modicon TM3",
    url:"https://product-help.schneider-electric.com/Machine%20Expert/V1.1/en/tm3aiohw/tm3aiohw/TM3_Analog_Output_Modules/TM3_Analog_Output_Modules.htm",
    groups:[
      ["output", [
        "TM3AQ2", "TM3AQ2G", "TM3AQ4", "TM3AQ4G",
      ]],
    ],
  },
  {
    manufacturer:"Schneider Electric", family:"Modicon X80",
    url:"https://download.se.com/files?p_Doc_Ref=DIA6ED2131203EN&p_File_Name=DIA6ED2131203EN.pdf&p_enDocType=Catalog",
    groups:[
      ["output", [
        "BMXAMO0410", "BMXAMO0410H", "BMXAMO0802", "BMXAMO0802H",
      ]],
      ["mixed input/output", [
        "BMXAMM0600", "BMXAMM0600H",
      ]],
    ],
  },
  {
    manufacturer:"Rockwell Automation", family:"ControlLogix 1756",
    url:"https://literature.rockwellautomation.com/idc/groups/literature/documents/ap/logix-ap010_-en-p.pdf",
    groups:[
      ["output", ["1756-OF4", "1756-OF6CI", "1756-OF6VI", "1756-OF8", "1756-OF8H"]],
    ],
  },
  {
    manufacturer:"Mitsubishi Electric", family:"MELSEC iQ-R",
    url:"https://fa-faq.mitsubishielectric.com/fa/products/cnt/plcr/pmerit/analog/index.html",
    groups:[
      ["input", ["R60AD4", "R60ADV8", "R60ADI8", "R60ADH4", "R60ADI8-HA", "R60AD8-G", "R60AD16-G", "R60AD6-DG"]],
      ["output", ["R60DA4", "R60DAV8", "R60DAI8", "R60DAH4", "R60DA8-G", "R60DA16-G"]],
    ],
  },
  {
    manufacturer:"Mitsubishi Electric", family:"MELSEC Q",
    url:"https://www.mitsubishielectric.com/fa/products/faspec/search.page?kisyu=%2Fplcq&radio=Analog&search=B&word=Analog",
    groups:[
      ["output", ["Q62DAN", "Q62DA", "Q64DAH", "Q64DAN", "Q64DA", "Q62DA-FG", "Q66DA-G", "Q68DAVN", "Q68DAV", "Q68DAIN", "Q68DAI"]],
      ["mixed input/output", ["Q64AD2DA"]],
    ],
  },
  {
    manufacturer:"Mitsubishi Electric", family:"MELSEC iQ-F",
    url:"https://dl.mitsubishielectric.com/dl/fa/document/catalog/plcf/l08428eng/l08428eng-g.pdf",
    groups:[
      ["input", ["FX5-4AD-ADP", "FX5-8AD", "FX5-4AD"]],
      ["output", ["FX5-4DA-ADP", "FX5-4DA"]],
      ["mixed input/output", ["FX5-4A-ADP"]],
    ],
  },
  {
    manufacturer:"OMRON", family:"NX",
    url:"https://www.ia.omron.com/products/family/3705/lineup-html",
    groups:[
      ["output", ["NX-DA2603", "NX-DA2605", "NX-DA3603", "NX-DA3605", "NX-DA2203", "NX-DA2205", "NX-DA3203", "NX-DA3205"]],
    ],
  },
].flatMap(({ manufacturer, family, url, groups, retrievedOn = "2026-11-28" }) =>
  groups.flatMap(([catalogSignalGroup, identifiers]) => identifiers.map((identifier) => ({
    manufacturer, identifier, family, category:"Analog I/O modules",
    attributes:{ description:`${family} analog ${catalogSignalGroup} module`, catalogSignalGroup },
    source:{ url, title:`${manufacturer} ${family} analog I/O catalog`, retrievedOn },
    simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Field wiring, signal conversion and bus behavior are outside this entry." },
  }))),
);

const beckhoffFurtherAnalogIoReferences = [
  {
    family:"KL4xxx / KM4xxx", url:"https://www.beckhoff.com/de-de/produkte/i-o/busklemmen/kl4xxx-analog-ausgang/tabellarische-produktuebersicht/",
    outputs:["KL4001","KL4002","KL4004","KM4602","KL4404","KL4408","KL4031","KL4032","KL4034","KL4132","KL4434","KL4438","KL4011","KL4012","KL4414","KL4418","KL4112","KL4021","KL4022","KL4424","KL4428"],
    mixed:["KL4494"],
  },
  {
    family:"EP4xxx", url:"https://www.beckhoff.com/en-en/products/i-o/ethercat-box/epxxxx-industrial-housing/ep4xxx-analog-output/tabular-product-overview/",
    outputs:["EP4174-0002"], mixed:["EP4374-0002","EP4378-1022","EP4304-1002","EP4314-1002"],
  },
].flatMap(({ family, url, outputs, mixed }) => [
  ["output", outputs], ["mixed input/output", mixed],
].flatMap(([catalogSignalGroup, identifiers]) => identifiers.map((identifier) => ({
  manufacturer:"Beckhoff", identifier, family, category:"Analog I/O modules",
  attributes:{ description:`${family} analog ${catalogSignalGroup} device`, catalogSignalGroup },
  source:{ url, title:`Beckhoff ${family} analog product overview`, retrievedOn:"2026-11-28" },
  simulation:{ status:"reference-only", model:null, limitations:"Reference for product lookup. Terminal wiring, signal conversion and bus behavior are outside this catalog entry." },
}))));

function classifySiemensAnalogReference(record) {
  const { manufacturer, category, identifier, attributes } = record;
  if (manufacturer !== "Siemens" || category !== "Analog I/O modules" ||
      attributes.catalogSignalGroup || attributes.analogInputs || attributes.analogOutputs) return record;
  const description = attributes.officialDescription ?? attributes.description ?? "";
  const input = /(?:^|[\s/,-])\d*\s*AI(?=\b|\d)|\banalog inputs?\b/i.test(description);
  const output = /(?:^|[\s/,-])\d*\s*A[OQ](?=\b|\d)|\banalog outputs?\b/i.test(description);
  const catalogSignalGroup = input && output ? "mixed input/output" : input ? "input" : output ? "output"
    : ["6ES7238-5XA32-0XB0","6ES7231-5PA30-0XB0","6AG2231-5PD32-1XB0"].includes(identifier) ? "input" : null;
  return catalogSignalGroup ? { ...record, attributes:{ ...attributes, catalogSignalGroup } } : record;
}

const industrialProductCatalog = Object.freeze([
  ...beckhoffFurtherAnalogIoReferences,
  ...additionalAnalogIoReferences,
  ...siemensCpus,
  ...siemensModules,
  ...siemensPowerSupplies,
  ...siemensOverviewProducts,
  ...siemens1500Rows,
  ...siemensEt200spProducts,
  ...siemensEt200spExpansionProducts,
  ...siemensLogo8Products,
  ...siemensEt200alProducts,
  ...siemensEt200alCables,
  ...siemensEt200alPowerCables,
  ...unifiedComfortPanels,
  ...unifiedPanelOperatingReferences,
  ...classicComfortPanelReferences,
  ...basicMobilePanelReferences,
  ...rockwellPanelViewReferences,
  ...proFacePanelReferences,
  ...omronWeintekPanelReferences,
  ...brPowerPanelReferences,
  ...additionalOperatorPanelReferences,
  ...omronControllerReferences,
  ...mitsubishiControllerReferences,
  ...schneiderModiconControllerReferences,
  ...deltaControllerReferences,
  ...panasonicControllerReferences,
  ...rockwellMicro800References,
  ...rockwellCompactLogixReferences,
  ...rockwellControlLogixReferences,
  ...rockwellClassicControllerReferences,
  ...phoenixTerminalBlockReferences,
  ...beckhoffAnalogInputReferences,
  ...beckhoffSignalTerminalReferences,
  ...wagoDigitalIoReferences,
  ...icpDasDigitalIoReferences,
  ...brDigitalIoReferences,
  ...siemensEt200spHaDigitalReferences,
  ...siemensS7300DigitalReferences,
  ...siemensLegacyDigitalReferences,
  ...modiconDigitalIoReferences,
  ...beckhoffFieldDigitalReferences,
  ...omronDigitalIoReferences,
  ...mitsubishiDigitalIoReferences,
  ...rockwellControlLogixDigitalIoReferences,
  ...rockwellDistributedDigitalIoReferences,
  ...rockwellDistributedAnalogIoReferences,
  ...siemensG2CpuReferences,
  ...legacySiemensCpuReferences,
  ...siemensG2ExpansionReferences,
  ...omronSensors,
  ...finderProducts,
  ...doepkeProducts,
  {
    manufacturer:"Schneider Electric",identifier:"TM221CE24R",family:"Modicon M221",category:"PLC controllers",
    attributes:{digitalInputs:14,relayOutputs:10,analogInputs:2,supply:"100–240 V AC",ports:"Ethernet and serial",protection:"IP20"},
    source:{url:"https://www.se.com/us/en/product/TM221CE24R/logic-controller-modicon-m221-24-io-relay-ethernet/",title:"TM221CE24R product page",retrievedOn:capturedOn},
    simulation:{status:"reference-only",model:null,limitations:"The simulator does not implement Modicon hardware, its 14/10 I/O map, 100–240 V AC supply, Ethernet, or serial interfaces."},
  },
  {
    manufacturer:"Schneider Electric",identifier:"LC1D09B7",family:"TeSys D",category:"Contactors",
    attributes:{poles:"3P, 3 NO",ratedOperationalCurrent:"9 A AC-3",coil:"24 V AC, 50/60 Hz",ratedOperationalVoltage:"Up to 690 V AC",auxiliaryContacts:"1 NO + 1 NC"},
    source:{url:"https://www.se.com/us/en/product/LC1D09B7/iec-contactor-tesys-deca-nonreversing-9a-5hp-at-480vac-up-to-100ka-sccr-3-phase-3-no-24vac-50-60hz-coil-open-style/",title:"LC1D09B7 product page and datasheet",retrievedOn:capturedOn},
    simulation:{status:"reference-only",model:null,limitations:"The available generic contactor model uses a 24 V DC coil and is not electrically equivalent to this 24 V AC device."},
  },
  {
    manufacturer:"Schneider Electric",identifier:"LRD12",family:"TeSys LRD",category:"Overload relays",
    attributes:{adjustmentRange:"5.5–8 A",tripClass:"10A",auxiliaryContacts:"1 NO + 1 NC",ratedOperationalVoltage:"690 V AC",impulseWithstand:"6 kV"},
    source:{url:"https://iportal.se.com/Contents/docs/SQD-LRD12_DATA%20SHEET.PDF",title:"LRD12 product data sheet",retrievedOn:capturedOn},
    simulation:{status:"contact-only",model:"overloadNC",limitations:"Only the manually configured normally closed trip contact can be represented; motor current, thermal memory, and trip curve are not simulated."},
  },
  {
    manufacturer:"Phoenix Contact",identifier:"2904600",family:"QUINT4-PS/1AC/24DC/5",category:"Power supplies",
    attributes:{input:"1-phase AC",output:"24 V DC",ratedCurrent:"5 A",technology:"QUINT POWER, SFB, NFC configurable"},
    source:{url:"https://www.phoenixcontact.com/en-us/products/power-supply-quint4-ps1ac24dc5-2904600?type=pdf",title:"QUINT4-PS/1AC/24DC/5 product data",retrievedOn:capturedOn},
    simulation:{status:"reference-only",model:null,limitations:"No AC input, regulation, SFB selectivity, dynamic boost, or protection behavior is simulated."},
  },
  {
    manufacturer:"Phoenix Contact",identifier:"2966171",family:"PLC-RSC-24DC/21",category:"Relay modules",
    attributes:{productType:"Relay module",familyName:"PLC-INTERFACE",ratedInput:"24 V DC",mechanicalLife:"2 × 10^7 cycles",maxPowerDissipation:"0.22 W"},
    source:{url:"https://www.phoenixcontact.com/en-pc/products/relay-module-plc-rsc-24dc-21-2966171?type=pdf",title:"PLC-RSC-24DC/21 product data",retrievedOn:capturedOn},
    simulation:{status:"educational-model",model:"phoenixPlcRsc24Dc21",limitations:"Ideal polarized 24 V DC input and changeover contacts. Switching delay, diode dynamics, and contact ratings are outside the simulation."},
  },
  {
    manufacturer:"Phoenix Contact",identifier:"5603678",family:"PLC-RSC-24DC/21-21/AEX",category:"Relay modules",
    attributes:{productType:"Relay module",familyName:"PLC-INTERFACE",ratedInput:"24 V DC",changeoverContacts:2,mechanicalLife:"3 × 10^7 cycles"},
    source:{url:"https://www.phoenixcontact.com/en-us/products/relay-module-plc-rsc-24dc-21-21-aex-5603678",title:"PLC-RSC-24DC/21-21/AEX product page",retrievedOn:capturedOn},
    simulation:{status:"reference-only",model:null,limitations:"The relay's coil, contact terminals, switching ratings, and contact behavior have not been modeled."},
  },
  {
    manufacturer: "Siemens", identifier: "6ES7221-1BH50-0XB0", family: "SIMATIC S7-1200 G2 SM 1221", category: "Digital I/O modules",
    attributes: { digitalInputs: 16, ratedVoltageV: 24, isolationGroups: 4, inputType: "Sink/Source" },
    source: { url: "https://docs.tia.siemens.cloud/r/simatic_s7_1200_g2_manual_collection_itit_20/technical-specifications/digital-signal-modules-sms/sm-1221-di-16x24vdc", title: "Siemens SM 1221 DI 16x24VDC technical specifications", retrievedOn: "2026-11-23" },
    simulation: { status: "educational-model", model: "siemensSM1221G2DI16", limitations: "The four field common groups require a linked, powered compatible CPU. Input filtering and bus communication are outside the simulation." }
  },
  {
    manufacturer: "Siemens", identifier: "6ES7232-4HF50-0XB0", family: "SIMATIC S7-1200 G2 SM 1232", category: "Analog I/O modules",
    attributes: { analogOutputs:8, outputMode:"Voltage or current", voltageResolution:"14-bit", currentResolution:"13-bit", ratedSupplyV:24 },
    source: { url:"https://docs.tia.siemens.cloud/r/simatic_s7_1200_g2_manual_collection_enus_20/technical-specifications/analog-signal-modules-sms/sm-1232-aq-8x14bit", title:"Siemens SM 1232 AQ 8x14bit specifications", retrievedOn:"2026-11-24" },
    simulation: { status:"educational-model", model:"siemensSM1232G2AQ8", limitations:"Nominal raw counts drive an ideal wired voltage or current indicator when the CPU and module have power." }
  },
  {
    manufacturer: "Siemens", identifier: "6ES7231-4HF50-0XB0", family: "SIMATIC S7-1200 G2 SM 1231", category: "Analog I/O modules",
    attributes: { analogInputs:8, resolution:"14-bit", inputMode:"Differential voltage or current", ratedSupplyV:24 },
    source: { url:"https://docs.tia.siemens.cloud/r/fail_safe_modules_manual_collection_enus_21/device-specific-information/s7-1200-fail-safe-modules/s7-1200-g2-programmable-logic-controller/technical-specifications/analog-signal-modules-sms/sm-1231-ai-8x14bit", title:"Siemens SM 1231 AI 8x14bit technical specifications", retrievedOn:"2026-11-24" },
    simulation: { status:"educational-model", model:"siemensSM1231G2AI8", limitations:"Ideal selectable voltage and current ranges, nominal raw counts, and 4–20 mA open-loop detection for two-wire and four-wire transmitters." }
  },
  {
    manufacturer: "Siemens", identifier: "6ES7222-5BH50-0XB0", family: "SIMATIC S7-1200 G2 SM 1222", category: "Digital I/O modules",
    attributes: { digitalOutputs: 16, ratedVoltageV: 24, ratedCurrentA: 0.5, isolationGroups: 2, outputType: "Sourcing MOSFET" },
    source: { url: "https://docs.tia.siemens.cloud/r/simatic_s7_1200_g2_manual_collection_enus_20/technical-specifications/digital-signal-modules-sms/sm-1222-dq-16x24vdc", title: "Siemens SM 1222 DQ 16x24VDC technical specifications", retrievedOn: "2026-11-24" },
    simulation: { status: "educational-model", model: "siemensSM1222G2Transistor16", limitations: "Ideal sourcing outputs require a powered assigned CPU and a correctly wired DC supply and return on the used bank." }
  },
  {
    manufacturer: "Siemens", identifier: "6ES7222-5HH50-0XB0", family: "SIMATIC S7-1200 G2 SM 1222", category: "Digital I/O modules",
    attributes: { relayOutputs: 16, ratedVoltageV: 24, isolationGroups: 2, outputType: "Normally open relay" },
    source: { url: "https://docs.tia.siemens.cloud/r/simatic_s7_1200_g2_manual_collection_enus_20/technical-specifications/digital-signal-modules-sms/sm1222-dq-16xrelay", title: "Siemens SM 1222 DQ 16xRelay technical specifications", retrievedOn: "2026-11-24" },
    simulation: { status: "educational-model", model: "siemensSM1222G2Relay16", limitations: "Ideal relay contacts require a powered compatible CPU, nominal 24 V DC control power, and a load supply wired to each used common." }
  },
  {
    manufacturer: "Siemens", identifier: "6ES7212-1HG50-0XB0", family: "SIMATIC S7-1200 G2 CPU 1212C", category: "PLC controllers",
    attributes: { variant: "DC/DC/RLY", digitalInputs: 8, relayOutputs: 6, cpuSupplyV: "20.4–28.8 DC", onboardAnalogChannels: 0 },
    source: { url: "https://sieportal.siemens.com/en-ww/products-services/10594019?tree=CatalogTree", title: "Siemens SiePortal CPU 1212C product variants", retrievedOn: "2026-11-23" },
    simulation: { status: "educational-model", model: "siemensS71212CG2Relay", limitations: "Ideal relay contacts require CPU power and an externally wired load supply. No vendor firmware emulation." }
  },
  {
    manufacturer:"Phoenix Contact", identifier:"3211861", family:"PT 4-HESI (5X20)", category:"Terminal systems",
    attributes:{ connections:2, fuseSize:"5 × 20 mm", nominalVoltageV:500, maximumLoadCurrentA:6.3 },
    source:{ url:"https://www.phoenixcontact.com/en-us/products/fuse-terminal-block-pt-4-hesi-5x20-3211861?type=pdf", title:"Phoenix Contact PT 4-HESI (5X20) data sheet", retrievedOn:"2026-11-24", terminalMapSection:"Product properties and connection data · two connections and 5 × 20 mm fuse" },
    simulation:{ status:"educational-model", model:"phoenixPT4HesiFuse", limitations:"Ideal continuity through an intact fuse with manual trip and replacement." },
  },
  {
    manufacturer:"Phoenix Contact", identifier:"3209578", family:"PT 2,5-QUATTRO", category:"Terminal systems",
    attributes:{ connections:4, potentials:1, nominalVoltageV:800, nominalCurrentA:24, connectionMethod:"Push-in" },
    source:{ url:"https://www.phoenixcontact.com/en-us/products/multi-conductor-terminal-block-pt-25-quattro-3209578?type=pdf", title:"Phoenix Contact PT 2,5-QUATTRO data sheet", retrievedOn:"2026-11-24", terminalMapSection:"Product properties · 4 connections, 1 potential" },
    simulation:{ status:"educational-model", model:"phoenixPT25Quattro", limitations:"Use the schematic picker to place the ideal four-connection node." },
  },
  {
    manufacturer: "Phoenix Contact", identifier: "3209549", family: "PT 2,5-TWIN", category: "Terminal systems",
    attributes: { connections: 3, potentials: 1, nominalVoltageV: 800, nominalCurrentA: 24, connectionMethod: "Push-in" },
    source: { url: "https://www.phoenixcontact.com/en-us/products/multi-conductor-terminal-block-pt-25-twin-3209549?type=pdf", title: "Phoenix Contact PT 2,5-TWIN data sheet", retrievedOn: "2026-11-23", terminalMapPages: [2, 7] },
    simulation: { status: "educational-model", model: "phoenixPT25Twin", limitations: "Use the schematic picker to place the ideal three-connection node. No resistance, heating, or rating enforcement is modeled." }
  },
  {
    manufacturer:"Phoenix Contact", identifier:"3209510", family:"PT 2,5", category:"Terminal systems",
    attributes:{ connections:2, potentials:1, nominalVoltageV:800, nominalCurrentA:24, connectionMethod:"Push-in" },
    source:{ url:"https://www.phoenixcontact.com/en-us/products/feed-through-terminal-block-pt-25-3209510", title:"Phoenix Contact PT 2,5 product data", retrievedOn:"2026-11-24" },
    simulation:{ status:"educational-model", model:"phoenixPT25FeedThrough", limitations:"Ideal two-port continuity. Resistance, heating, and rating enforcement are outside the simulation." }
  },
  {
    manufacturer:"Phoenix Contact", identifier:"3209536", family:"PT 2,5-PE", category:"Terminal systems",
    attributes:{ connections:2, connectionMethod:"Push-in", function:"Protective conductor" },
    source:{ url:"https://www.phoenixcontact.com/en-us/products/ground-terminal-block-pt-25-pe-3209536", title:"Phoenix Contact PT 2,5-PE product data", retrievedOn:"2026-11-24" },
    simulation:{ status:"educational-model", model:"phoenixPT25PE", limitations:"Ideal continuity between the two conductor connections. DIN-rail bonding, fault protection, and grounding impedance are outside the simulation." }
  },
  {
    manufacturer:"Phoenix Contact", identifier:"3212316", family:"PT 2,5-MT OG", category:"Terminal systems",
    attributes:{ connections:2, potentials:1, nominalVoltageV:400, nominalCurrentA:20, connectionMethod:"Push-in", mechanism:"Knife disconnect" },
    source:{ url:"https://www.phoenixcontact.com/en-us/products/disconnect-terminal-block-pt-25-mt-og-3212316", title:"Phoenix Contact PT 2,5-MT OG product data", retrievedOn:"2026-11-24" },
    simulation:{ status:"educational-model", model:"phoenixPT25KnifeDisconnect", limitations:"Ideal switchable continuity. Physical load-breaking behavior and rating enforcement are outside the simulation." }
  }
].map(classifySiemensAnalogReference));

export function validateIndustrialCatalog(entries=industrialProductCatalog) {
  const errors=[],seen=new Set();
  for(const [index,item] of entries.entries()){
    const key=`${item.manufacturer}|${item.identifier}`;
    if(seen.has(key))errors.push(`duplicate:${key}`);seen.add(key);
    for(const field of ["manufacturer","identifier","family","category"])if(!String(item[field]||"").trim())errors.push(`missing:${index}.${field}`);
    if(!item.attributes||!Object.keys(item.attributes).length)errors.push(`missing:${index}.attributes`);
    if(!/^https:\/\//.test(item.source?.url||""))errors.push(`source:${index}.url`);
    if(!item.source?.title||!/^\d{4}-\d{2}-\d{2}$/.test(item.source?.retrievedOn||""))errors.push(`provenance:${index}`);
    if(!item.simulation?.status||!item.simulation.limitations)errors.push(`simulation-boundary:${index}`);
  }
  return {ok:errors.length===0,errors,count:entries.length,unique:seen.size};
}

export function searchIndustrialCatalog({query="",category="",manufacturer="",limit=50,offset=0}={}) {
  const needle=String(query).trim().toLowerCase();
  const matching=industrialProductCatalog.filter((item)=>
    (!category||item.category===category)&&(!manufacturer||item.manufacturer===manufacturer)&&
    (!needle||`${item.manufacturer} ${item.identifier} ${item.family} ${item.category} ${Object.values(item.attributes).join(" ")}`.toLowerCase().includes(needle))
  );
  const start=Math.max(0,Number(offset)||0),size=Math.max(1,Math.min(100,Number(limit)||50));
  return {total:matching.length,items:matching.slice(start,start+size)};
}

export const industrialCatalogCategories=Object.freeze([...new Set(industrialProductCatalog.map((item)=>item.category))].sort());
export const industrialCatalogManufacturers=Object.freeze([...new Set(industrialProductCatalog.map((item)=>item.manufacturer))].sort());
export { industrialProductCatalog };
