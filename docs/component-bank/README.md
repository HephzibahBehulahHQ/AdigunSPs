# Automation component bank inventory

The [JSON](inventory.json) and [CSV](inventory.csv) exports capture the starting inventory from the reference catalog and the editable schematic library. Run `node scripts/export-component-bank.js` after changing either library. CI checks that the exports match the definitions.

Production smoke compares both deployed files with the release checkout on GitHub Pages and the public AdigunSPs domain.

| Inventory | Starting count |
| --- | ---: |
| Manufacturer references | 519 |
| Hardware references in the manufacturer catalog | 518 |
| Vendor software references | 1 |
| Distinct hardware order codes across both libraries | 532 |
| Placeable schematic models and educational simulation profiles | 61 |
| Placeable models with a linked manufacturer source | 16 |
| Explicit mounting accessory entries | 3 |
| Models with verified terminal maps and scoped workflow evidence | 36 |

The distinct hardware total excludes the software listing and two model designations that need order-code verification. Generic schematic models also stay outside this total. `source-linked-model` means that the definition includes a manufacturer source. A terminal map marked `not-captured` has no connector schedule in the reference catalog. Blank CSV cells and JSON `null` values indicate missing or inapplicable data.

The JSON export lists ladder contact, coil, timer, counter, and MCR options alongside the 25 validated FBD block types and six process model types under `softwareAndProcess`. It also contains Structured Text examples for assignment, conditional branches, arithmetic, and boolean expressions. The exporter compiles and runs those examples, then runs a four-scan SFC example covering initial-step selection, normally open and normally closed transitions, and step actions. A three-scan ladder example verifies CTU accumulation, RES reset, and SCALE conversion, clamping, and disable behavior. The exporter uses the same ladder option lists as project validation. The hardware CSV contains manufacturer references and schematic models. A three-scan Structured Text example verifies a PROGRAM, a scalar FUNCTION, and two independent instances of a stateful FUNCTION_BLOCK.

Use the 10,000 distinct hardware target as an acquisition plan. Before counting a new part, record its exact order code and official evidence. Add a native schematic model only once the terminal topology is documented. Verify wiring, supported behavior, and project recovery before marking a simulation profile usable.

WAGO adds 65 digital input lookup entries for Series 750 fixed and Series 753 pluggable field wiring. Digital input coverage is 349 distinct sourced entries. [Series 750 product index](https://www.wago.com/wagoweb/documentation/navigate/ni0d___e.htm) · [Series 753 product index](https://www.wago.com/wagoweb/documentation/navigate/nipd___e.htm)

WAGO adds 51 digital output lookup entries covering transistor and relay outputs across Series 750 and 753, bringing digital output coverage to 364. [Series 750 product index](https://www.wago.com/wagoweb/documentation/navigate/ni0d___e.htm) · [Series 753 product index](https://www.wago.com/wagoweb/documentation/navigate/nipd___e.htm)

ICP DAS selection guides add 75 digital I/O lookup entries across Ethernet and RS-485, including 23 inputs, 23 outputs and 29 mixed modules. [Ethernet selection guide](https://www.icpdas.com/root/product/solutions/remote_io/ethernet_io/ethernet_io_selection.html) · [RS-485 selection guide](https://www.icpdas.com/root/product/solutions/remote_io/rs-485/i-7000_m-7000/i-7000_m-7000_selection.html)

The ICP DAS PAC selection guide adds 58 lookup entries from the I-8K and I-87K families, including 24 digital inputs, 25 outputs and 9 mixed modules. [ICP DAS PAC selection guide](https://www.icpdas.com/en/product/guide%2BRemote__I_O__Module__and__Unit%2BPAC__I_O__Modules%2BI-8K_I-87K__Series__%28High__Profile%29)

B&R lineups add 65 digital I/O lookup entries for X20 and coated X20, including 19 inputs, 43 outputs and 3 mixed modules. [X20 digital inputs](https://www.br-automation.com/en/products/io-systems/x20-system/digital-inputs/) · [Coated X20 digital outputs](https://www.br-automation.com/en/products/io-systems/coated-x20-systems/digital-outputs/)

The B&R X67 lineups add 14 lookup entries for digital I/O, including four inputs, two outputs and eight mixed modules. [X67 digital inputs](https://www.br-automation.com/en/products/io-systems/x67-system/digital-input-modules/) · [X67 digital outputs](https://www.br-automation.com/en-gb/products/io-systems/x67-system/digital-output-modules/)

The coated X20 lineup adds seven digital input lookup entries, bringing the digital input count to 426. [B&R coated X20 digital inputs](https://www.br-automation.com/en/products/io-systems/coated-x20-systems/digital-inputs/)

Siemens S7-1200 ordering descriptions classify 42 existing records by signal direction: five inputs, 22 outputs and 15 mixed modules. [Siemens product overview](https://mall.industry.siemens.com/tstcloud/Api/Catalog/ExportInformation?catalogItemId=S7_1200&lang=en)

The digital I/O inventory classifies all 1,563 records: 635 inputs, 715 outputs and 213 mixed modules. The Mitsubishi MELSEC-L manual adds 17 lookup entries. [MELSEC-L digital I/O manual](https://dl.mitsubishielectric.com/dl/fa/document/manual/plc/sh080888eng/sh080888engj.pdf)

Schneider documents 15 Twido digital expansion lookup entries. [Twido module references](https://www.se.com/fr/fr/faqs/FA17373/)

Schneider's Modicon STB catalog adds 24 lookup entries for digital inputs and outputs. [STB product catalog](https://iportal.se.com/Contents/docs/IP%2020%20DISTRIBUTED%20INPUTS_OUTPUTS%20MODICON%20STB_CATALOG.PDF)

Schneider documents four additional TM5 compact blocks with both digital inputs and outputs, including one block with analog channels. [TM5 product catalog](https://download.se.com/files?p_Doc_Ref=DIA3ED2131204EN) · [TM5 system planning guide](https://download.se.com/files?p_Doc_Ref=EIO0000001058)

The Modicon TM7 catalog adds seven lookup entries for digital I/O blocks. [TM7 product catalog](https://download.se.com/files?p_Doc_Ref=DIA3ED2140405EN)

Schneider's TM5 documentation adds 22 lookup entries for digital and mixed modules. [TM5 planning guide](https://download.se.com/files?p_Doc_Ref=EIO0000001058) · [TM5 module catalog](https://download.se.com/files?p_Doc_Ref=DIA3ED2131204EN)

Schneider documents 19 additional Modicon X80 lookup entries, including hardened and coated variants. [X80 hardware reference manual](https://download.se.com/files?p_Doc_Ref=EIO0000002626) · [X80 type approval certificate](https://ckm-content.se.com/ckmContent/sfc/servlet.shepherd/document/download/0698V00000mTZV7QAO)

The Modicon Premium documentation adds 52 discrete module lookup entries, including coated variants. [Premium discrete I/O manual](https://iportal.se.com/Contents/docs/SQD-TSXTLYEX_User%20guide.pdf) · [Premium catalog](https://iportal.se.com/Contents/docs/MODICON%20PREMIUM%20AUTOMATION%20CATALOGUE.PDF)

The Modicon Quantum manual adds 38 reference-only discrete modules. [Quantum I/O manual](https://download.se.com/files?p_Doc_Ref=35010516K01000)

Schneider documents 27 additional Momentum digital I/O bases, including four coated variants. [Momentum I/O base guide](https://download.se.com/files?p_Doc_Ref=31001697K01000&p_File_Name=31001697_K01_000_22.pdf&p_enDocType=User+guide) · [Schneider Momentum module list](https://www.se.com/no/no/faqs/FA198167/)

The Modicon X80 selection guide adds 34 lookup entries. [Modicon X80 catalog](https://download.se.com/files?p_Doc_Ref=DIA6ED2131203EN&p_File_Name=DIA6ED2131203EN.pdf&p_enDocType=Catalog)

Schneider Electric documentation adds 42 Modicon TM2 and TM3 digital lookup entries. [M221 hardware guide](https://download.se.com/files?p_Doc_Ref=EIO0000003313&p_File_Name=M221-Hardware-Guide-EN-EIO0000003313-04.pdf&p_enDocType=User+guide) · [TM2 selection guide](https://download.se.com/files?p_Doc_Ref=DIA3ED2160102EN)

The Siemens S7-200 SMART system manual adds 11 expansion module and signal board lookup entries. [S7-200 SMART system manual](https://cache.industry.siemens.com/dl/files/610/109745610/att_1154700/v1/s7-200_SMART_system_manual_en-US.pdf)

Siemens S7-200 system manuals add 28 digital lookup entries across EM 221, EM 222 and EM 223. [Original S7-200 manual](https://cache.industry.siemens.com/dl/files/154/1109154/att_21074/v1/S7-200_e.pdf) · [Later S7-200 system manual](https://cache.industry.siemens.com/dl/files/582/1109582/att_22063/v1/s7200_system_manual_en-US.pdf)

Siemens ET 200pro and ET 200eco PN ordering documentation adds 21 lookup entries. [ET 200pro operating instructions](https://cache.industry.siemens.com/dl/files/852/21210852/att_857898/v1/et200pro_operating_instructions_en-US_en-US.pdf) · [ET 200eco PN overview](https://mall.industry.siemens.com/tst/Api/Catalog/ExportInformation?catalogItemId=ET200_ECOPN&lang=en)

The ET 200S module list adds ten input and fourteen output lookup entries. [Siemens ET 200S ordering list](https://support.industry.siemens.com/cs/attachments/63097785/EtherNet_IP_Modules_List_201200717.pdf)

Siemens S7-400 manuals add eight input and nine output lookup entries across SM 421 and SM 422. [S7-400 module data](https://cache.industry.siemens.com/dl/files/740/1117740/att_903877/v1/module_data_en_en-US.pdf) · [S7-400 module specifications](https://cache.industry.siemens.com/dl/files/653/19539653/att_29053/v1/425rfh_e.pdf)

The S7-300 Module Data manual adds 33 lookup entries across SM 321, SM 322 and SM 323. [Siemens S7-300 Module Data](https://cache.industry.siemens.com/dl/files/629/8859629/att_55794/v1/s7300_module_data_manual_en-US_en-US.pdf)

The 21 ET 200SP HA lookup entries include 11 inputs, eight outputs and two mixed modules. [Siemens declaration](https://cache.industry.siemens.com/dl/files/465/109983465/att_1316537/v1/RCM_ET_200SP_HA_02_2025-signed.pdf) Manufacturer descriptions establish the signal directions for the final 81 Siemens and Finder entries. [Siemens LOGO! product overview](https://mall.industry.siemens.com/tstcloud/Api/Catalog/ExportInformation?catalogItemId=LOGO8&lang=en) · [Finder OPTA expansions](https://www.findernet.com/en/greece/news/finder-presents-the-new-opta-expansion-modules/)

Rockwell Automation publication 1756-TD002T-EN-E lists the ControlLogix 1756 reference entries captured here, comprising 39 digital input and 32 digital output order codes. [Manufacturer technical data](https://literature.rockwellautomation.com/idc/groups/literature/documents/td/1756-td002_-en-e.pdf)

The Compact 5000 and POINT I/O sources add 25 digital input, 36 digital output, and two configurable input/output order codes. Safety I/O variants are included for lookup with reference-only readiness. [Compact 5000 specifications](https://literature.rockwellautomation.com/idc/groups/literature/documents/td/5069-td001_-en-p.pdf) · [POINT I/O selection guide](https://literature.rockwellautomation.com/idc/groups/literature/documents/sg/1734-sg001_-en-p.pdf)

The analog inventory classifies Siemens entries whose official descriptions specify AI, AO/AQ, or both. The SM 1238 energy meter is classified from its technical manual. The new Beckhoff Bus Terminal and EtherCAT Box entries add 22 output and five mixed codes for lookup. [SM 1238 manual](https://support.industry.siemens.com/cs/attachments/109483435/sm1238_energy_meter_480vac_manual_en-US_en-US.pdf) · [Bus Terminals](https://www.beckhoff.com/de-de/produkte/i-o/busklemmen/kl4xxx-analog-ausgang/tabellarische-produktuebersicht/) · [EtherCAT Box](https://www.beckhoff.com/en-en/products/i-o/ethercat-box/epxxxx-industrial-housing/ep4xxx-analog-output/tabular-product-overview/)

Mitsubishi Electric, OMRON and Rockwell Automation sources add 32 output, 11 input, and two mixed analog module order codes. The entries are reference-only. [MELSEC iQ-R](https://fa-faq.mitsubishielectric.com/fa/products/cnt/plcr/pmerit/analog/index.html) · [OMRON NX lineup](https://www.ia.omron.com/products/family/3705/lineup-html) · [Rockwell ControlLogix guide](https://literature.rockwellautomation.com/idc/groups/literature/documents/ap/logix-ap010_-en-p.pdf)

The AutomationDirect BRX and Productivity and Schneider Electric Modicon families add 38 output and 15 mixed reference-only codes. [BRX manual](https://cdn.automationdirect.com/static/manuals/brxuserm/ch8.pdf) · [Modicon X80 catalog](https://download.se.com/files?p_Doc_Ref=DIA6ED2131203EN&p_File_Name=DIA6ED2131203EN.pdf&p_enDocType=Catalog)

WAGO I/O System 750/753 and Phoenix Contact Axioline F and Inline add 40 exact analog output codes for reference lookup. [WAGO 750 documentation](https://www.wago.com/wagoweb/documentation/navigate/nm0dy__e.htm) · [Axioline F catalog](https://assets.phoenixcontact.com/file/01f57b3c-c01a-4f93-b739-3af74450ee1a/media/original)

Weidmüller u-remote, Schneider Electric Modicon Quantum/Premium, Delta AS/DVP and AutomationDirect CLICK add 21 output and seven mixed reference-only codes. [u-remote manual](https://assets.dam.weidmueller.com/assets/api/33e50f96-985a-4229-98a0-977d4aca2409/original/1432780000_31_06-2025_MANU_UR20_de.pdf) · [Delta DVP manual](https://filecenter.deltaww.com/Products/download/06/060301/Manual/DELTA_IA-PLC_DVP_MdM_EN_20240226.pdf)

Rockwell Automation Compact I/O, FLEX I/O, FLEX 5000 and Micro800 and Turck BL20/BL67 add 25 output and six mixed reference-only codes. [Rockwell Compact I/O migration guide](https://literature.rockwellautomation.com/idc/groups/literature/documents/rm/5069-rm001_-en-p.pdf) · [Turck BL67 example](https://www.turck.com/de/en/shop/fieldbus-technology/i/o-systems/6827179)

B&R Industrial Automation X20, coated X20 and X67 add 17 input and 15 output order codes as reference-only entries. [X20 inputs](https://www.br-automation.com/en/products/io-systems/x20-system/analog-inputs/) · [X20 outputs](https://www.br-automation.com/en-ca/products/io-systems/x20-system/analog-outputs/) · [X67 outputs](https://www.br-automation.com/en/products/io-systems/x67-system/analog-output-modules/)

ABB S800 I/O and OMRON CJ1W, CS1W and CP1W add 18 output, 14 input and five mixed reference-only codes. ABB records retain the published order code and the model designation. [ABB System 800xA catalog](https://library.e.abb.com/public/69ed5bfd7f8b4303a7095d25945f8892/7PAA010273%20en%20H%20System%20800xA%206.2%20Product%20Catalog.pdf?x-sign=FdoH8pgkISGqRp2JVjYGJwLXXRpezXpE5hMWg9yuayFCvohtke7nGpvaijRKS8Fh) · [OMRON CJ1W specifications](https://www.ia.omron.com/products/family/1645/specification.html)

Schneider Electric Modicon TM5, TM7, Advantys STB and Edge I/O NTS plus WAGO extended-temperature variants add 23 output, 11 input and two mixed reference-only codes. The STB and NTS entries count the modules by their own order codes. [TM5 catalog](https://download.se.com/files?p_Doc_Ref=DIA3ED2131204EN) · [TM7 catalog](https://download.se.com/files?p_Doc_Ref=DIA3ED2140405EN) · [Edge I/O NTS catalog](https://download.se.com/files?p_Doc_Ref=DIA3ED2240601EN)

Emerson VersaMax, RSTi-EP and RX3i, Advantech ADAM and Turck TBEN add 16 output, 21 input and three mixed reference-only codes. [VersaMax data sheet](https://www.emerson.com/is/content/emerson/en/corporate/industries/shared-assets/documents/versamax-modular-io-and-control.pdf) · [RSTi-EP data sheet](https://www.emerson.com/is/content/emerson/en/systems-and-software/shared-assets/documents/PACSystems-RSTi-EP-IO-Slice_Product_Data_Sheet.pdf)

AutomationDirect DirectLOGIC and Terminator I/O plus Rockwell ControlLogix and 1771 I/O add 31 output, eight input and nine mixed reference-only codes. [AutomationDirect module list](https://cdn.automationdirect.com/static/manuals/gs3m/appxb.pdf) · [Rockwell 1756 model list](https://literature.rockwellautomation.com/idc/groups/literature/documents/ct/1756-ct019_-en-e.pdf)

LS ELECTRIC XGT and XGB plus Beckhoff EtherCAT plug-in modules, Fieldbus Box and Extension Box add 28 output, 17 input and two mixed reference-only codes. [LS ELECTRIC model list](https://sol.ls-electric.com/uploads/document/17736255881250/KR_Certification%20for%20XGT_%20XGB%202031.pdf) · [Beckhoff EtherCAT plug-in overview](https://www.beckhoff.com/en-en/products/i-o/ethercat-plug-in-modules/tabular-product-overview/)

Siemens SIMATIC S7-300, S7-400, ET 200S and SIPLUS variants add 23 output, 29 input and one mixed reference-only order code. [S7-300 module data](https://support.industry.siemens.com/cs/attachments/8859629/s7300_module_data_manual_en-US_en-US.pdf) · [SIPLUS ET 200SP output lineup](https://sieportal.siemens.com/es-hn/products-services/10170373)

LS ELECTRIC MASTER-K and XGT, OMRON distributed I/O and Schneider Electric Momentum add 22 output, 10 input and six mixed reference-only order codes. [MASTER-K catalog](https://sol.ls-electric.com/uploads/document/17004633393950/Catalog%20for%20Master-K.pdf) · [Momentum declaration](https://download.se.com/files?p_Doc_Ref=DCE_MOMENTUM)

Manufacturer references add 32 lookup-only Modicon TM2, SIMATIC distributed I/O, and MELSEC-L order codes, including 12 analog outputs, 16 inputs and four mixed modules. [Schneider module list](https://product-help.se.com/docs/Machine%20Expert/V1.1/en/SoGloRef/SoGloRef/Expansion_Modules/Expansion_Modules-4.htm) · [Siemens released modules](https://support.industry.siemens.com/cs/attachments/109800496/S7pcshwb.pdf) · [Mitsubishi analog lineup](https://www.mitsubishielectric.com/fa/products/cnt/plcl/pmerit/analog/index.html)

Manufacturer references add 52 lookup-only Mitsubishi CC-Link and ICP DAS remote I/O codes, including 33 analog outputs, 17 inputs and 2 mixed modules. [Mitsubishi CC-Link catalog](https://dl.mitsubishielectric.com/dl/fa/document/catalog/plcnet/l08038e/l08038ei.pdf) · [ICP DAS PAC selection guide](https://www.icpdas.com/en/product/guide%2BRemote__I_O__Module__and__Unit%2BPAC__I_O__Modules%2BI-8K_I-87K__Series__%28High__Profile%29)

The analog output acquisition target is met with 500 distinct sourced output codes. The latest 36 lookup-only Acromag and ICP DAS references include 27 analog outputs, 4 inputs and 5 mixed modules. [Acromag BusWorks 900EN models](https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/972en-973en-ethernet-analog-output-modules/) · [ICP DAS EtherCAT I/O guide](https://www.icpdas.com/en/product/guide%2BIndustrial__Communication%2BEtherCAT%2BIO)

The latest 65 lookup-only ICP DAS analog input models cover PAC and RS-485 I/O for voltage, current, RTD, thermocouple, thermistor and strain-gauge measurement. This brings input coverage to 485 of 700. [PAC module guide](https://www.icpdas.com/en/product/guide%2BRemote__I_O__Module__and__Unit%2BPAC__I_O__Modules%2BI-8K_I-87K__Series__%28High__Profile%29) · [RS-485 module guide](https://www.icpdas.com/root/product/solutions/remote_io/rs-485/i-7000_m-7000/i-7000_m-7000_selection.html)

Manufacturer guides add 85 analog input and 6 mixed analog I/O lookup entries from WAGO and ICP DAS. Analog input coverage reaches 570 of 700. [WAGO 750 product index](https://www.wago.com/wagoweb/documentation/navigate/ni0d___e.htm) · [ICP DAS Ethernet selection guide](https://www.icpdas.com/root/product/solutions/remote_io/ethernet_io/ethernet_io_selection.html)

B&R lineups add 32 analog input and 2 mixed analog I/O lookup entries for X20, coated X20 and X67, bringing analog inputs to 602 of 700. [X20 temperature modules](https://www.br-automation.com/en/products/io-systems/x20-system/temperature-measurement/) · [X67 analog input modules](https://www.br-automation.com/en-us/products/io-systems/x67-system/analog-input-modules/)

Advantech order references add 19 analog input and 3 mixed lookup entries for serial, PAC and Ethernet I/O. Analog input coverage reaches 621 of 700. [Modbus analog datasheet](https://advdownload.advantech.com/productfile/PIS/ADAM-4017%2B/file/ADAM-4017_4018_4019_DS%28092223%2920230928142137.pdf) · [Ethernet I/O matrix](https://buy.advantech.com/Product/ProductList.aspx?category=Remote_Ethernet_IO_Modules&display=Matrix)

Manufacturer lineups add 41 analog input lookup entries from WAGO Series 753 and Acromag BusWorks XT and NT. Analog input coverage reaches 662 of 700. [WAGO Series 753 index](https://www.wago.com/wagoweb/documentation/navigate/nipd___e.htm) · [Acromag XT1230 variants](https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-analog-i-o/xt1230-16-channel-single-ended-analog-current-input-module/)

The analog input acquisition target is met with 700 distinct sourced input codes. The latest 38 lookup-only entries cover Acromag, ICP DAS and B&R modules. [Acromag 961EN and 962EN](https://www.acromag.com/shop/signal-conditioners-network-i-o/ethernet-io-modules/ethernet-analog-i-o/961en-962en-ethernet-analog-input-modules/) · [ICP DAS tM manual](https://www.icpdas.com/web/product/download/io_and_unit/rs-485/tm/document/manual/tm-series_user_manual_en.pdf) · [B&R X20 analog inputs](https://www.br-automation.com/en/products/safety-technology/x20-system/analog-input-modules/)

The analog inventory now includes 22 Compact 5000 and POINT I/O order codes for lookup. The `analogIoBySignalGroup` field reports input, output, mixed and unclassified records from structured catalog evidence. The original acquisition targets are 700 analog input and 500 analog output codes. [Compact 5000 specifications](https://literature.rockwellautomation.com/idc/groups/literature/documents/td/5069-td001_-en-p.pdf) · [POINT I/O selection guide](https://literature.rockwellautomation.com/idc/groups/literature/documents/sg/1734-sg001_-en-p.pdf)

The JSON field `hardwareByCatalogCategory` counts hardware references, references linked to an editable model for the exact manufacturer and order code, and those links with a verified terminal map. These are the catalog's categories. For digital I/O, `digitalIoBySignalGroup` counts input, output, mixed modules, and entries with insufficient direction metadata. Each record contributes once. A part listed in both source tables belongs to the mixed group. Unclassified entries remain outside the separate input and output tallies.

## First verified addition

The Phoenix Contact PT 2,5-TWIN (`3209549`) adds one hardware order code and one editable schematic model. Search for the order code in the component picker. Its three conductor connections share a single ideal node. The three stable editor port IDs identify positions in the model. The manufacturer's diagram shows the topology without numbered terminals. [Manufacturer data sheet, pages 2 and 7](https://www.phoenixcontact.com/en-us/products/multi-conductor-terminal-block-pt-25-twin-3209549?type=pdf)

The CPU 1212C DC/DC/RLY model row (`6ES7212-1HG50-0XB0`) includes `workflowEvidence` in the JSON readiness object and the CSV readiness cell. It links the eight-channel switch-to-Ladder-to-lamp tests and six-channel output tests to the relevant merged changes. Its simulation status is educational. [Input tests](https://github.com/HephzibahBehulahHQ/AdigunSPs/pull/453) · [Output tests](https://github.com/HephzibahBehulahHQ/AdigunSPs/pull/452)

The CPU 1212C and 1214C AC/DC/RLY exports also record which input and output were tested, the independent DC field supplies, and the AC undervoltage case. Each test exercises one input and one directly commanded output per model.

The current component bank contains 14,281 distinct hardware order codes, 14,271 manufacturer catalog records (including 1 software record), 106 editable schematic models, and 36 verified terminal maps. All 36 terminal-verified model records include scoped educational simulation evidence. They cover the X80 power connection across all four Siemens Unified Basic panel models, five Schneider Harmony ST6 DC connectors, the PLC-RSC-24DC/21 changeover relay, the PT 2,5-TWIN, PT 2,5-QUATTRO and PT 4-HESI, the SM 1221 DI 16 and SB 1221 DI 8, the SB 1222 DQ 8 and the 24 V and 5 V SB 1223 DI 4 / DQ 4, both SM 1222 output variants, both SM 1223 8 DI / 8 DQ output variants, the SB 1231 RTD, thermocouple and analog input and SB 1232 analog output and SB 1233 mixed analog boards, the SM 1231 analog input and SM 1232 analog output modules, the SM 1233 mixed analog module, all three modeled 1212C CPU variants, and all three modeled 1214C CPU variants. The relay CPU exports its external 1L common pins. The transistor CPU exports separate 2L+ and 2M terminals for its output supply.

The industrial component test saves and reopens a simulated Siemens expansion circuit, then traces a pushbutton through SM 1221 pin X11-3 and address I1.0, a two-scan TON, SM 1222 address Q1.0 and pin X11-5, and the lamp. It verifies that opening the external load feed drops the lamp while the PLC command and its HMI alarm remain active.

The 1214C transistor circuit test reopens the project, then checks the path from a pushbutton at I1.5 through ladder logic and Q1.1 to the PLC-RSC relay coil and lamp. It verifies that opening the coil return drops the load while the PLC command stays active.

The browser acceptance test imports a wired SM 1231 current loop, steps the PLC, and exports the trace. The transmitter enters 12 mA, the module supplies 13824 raw counts, and the LD SCALE instruction converts the input to 50 bar.
