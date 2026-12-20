import DOMPurify from "./vendor/dompurify.js";
import { connectStudioRoutes } from "./studio-routing.js";
import { executeProgramTasks, programUnitUsesTag, renameProgramUnitTag } from "./program-unit.js";
import { cyclicTaskEditor, readCyclicTaskRows } from "./cyclic-task-ui.js";
import { validateCyclicTasks } from "./cyclic-tasks.js";
import { scan, scanFBD, scanSFC, getSfcInitialStep, fbdWrittenTags, defaultProject, emptyProject, makeProjectFromExample, runExampleChecks, getTaskCycleMs } from "./engine.js";
import { store,selectProjectStoreWorkspace } from "./store.js";
import { createAccountProjectScope } from "./workspace-ownership.js";
import { openManualSave } from "./manual-save.js";
import { validateProject, validateMixedProgramUnits } from "./validation.js";
import { compileStructuredText, executeStructuredText, renameStructuredTextIdentifier, countStructuredTextReferences } from "./structured-text.js";
import { structuredTextFunctionLibrary, structuredTextProgramLibrary, structuredTextBlockLibrary, structuredTextLineOffset } from "./st-function-library.js";
import { runStandardsChecks } from "./standards.js";
import { appendResourceAudit, checkResourceLink, isApprovedExternalUrl, readResourceAudit, readResourceRegistry, removeResource, resources, saveResource } from "./resources.js";
import { evaluateAlarms, createAlarm, setAlarmState, saveRecipe, applyRecipe, captureRecipeInputs, recipeInputChanges, normalizeAlarmHistoryLimit, retainAlarmEvents } from "./hmi.js";
import { stepProcesses, defaultProcessModel } from "./process.js";
import { brand, brandPresentation } from "./brand.js";
import { resolveTheme } from "./theme.js";
import { separateElectricalComponentOverlaps, simulateElectricalDiagram, validateElectricalDiagram } from "./electrical.js";
import { countProjectMatches } from "./project-search.js";
import { searchExamples } from "./example-search.js";
import { renderProcessTwin } from "./process-view.js";
import { applyAnalogFaults, applyInputFaults, applyOutputFaults } from "./faults.js";
import { createIoScheduleCsv, createIoSchedulePrintHtml, createExampleTestReportCsv, createTrendHistoryCsv, createWiringReferenceHtml, createHardwareBomCsv, createHardwareBomPrintHtml, createScenarioTestReportCsv, createScenarioTestReportHtml, createPanelLayoutReferenceHtml } from "./reports.js";
import { openSerialExchange } from "./hardware-serial-protocol.js";
import { validateHardwareItem } from "./hardware.js";
import { hmiPointerPosition, createSinglePointerGesture } from "./hmi-layout.js";
import { hmiScreenCopy } from "./hmi-copy.js";
import { validateScenario, runScenario } from "./scenarios.js";
import { appendTrendSample, trendSampleHeights, trimTrendHistory } from "./hmi-history.js";
import { isHistoricalBreakpoint, shiftHistoricalBreakpoints, traceSectionValues } from "./trace-utils.js";
import { sortProjectsByRecent } from "./project-list.js";
import { recordOperationsScan, calculateOperations, createOperationsReportCsv } from "./operations.js";
import { resolveProjectLanguage } from "./project-language.js";
import { supabaseClient, supabaseStatus, scopedSupabaseClient, ownedAuthStorage, verifyCapturedSupabaseUser } from "./supabase-client.js";
import { createAccountService } from "./account.js";
import {sessionDenialPrefix,activeSessionKey,sdkSessionEpoch} from "./verified-session.js";
import { ensureHmiScreens, addHmiScreen, selectHmiScreen, renameHmiScreen, deleteActiveHmiScreen } from "./hmi-screens.js";

let examplesPromise;
const loadExamples = () => examplesPromise ||= import("./examples.js").then((module) => module.examples);
import { contactSelectionKey, updateContactSelection, removeSelectedContacts, moveContact } from "./ld-selection.js";
import { fbdBlockPosition, moveFbdBlocks, fbdCanvasSize, fbdVisibleBlockIndices, fbdZoomToFit, copyFbdBlocks, pasteFbdBlocks, assignFbdCopyTags, removeFbdBlocks, FBD_GRID } from "./fbd-layout.js";
import { validateFbdBlocks, connectFbdPorts, requiredFbdInputs } from "./fbd-validation.js";
import { convertLadderToFbd } from "./logic-conversion.js";
import { formatLocaleDateTime, formatLocaleNumber, formatLocaleTime } from "./formatting.js";
import { bindMenuDismissal } from "./menu-dismissal.js";
import { renderHelpMarkdown } from "./help-markdown.js";

import { ui, eventLogUi } from "./locale-ui.js";
import { buildLocalizationReport, supportedLocales } from "./localization.js";
import { compareSnapshotLogic } from "./snapshot-comparison.js";
import { applicationMenuLabels, createApplicationMenuEntries } from "./app-menus.js";
import { calculateRungWindow } from "./ladder-virtualization.js";
import { createPlcopenXml, parsePlcopenXml } from "./plcopen.js";
import { assertProjectFileSize, normalizeImportedProject } from "./project-import.js";
import { adigunAiLabels, answerAdigunQuestion } from "./adigun-ai.js";
import { createFloatingWindow } from "./floating-window.js";
import { adigunAiRemoteErrorLabel, adigunAiRemoteLabels, askAdigunHostedAI } from "./adigun-ai-remote.js";
import { adigunBotCanSave, planAdigunBotBuild, planAdigunBotCopilotFix } from "./adigun-bot-builder.js";
import { adigunBotLadderSketch, verifyAdigunBotDraft } from "./adigun-bot-verifier.js";
import { createAdigunBotCanvasPreview, resolveAdigunBotCanvasPreview } from "./adigun-bot-preview.js";
import { executeAdigunBotTools } from "./adigun-bot-tools.js";
import { analyzeAdigunCopilot, adigunCopilotLabels, nextAdigunCopilotSuggestion, dismissAdigunCopilotSuggestion } from "./adigun-bot-copilot.js";
import { createProtocolMemory, simulateModbusTcp } from "./protocol-sim.js";
import { electricalSignalDisplay, renderElectricalWorkspace } from "./electrical-ui.js";
import { allocateIoAddresses, ioHardwareProfiles, validateIoAllocation } from "./io-allocator.js";
const $ = (s) => document.querySelector(s);
const workspaceScope=createAccountProjectScope();
const scopedStore=()=>{const workspaceCurrent=workspaceScope.capture(),privateCurrent=workspaceScope.owner==="guest"?()=>true:accountService.captureVerifiedSession();return selectProjectStoreWorkspace({namespace:workspaceScope.recentDatabase,isCurrent:()=>workspaceCurrent()&&privateCurrent()});};
scopedStore();
let identityRevision=0;

const tour = {
  en: { title:"Quick tour", steps:[["Welcome to your PLC workspace", "Build and inspect control logic on the ladder canvas."], ["The toolbox", "Open Components to add supported generic device models, or choose Examples to explore 1,000 simulation-checked learning projects."], ["Wire it up", "In Components, choose Connect terminals, then select two terminals. Run the model to see energized paths update."], ["Meet Adigun BOT", "Ask Adigun BOT about PLC concepts or supported project prompts. Review any generated draft before importing it."], ["Run a scan", "Select Run for continuous scans or Step for one scan. Watch active logic and modeled devices respond in the simulation HUD."], ["Explore hardware models", "Configure generic component models in the electrical workspace. This build does not connect to physical hardware."]], previous:"Back", next:"Next", finish:"Finish", start:"Start quick tour", continue:"Continue", welcome:"Design PLC logic, explore 1,000 learning projects, and test supported device models in the built-in simulator." },
  de: { title:"Kurze Einführung", steps:[["Willkommen im SPS-Arbeitsbereich", "Erstelle und prüfe Steuerungslogik im Ladder-Arbeitsbereich."], ["Der Werkzeugkasten", "Öffne Components für unterstützte generische Gerätemodelle oder Examples für 1.000 simulationsgeprüfte Lernprojekte."], ["Verdrahten", "Wähle unter Components Connect terminals und danach zwei Anschlüsse. Beim Simulieren werden aktive Pfade angezeigt."], ["Adigun BOT kennenlernen", "Frage Adigun BOT zu SPS-Grundlagen oder unterstützten Projektideen. Prüfe einen erstellten Entwurf vor dem Import."], ["Einen Scan starten", "Run startet fortlaufende Scans, Step führt einen Scan aus. Beobachte aktive Logik und Gerätemodelle im HUD."], ["Hardwaremodelle erkunden", "Konfiguriere generische Modelle im elektrischen Arbeitsbereich. Diese Version verbindet sich nicht mit physischer Hardware."]], previous:"Zurück", next:"Weiter", finish:"Fertig", start:"Kurze Einführung starten", continue:"Weiter", welcome:"Entwirf SPS-Logik, erkunde 1.000 Lernprojekte und teste unterstützte Gerätemodelle in der integrierten Simulation." },
  yo: { title:"Ìrìnàjò kúkúrú", steps:[["Káàbọ̀ sí ibi iṣẹ́ PLC rẹ", "Kọ́ àti ṣàyẹ̀wò ọgbọ́n ìṣàkóso lórí àgbègbè ladder."], ["Àpótí irinṣẹ́", "Ṣí Components láti fi àwòṣe ẹ̀rọ gbogbogbò tó wà sílẹ̀ kún un, tàbí Examples láti ṣàyẹ̀wò iṣẹ́ ẹ̀kọ́ 1,000 tí a dán wò ní ìṣàfarawé."], ["So àwọn waya pọ̀", "Nínú Components, yan Connect terminals, lẹ́yìn náà yan terminal méjì. Ṣe ìṣàfarawé láti rí ọ̀nà tó ń ṣiṣẹ́."], ["Pàdé Adigun BOT", "Béèrè lọ́wọ́ Adigun BOT nípa PLC tàbí àwọn ìbéèrè iṣẹ́ tó ṣe àtìlẹ́yìn. Ṣàyẹ̀wò àkọ́kọ́ iṣẹ́ kí o tó kó wọlé."], ["Ṣe scan", "Run ń ṣe scan léraléra; Step ṣe scan kan. Wo ọgbọ́n tó ń ṣiṣẹ́ àti àwòṣe ẹ̀rọ nínú HUD ìṣàfarawé."], ["Ṣàyẹ̀wò àwòṣe hardware", "Ṣètò àwòṣe ẹ̀rọ gbogbogbò nínú ibi iṣẹ́ iná. Ẹ̀dà yìí kò sopọ̀ mọ́ hardware gidi."]], previous:"Padà", next:"Tẹ̀síwájú", finish:"Parí", start:"Bẹ̀rẹ̀ ìrìnàjò", continue:"Tẹ̀síwájú", welcome:"Ṣe àwòrán ọgbọ́n PLC, ṣàyẹ̀wò iṣẹ́ ẹ̀kọ́ 1,000, kí o sì dán àwòṣe ẹ̀rọ tó wà lẹ́yìn rẹ̀ wò." },
  pcm: { title:"Quick tour", steps:[["Welcome to your PLC workspace", "Build and check control logic for the ladder canvas."], ["The toolbox", "Open Components to add supported generic device models, or choose Examples to explore 1,000 simulation-checked learning projects."], ["Connect the wires", "For Components, choose Connect terminals, then select two terminals. Run the model to see active paths."], ["Meet Adigun BOT", "Ask Adigun BOT about PLC learning or supported project prompts. Check any draft before you import am."], ["Run a scan", "Choose Run for continuous scans or Step for one scan. Watch active logic and device models in the simulation HUD."], ["Explore hardware models", "Set up generic component models in the electrical workspace. This build no connect to physical hardware."]], previous:"Go back", next:"Next", finish:"Finish", start:"Start quick tour", continue:"Continue", welcome:"Design PLC logic, explore 1,000 learning projects, and test supported device models in the built-in simulator." },
};
const savedLanguage = localStorage.getItem("adigun-language");
let language = supportedLocales.includes(savedLanguage) ? savedLanguage : "en";
let adigunAiMessages = [], adigunBotDraft = null, adigunBotRecognition = null, adigunBotWindow;
let adigunAiRequest = null;
let liveCopilotEnabled = localStorage.getItem("adigun-live-copilot") !== "off", copilotTypingUntil = 0, copilotPointerActive = false, copilotGoal = "", copilotGoalPending = false, copilotDebounce = 0, copilotTick = 0, copilotActiveState = {active:null,lastShownAt:0,dismissed:new Set()}, copilotFirstSeen = new Map();
let adigunBotCanvasPreview = null;
let protocolMemory = createProtocolMemory();
let protocolTraffic = [];
let workspaceView = localStorage.getItem("adigun-workspace-view") || "logic";
let panelLayout = (() => { try { return { left:true, right:true, ...JSON.parse(localStorage.getItem("adigun-panel-layout") || "{}") }; } catch { return { left:true, right:true }; } })();
const preferences = (() => { try { return { autosave:true, speed:"normal", contrast:false, dyslexia:false, snap:true, trendRetention:60, theme:"system", ...JSON.parse(localStorage.getItem("adigun-preferences") || "{}") }; } catch { return { autosave:true, speed:"normal", contrast:false, dyslexia:false, snap:true, trendRetention:60, theme:"system" }; } })();
let project;
let lastSaveDestination="recovery";
let hasUnsavedChanges = false;
let sim = { outputs: {}, timers: {}, energized: {}, values: {} };
let soundEnabled = false, soundContext = null, motorHumOscillator = null, motorHumGain = null, narratorEntries = [], priorNarratorOutputs = {}, priorNarratorInputs = {}, priorFaultSignature = "", priorElectricalFaultSignature = "";
let runTimer = null, scans = 0, zoom = 100, selection = null, selectedHmiWidgetId = null, selectedContacts = new Set(), history = [], future = [], grid = true, copiedRung = null, copiedFbdBlocks = null, panSpaceHeld = false, canvasPan = null, viewProjectId = null;
let traceFrames = [], traceRecording = false, traceReplay = false, traceCursor = 0, traceInitial = null, traceInitialFaults = [], traceProjectKey = "", traceMismatches = [], traceBreakpoints = new Set();
let simulationFaults = [], contactPointerDrag = null, suppressContactClick = false, sessionOperations = { elapsedMs:0, outputRuntimeMs:{} };
const accountService = createAccountService(supabaseClient,{scopedClient:scopedSupabaseClient,authStorage:ownedAuthStorage,verifyCapturedUser:verifyCapturedSupabaseUser});
let foregroundGeneration=0,pausedVerifiedEpoch=null,pausedVerifiedWorkspace=null,resumeVerification=false;
const accountProfileDrafts=new Map();
const productAccountEnabled = globalThis.ADIGUN_RUNTIME_CONFIG?.productAccount === true;
// OTP form selection does not change established cached/offline session access.
const productAccountFormEnabled = productAccountEnabled || globalThis.ADIGUN_RUNTIME_CONFIG?.productAccountForm === true;
let productAccountCodePending = false, productAccountRecovery = false, nativeAuthTransition=false, guestImportConsent=null, suppressedAccountClose=false;
let productAccountEmail = "";
let accountUser = null, accountAccess = "checking", guestTimer = null, guestDeadline = 0, guestDraftStorageKey = null, accountAvatarRequestId = 0, accountGuestSignInMode = false;
const guestUpgradeStorageKey = "adigunsps-guest-upgrade-email";
function guestUpgradeEmail() { try { return localStorage.getItem(guestUpgradeStorageKey) || ""; } catch { return ""; } }
function setGuestUpgradeEmail(email) { try { localStorage.setItem(guestUpgradeStorageKey, email); } catch {} }
function clearGuestUpgradeEmail() { try { localStorage.removeItem(guestUpgradeStorageKey); } catch {} }
const guestSessionCopy = {
  en:{remaining:"Guest access · {time} left",expired:"Your 4-minute guest session has ended. Sign in or create an account to continue editing. Your temporary work is kept in this tab." ,temporary:"Temporary guest work saved in this tab."},
  de:{remaining:"Gastzugang · noch {time}",expired:"Deine vierminütige Gastsitzung ist beendet. Melde dich an oder erstelle ein Konto, um weiterzubearbeiten. Deine Arbeit bleibt vorübergehend in diesem Tab.",temporary:"Temporärer Gastentwurf in diesem Tab gespeichert."},
  yo:{remaining:"Àǹfààní àlejò · {time} ló kù",expired:"Àkókò àlejò ìṣẹ́jú mẹ́rin ti parí. Wọlé tàbí ṣẹ̀dá àkọọ́lẹ̀ láti tẹ̀síwájú. Iṣẹ́ rẹ ṣì wà fún ìgbà díẹ̀ nínú taabu yìí.",temporary:"A ti fi iṣẹ́ àlejò pamọ́ fún ìgbà díẹ̀ nínú taabu yìí."},
  pcm:{remaining:"Guest access · {time} remain",expired:"Your 4-minute guest session don end. Sign in or create account to continue editing. Your temporary work dey inside this tab.",temporary:"Temporary guest work don save for this tab."},
};
const forcedInputs = {};
const ladderRungHeights = new Map();
const fbdBlockHeights = new Map();
let ladderVirtualFrame = 0, ladderVirtualEventsBound = false, ladderPrinting = false;
let fbdVirtualFrame = 0, fbdVirtualEventsBound = false;
const breakpoints = new Set();
let lastScanMs = 0, compiledST = null, compiledSTSignature = "", stCompilerWorker = null, stCompileSequence = 0;
const pendingSTCompiles = new Map();
const eventLog = [];
const hmiHistory = {};
const t = (key) => ui[language]?.[key] || ui.en[key] || key;

function toast(message) { const node = $("#toast"); node.textContent = message; node.classList.add("show"); clearTimeout(toast.timer); toast.timer = setTimeout(() => node.classList.remove("show"), 1900); }
function setUnsavedChanges(value) {hasUnsavedChanges=Boolean(value);const status=$("#saveState");if(!status)return;const labels={en:{recovery:"Recovery draft",browser:"Saved in this browser",cloud:"Saved in my cloud",file:"Native file saved",unsaved:"Unsaved changes"},de:{recovery:"Wiederherstellungsentwurf",browser:"In diesem Browser gespeichert",cloud:"In meiner Cloud gespeichert",file:"Native Datei gespeichert",unsaved:"Ungespeicherte Änderungen"},yo:{recovery:"Àkọ́pamọ́ ìgbàpadà",browser:"A fi pamọ́ nínú aṣàwákiri yìí",cloud:"A fi pamọ́ sínú awọsánmà mi",file:"A fi fáìlì gidi pamọ́",unsaved:"Àyípadà tí a kò fi pamọ́"},pcm:{recovery:"Recovery draft",browser:"Saved inside this browser",cloud:"Saved for my cloud",file:"Native file don save",unsaved:"Changes never save"}}[language];status.textContent=labels[hasUnsavedChanges?"unsaved":lastSaveDestination]||labels.recovery;}

window.addEventListener("beforeunload", (event) => { if (!hasUnsavedChanges) return; event.preventDefault(); event.returnValue = ""; });
function logEvent(type, message, detail = {}) { eventLog.unshift({ time:new Date().toISOString(), scan:scans, type, message, ...detail }); if (eventLog.length > 500) eventLog.length = 500; }
function projectRungs(p) { return p.rungs.map((r) => ({ ...r, branches: r.branches?.length ? r.branches : [r.contacts || []] })); }
function serializeProject() { const { __adigunGuestExpiresAt, ...savedProject } = project; return { ...savedProject, rungs: projectRungs(project) }; }
function reportLanguage() { return resolveProjectLanguage(project, language); }
function stCompileSignature(source, tags) { return JSON.stringify([source, tags]); }
function getSTCompilerWorker() {
  if (stCompilerWorker) return stCompilerWorker;
  try {
    const worker = new Worker(new URL("./st-compiler-worker.js", import.meta.url), { type:"module" });
    worker.onmessage = ({ data }) => { const pending = pendingSTCompiles.get(data.id); if (!pending) return; clearTimeout(pending.timeout); pendingSTCompiles.delete(data.id); pending.resolve(data.result); };
    worker.onerror = () => { for (const [id, pending] of pendingSTCompiles) { clearTimeout(pending.timeout); pendingSTCompiles.delete(id); pending.resolve(compileStructuredText(pending.source, pending.tags)); } worker.terminate(); stCompilerWorker = null; };
    stCompilerWorker = worker;
  } catch { stCompilerWorker = null; }
  return stCompilerWorker;
}
function compileSTSource(source, tags) {
  const worker = getSTCompilerWorker(); if (!worker) return Promise.resolve(compileStructuredText(source, tags));
  const id = ++stCompileSequence;
  return new Promise((resolve) => {
    const timeout = setTimeout(() => { const pending = pendingSTCompiles.get(id); if (!pending) return; pendingSTCompiles.delete(id); resolve(compileStructuredText(source, tags)); }, 10000);
    pendingSTCompiles.set(id, { source, tags, resolve, timeout });
    try { worker.postMessage({ id, source, tags }); } catch { clearTimeout(timeout); pendingSTCompiles.delete(id); resolve(compileStructuredText(source, tags)); }
  });
}
function pushHistory() { history.push(structuredClone(project)); if (history.length > 60) history.shift(); future = []; }
async function persist(show = false, force = false, options = {}) {
  const isCurrent=workspaceScope.capture();
  if (adigunBotCanvasPreview) return false;
  if (!project) return false;
  if (options.markDirty !== false) setUnsavedChanges(true);
  if (!preferences.autosave && !force) { setUnsavedChanges(hasUnsavedChanges); return false; }
  project.updatedAt = Date.now(); $("#saveState").textContent = t("saving");
  try {
    const storedProject = serializeProject();
    if (accountAccess === "guest") {
      if (!guestDraftStorageKey) throw new Error("Guest session storage is unavailable.");
      sessionStorage.setItem(guestDraftStorageKey, JSON.stringify(storedProject));
      if (options.markSaved) setUnsavedChanges(false); else $("#saveState").textContent = guestSessionCopy[language]?.temporary || guestSessionCopy.en.temporary;
      if (show) toast(guestSessionCopy[language]?.temporary || guestSessionCopy.en.temporary);
      return true;
    }
    await store.save(storedProject);
    if(!isCurrent())return false;
    if (options.markSaved) setUnsavedChanges(false); else setUnsavedChanges(true);
    if (show) toast($("#saveState").textContent);
    return true;
  } catch { if(!isCurrent())return false; $("#saveState").textContent = "Storage unavailable"; toast("Project storage unavailable"); return false; }
}
function inferTags() {
  const roles = new Map((project.tags || []).map((tag) => [tag.name, tag.role]));
  const inputs = new Set((project.io?.inputs || []).filter((name) => roles.get(name) !== "internal" && roles.get(name) !== "output"));
  const outputs = new Set(project.io?.outputs || []), signals = new Set(inputs);
  project.rungs.forEach((r) => { (r.branches || [r.contacts || []]).flat().forEach((c) => { if (roles.get(c.tag) !== "output") signals.add(c.tag); }); if (r.coil) outputs.add(r.coil); });
  for (const [name, role] of roles) { if (role === "input") inputs.add(name); if (role === "output") outputs.add(name); if (role !== "output") signals.add(name); }
  outputs.forEach((name) => signals.delete(name)); inputs.forEach((name) => signals.add(name));
  return { inputs: [...inputs], outputs: [...outputs], signals: [...signals] };
}
function analogInputNames() { const inputs = new Set(inferTags().inputs); return (project.tags || []).filter((tag) => tag.type !== "BOOL" && inputs.has(tag.name)).map((tag) => tag.name); }
function numericInputValue(name) { return Number(sim.numericInputValues?.[name] ?? project.initialState?.[name] ?? 0); }
function setNumericInputValue(name, value) { (sim.numericInputValues ||= {})[name] = value; }
function readNumericInputs(names = analogInputNames()) { return Object.fromEntries(names.map((name) => [name, numericInputValue(name)])); }
function recipeCurrentInputs() { return { ...sim.values, ...readNumericInputs() }; }
function rungPaths(rung) { return rung.branches?.length ? rung.branches : [rung.contacts || []]; }
function commitContactMove(source, target) {
  const result = moveContact(project.rungs, source, target);
  if (!result.moved) return false;
  pushHistory(); project.rungs = result.rungs; selectedContacts.clear(); selection = { ...result.destination, kind:"contact" }; render(); persist();
  return true;
}
function keyboardContactTarget(location, key) {
  const paths = rungPaths(project.rungs[location.rung]), path = paths[location.branch];
  if (key === "ArrowLeft" && location.contact > 0) return { ...location, contact:location.contact - 1 };
  if (key === "ArrowRight" && location.contact < path.length - 1) return { ...location, contact:location.contact + 2 < path.length ? location.contact + 2 : null };
  const direction = key === "ArrowUp" ? -1 : key === "ArrowDown" ? 1 : 0;
  if (!direction) return null;
  let rung = location.rung, branch = location.branch + direction;
  if (branch < 0 || branch >= paths.length) { rung += direction; if (!project.rungs[rung]) return null; const nextPaths = rungPaths(project.rungs[rung]); branch = direction < 0 ? nextPaths.length - 1 : 0; }
  const targetPath = rungPaths(project.rungs[rung])[branch];
  return targetPath?.length ? { rung, branch, contact:Math.min(location.contact, targetPath.length - 1) } : null;
}
function focusSelectedContact() { const target = selection; if (!target || target.kind !== "contact") return; requestAnimationFrame(() => $("#ladderCanvas").querySelector(ladderInstructionSelector(target))?.focus()); }
function setupContactPointerDrag(canvas) {
  if (canvas.dataset.pointerDragSetup) return; canvas.dataset.pointerDragSetup = "true";
  const clearTargets = () => canvas.querySelectorAll(".drop-target,.is-dragging").forEach((node) => node.classList.remove("drop-target","is-dragging"));
  canvas.addEventListener("pointerdown", (event) => {
    const tile = event.target.closest(".contact"); if (!tile || event.button !== 0) return;
    contactPointerDrag = { pointerId:event.pointerId, source:{ rung:Number(tile.dataset.rung), branch:Number(tile.dataset.branch), contact:Number(tile.dataset.contact) }, startX:event.clientX, startY:event.clientY, active:false, tile };
    tile.setPointerCapture?.(event.pointerId);
  });
  window.addEventListener("pointermove", (event) => {
    if (!contactPointerDrag || event.pointerId !== contactPointerDrag.pointerId) return;
    if (!contactPointerDrag.active && Math.hypot(event.clientX - contactPointerDrag.startX, event.clientY - contactPointerDrag.startY) < 8) return;
    contactPointerDrag.active = true; event.preventDefault(); clearTargets(); contactPointerDrag.tile.classList.add("is-dragging");
    const hit = document.elementFromPoint(event.clientX, event.clientY), target = hit?.closest(".contact,.logic-branch"); if (target && canvas.contains(target)) target.classList.add("drop-target");
  }, { passive:false });
  window.addEventListener("pointerup", (event) => {
    if (!contactPointerDrag || event.pointerId !== contactPointerDrag.pointerId) return;
    const drag = contactPointerDrag; contactPointerDrag = null; clearTargets();
    if (!drag.active) return;
    suppressContactClick = true; setTimeout(() => { suppressContactClick = false; }, 0);
    const hit = document.elementFromPoint(event.clientX, event.clientY), contact = hit?.closest(".contact"), row = hit?.closest(".logic-branch"), target = contact ? { rung:Number(contact.dataset.rung), branch:Number(contact.dataset.branch), contact:Number(contact.dataset.contact) } : row ? { rung:Number(row.dataset.rung), branch:Number(row.dataset.branch), contact:null } : null;
    if (target && canvas.contains(hit)) commitContactMove(drag.source, target);
  });
  window.addEventListener("pointercancel", (event) => { if (contactPointerDrag?.pointerId === event.pointerId) { contactPointerDrag = null; clearTargets(); } });
}
const contextCopy = {
  en:{ menu:"Ladder editor actions", fbdMenu:"Function block editor actions", editContact:"Edit contact", deleteContacts:"Delete selected contacts", editCoil:"Edit coil", addContact:"Add contact", addBranch:"Add parallel branch", addTimer:"Add timer", addCounter:"Add counter", duplicateRung:"Duplicate rung", deleteRung:"Delete rung", copyBlocks:"Copy selected blocks", cutBlocks:"Cut selected blocks", duplicateBlocks:"Duplicate selected blocks", deleteBlocks:"Delete selected blocks" },
  de:{ menu:"Aktionen im KOP-Editor", fbdMenu:"Aktionen im Funktionsplan-Editor", editContact:"Kontakt bearbeiten", deleteContacts:"Ausgewählte Kontakte löschen", editCoil:"Spule bearbeiten", addContact:"Kontakt hinzufügen", addBranch:"Parallelen Zweig hinzufügen", addTimer:"Zeitglied hinzufügen", addCounter:"Zähler hinzufügen", duplicateRung:"Netzwerk duplizieren", deleteRung:"Netzwerk löschen", copyBlocks:"Ausgewählte Bausteine kopieren", cutBlocks:"Ausgewählte Bausteine ausschneiden", duplicateBlocks:"Ausgewählte Bausteine duplizieren", deleteBlocks:"Ausgewählte Bausteine löschen" },
  yo:{ menu:"Àwọn àṣẹ olóòtú ladder", fbdMenu:"Àwọn àṣẹ olóòtú block iṣẹ́", editContact:"Ṣàtúnṣe contact", deleteContacts:"Pa àwọn contact tí a yan rẹ́", editCoil:"Ṣàtúnṣe coil", addContact:"Fi contact kún un", addBranch:"Fi ẹ̀ka parallel kún un", addTimer:"Fi aago kún un", addCounter:"Fi kọ́ńtà kún un", duplicateRung:"Ṣe ẹ̀dà rung", deleteRung:"Pa rung rẹ́", copyBlocks:"Da àwọn block tí a yan kọ́", cutBlocks:"Ge àwọn block tí a yan kúrò", duplicateBlocks:"Ṣe ẹ̀dà àwọn block tí a yan", deleteBlocks:"Pa àwọn block tí a yan rẹ́" },
  pcm:{ menu:"Ladder editor actions", fbdMenu:"Function block editor actions", editContact:"Edit contact", deleteContacts:"Delete contacts wey you select", editCoil:"Edit coil", addContact:"Add contact", addBranch:"Add parallel branch", addTimer:"Add timer", addCounter:"Add counter", duplicateRung:"Copy rung", deleteRung:"Delete rung", copyBlocks:"Copy blocks wey you select", cutBlocks:"Cut blocks wey you select", duplicateBlocks:"Duplicate blocks wey you select", deleteBlocks:"Delete blocks wey you select" },
};
const fbdValidationCopy = {
  en:{valid:"Connections valid",review:"Review block",missing:"Input {tag} is undeclared or unconnected",numeric:"{tag} must be numeric",bool:"{tag} must be BOOL",duplicate:"Output {tag} has more than one producer",cycle:"Function block dependencies contain a cycle",count:"Input count does not match this function",output:"Output tag is missing or undeclared",outputType:"Output {tag} must be {expected}",countTag:"Counter value tag is missing or undeclared",countType:"Counter value tag must be numeric",preset:"Timer/counter preset must be positive",scale:"SCALE ranges are invalid",type:"Function block type is unsupported"},
  de:{valid:"Verbindungen gültig",review:"Baustein prüfen",missing:"Eingang {tag} ist nicht deklariert oder verbunden",numeric:"{tag} muss numerisch sein",bool:"{tag} muss BOOL sein",duplicate:"Ausgang {tag} wird mehrfach erzeugt",cycle:"Abhängigkeiten der Funktionsbausteine enthalten einen Zyklus",count:"Anzahl der Eingänge passt nicht zur Funktion",output:"Ausgangs-Tag fehlt oder ist nicht deklariert",outputType:"Ausgang {tag} muss {expected} sein",countTag:"Zählwert-Tag fehlt oder ist nicht deklariert",countType:"Zählwert-Tag muss numerisch sein",preset:"Zeit-/Zählvorgabe muss positiv sein",scale:"SCALE-Bereiche sind ungültig",type:"Funktionsbausteintyp wird nicht unterstützt"},
  yo:{valid:"Àwọn ìsopọ̀ dára",review:"Ṣàyẹ̀wò block yìí",missing:"A kò kéde input {tag} tàbí kò ní ìsopọ̀",numeric:"{tag} gbọ́dọ̀ jẹ́ nọ́ńbà",bool:"{tag} gbọ́dọ̀ jẹ́ BOOL",duplicate:"Block ju ọkan lọ ń ṣe output {tag}",cycle:"Ìgbẹ́kẹ̀lé àwọn function block ní cycle",count:"Iye input kò bá iṣẹ́ yìí mu",output:"Output tag kò sí tàbí a kò kéde rẹ̀",outputType:"Output {tag} gbọ́dọ̀ jẹ́ {expected}",countTag:"Counter tag kò sí tàbí a kò kéde rẹ̀",countType:"Counter tag gbọ́dọ̀ jẹ́ nọ́ńbà",preset:"Preset timer/counter gbọ́dọ̀ ju odo lọ",scale:"Àwọn range SCALE kò bófin mu",type:"A kò ṣe atilẹyin fún irú function block yìí"},
  pcm:{valid:"Connection dem okay",review:"Check this block",missing:"Input {tag} no dey declared or connected",numeric:"{tag} suppose be numeric",bool:"{tag} suppose be BOOL",duplicate:"More than one block dey produce output {tag}",cycle:"Function block connections get a cycle",count:"Input number no match this function",output:"Output tag no dey or no declare am",outputType:"Output {tag} suppose be {expected}",countTag:"Counter value tag no dey or no declare am",countType:"Counter value tag suppose be numeric",preset:"Timer/counter preset suppose pass zero",scale:"SCALE ranges no correct",type:"This function block type no dey supported"},
};
const fbdAccessibilityCopy = {
  en:{title:"Function block outline",block:"Block",inputs:"Inputs",output:"Output",wiringHelp:"Keyboard wiring: focus an output port and press Enter, then focus an input port and press Enter. Press Escape to cancel.",chooseInput:"Output selected. Choose an input port.",chooseOutput:"Choose an output port first.",connected:"Function block connection added.",typeError:"Connection rejected: incompatible BOOL and numeric types.",cycleError:"Connection rejected: it would create a dependency cycle.",cancelled:"Connection cancelled."},
  de:{title:"Funktionsplanübersicht",block:"Baustein",inputs:"Eingänge",output:"Ausgang",wiringHelp:"Tastaturverbindung: Ausgangsport fokussieren und Enter drücken, dann Eingangsport fokussieren und Enter drücken. Escape bricht ab.",chooseInput:"Ausgang gewählt. Eingangsport wählen.",chooseOutput:"Zuerst einen Ausgangsport wählen.",connected:"Funktionsbaustein verbunden.",typeError:"Verbindung abgelehnt: BOOL- und Zahlentypen sind inkompatibel.",cycleError:"Verbindung abgelehnt: Es entstünde ein Abhängigkeitszyklus.",cancelled:"Verbindung abgebrochen."},
  yo:{title:"Àkótán function block",block:"Block",inputs:"Àwọn input",output:"Output",wiringHelp:"Ìsopọ̀ pẹ̀lú keyboard: yan output port, tẹ Enter; lẹ́yìn náà yan input port, tẹ Enter. Tẹ Escape láti fagilé.",chooseInput:"A ti yan output. Yan input port.",chooseOutput:"Yan output port kọ́kọ́.",connected:"A ti so function block pọ̀.",typeError:"A kọ ìsopọ̀ náà: BOOL àti nọ́ńbà kò bá ara wọn mu.",cycleError:"A kọ ìsopọ̀ náà: yóò dá dependency cycle sílẹ̀.",cancelled:"A fagilé ìsopọ̀ náà."},
  pcm:{title:"Function block outline",block:"Block",inputs:"Inputs",output:"Output",wiringHelp:"Keyboard wiring: select output port and press Enter, then select input port and press Enter. Press Escape to cancel.",chooseInput:"Output don select. Choose input port.",chooseOutput:"Choose output port first.",connected:"Function block connection don add.",typeError:"Connection no work: BOOL and numeric types no match.",cycleError:"Connection no work: e go create dependency cycle.",cancelled:"Connection don cancel."},
};
const sfcAccessibilityCopy = {
  en:{title:"Sequence chart outline",initial:"Initial step",step:"Step",transition:"Transition",condition:"Condition"},
  de:{title:"Ablaufkettenübersicht",initial:"Initialschritt",step:"Schritt",transition:"Transition",condition:"Bedingung"},
  yo:{title:"Àkótán sequence chart",initial:"Ìgbésẹ̀ àkọ́kọ́",step:"Ìgbésẹ̀",transition:"Ìyípadà",condition:"Ipò"},
  pcm:{title:"Sequence chart outline",initial:"First step",step:"Step",transition:"Transition",condition:"Condition"},
};
function fbdIssueText(issue) { const copy = fbdValidationCopy[language] || fbdValidationCopy.en, key = ({ "fbd-input-tag":"missing", "fbd-numeric-type":"numeric", "fbd-input-type":"bool", "fbd-dependency":"duplicate", "fbd-cycle":"cycle", "fbd-input-count":"count", "fbd-output":"output", "fbd-output-tag":"output", "fbd-output-type":"outputType", "fbd-count-tag":"countTag", "fbd-count-type":"countType", "fbd-preset":"preset", "fbd-scale-range":"scale", "fbd-type":"type" })[issue.code]; return (copy[key] || copy.review).replace("{tag}", issue.tag || "").replace("{expected}", issue.expected === "numeric" ? (language === "de" ? "numerisch" : "numeric") : issue.expected || ""); }
let fbdKeyboardWireStart = null;
function announceFbdWire(text) { const live = $("#fbdWireAnnouncement"); if (live) live.textContent = text; }
function cancelFbdKeyboardWire() { if (fbdKeyboardWireStart == null) return false; fbdKeyboardWireStart = null; $("#fbdBlocks")?.classList.remove("keyboard-wiring"); announceFbdWire((fbdAccessibilityCopy[language] || fbdAccessibilityCopy.en).cancelled); return true; }
function handleFbdPortKeydown(event) {
  if (event.key === "Escape") { if (cancelFbdKeyboardWire()) event.preventDefault(); return; }
  if (!(["Enter", " "].includes(event.key))) return;
  const output = event.currentTarget.hasAttribute("data-fbd-output-handle"), copy = fbdAccessibilityCopy[language] || fbdAccessibilityCopy.en;
  if (output) { event.preventDefault(); fbdKeyboardWireStart = { index:Number(event.currentTarget.dataset.fbdOutputHandle), count:event.currentTarget.dataset.fbdOutputKind === "cv" }; $("#fbdBlocks").classList.add("keyboard-wiring"); announceFbdWire(copy.chooseInput); return; }
  if (fbdKeyboardWireStart == null) { event.preventDefault(); announceFbdWire(copy.chooseOutput); return; }
  const start = fbdKeyboardWireStart, targetIndex = Number(event.currentTarget.dataset.fbdInputHandle), inputIndex = Number(event.currentTarget.dataset.fbdInputIndex), result = connectFbdPorts(project.fbdBlocks || [], start.index, targetIndex, inputIndex, start.count);
  event.preventDefault();
  if (!result.ok) { announceFbdWire(result.code === "cycle" ? copy.cycleError : copy.typeError); return; }
  pushHistory(); project.fbdBlocks = result.blocks; fbdKeyboardWireStart = null; $("#fbdBlocks").classList.remove("keyboard-wiring"); render(); persist();
  requestAnimationFrame(() => { const target = $("#fbdBlocks").querySelector(`[data-fbd-input-handle="${targetIndex}"][data-fbd-input-index="${inputIndex}"]`); target?.focus(); announceFbdWire(copy.connected); });
}
const edgeContactCopy = {
  en:{ rise:"Rising edge (one scan)", fall:"Falling edge (one scan)", rising:"Rising edge", falling:"Falling edge", riseMark:"P", fallMark:"N" },
  de:{ rise:"Positive Flanke (ein Zyklus)", fall:"Negative Flanke (ein Zyklus)", rising:"Positive Flanke", falling:"Negative Flanke", riseMark:"P", fallMark:"N" },
  yo:{ rise:"Ìlọ sókè (scan kan)", fall:"Ìṣubú (scan kan)", rising:"Ìlọ sókè", falling:"Ìṣubú", riseMark:"P", fallMark:"N" },
  pcm:{ rise:"Rising edge (one scan)", fall:"Falling edge (one scan)", rising:"Rising edge", falling:"Falling edge", riseMark:"P", fallMark:"N" },
};
const operationsCopy = {
  en:{ button:"⌁ Operations", title:"Operations estimates", note:"Session-only simulated runtime. Energy and cost are estimates from the loads and tariff you enter; cost uses the same currency unit as your tariff. This is not metering or a maintenance/safety assessment.", tariff:"Your tariff per kWh", threshold:"Optional duty-cycle review threshold (%)", starts:"Simulated starts", startsThreshold:"Optional start review threshold per session", dutyAlert:"Duty threshold exceeded", startsAlert:"Start threshold exceeded", invalidStarts:"Enter a non-negative whole number of starts.", output:"Output", load:"Entered load (kW)", average:"Estimated average power (kW)", runtime:"Session runtime (h)", duty:"Duty cycle (%)", energy:"Estimated energy (kWh)", cost:"Estimated cost", advisory:"Review threshold exceeded", elapsed:"Simulated time (h)", save:"Save assumptions", refresh:"Refresh metrics", export:"Export CSV", none:"No output tags are configured.", invalid:"Enter non-negative numeric values; duty threshold must be at most 100.", unentered:"Enter a value to calculate" },
  de:{ button:"⌁ Betrieb", title:"Betriebsschätzungen", note:"Simulierte Laufzeit nur für diese Sitzung. Energie und Kosten sind Schätzungen aus Ihren Eingaben; die Kosten verwenden dieselbe Währungseinheit wie Ihr Tarif. Keine Messung und keine Wartungs- oder Sicherheitsbewertung.", tariff:"Ihr Tarif je kWh", threshold:"Optionaler Prüfschwellenwert für Tastgrad (%)", starts:"Simulierte Starts", startsThreshold:"Optionale Start-Schwelle je Sitzung", dutyAlert:"Tastgrad-Schwelle überschritten", startsAlert:"Start-Schwelle überschritten", invalidStarts:"Eine nichtnegative ganze Anzahl von Starts eingeben.", output:"Ausgang", load:"Eingegebene Last (kW)", average:"Geschätzte mittlere Leistung (kW)", runtime:"Laufzeit dieser Sitzung (h)", duty:"Tastgrad (%)", energy:"Geschätzte Energie (kWh)", cost:"Geschätzte Kosten", advisory:"Prüfschwelle überschritten", elapsed:"Simulierte Zeit (h)", save:"Eingaben speichern", refresh:"Werte aktualisieren", export:"CSV exportieren", none:"Keine Ausgangs-Tags konfiguriert.", invalid:"Werte müssen nichtnegative Zahlen sein; der Tastgrad-Schwellenwert darf höchstens 100 betragen.", unentered:"Wert eingeben, um zu berechnen" },
  yo:{ button:"⌁ Iṣẹ́ ẹ̀rọ", title:"Ìṣírò iṣẹ́ ẹ̀rọ", note:"Àkókò iṣẹ́ ìṣàfarawé fún ìgbà yìí nìkan. Ìṣírò agbára àti owó dá lórí iye tí ìwọ tẹ̀ sí i; owó náà lo ẹyọ owó kan náà bí owó kWh rẹ. Kì í ṣe ìwọ̀n gidi tàbí àyẹ̀wò ààbò/ìtọ́jú.", tariff:"Owó rẹ fún kWh", threshold:"Ààlà ìṣàyẹ̀wò duty cycle (àṣàyàn, %)", starts:"Ìgbà tí ó bẹ̀rẹ̀", startsThreshold:"Ààlà ìgbà ìbẹ̀rẹ̀ nínú ìgbà yìí (àṣàyàn)", dutyAlert:"Ó kọjá ààlà ìpín àkókò iṣẹ́", startsAlert:"Ó kọjá ààlà ìgbà ìbẹ̀rẹ̀", invalidStarts:"Tẹ odindi nọ́ńbà tí kò kéré sí odo.", output:"Àbájáde", load:"Agbára tí o tẹ̀ sí i (kW)", average:"Agbára àárín tí a fojú díwọ̀n (kW)", runtime:"Àkókò iṣẹ́ ìgbà yìí (wákàtí)", duty:"Duty cycle (%)", energy:"Agbára tí a fojú díwọ̀n (kWh)", cost:"Owó tí a fojú díwọ̀n", advisory:"Ó kọjá ààlà ìṣàyẹ̀wò", elapsed:"Àkókò ìṣàfarawé (wákàtí)", save:"Fipamọ́ àwọn iye wọ̀nyí", refresh:"Tún ìṣírò ṣe", export:"Gbé CSV jáde", none:"Kò sí tag àbájáde tí a ṣètò.", invalid:"Lo nọ́ńbà tí kò kéré sí odo; duty threshold kò gbọ́dọ̀ ju 100 lọ.", unentered:"Tẹ iye kan láti ṣírò" },
  pcm:{ button:"⌁ Operations", title:"Operations estimate", note:"This session simulation runtime only. Energy and cost na estimate from load and tariff wey you enter, and cost dey use the same currency unit as the tariff. E no be meter or maintenance/safety check.", tariff:"Your tariff per kWh", threshold:"Optional duty-cycle review limit (%)", starts:"Simulated starts", startsThreshold:"Optional start review limit for this session", dutyAlert:"Duty limit don pass", startsAlert:"Start limit don pass", invalidStarts:"Enter whole number of starts wey no dey below zero.", output:"Output", load:"Load wey you enter (kW)", average:"Estimated average power (kW)", runtime:"Runtime this session (h)", duty:"Duty cycle (%)", energy:"Estimated energy (kWh)", cost:"Estimated cost", advisory:"E pass review limit", elapsed:"Simulated time (h)", save:"Save the inputs", refresh:"Refresh numbers", export:"Export CSV", none:"No output tags dey configured.", invalid:"Enter numbers wey no be below zero; duty limit no fit pass 100.", unentered:"Enter value to calculate" },
};
let contextMenuDismiss = null, contextMenuTrigger = null;
function revealContextMenu(menu, trigger, role) {
  contextMenuTrigger = trigger;
  if (trigger.matches("[data-app-menu]")) trigger.setAttribute("aria-expanded", "true");
  menu.setAttribute("role", role);
  menu.hidden = false;
}
function showContextMenu(event, entries, menuLabel = (contextCopy[language] || contextCopy.en).menu) {
  event.preventDefault(); const trigger = event.currentTarget; hideContextMenu(); const menu = $("#contextMenu"); menu.setAttribute("aria-label", menuLabel); menu.innerHTML = entries.map((entry, index) => `${entry.separator ? `<div class="menu-separator" role="separator"></div>` : `<button type="button" role="menuitem" tabindex="-1" class="${entry.danger ? "danger" : ""}" data-context-index="${index}">${escapeHtml(entry.label)}</button>`}`).join("");
  revealContextMenu(menu, trigger, "menu"); const width = menu.offsetWidth, height = menu.offsetHeight, anchor = event.currentTarget.matches?.("[data-app-menu]") ? event.currentTarget.getBoundingClientRect() : null, menuBar = anchor ? $(".app-menus").getBoundingClientRect() : null, left = anchor ? anchor.left : event.clientX, top = menuBar ? menuBar.bottom + 32 : event.clientY; menu.style.left = `${Math.max(8, Math.min(left, innerWidth - width - 8))}px`; menu.style.top = `${Math.max(8, Math.min(top, innerHeight - height - 8))}px`;
  contextMenuDismiss = bindMenuDismissal(event.currentTarget, menu, hideContextMenu);
  menu.querySelectorAll("[data-context-index]").forEach((button) => button.addEventListener("click", () => { const entry = entries[Number(button.dataset.contextIndex)]; hideContextMenu(); if (trigger.matches("[data-app-menu]")) trigger.focus({ preventScroll:true }); entry.action(); }));
  menu.onkeydown = (keyEvent) => {
    const { key } = keyEvent;
    if (key === "Escape" || key === "Tab") {
      if (key === "Escape") keyEvent.preventDefault();
      keyEvent.stopPropagation();
      hideContextMenu();
      // Restart native Tab navigation at the trigger, since the popup lives at the end of the document.
      trigger.focus({ preventScroll:true });
      return;
    }
    if (key === "ArrowDown" || key === "ArrowUp") {
      keyEvent.preventDefault();
      const buttons = [...menu.querySelectorAll("[role=menuitem]")], index = buttons.indexOf(document.activeElement);
      const offset = key === "ArrowDown" ? 1 : buttons.length - 1;
      buttons[(index + offset) % buttons.length]?.focus();
    }
  };
  requestAnimationFrame(() => {
    if (contextMenuTrigger === trigger && !menu.hidden && !menu.contains(document.activeElement)) {
      menu.querySelector("[role=menuitem]")?.focus();
    }
  });
}
function hideContextMenu() { if (contextMenuTrigger?.matches("[data-app-menu]")) contextMenuTrigger.setAttribute("aria-expanded", "false"); contextMenuTrigger = null; contextMenuDismiss?.(); contextMenuDismiss = null; const menu = $("#contextMenu"); menu.hidden = true; menu.onkeydown = null; menu.innerHTML = ""; menu.classList.remove("help-guide-menu"); menu.style.width = ""; menu.style.maxHeight = ""; }
let helpMarkdownPromise;
const helpDocuments = { topics:{file:"HELP.md",label:"Help topics"}, quickstart:{file:"QUICKSTART.md",label:"2-minute start"}, manual:{file:"user-guide.md",label:"Full manual"} };
const helpDocumentCache = new Map();
let helpDocumentGeneration = 0;
function loadHelpDocument(id) {
  if (!helpDocuments[id]) return Promise.reject(new Error("Unknown help document."));
  if (!helpDocumentCache.has(id)) helpDocumentCache.set(id,fetch(new URL(`../docs/${helpDocuments[id].file}`,import.meta.url)).then((response)=>{if(!response.ok)throw new Error(`Help document request failed (${response.status})`);return response.text();}).catch((error)=>{helpDocumentCache.delete(id);throw error;}));
  return helpDocumentCache.get(id);
}
function renderHelpDocument(menu,id,markdown) {
  const nav=Object.entries(helpDocuments).map(([key,document])=>`<button type="button" data-help-document="${key}"${key===id?' aria-current="page"':''}>${document.label}</button>`).join("");
  menu.innerHTML=`<section class="help-guide-content" role="region" aria-label="${helpDocuments[id].label}"><nav class="help-guide-doc-nav" aria-label="Help documents">${nav}</nav>${renderHelpMarkdown(markdown)}${id==="topics"?`<div class="help-guide-actions"><button type="button" data-help-action="safety">Safety and help</button><button type="button" data-help-action="resources">External resources</button></div>`:""}</section>`;
  menu.querySelectorAll("[data-help-document]").forEach((button)=>button.addEventListener("click",()=>{const next=button.dataset.helpDocument,generation=++helpDocumentGeneration;menu.innerHTML=`<div class="help-guide-loading" role="status">Loading ${helpDocuments[next].label}…</div>`;void loadHelpDocument(next).then((content)=>{if(menu.hidden||generation!==helpDocumentGeneration)return;renderHelpDocument(menu,next,content);menu.scrollTop=0;menu.querySelector(`[data-help-document="${next}"]`)?.focus();}).catch(()=>{if(!menu.hidden&&generation===helpDocumentGeneration)menu.innerHTML=`<div class="help-guide-loading" role="alert">${helpDocuments[next].label} could not be loaded. Check that the docs folder is available, then reload the page.</div>`;});}));
  menu.querySelectorAll('a[href^="#"]').forEach((link)=>link.addEventListener("click",(click)=>{click.preventDefault();menu.querySelector(link.getAttribute("href"))?.scrollIntoView({behavior:"smooth",block:"start"});}));
  menu.querySelectorAll("[data-help-action]").forEach((button)=>button.addEventListener("click",()=>{const next=button.dataset.helpAction;hideContextMenu();if(next==="safety")showHelp();else showResources();}));
}
function showHelpGuideMenu(event) {
  event.preventDefault(); hideContextMenu();
  const menu=$("#contextMenu"),trigger=event.currentTarget,keyboardOpened=event.detail===0,generation=++helpDocumentGeneration;
  menu.classList.add("help-guide-menu");menu.setAttribute("aria-label","AdigunSPs Help and guides");menu.innerHTML=`<div class="help-guide-loading" role="status">Loading Help topics…</div>`;revealContextMenu(menu, trigger, "region");
  const rect=trigger.getBoundingClientRect(),width=Math.min(760,innerWidth-16),top=Math.min(rect.bottom+4,innerHeight-120);
  menu.style.width=`${width}px`;menu.style.maxHeight=`${Math.max(120,innerHeight-top-8)}px`;menu.style.left=`${Math.max(8,Math.min(rect.left,innerWidth-width-8))}px`;menu.style.top=`${Math.max(8,top)}px`;
  contextMenuDismiss=bindMenuDismissal(trigger,menu,hideContextMenu);
  menu.onkeydown=(keyEvent)=>{if(keyEvent.key!=="Escape")return;keyEvent.preventDefault();keyEvent.stopPropagation();hideContextMenu();trigger.focus();};
  void loadHelpDocument("topics").then((markdown)=>{if(menu.hidden||generation!==helpDocumentGeneration)return;renderHelpDocument(menu,"topics",markdown);if(keyboardOpened&&document.activeElement===trigger)menu.querySelector("[data-help-document]")?.focus();}).catch(()=>{if(!menu.hidden&&generation===helpDocumentGeneration)menu.innerHTML=`<div class="help-guide-loading" role="alert">Help Guide could not be loaded. Check that the docs folder is available, then reload the page.</div>`;});
}
function rungLayoutInfo(rung, index) {
  const branches = rungPaths(rung), signature = JSON.stringify([rung.comment || "", branches.map((branch) => branch.length), Boolean(rung.timer), Boolean(rung.counter), Boolean(rung.scale)]), key = rung.id || `rung-${index}`;
  const cached = ladderRungHeights.get(key);
  const estimate = Math.max(126, 78 + 50 * Math.max(1, branches.length) + (rung.scale ? 36 : 0));
  return { key, signature, height:cached?.signature === signature ? cached.height : estimate };
}
function bindLadderVirtualization(wrap) {
  if (ladderVirtualEventsBound) return;
  ladderVirtualEventsBound = true;
  wrap.addEventListener("scroll", () => {
    if (project.rungs.length <= 80 || ladderPrinting || project.editorType && project.editorType !== "LD" || ladderVirtualFrame) return;
    ladderVirtualFrame = requestAnimationFrame(() => { ladderVirtualFrame = 0; renderLadder({ canvasOnly:true }); });
  }, { passive:true });
  window.addEventListener("beforeprint", () => { ladderPrinting = true; renderLadder(); });
  window.addEventListener("afterprint", () => { ladderPrinting = false; renderLadder(); });
}
function renderLadder({ canvasOnly = false } = {}) {
  const canvas = $("#ladderCanvas"), wrap = $("#canvasWrap"), mode = project.editorType || "LD"; wrap.classList.toggle("hidden", workspaceView === "hmi" || workspaceView === "electrical" || mode !== "LD"); setupContactPointerDrag(canvas); bindLadderVirtualization(wrap); canvas.style.transform = `scale(${zoom / 100})`;
  const active = document.activeElement;
  const activeRung = active?.closest("#ladderCanvas article[data-rung]")?.dataset.rung;
  const activeInstruction = activeRung !== undefined && active.matches(".contact, .coil") ?
    ladderInstructionSelector({ rung:activeRung, kind:active.matches(".coil") ? "coil" : "contact", branch:active.dataset.branch, contact:active.dataset.contact }) : null;
  const virtualized = project.rungs.length > 80 && !ladderPrinting && (project.editorType || "LD") === "LD", layout = project.rungs.map(rungLayoutInfo), scale = zoom / 100;
  const canvasTop = canvas.getBoundingClientRect().top - (wrap.getBoundingClientRect().top + wrap.clientTop) + wrap.scrollTop;
  const windowRange = virtualized ? calculateRungWindow(layout.map((item) => item.height), Math.max(0, wrap.scrollTop - canvasTop), wrap.clientHeight, scale, Number.parseFloat(getComputedStyle(canvas).rowGap) || 16) : { start:0, end:project.rungs.length, top:0, bottom:0, total:0 };
  canvas.setAttribute("aria-setsize", String(project.rungs.length));
  const visibleRungs = document.createDocumentFragment();
  const measurements = [];
  const addSpacer = (height, label) => { if (height <= 0) return; const spacer = document.createElement("div"); spacer.className = "rung-virtual-spacer"; spacer.setAttribute("aria-hidden", "true"); spacer.dataset.virtualSpace = label; spacer.style.height = `${height}px`; visibleRungs.append(spacer); };
  addSpacer(windowRange.top, "before");
  const multiSelectHint = ({ en:"Shift-click to add or remove from selection", de:"Umschalt-Klick fügt zur Auswahl hinzu oder entfernt", yo:"Tẹ Shift láti fi kún àṣàyàn tàbí yọ kúrò", pcm:"Hold Shift click to add or remove selection" })[language];
  const moveHint = ({ en:"Shift+Arrow keys move", de:"Umschalt+Pfeiltasten verschieben", yo:"Lo Shift àti ọfà láti gbé e", pcm:"Hold Shift with arrow keys to move" })[language];
  project.rungs.slice(windowRange.start, windowRange.end).forEach((rung, windowIndex) => {
    const rungIndex = windowRange.start + windowIndex, rungLayout = layout[rungIndex];
    const card = document.createElement("article"); card.className = `rung ${selection?.rung === rungIndex ? "selected" : ""}`; card.setAttribute("role", "listitem"); card.dataset.rung = rungIndex;
    if (rung.coil && sim.outputs[rung.coil]) card.classList.add("energized-rung");
    const counterText = ({ en:"CTU Counter", de:"CTU-Zähler", yo:"CTU Kọ́ńtà", pcm:"CTU Counter" })[language];
    card.innerHTML = `<div class="rung-head"><span class="rung-num">NETWORK ${String(rungIndex + 1).padStart(2, "0")}</span><span class="rung-label">${escapeHtml(rung.label || "")}</span><input class="rung-comment" aria-label="Rung comment" value="${escapeAttr(rung.comment || `Rung ${rungIndex + 1}`)}"><span>— LAD</span></div><div class="rail"></div><div class="rung-wire"></div><div class="rung-logic"></div><div class="rung-tools"><button data-rung-action="add" title="Add series contact">＋</button><button data-rung-action="branch" title="Add parallel branch">Y</button><button data-rung-action="remove-branch" title="Remove selected branch">−Y</button><button data-rung-action="timer" title="Add TON timer">T</button><button data-rung-action="counter" title="${counterText}">C</button><button data-rung-action="res" title="Add counter reset (RES)" aria-label="Add counter reset (RES)">R</button><button data-rung-action="delete" title="Delete rung">×</button></div>`;
    const breakpointButton = document.createElement("button"); breakpointButton.dataset.rungAction = "breakpoint"; breakpointButton.title = "Toggle LD breakpoint"; breakpointButton.textContent = breakpoints.has(rung.id) ? "●" : "○"; breakpointButton.classList.toggle("active", breakpoints.has(rung.id)); card.querySelector(".rung-tools").prepend(breakpointButton);
    const logic = card.querySelector(".rung-logic"), paths = rungPaths(rung);
    card.querySelector('[data-rung-action="remove-branch"]').disabled = paths.length < 2;
    const pathHost = paths.length > 1 ? document.createElement("div") : logic;
    if (paths.length > 1) { pathHost.className = "parallel-paths"; card.classList.add("has-parallel"); }
    paths.forEach((branch, branchIndex) => {
      const row = document.createElement("div"); row.className = "logic-branch"; row.dataset.rung = rungIndex; row.dataset.branch = branchIndex;
      branch.forEach((contact, contactIndex) => {
        const tile = document.createElement("div"); const active = sim.energized[`${rung.id}:${branchIndex}:${contactIndex}`];
        const location = { rung:rungIndex, branch:branchIndex, contact:contactIndex, kind:"contact" }, selected = selectedContacts.has(contactSelectionKey(location)) || (!selectedContacts.size && selection?.rung === rungIndex && selection?.branch === branchIndex && selection?.contact === contactIndex);
        const edgeCopy = edgeContactCopy[language] || edgeContactCopy.en, edgeMode = contact.mode === "R_TRIG" || contact.mode === "F_TRIG", modeLabel = contact.mode === "R_TRIG" ? edgeCopy.rising : contact.mode === "F_TRIG" ? edgeCopy.falling : contact.mode === "NC" ? t("normallyClosed") : t("normallyOpen"), edgeMark = contact.mode === "R_TRIG" ? edgeCopy.riseMark : edgeCopy.fallMark;
        tile.className = `contact ${contact.mode === "NC" ? "nc" : ""} ${edgeMode ? "edge-contact" : ""} ${active ? "energized" : ""} ${selected ? "selected" : ""}`;
        tile.dataset.rung = rungIndex; tile.dataset.branch = branchIndex; tile.dataset.contact = contactIndex;
        tile.setAttribute("role", "button"); tile.setAttribute("tabindex", "0"); tile.setAttribute("aria-label", `${contact.tag} ${modeLabel}. ${multiSelectHint}. ${moveHint}. Drag by touch or mouse to move or reorder.`); tile.innerHTML = `<span class="contact-bars">${contact.mode === "NC" ? "<i></i>" : edgeMode ? `<b class="edge-mark" title="${escapeAttr(contact.mode === "R_TRIG" ? edgeCopy.rise : edgeCopy.fall)}">${edgeMark}</b>` : ""}</span><span class="contact-label">${escapeHtml(contact.tag)}</span>`;
        tile.addEventListener("click", (event) => { if (suppressContactClick) { suppressContactClick = false; return; } selectedContacts = updateContactSelection(selectedContacts, location, event.shiftKey); selection = selectedContacts.has(contactSelectionKey(location)) ? location : selectedContacts.size ? { ...JSON.parse([...selectedContacts].at(-1)), kind:"contact" } : null; render(); });
        tile.addEventListener("contextmenu", (event) => { const key = contactSelectionKey(location); if (!selectedContacts.has(key)) selectedContacts = updateContactSelection(new Set(), location); selection = location; render(); const copy = contextCopy[language] || contextCopy.en; showContextMenu(event, [{ label:copy.editContact, action:() => $("#tagField")?.focus() }, { label:copy.deleteContacts, danger:true, action:deleteSelectedContacts }]); });
        tile.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); tile.click(); return; } if (event.shiftKey && event.key.startsWith("Arrow")) { const target = keyboardContactTarget(location, event.key); if (target) { event.preventDefault(); if (commitContactMove(location, target)) focusSelectedContact(); } } }); row.append(tile);
      });
      pathHost.append(row);
    });
    if (paths.length > 1) logic.append(pathHost);
    if (rung.scale) { const block = document.createElement("div"), instructionLabel = ({ en:"SCALE instruction", de:"SCALE-Anweisung", yo:"Àṣẹ SCALE", pcm:"SCALE instruction" })[language] || "SCALE instruction"; block.className = "ladder-scale-block"; block.textContent = `SCALE ${rung.scale.inputTag} → ${rung.scale.outputTag} · ${rung.scale.rawMin}–${rung.scale.rawMax} → ${rung.scale.scaledMin}–${rung.scale.scaledMax}`; block.setAttribute("aria-label", `${instructionLabel}: ${block.textContent}`); logic.append(block); }
    const coil = document.createElement("div"), coilMode = rung.coilMode || "normal"; coil.className = `coil ${sim.outputs[rung.coil] ? "energized" : ""}`; coil.setAttribute("role", "button"); coil.setAttribute("tabindex", "0"); coil.setAttribute("aria-label", `${t("outputCoil")} ${rung.coil} ${coilMode}`); coil.innerHTML = `<span class="coil-label">${coilMode === "set" ? "S " : coilMode === "reset" ? "R " : ""}${escapeHtml(rung.coil || "Q0.0")}</span>`; coil.addEventListener("click", () => { selectedContacts.clear(); selection = { rung: rungIndex, kind: "coil" }; render(); }); logic.append(coil);
    coil.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      coil.click();
    });
    coil.addEventListener("contextmenu", (event) => { selectedContacts.clear(); selection = { rung:rungIndex, kind:"coil" }; render(); const copy = contextCopy[language] || contextCopy.en; showContextMenu(event, [{ label:copy.editCoil, action:() => $("#coilField")?.focus() }, { label:copy.deleteRung, danger:true, action:() => rungAction("delete", rungIndex) }]); });
    if (rung.timer) { const timer = document.createElement("div"); const elapsed = sim.timers[rung.timer.tag]?.elapsed || 0, remaining = Math.max(0, Number(rung.timer.preset) - elapsed); timer.className = `timer-chip ${sim.timers[rung.timer.tag]?.done ? "active" : ""}`; timer.textContent = `${rung.timer.type || "TON"} ${rung.timer.tag} · ${remaining} ms remaining`; timer.setAttribute("aria-label", `${rung.timer.type || "TON"} ${rung.timer.tag}, ${remaining} milliseconds remaining`); card.append(timer); }
    if (rung.counter) { const count = sim.counters?.[rung.counter.tag]?.count || 0, counter = document.createElement("button"); counter.className = `timer-chip ${sim.counters?.[rung.counter.tag]?.done ? "active" : ""}`; counter.textContent = `${rung.counter.type || "CTU"} ${rung.counter.tag} · ${count}/${rung.counter.preset}`; counter.setAttribute("aria-label", `${counterText} ${rung.counter.tag} ${count}/${rung.counter.preset}`); counter.onclick = () => { selectedContacts.clear(); selection = { rung:rungIndex, kind:"counter" }; render(); }; card.append(counter); }
    if (rung.res) { const reset = document.createElement("button"); reset.className = "timer-chip"; reset.textContent = `RES ${rung.res.counterTag}`; reset.setAttribute("aria-label", `Reset counter ${rung.res.counterTag}`); reset.onclick = () => { selection = { rung:rungIndex, kind:"res" }; render(); }; card.append(reset); }
    card.querySelector(".rung-comment").addEventListener("change", (event) => { pushHistory(); rung.comment = event.target.value; persist(); });
    card.querySelectorAll("[data-rung-action]").forEach((button) => button.addEventListener("click", () => rungAction(button.dataset.rungAction, rungIndex)));
    card.addEventListener("contextmenu", (event) => { if (event.target.closest(".contact, .coil, input, button, select, textarea")) return; const copy = contextCopy[language] || contextCopy.en; showContextMenu(event, [{ label:copy.addContact, action:() => rungAction("add", rungIndex) }, { label:copy.addBranch, action:() => rungAction("branch", rungIndex) }, { label:copy.addTimer, action:() => rungAction("timer", rungIndex) }, { label:copy.addCounter, action:() => rungAction("counter", rungIndex) }, { separator:true }, { label:copy.duplicateRung, action:() => { copiedRung = structuredClone(project.rungs[rungIndex]); selection = { rung:rungIndex, kind:"coil" }; pasteRung(); } }, { label:copy.deleteRung, danger:true, action:() => rungAction("delete", rungIndex) }]); });
    card.setAttribute("aria-posinset", String(rungIndex + 1)); card.setAttribute("aria-setsize", String(project.rungs.length));
    visibleRungs.append(card);
    measurements.push({ card, rungLayout });
  });
  addSpacer(windowRange.bottom, "after");
  canvas.replaceChildren(visibleRungs);
  for (const { card, rungLayout } of measurements) {
    const height = card.offsetHeight;
    if (height > 0) ladderRungHeights.set(rungLayout.key, { signature:rungLayout.signature, height });
  }
  if (activeInstruction) canvas.querySelector(activeInstruction)?.focus({ preventScroll:true });
  if (canvasOnly) return;
  const names = inferTags();
  $("#inputCount").textContent = names.inputs.length; $("#outputCount").textContent = names.outputs.length;
  const inputTypes = new Map((project.tags || []).map((tag) => [tag.name, tag.type || "BOOL"]));
  $("#inputList").innerHTML = names.inputs.map((name) => { const numeric = inputTypes.get(name) !== "BOOL"; return `<div class="io-row"><label>${numeric ? `<input class="analog-value" type="number" step="${inputTypes.get(name) === "REAL" ? "any" : "1"}" value="${numericInputValue(name)}" data-input="${escapeAttr(name)}" aria-label="Numeric simulated input ${escapeAttr(name)}">` : `<input class="switch" type="checkbox" data-input="${escapeAttr(name)}" ${sim.values[name] ? "checked" : ""}`}><span class="io-name">${escapeHtml(name)}</span></label><span class="io-address">${escapeHtml(address(name))}</span></div>`; }).join("");
  $("#outputList").innerHTML = names.outputs.map((name) => { const numeric = inputTypes.get(name) !== "BOOL"; return `<div class="io-row">${numeric ? `<span class="io-lamp on"></span>` : `<span class="io-lamp ${sim.outputs[name] ? "on" : ""}"></span>`}<span class="io-name">${escapeHtml(name)}</span>${numeric ? `<span class="io-value">${formatLocaleNumber(sim.values[name] ?? sim.outputs[name] ?? 0,language,2)}</span>` : ""}<span class="io-address">${escapeHtml(address(name))}</span></div>`; }).join("");
  document.querySelectorAll("[data-input]").forEach((input) => input.addEventListener("change", () => { const value = input.type === "checkbox" ? input.checked : Number(input.value); if (typeof value === "number" && !Number.isFinite(value)) { toast("Enter a finite numeric input"); return; } const name = input.dataset.input; sim.values[name] = value; if (typeof value === "number") setNumericInputValue(name, value); project.initialState ||= {}; project.initialState[name] = value; doScan(); persist(); }));
  $("#projectTitle").textContent = project.name; $("#treeProjectName").textContent = project.name; $("#subbarTitle").textContent = t("routine");
  const stMode = mode === "ST"; $("#editorMode").value = mode; $("#canvasWrap").classList.toggle("hidden", workspaceView === "hmi" || mode !== "LD"); $("#stPane").classList.toggle("hidden", workspaceView === "hmi" || !stMode); $("#fbdPane").classList.toggle("hidden", workspaceView === "hmi" || mode !== "FBD"); $("#sfcPane").classList.toggle("hidden", workspaceView === "hmi" || mode !== "SFC"); $("#ladderBadge").textContent = mode;
  if (stMode) { if (!project.stSource) project.stSource = ladderToStructuredText(); if ($("#stSource").value !== project.stSource) $("#stSource").value = project.stSource; $("#stModeNotice").textContent = project.rungs.some((rung) => rung.timer || rung.scale || rungPaths(rung).some((path) => path.some((contact) => contact.mode === "R_TRIG" || contact.mode === "F_TRIG"))) ? "Timer, SCALE, and edge-trigger instructions are not converted; configure the ST logic explicitly." : "Local ST subset: BOOL logic, numeric math/comparisons, and one assignment per line."; }
  if (mode === "FBD") renderFbd(); if (mode === "SFC") renderSfc();
  $("#zoomValue").textContent = `${zoom}%`; renderMinimap(); renderLogicOutline(); renderInspector(); updateStatus(); renderDiagnostics(); if ($("#modal").open && $("#modal").dataset.view === "io") renderIoModal(); if ($("#modal").open && $("#modal").dataset.view === "watch") refreshWatch(); applyWorkspaceView(); if (workspaceView === "hmi") { refreshHmi(); renderHmiAlarms(); renderProcessPanel(); }
}
function render() { if (viewProjectId !== project.id) { resetProjectSimulation(true); viewProjectId = project.id; copilotGoal="";copilotGoalPending=false;copilotFirstSeen.clear();copilotActiveState.active=null;copilotActiveState.dismissed.clear(); ladderRungHeights.clear(); fbdBlockHeights.clear(); compiledST = null; compiledSTSignature = ""; sessionOperations = { elapsedMs:0, outputRuntimeMs:{} }; selectedContacts.clear(); fbdSelection.clear(); selection = null; simulationFaults = []; for (const tag of Object.keys(hmiHistory)) delete hmiHistory[tag]; project.viewState ||= {}; zoom = Number.isInteger(project.editorType === "FBD" ? project.viewState.fbdZoom : project.viewState.zoom) ? (project.editorType === "FBD" ? project.viewState.fbdZoom : project.viewState.zoom) : 100; requestAnimationFrame(() => { const wrap = $("#canvasWrap"), fbdPane = $("#fbdPane"); wrap.scrollLeft = project.viewState.scrollLeft || 0; wrap.scrollTop = project.viewState.scrollTop || 0; fbdPane.scrollLeft = project.viewState.fbdScrollLeft || 0; fbdPane.scrollTop = project.viewState.fbdScrollTop || 0; }); } renderLadder(); renderHmi(); if (workspaceView === "electrical") renderElectricalWorkspace($("#electricalPane"),project,{language,toolboxHost:$("#electricalToolboxDock"),inspectorHost:$("#inspectorContent"),inputValues:sim.values,outputValues:{...sim.outputs,...sim.processValues},onInputChange:(tag,value)=>{sim.values[tag]=value;if(typeof value==="number")setNumericInputValue(tag,value);doScan();},onBeforeChange:pushHistory,onChange:()=>{persist();render();},onViewChange:()=>persist()}); applyWorkspaceView();window.dispatchEvent(new CustomEvent("adigunsps:canvas-state-changed",{detail:{projectId:project.id}})); }
function setZoom(value) { zoom = Math.max(60, Math.min(150, Math.round(value))); project.viewState = { ...(project.viewState || {}), ...(project.editorType === "FBD" ? { fbdZoom:zoom } : { zoom }) }; if (project.editorType === "FBD") renderFbd(); else renderLadder(); $("#zoomValue").textContent = `${zoom}%`; persist(); }
function fitZoom() { if (project.editorType === "FBD") { setZoom(fbdZoomToFit(project.fbdBlocks || [], $("#fbdPane").clientWidth)); return; } const wrap = $("#canvasWrap"), canvas = $("#ladderCanvas"), width = Math.max(1, wrap.clientWidth - 28); setZoom(canvas.scrollWidth ? width / canvas.scrollWidth * 100 : 100); }
function setupCanvasPanning() {
  const wrap = $("#canvasWrap"), editable = (target) => target.closest("input, textarea, select, button, [contenteditable='true']");
  if (wrap.dataset.panSetup) return; wrap.dataset.panSetup = "true";
  wrap.addEventListener("pointerdown", (event) => {
    const touchOnBlank = event.pointerType === "touch" && (event.target === wrap || event.target.id === "ladderCanvas" || event.target.classList.contains("canvas-ruler"));
    if (editable(event.target) || !(panSpaceHeld || event.button === 1 || touchOnBlank)) return;
    event.preventDefault(); canvasPan = { id:event.pointerId, x:event.clientX, y:event.clientY, left:wrap.scrollLeft, top:wrap.scrollTop };
    wrap.classList.add("is-panning"); wrap.setPointerCapture(event.pointerId);
  });
  wrap.addEventListener("pointermove", (event) => { if (!canvasPan || canvasPan.id !== event.pointerId) return; wrap.scrollLeft = canvasPan.left - (event.clientX - canvasPan.x); wrap.scrollTop = canvasPan.top - (event.clientY - canvasPan.y); });
  const finish = (event) => { if (!canvasPan || (event && canvasPan.id !== event.pointerId)) return; canvasPan = null; wrap.classList.remove("is-panning"); project.viewState = { ...(project.viewState || {}), scrollLeft:wrap.scrollLeft, scrollTop:wrap.scrollTop, zoom }; persist(); };
  wrap.addEventListener("pointerup", finish); wrap.addEventListener("pointercancel", finish); wrap.addEventListener("lostpointercapture", finish);
  window.addEventListener("keydown", (event) => { if (!$("#studioView").hidden && event.code === "Space" && !editable(event.target)) { panSpaceHeld = true; wrap.classList.add("pan-enabled"); event.preventDefault(); } });
  window.addEventListener("keyup", (event) => { if (event.code === "Space") { panSpaceHeld = false; wrap.classList.remove("pan-enabled"); } });
}
function setupFbdPanning() {
  const pane = $("#fbdPane"), editable = (target) => target.closest("input, textarea, select, button, [contenteditable='true']");
  if (pane.dataset.panSetup) return; pane.dataset.panSetup = "true";
  pane.addEventListener("pointerdown", (event) => {
    const touchOnBlank = event.pointerType === "touch" && (event.target === pane || event.target.id === "fbdBlocks");
    if (editable(event.target) || !(panSpaceHeld || event.button === 1 || touchOnBlank)) return;
    event.preventDefault(); pane.setPointerCapture(event.pointerId); pane.classList.add("is-panning"); canvasPan = { id:event.pointerId, pane, x:event.clientX, y:event.clientY, left:pane.scrollLeft, top:pane.scrollTop };
  });
  pane.addEventListener("pointermove", (event) => { if (!canvasPan || canvasPan.pane !== pane || canvasPan.id !== event.pointerId) return; pane.scrollLeft = canvasPan.left - (event.clientX - canvasPan.x); pane.scrollTop = canvasPan.top - (event.clientY - canvasPan.y); });
  const finish = (event) => { if (!canvasPan || canvasPan.pane !== pane || (event && canvasPan.id !== event.pointerId)) return; canvasPan = null; pane.classList.remove("is-panning"); project.viewState = { ...(project.viewState || {}), fbdScrollLeft:pane.scrollLeft, fbdScrollTop:pane.scrollTop, fbdZoom:zoom }; persist(); };
  pane.addEventListener("pointerup", finish); pane.addEventListener("pointercancel", finish); pane.addEventListener("lostpointercapture", finish);
  window.addEventListener("keydown", (event) => { if (!$("#studioView").hidden && event.code === "Space" && !editable(event.target)) { panSpaceHeld = true; pane.classList.add("pan-enabled"); event.preventDefault(); } });
  window.addEventListener("keyup", (event) => { if (event.code === "Space") { panSpaceHeld = false; pane.classList.remove("pan-enabled"); } });
}
const issuePanelCopy = {
  en:{ title:"Active workspace issues", empty:"No issues found for the active workspace.", error:"Error", warning:"Warning", errors:"Errors", warnings:"Warnings" },
  de:{ title:"Probleme im aktiven Arbeitsbereich", empty:"Keine Probleme im aktiven Arbeitsbereich gefunden.", error:"Fehler", warning:"Warnung", errors:"Fehler", warnings:"Warnungen" },
  yo:{ title:"Àwọn ìṣòro iṣẹ́ tó ṣí sílẹ̀", empty:"A kò rí ìṣòro nínú iṣẹ́ tó ṣí sílẹ̀.", error:"Àṣìṣe", warning:"Ìkìlọ̀", errors:"Àwọn àṣìṣe", warnings:"Àwọn ìkìlọ̀" },
  pcm:{ title:"Active workspace issues", empty:"No issues found for the active workspace.", error:"Error", warning:"Warning", errors:"Errors", warnings:"Warnings" }
};

function renderIssuesPanel() {
  const panel = $("#issuesDetails");
  if (!panel || !project) return;
  const issues = workspaceView === "electrical"
    ? validateElectricalDiagram(project.electrical || { components:[], wires:[] }, project.tags || [])
    : validateProject(project);
  const errors = issues.filter((issue) => issue.level === "error").length;
  const copy = issuePanelCopy[language];
  const count = (value) => formatLocaleNumber(value, language, 0);
  const announcement = `${copy.errors} ${count(errors)}. ${copy.warnings} ${count(issues.length - errors)}.`;
  const status = $("#issuesAnnouncement");
  if (status.textContent !== announcement) status.textContent = announcement;
  panel.innerHTML = `<div class="issues-heading"><h3>${escapeHtml(copy.title)}</h3><span aria-hidden="true" class="issues-count ${errors ? "has-errors" : ""}">${count(issues.length)}</span></div>${issues.length ? `<ul class="issues-list">${issues.map((issue) => {
    const severity = issue.level === "error" ? "error" : "warning";
    return `<li class="${severity}"><strong>${escapeHtml(copy[severity].toLocaleUpperCase())}</strong><span>${escapeHtml(issue.message)}</span></li>`;
  }).join("")}</ul>` : `<p class="issues-empty">${escapeHtml(copy.empty)}</p>`}`;
}
function renderDiagnostics() {
  const issues = validateProject(project), errors = issues.filter((issue) => issue.level === "error").length;
  const badge = $("#diagnosticSummary"), state = $("#logicValidationState");
  badge.textContent = errors ? `${errors} ERROR${errors === 1 ? "" : "S"}` : issues.length ? `${issues.length} WARNING${issues.length === 1 ? "" : "S"}` : "ALL GOOD";
  badge.classList.toggle("diagnostic-error", errors > 0); state.textContent = errors ? "Needs attention" : issues.length ? "Review" : "Ready";
  badge.onclick = () => { modal("Logic validation", `<div class="modal-body">${issues.length ? issues.map((issue) => `<div class="validation-item ${issue.level}">${escapeHtml(issue.message)}</div>`).join("") : '<div class="validation-item ok">No project errors found.</div>'}</div>`); };
  renderIssuesPanel();
}
function scrollToRung(index) {
  const canvas = $("#ladderCanvas"), wrap = $("#canvasWrap"), rung = canvas.querySelector(`[data-rung="${index}"]`);
  if (rung) { wrap.scrollTo({ top:wrap.scrollTop + rung.getBoundingClientRect().top - wrap.getBoundingClientRect().top, behavior:"smooth" }); return; }
  if (index < 0 || index >= project.rungs.length) return;
  const gap = Number.parseFloat(getComputedStyle(canvas).rowGap) || 16;
  const layout = project.rungs.slice(0, index).reduce((height, item, itemIndex) => height + rungLayoutInfo(item, itemIndex).height + (itemIndex < index - 1 ? gap : 0), 0);
  const canvasTop = canvas.getBoundingClientRect().top - (wrap.getBoundingClientRect().top + wrap.clientTop) + wrap.scrollTop;
  wrap.scrollTo({ top:canvasTop + layout * zoom / 100, behavior:"auto" });
  renderLadder({ canvasOnly:true });
  const loaded = canvas.querySelector(`[data-rung="${index}"]`);
  if (loaded) wrap.scrollTo({ top:wrap.scrollTop + loaded.getBoundingClientRect().top - wrap.getBoundingClientRect().top, behavior:"smooth" });
}
function renderMinimap() {
  const root = $("#minimapContents"); root.innerHTML = project.rungs.map((rung, index) => `<button type="button" class="mini-rung" data-mini-rung="${index}" aria-label="Go to ladder network ${index + 1}" title="${escapeAttr(rung.comment || `Network ${index + 1}`)}"></button>`).join("");
  root.querySelectorAll("[data-mini-rung]").forEach((button) => button.addEventListener("click", () => scrollToRung(Number(button.dataset.miniRung))));
}
function scrollFbdBlockIntoView(index, focus = false) {
  const blocks = project.fbdBlocks || [], block = blocks[index], pane = $("#fbdPane"), root = $("#fbdBlocks"); if (!block) return;
  const position = fbdBlockPosition(block, index), scale = zoom / 100, height = fbdBlockHeights.get(block.id) || (block.type === "SCALE" || ["CTU", "CTD"].includes(block.type) ? 300 : 240);
  pane.scrollTo({ left:Math.max(0, (position.x + 165) * scale - pane.clientWidth / 2), top:Math.max(0, (position.y + height / 2 + 9) * scale - pane.clientHeight / 2), behavior:"auto" });
  renderFbd();
  if (focus) {
    const handle = root.querySelector(`[data-fbd-node="${index}"] [data-fbd-drag-handle]`);
    if (!handle) return;
    // Reveal the mounted handle through every clipping ancestor, including an open outline.
    handle.scrollIntoView({ block:"center", inline:"center", behavior:"instant" });
    handle.focus({ preventScroll:true });
  }
}
function ladderInstructionSelector(target) {
  if (target.kind === "coil") return `article[data-rung="${target.rung}"] .coil`;
  return `.contact[data-rung="${target.rung}"][data-branch="${target.branch}"][data-contact="${target.contact}"]`;
}

function bindLogicOutlineNavigation(tree, activateParent) {
  const items = [...tree.querySelectorAll('[role="treeitem"]')];
  let tabStop = items[0];
  items.forEach((item, index) => { item.tabIndex = index === 0 ? 0 : -1; });
  tree.onkeydown = (event) => {
    const item = event.target.closest('[role="treeitem"]');
    const index = items.indexOf(item);
    if (index < 0) return;
    if ((event.key === "Enter" || event.key === " ") && activateParent?.(item)) {
      event.preventDefault();
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 :
      Math.max(0, Math.min(items.length - 1, index + (event.key === "ArrowDown" ? 1 : -1)));
    event.preventDefault();
    tabStop.tabIndex = -1;
    tabStop = items[next];
    tabStop.tabIndex = 0;
    tabStop.focus();
  };
}

const logicOutlineMarkup = new WeakMap();
function updateLogicOutlineItems(tree, markup, activateParent) {
  if (logicOutlineMarkup.get(tree) === markup) return;
  tree.innerHTML = markup;
  logicOutlineMarkup.set(tree, markup);
  bindLogicOutlineNavigation(tree, activateParent);
}

function renderLogicOutline() {
  if (project.editorType === "FBD") {
    const tree = $("#fbdLogicTree"), summary = $("#fbdLogicOutlineSummary"); if (!tree || !summary) return;
    const copy = fbdAccessibilityCopy[language] || fbdAccessibilityCopy.en, blocks = project.fbdBlocks || [];
    summary.textContent = copy.title; tree.setAttribute("aria-label", copy.title);
    const markup = blocks.map((block, index) => `<button type="button" role="treeitem" data-outline-fbd="${index}">${copy.block} ${index + 1} · ${escapeHtml(block.type)} · ${copy.output}: ${escapeHtml(block.outputTag || "—")} · ${copy.inputs}: ${escapeHtml((block.inputs || []).join(", ") || "—")}</button>`).join("");
    updateLogicOutlineItems(tree, markup);
    tree.onclick = (event) => { const item = event.target.closest("[data-outline-fbd]"); if (!item) return; const index = Number(item.dataset.outlineFbd), block = project.fbdBlocks?.[index]; if (!block) return; fbdSelection.clear(); fbdSelection.add(block.id); scrollFbdBlockIntoView(index, true); };
    return;
  }
  if (project.editorType === "SFC") {
    const tree = $("#sfcLogicTree"), summary = $("#sfcLogicOutlineSummary"); if (!tree || !summary) return;
    const copy = sfcAccessibilityCopy[language] || sfcAccessibilityCopy.en, model = project.sfc || makeDefaultSfc(), steps = model.steps || [], nameById = new Map(steps.map((step) => [step.id, step.name]));
    summary.textContent = copy.title; tree.setAttribute("aria-label", copy.title);
    const markup = `${steps.map((step) => `<button type="button" role="treeitem" data-outline-sfc-step="${escapeAttr(step.id)}">${copy.step}: ${escapeHtml(step.name)} · ${escapeHtml((step.actions || []).join(", ") || "—")}</button>`).join("")}${(model.transitions || []).map((transition, index) => `<button type="button" role="treeitem" data-outline-sfc-transition="${index}">${copy.transition}: ${escapeHtml(nameById.get(transition.from) || transition.from)} → ${escapeHtml(nameById.get(transition.to) || transition.to)} · ${copy.condition}: ${escapeHtml(transition.condition || "—")} (${escapeHtml(transition.mode || "NO")})</button>`).join("")}`;
    updateLogicOutlineItems(tree, markup);
    const activeStep = getActiveSfcStep(model);
    for (const item of tree.querySelectorAll("[data-outline-sfc-step]")) {
      if (item.dataset.outlineSfcStep === activeStep) {
        if (!item.hasAttribute("aria-current")) item.setAttribute("aria-current", "step");
      } else item.removeAttribute("aria-current");
    }
    tree.onclick = (event) => { const item = event.target.closest("[data-outline-sfc-step], [data-outline-sfc-transition]"); if (!item) return; const target = item.hasAttribute("data-outline-sfc-step") ? [...$("#sfcChart").querySelectorAll("[data-sfc-step]")].find((node) => node.dataset.sfcStep === item.dataset.outlineSfcStep) : $("#sfcChart").querySelector(`[data-sfc-transition="${item.dataset.outlineSfcTransition}"]`); if (!target) return; target.scrollIntoView({ block:"nearest", inline:"nearest" }); (target.matches(".sfc-step") ? target.querySelector("input") : target.querySelector('[data-transition-field="condition"]'))?.focus(); };
    return;
  }
  const root = $("#logicOutline"); if (!root) return;
  const copy = ({ en:{title:"Logic outline",network:"Network",coil:"Output"}, de:{title:"Logikübersicht",network:"Netzwerk",coil:"Ausgang"}, yo:{title:"Àkótán ìlànà",network:"Nẹ́tíwọ́ọ̀kì",coil:"Ìjáde"}, pcm:{title:"Logic outline",network:"Network",coil:"Output"} })[language] || {title:"Logic outline",network:"Network",coil:"Output"};
  $("#logicOutlineSummary").textContent = copy.title; root.setAttribute("aria-label", copy.title);
  const markup = project.rungs.map((rung, rungIndex) => {
    const contacts = rungPaths(rung).flatMap((branch, branchIndex) => branch.map((contact, contactIndex) => `<button type="button" role="treeitem" aria-level="2" data-outline-rung="${rungIndex}" data-outline-branch="${branchIndex}" data-outline-contact="${contactIndex}">${escapeHtml(contact.tag)} · ${contact.mode}</button>`)).join("");
    return `<div class="outline-node" role="treeitem" aria-expanded="true" data-outline-parent="${rungIndex}"><span>${copy.network} ${String(rungIndex + 1).padStart(2, "0")} · ${escapeHtml(rung.comment || "")}</span><div role="group">${contacts}<button type="button" role="treeitem" aria-level="2" data-outline-rung="${rungIndex}" data-outline-kind="coil">${copy.coil} · ${escapeHtml(rung.coil || "Q0.0")}</button></div></div>`;
  }).join("");
  root.onclick = (event) => {
    const item = event.target.closest("[data-outline-rung]");
    if (item) { const rung = Number(item.dataset.outlineRung); if (item.dataset.outlineKind === "coil") { selectedContacts.clear(); selection = { rung, kind:"coil" }; } else { const location = { rung, branch:Number(item.dataset.outlineBranch), contact:Number(item.dataset.outlineContact), kind:"contact" }; selectedContacts = updateContactSelection(selectedContacts, location); selection = location; } const target = selection; render(); requestAnimationFrame(() => { scrollToRung(rung); $("#ladderCanvas").querySelector(ladderInstructionSelector(target))?.focus({ preventScroll:true }); }); return; }
    const parent = event.target.closest("[data-outline-parent]"); if (parent) scrollToRung(Number(parent.dataset.outlineParent));
  };
  updateLogicOutlineItems(root, markup, (item) => {
    if (!item.hasAttribute("data-outline-parent")) return false;
    scrollToRung(Number(item.dataset.outlineParent));
    return true;
  });
}
function renderInspector() {
  const root = $("#inspectorContent");
  if (selection?.kind === "res") { const rung = project.rungs[selection.rung], targets = project.rungs.map((item) => item.counter?.tag).filter(Boolean); root.innerHTML = `<div class="property-form"><h3>RES counter reset</h3><label class="field">Counter tag<select id="resTarget">${targets.map((tag) => `<option ${tag === rung.res?.counterTag ? "selected" : ""} value="${escapeAttr(tag)}">${escapeHtml(tag)}</option>`).join("")}</select></label><p class="field-help">When this rung is energized, CTU resets to zero; CTD reloads its preset. No counter target means the instruction has no effect.</p><button id="resRemove" class="danger-button">${t("delete")}</button></div>`; $("#resTarget").addEventListener("change", (event) => { pushHistory(); rung.res.counterTag = event.target.value; persist(); render(); }); $("#resRemove").onclick = () => { pushHistory(); delete rung.res; selection = null; render(); persist(); }; return; }
  if (selection?.kind === "counter") {
    const rung = project.rungs[selection.rung], counter = rung.counter, copy = ({ en:{ title:"Counter", tag:"Counter tag", type:"Counter function", ctu:"Count up (CTU)", ctd:"Count down (CTD)", preset:"Count preset", reset:"Reset input tag", count:"Numeric count tag (optional)" }, de:{ title:"Zähler", tag:"Zählertag", type:"Zählerfunktion", ctu:"Vorwärtszähler (CTU)", ctd:"Rückwärtszähler (CTD)", preset:"Zählwert", reset:"Rücksetzeingang", count:"Numerischer Zählwert (optional)" }, yo:{ title:"Kọ́ńtà", tag:"Àmì kọ́ńtà", type:"Iṣẹ́ kọ́ńtà", ctu:"Ka sókè (CTU)", ctd:"Ka sọ̀kalẹ̀ (CTD)", preset:"Iye ìṣirò", reset:"Àmì àtúnṣe", count:"Àmì iye nọ́ńbà (àṣàyàn)" }, pcm:{ title:"Counter", tag:"Counter tag", type:"Counter function", ctu:"Count up (CTU)", ctd:"Count down (CTD)", preset:"Count preset", reset:"Reset input tag", count:"Numeric count tag (optional)" } })[language];
    root.innerHTML = `<div class="property-form"><h3>${copy.title}</h3><label class="field">${copy.type}<select id="counterType"><option value="CTU">${copy.ctu}</option><option value="CTD">${copy.ctd}</option></select></label><label class="field">${copy.tag}<input id="counterTag" value="${escapeAttr(counter.tag)}"></label><label class="field">${copy.preset}<input id="counterPreset" type="number" min="1" value="${counter.preset}"></label><label class="field">${copy.reset}<input id="counterResetTag" value="${escapeAttr(counter.resetTag || "")}" placeholder="I0.1"></label><label class="field">${copy.count}<input id="counterCountTag" value="${escapeAttr(counter.countTag || "")}" placeholder="PartCount"></label><button id="counterRemove" class="danger-button">${t("delete")}</button></div>`;
    $("#counterType").value = counter.type || "CTU"; $("#counterType").addEventListener("change", (event) => { pushHistory(); counter.type = event.target.value; if (counter.type === "CTD" && !Number(counter.initialCount)) counter.initialCount = Number(counter.preset) || 5; render(); persist(); });
    $("#counterTag").addEventListener("change", (event) => { pushHistory(); const oldTag = counter.tag; counter.tag = event.target.value.trim() || oldTag; if (sim.counters?.[oldTag]) { sim.counters[counter.tag] = sim.counters[oldTag]; delete sim.counters[oldTag]; } render(); persist(); });
    $("#counterPreset").addEventListener("change", (event) => { pushHistory(); counter.preset = Math.max(1, Number(event.target.value) || 1); render(); persist(); });
    $("#counterResetTag").addEventListener("change", (event) => { pushHistory(); counter.resetTag = event.target.value.trim(); render(); persist(); });
    $("#counterCountTag").addEventListener("change", (event) => { pushHistory(); counter.countTag = event.target.value.trim(); render(); persist(); });
    $("#counterRemove").addEventListener("click", () => { pushHistory(); delete rung.counter; selectedContacts.clear(); selection = null; render(); persist(); });
    return;
  }
  if (selection?.kind === "coil") {
    const rung = project.rungs[selection.rung], coilCopy = ({ en:{mode:"Coil behavior",normal:"Normal",set:"Set and retain",reset:"Reset and retain"}, de:{mode:"Spulenverhalten",normal:"Normal",set:"Setzen und halten",reset:"Rücksetzen und halten"}, yo:{mode:"Ìṣe coil",normal:"Deede",set:"Ṣètò kí o sì pa mọ́",reset:"Tún un ṣe kí o sì pa mọ́"}, pcm:{mode:"Coil behavior",normal:"Normal",set:"Set and hold",reset:"Reset and hold"} })[language];
    root.innerHTML = `<div class="property-form"><h3>${t("outputCoil")}</h3><label class="field">${t("tag")}<input id="coilField" value="${escapeAttr(rung.coil || "Q0.0")}"><span class="field-help">Use a BOOL output tag such as Q0.0 or Motor.</span></label><label class="field">${coilCopy.mode}<select id="coilModeField"><option value="normal">${coilCopy.normal}</option><option value="set">${coilCopy.set}</option><option value="reset">${coilCopy.reset}</option></select></label><label class="field">${t("comment")}<input id="coilComment" value="${escapeAttr(rung.comment || "")}"></label><button id="deleteRung" class="danger-button">${t("deleteRung")}</button></div>`;
    $("#coilModeField").value = rung.coilMode || "normal";
    $("#coilModeField").addEventListener("change", (event) => { pushHistory(); rung.coilMode = event.target.value === "normal" ? "normal" : event.target.value; render(); persist(); });
    const mcrCopy = ({en:{title:"Master control relay section",none:"No MCR",start:"Start controlled section",end:"End controlled section",help:"Start uses this rung condition to enable following rungs until End."},de:{title:"Master-Control-Relay-Bereich",none:"Kein MCR",start:"MCR-Bereich starten",end:"MCR-Bereich beenden",help:"Start verwendet diese Rungbedingung bis zum End-Befehl."},yo:{title:"Agbègbè master control relay",none:"Kò sí MCR",start:"Bẹ̀rẹ̀ agbègbè",end:"Parí agbègbè",help:"Start ń lo ipò rung yìí láti ṣàkóso àwọn rung tó tẹ̀lé títí dé End."},pcm:{title:"Master control relay section",none:"No MCR",start:"Start controlled section",end:"End controlled section",help:"Start uses this rung condition to enable following rungs until End."}})[language];
    const mcrLabel = document.createElement("label"), mcrSelect = document.createElement("select"), mcrHelp = document.createElement("span"); mcrLabel.className = "field"; mcrLabel.append(document.createTextNode(mcrCopy.title)); mcrSelect.id = "mcrField"; mcrSelect.innerHTML = `<option value="">${mcrCopy.none}</option><option value="start">${mcrCopy.start}</option><option value="end">${mcrCopy.end}</option>`; mcrSelect.value = rung.mcr || ""; mcrHelp.className = "field-help"; mcrHelp.textContent = mcrCopy.help; mcrLabel.append(mcrSelect,mcrHelp); root.querySelector(".property-form").append(mcrLabel); mcrSelect.addEventListener("change", (event) => { pushHistory(); if (event.target.value) rung.mcr = event.target.value; else delete rung.mcr; render(); persist(); });
    $("#coilField").addEventListener("change", (e) => { pushHistory(); rung.coil = e.target.value.trim() || "Q0.0"; render(); persist(); });
    $("#coilComment").addEventListener("change", (e) => { pushHistory(); rung.comment = e.target.value; render(); persist(); });
    $("#deleteRung").addEventListener("click", () => rungAction("delete", selection.rung));
    return;
  }
  if (!selection) { root.innerHTML = `<div class="empty-inspector"><div class="inspector-icon">⌘</div><b>${t("selectInstruction")}</b><p>Select a contact or coil in the ladder to edit its tag and behavior.</p></div>`; return; }
  const rung = project.rungs[selection.rung]; const contact = rungPaths(rung)[selection.branch][selection.contact], timerCopy = ({ en:{type:"Timer type",ton:"On-delay (TON)",tof:"Off-delay (TOF)",tp:"Pulse (TP)"}, de:{type:"Zeitgliedtyp",ton:"Einschaltverzögerung (TON)",tof:"Ausschaltverzögerung (TOF)",tp:"Impuls (TP)"}, yo:{type:"Irú aago",ton:"Ìdádúró ìtan (TON)",tof:"Ìdádúró pípa (TOF)",tp:"Ìlù kan (TP)"}, pcm:{type:"Timer type",ton:"On-delay (TON)",tof:"Off-delay (TOF)",tp:"Pulse (TP)"} })[language], edgeCopy = edgeContactCopy[language] || edgeContactCopy.en;
  root.innerHTML = `<div class="property-form"><h3>${t("contactType")}</h3><label class="field">${t("tag")}<input id="tagField" value="${escapeAttr(contact.tag)}"><span class="field-help">Use a BOOL tag such as I0.0 or Start.</span></label><label class="field">${t("contactType")}<select id="modeField"><option value="NO">${t("normallyOpen")}</option><option value="NC">${t("normallyClosed")}</option><option value="R_TRIG">${edgeCopy.rising}</option><option value="F_TRIG">${edgeCopy.falling}</option></select></label><label class="field">${t("comment")}<input id="commentField" value="${escapeAttr(rung.comment || "")}"></label>${rung.timer ? `<label class="field">${timerCopy.type}<select id="timerTypeField"><option value="TON">${timerCopy.ton}</option><option value="TOF">${timerCopy.tof}</option><option value="TP">${timerCopy.tp}</option><option value="RTO">Retentive on-delay (RTO)</option></select></label><label class="field">${t("preset")}<input id="timerField" type="number" min="1" step="100" value="${rung.timer.preset}"></label>${rung.timer.type === "RTO" ? `<label class="field">Reset input tag<input id="timerResetField" value="${escapeAttr(rung.timer.resetTag || "")}" placeholder="I0.1"></label>` : ""}` : `<button id="timerAdd" class="secondary">＋ ${t("timer")}</button>`}<button id="removeContact" class="danger-button">${t("delete")}</button></div>`;
  if (rung.timer) { $("#timerTypeField").value = rung.timer.type || "TON"; $("#timerTypeField").addEventListener("change", (e) => { pushHistory(); rung.timer.type = e.target.value; render(); persist(); }); }
  $("#modeField").value = contact.mode;
  $("#tagField").addEventListener("change", (e) => { pushHistory(); contact.tag = e.target.value.trim() || contact.tag; render(); persist(); });
  $("#modeField").addEventListener("change", (e) => { pushHistory(); contact.mode = e.target.value; render(); persist(); });
  $("#commentField").addEventListener("change", (e) => { pushHistory(); rung.comment = e.target.value; render(); persist(); });
  $("#timerField")?.addEventListener("change", (e) => { pushHistory(); rung.timer.preset = Math.max(1, Number(e.target.value)); render(); persist(); });
  $("#timerResetField")?.addEventListener("change", (e) => { pushHistory(); rung.timer.resetTag = e.target.value.trim(); render(); persist(); });
  $("#timerAdd")?.addEventListener("click", () => rungAction("timer", selection.rung));
  $("#removeContact").addEventListener("click", () => { pushHistory(); rungPaths(rung)[selection.branch].splice(selection.contact, 1); selectedContacts.clear(); selection = null; render(); persist(); });
}
function address(name) { return project.tags?.find((tag) => tag.name === name)?.address || name; }
function updateStatus() { $("#scanTime").textContent = `${lastScanMs} ms`; $("#cycleCount").textContent = scans; $("#taskCycleInfo").textContent = `${project.task?.name || "Main"} · ${getTaskCycleMs(project)} ms`; $("#scanLabel").textContent = `SCAN ${String(scans).padStart(5, "0")}`; $("#plcStatus").textContent = t(runTimer ? "running" : (window.adigunPaused ? "paused" : "ready")); const autosaveLabels={en:["Local autosave active","Autosave off"],de:["Lokale Autospeicherung aktiv","Autospeicherung aus"],yo:["Fifipamọ́ laifọwọyi ṣiṣẹ́","Fipamọ́ laifọwọyi ti wa ni pipa"],pcm:["Local autosave dey work","Autosave off"]}[language]||["Local autosave active","Autosave off"]; $("#autosaveStatus").textContent=preferences.autosave?autosaveLabels[0]:autosaveLabels[1]; $(".statusbar").classList.toggle("running", Boolean(runTimer)); }
const preparedProgramUnits = new WeakMap();
function scanMixedProject(project, inputs, state, dt) {
  const signature = JSON.stringify([project.programUnits, project.tags, project.io]);
  let prepared = preparedProgramUnits.get(project);
  if (prepared?.signature !== signature) {
    const names = [...new Set([...project.tags.map(tag=>tag.name), ...project.io.inputs, ...project.io.outputs])];
    const types = Object.fromEntries(project.tags.map(tag=>[tag.name,tag.type]));
    const sharedNames = [...project.io.inputs, ...project.io.outputs];
    prepared = {signature, units:project.programUnits.map(unit=>unit.language === "ST" ? {...unit, types, sharedNames, compiled:compileStructuredText(unit.source,names)} : unit)};
    preparedProgramUnits.set(project,prepared);
  }
  const image = {...state.values,...state.outputs,...inputs};
  const errors = validateMixedProgramUnits(project).map(issue => issue.message);
  if (errors.length) return {image,state:state.mixedState,errors};
  return executeProgramTasks(prepared.units,project.tasks,image,state.mixedState,dt);
}
function doScan(dt = getTaskCycleMs(project), inputOverride = null) { const started = performance.now(); sim.breakpointHit = null;
  if (traceReplay) { const frame = traceFrames[traceCursor]; if (!frame) { traceReplay = false; if (runTimer) { clearInterval(runTimer); runTimer = null; } toast(`Replay complete · ${traceMismatches.length} divergence(s)`); updateStatus(); return; } inputOverride = frame.inputs; simulationFaults = structuredClone(frame.faults || []); sim.numericInputValues = { ...(frame.numericInputs || {}) }; dt = frame.dt; traceCursor++; }
  const processStates = sim.processStates || {}, previousOutputs = sim.outputs || {};
  const tags = inferTags(), baseInputs = Object.fromEntries(tags.signals.map((name) => [name, Object.hasOwn(forcedInputs, name) ? forcedInputs[name] : Boolean(sim.values[name])]));
  const rawInputs = inputOverride ?? applyInputFaults(baseInputs, simulationFaults);
  const analogNames = analogInputNames();
  const numericInputs = readNumericInputs(analogNames);
  const analogInputValues = applyAnalogFaults(numericInputs, simulationFaults, analogNames);
  const inputElectrical = project.electrical ? simulateElectricalDiagram(project.electrical,{...project.electrical.inputStates,...rawInputs,...analogInputValues},sim.outputs) : null;
  const inputs = inputElectrical ? { ...rawInputs, ...analogInputValues, ...inputElectrical.inputs } : rawInputs;
  for (const [tag,value] of Object.entries(inputs)) if (Object.hasOwn(priorNarratorInputs, tag) && Boolean(priorNarratorInputs[tag]) !== Boolean(value)) addNarratorEntry(`Input ${tag} switched ${value ? "ON" : "OFF"}; PLC evaluates the change on this scan.`);
  priorNarratorInputs = { ...inputs };
  const connectedAnalogInputs = inputElectrical ? Object.fromEntries(Object.keys(analogInputValues).map((name) => [name, Number(inputElectrical.inputs[name] ?? 0)])) : analogInputValues;
  if (project.programUnits?.length) {
    const result = scanMixedProject(project,{...inputs,...connectedAnalogInputs},sim,dt);
    const runtimeError = result.errors.join("; ");
    if (runtimeError && runtimeError !== sim.stRuntimeError) logEvent("runtime-error",runtimeError);
    const outputs = Object.fromEntries((project.io.outputs || []).map(name=>[name,result.image[name] ?? false]));
    sim = {...sim, values:result.image, outputs, mixedState:result.state, stRuntimeError:runtimeError, energized:{}};
  }
  else if (project.editorType === "ST") {
    const stSource = project.stSource || "", stTags = [...new Set([...(project.tags || []).map((tag) => tag.name), ...tags.signals, ...tags.outputs])], signature = stCompileSignature(stSource, stTags);
    if (!compiledST || compiledSTSignature !== signature) { compiledST = compileStructuredText(stSource, stTags); compiledSTSignature = signature; }
    if (!compiledST.ok) logEvent("compile-error", compiledST.errors.join("; "));
    const tagTypes = Object.fromEntries((project.tags || []).map((tag) => [tag.name, tag.type || "BOOL"]));
    const stInputs = { ...sim.values, ...inputs, ...connectedAnalogInputs }, execution = executeStructuredText(compiledST, stInputs, sim.outputs, tags.outputs, tagTypes, sim.programState, {tasks:project.tasks,dtMs:dt,previousState:sim.taskState}), runtimeError = compiledST.ok ? execution.errors.join("; ") : "";
    if (runtimeError && runtimeError !== sim.stRuntimeError) logEvent("runtime-error", runtimeError);
    sim = { ...sim, ...execution, stRuntimeError:runtimeError, energized:{} };
  }
  else if (project.editorType === "FBD") { const execution = scanFBD(project.fbdBlocks, inputs, sim, tags.outputs, dt, connectedAnalogInputs), runtimeError = execution.errors.join("; "); if (runtimeError && runtimeError !== sim.fbdRuntimeError) logEvent("runtime-error", runtimeError); sim = { ...sim, ...execution, fbdRuntimeError:runtimeError }; }
  else if (project.editorType === "SFC") sim = { ...sim, ...scanSFC(project.sfc, inputs, sim) };
  else { sim = scan(serializeProject(), { ...inputs, ...connectedAnalogInputs }, sim, dt, [...breakpoints]); }
  sim.outputs = applyOutputFaults(sim.outputs || {}, simulationFaults);
  const faultSignature = JSON.stringify(simulationFaults); if (faultSignature !== priorFaultSignature && simulationFaults.length) { addNarratorEntry(`FAULT DETECTED · ${simulationFaults.map((fault) => fault.label || fault.type || fault.tag || "active fault").join(", ")}`); playSimulationTone("fault"); } priorFaultSignature = faultSignature;
  Object.entries(sim.outputs).forEach(([tag,value]) => { if (Boolean(value) !== Boolean(priorNarratorOutputs[tag])) { const connected = (project.electrical?.components || []).filter((component) => component.tag === tag || component.coilTag === tag).map((component) => `${component.reference} ${component.label}`).join(", "); addNarratorEntry(`${tag} ${value ? "energized" : "de-energized"}${connected ? ` · ${connected} state follows PLC output` : ""} · PLC scan ${scans + 1}`); if (value) playSimulationTone("click"); } });
  priorNarratorOutputs = { ...sim.outputs };
  sim.values = { ...(sim.values || {}), ...sim.outputs };
  const processValues = applyInputFaults({ ...sim.values, ...sim.outputs, ...(sim.processValues || {}), ...connectedAnalogInputs }, simulationFaults);
  const processStep = stepProcesses(project.processes || [], processValues, processStates, dt);
  const forcedProcessValues = applyOutputFaults(processStep.values, simulationFaults);
  sim = { ...sim, numericInputValues:numericInputs, processStates:processStep.states, processValues:forcedProcessValues, values:{ ...sim.values, ...connectedAnalogInputs, ...forcedProcessValues } };
  if (project.electrical) {
    project.electrical.simulation = simulateElectricalDiagram(project.electrical,{...project.electrical.inputStates,...inputs,...analogInputValues},{...sim.outputs,...sim.processValues});
    const electricalFaults = project.electrical.simulation.faults || [], electricalFaultSignature = JSON.stringify(electricalFaults); if (electricalFaultSignature !== priorElectricalFaultSignature && electricalFaults.length) { addNarratorEntry(`FAULT DETECTED · ${electricalFaults.map((fault) => fault.message).join("; ")}`); playSimulationTone("fault"); } priorElectricalFaultSignature = electricalFaultSignature;
    for (const node of document.querySelectorAll("[data-electrical-state]")) {
      const componentState=project.electrical.simulation.componentStates[node.dataset.electricalState];
      node.classList.toggle("energized",Boolean(project.electrical.simulation.energized[node.dataset.electricalState]) || Boolean(componentState?.coilEnergized) || Number(componentState?.signalValue)>0);
    }
    for (const node of document.querySelectorAll("[data-electrical-signal]")) {
      const value=project.electrical.simulation.componentStates[node.dataset.electricalSignal]?.signalValue;
      node.textContent = electricalSignalDisplay(value, node.dataset.electricalUnit);
    }
    const liveWires = new Set(project.electrical.simulation.energizedWires || []); document.querySelectorAll("[data-wire-id]").forEach((node) => node.classList.toggle("energized", liveWires.has(node.dataset.wireId)));
  }
  updateHmiAlarms(applyInputFaults({ ...sim.values, ...sim.outputs }, simulationFaults));
  if (!traceReplay && inputOverride === null) sessionOperations = recordOperationsScan(sessionOperations, sim.outputs, dt, tags.outputs, previousOutputs);
  lastScanMs = Math.round((performance.now() - started) * 100) / 100; scans++; sampleHmiHistory(); logEvent("scan", `Scan completed in ${lastScanMs} ms`, { durationMs:lastScanMs, outputs:{ ...sim.outputs } });
  if (traceRecording) { traceFrames.push({ dt, inputs:{ ...inputs }, numericInputs, faults:structuredClone(simulationFaults), outputs:{ ...sim.outputs }, timers:structuredClone(sim.timers || {}), processValues:{ ...sim.processValues }, state:structuredClone(sim) }); if (traceFrames.length > 5000) { const discarded = traceFrames.shift(); traceInitial = discarded.state || traceInitial; traceInitialFaults = structuredClone(discarded.faults || []); traceBreakpoints = shiftHistoricalBreakpoints(traceBreakpoints); } }
  if (traceReplay) { const expected = traceFrames[traceCursor - 1]; if (JSON.stringify(expected.outputs) !== JSON.stringify(sim.outputs) || JSON.stringify(expected.timers) !== JSON.stringify(sim.timers || {}) || JSON.stringify(expected.processValues) !== JSON.stringify(sim.processValues || {}) || JSON.stringify(expected.state?.programState || {}) !== JSON.stringify(sim.programState || {}) || JSON.stringify(expected.state?.taskState || {}) !== JSON.stringify(sim.taskState || {}) || JSON.stringify(expected.state?.mixedState || {}) !== JSON.stringify(sim.mixedState || {})) traceMismatches.push({ scan:traceCursor, expected:expected.outputs, actual:sim.outputs, expectedProcess:expected.processValues, actualProcess:sim.processValues, expectedProgramState:structuredClone(expected.state?.programState || {}), actualProgramState:structuredClone(sim.programState || {}), expectedTaskState:structuredClone(expected.state?.taskState || {}), actualTaskState:structuredClone(sim.taskState || {}), expectedMixedState:structuredClone(expected.state?.mixedState || {}), actualMixedState:structuredClone(sim.mixedState || {}) }); }
  renderLadder(); updateSimulationHud(); if (sim.breakpointHit) { logEvent("breakpoint", `Paused before network ${sim.rungIndex + 1}`, { rungId:sim.breakpointHit }); if (runTimer) { clearInterval(runTimer); runTimer = null; toast(`Breakpoint · network ${sim.rungIndex + 1}`); updateStatus(); } } if (traceReplay && isHistoricalBreakpoint(traceBreakpoints, traceCursor, traceFrames.length) && runTimer) { clearInterval(runTimer); runTimer = null; window.adigunPaused = true; logEvent("historical-breakpoint", `Replay paused at historical scan ${traceCursor}`, { scan:traceCursor }); toast(`Historical breakpoint · scan ${traceCursor}`); showTrace(); updateStatus(); } if (traceReplay && traceCursor >= traceFrames.length) { traceReplay = false; if (runTimer) { clearInterval(runTimer); runTimer = null; } toast(`Replay complete · ${traceMismatches.length} divergence(s)`); updateStatus(); }
}
function ladderToStructuredText() { return project.rungs.filter((rung) => rung.coil).map((rung) => { const paths = rungPaths(rung).map((path) => path.length ? path.map((contact) => `${contact.mode === "NC" ? "NOT " : ""}${contact.tag}`).join(" AND ") : "TRUE"); return `${rung.coil} := ${paths.length > 1 ? `(${paths.join(") OR (")})` : paths[0]};`; }).join("\n"); }
function ladderToFbdBlocks() { return convertLadderToFbd(project.rungs, project); }
function makeDefaultSfc() {
  const inputs = inferTags().inputs, outputs = inferTags().outputs, idle = "idle", active = "run";
  return { initialStep: idle, outputs, steps: [{ id: idle, name: "Idle", actions: [] }, { id: active, name: "Running", actions: outputs.slice(0, 1) }], transitions: [{ id: "start", from: idle, to: active, condition: inputs[0] || "Start", mode: "NO" }, { id: "stop", from: active, to: idle, condition: inputs[1] || "Stop", mode: "NO" }] };
}
function bindFbdVirtualization(pane) {
  if (fbdVirtualEventsBound) return;
  fbdVirtualEventsBound = true;
  pane.addEventListener("scroll", () => {
    if ((project.fbdBlocks || []).length <= 100 || project.editorType !== "FBD" || workspaceView === "hmi" || fbdVirtualFrame) return;
    fbdVirtualFrame = requestAnimationFrame(() => { fbdVirtualFrame = 0; renderFbd(); });
  }, { passive:true });
}
function renderFbd() {
  const focusedHandle = $("#fbdBlocks").contains(document.activeElement) ? document.activeElement.dataset.fbdDragHandle : null;
  const root = $("#fbdBlocks"), blocks = project.fbdBlocks || [], types = ["AND", "OR", "NOT", "NAND", "NOR", "XOR", "XNOR", "TON", "TOF", "TP", "RTO", "CTU", "CTD", "R_TRIG", "F_TRIG", "ADD", "SUB", "MUL", "DIV", "GT", "LT", "EQ", "SCALE", "TRUE", "FALSE"], scaleLabels = ({ en:["Raw minimum","Raw maximum","Scaled minimum","Scaled maximum"], de:["Rohwert Minimum","Rohwert Maximum","Skalierter Mindestwert","Skalierter Höchstwert"], yo:["Iye aise tó kéré jù","Iye aise tó pọ̀ jù","Iye àbájáde tó kéré jù","Iye àbájáde tó pọ̀ jù"], pcm:["Raw minimum","Raw maximum","Scaled minimum","Scaled maximum"] })[language], scaleFields = [["rawMin",scaleLabels[0],0],["rawMax",scaleLabels[1],1000],["scaledMin",scaleLabels[2],0],["scaledMax",scaleLabels[3],100]];
  const pane = $("#fbdPane"), retained = [...fbdSelection, ...(fbdKeyboardWireStart == null ? [] : [blocks[fbdKeyboardWireStart.index]?.id])].filter(Boolean); bindFbdVirtualization(pane); const positions = blocks.map(fbdBlockPosition), virtualized = blocks.length > 100, scale = zoom / 100, visibleIndices = virtualized ? fbdVisibleBlockIndices(blocks, { left:pane.scrollLeft / scale, top:Math.max(0, pane.scrollTop / scale - 9), width:pane.clientWidth / scale, height:pane.clientHeight / scale }, retained) : blocks.map((_, index) => index); root.setAttribute("aria-setsize", String(blocks.length));
  root.innerHTML = blocks.length ? `<svg class="fbd-wires" aria-hidden="true"></svg>${visibleIndices.map((index) => { const block = blocks[index], value = sim.values[block.outputTag], shown = typeof value === "boolean" ? String(value).toUpperCase() : Number.isFinite(Number(value)) ? String(value) : "0", inputs = block.inputs || []; return `<article class="fbd-block" data-fbd-node="${index}"><div class="fbd-index">${String(index + 1).padStart(2, "0")}</div><div class="fbd-input-ports">${inputs.map((tag, inputIndex) => `<button type="button" class="fbd-port fbd-input-port" data-fbd-input-handle="${index}" data-fbd-input-index="${inputIndex}" aria-label="Connect input ${escapeAttr(tag)} on block ${index + 1}">${escapeHtml(tag)}</button>`).join("")}</div><label>Function<select data-fbd-index="${index}" data-fbd-field="type">${types.map((type) => `<option ${type === block.type ? "selected" : ""}>${type}</option>`).join("")}</select></label><label>Inputs<input data-fbd-index="${index}" data-fbd-field="inputs" value="${escapeAttr(inputs.join(", "))}" placeholder="Start, Permit"></label><label>Output tag<input data-fbd-index="${index}" data-fbd-field="outputTag" value="${escapeAttr(block.outputTag || "")}"></label>${["CTU", "CTD"].includes(block.type) ? `<label>Count value tag (numeric)<input data-fbd-index="${index}" data-fbd-field="countTag" value="${escapeAttr(block.countTag || "")}" placeholder="PartCount"></label>` : ""}${["TON", "TOF", "TP", "RTO", "CTU", "CTD"].includes(block.type) ? `<label>${["CTU", "CTD"].includes(block.type) ? "Count preset" : "Preset ms"}<input type="number" min="1" data-fbd-index="${index}" data-fbd-field="preset" value="${Number(block.preset) || 1000}"></label>` : ""}${block.type === "SCALE" ? scaleFields.map(([key,label,fallback]) => `<label>${label}<input type="number" step="any" data-fbd-index="${index}" data-fbd-field="${key}" value="${Number.isFinite(Number(block[key])) ? block[key] : fallback}"></label>`).join("") : ""}<span class="fbd-value">${escapeHtml(block.outputTag || "Output")} = ${escapeHtml(shown)}${["CTU", "CTD"].includes(block.type) ? ` · CV ${sim.counters?.[block.id]?.count || 0}` : ""}</span><div class="fbd-output-ports"><button type="button" class="fbd-port fbd-output-port" data-fbd-output-handle="${index}" data-fbd-output-kind="main">${escapeHtml(block.outputTag || "Output")} ◉</button>${fbdWrittenTags(block).includes(block.countTag) && block.countTag !== block.outputTag ? `<button type="button" class="fbd-port fbd-output-port" data-fbd-output-handle="${index}" data-fbd-output-kind="cv">CV ${escapeHtml(block.countTag)} ◉</button>` : ""}</div><button class="tag-remove" data-fbd-delete="${index}" aria-label="Delete function block">×</button></article>`; }).join("")}` : '<p class="empty-message">Add a function block and connect its output ports to downstream inputs.</p>';
  const feedbackByBlock = validateFbdBlocks(project).reduce((map, issue) => { if (issue.blockIndex != null) (map[issue.blockIndex] ||= []).push(issue); return map; }, {}), feedbackCopy = fbdValidationCopy[language] || fbdValidationCopy.en;
  for (const index of visibleIndices) { const status = document.createElement("div"), issues = feedbackByBlock[index] || []; status.className = `fbd-validation-feedback ${issues.length ? "has-errors" : "is-valid"}`; status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite"); status.textContent = issues.length ? `${feedbackCopy.review}: ${issues.map(fbdIssueText).slice(0,3).join(" · ")}` : feedbackCopy.valid; root.querySelector(`[data-fbd-node="${index}"]`).append(status); }
  const accessibilityCopy = fbdAccessibilityCopy[language] || fbdAccessibilityCopy.en; $("#fbdKeyboardHelp").textContent = accessibilityCopy.wiringHelp;
  for (const index of visibleIndices) { const block = blocks[index], node = root.querySelector(`[data-fbd-node="${index}"]`), ports = node.querySelector(".fbd-input-ports"); for (let inputIndex=(block.inputs || []).length; inputIndex<requiredFbdInputs(block.type); inputIndex++) { const port = document.createElement("button"); port.type = "button"; port.className = "fbd-port fbd-input-port fbd-empty-input-port"; port.dataset.fbdInputHandle = index; port.dataset.fbdInputIndex = inputIndex; port.textContent = "＋"; ports.append(port); } node.querySelectorAll("[data-fbd-input-handle]").forEach((port) => { port.setAttribute("aria-label", `${accessibilityCopy.inputs} ${Number(port.dataset.fbdInputIndex)+1}. ${accessibilityCopy.wiringHelp}`); port.setAttribute("aria-describedby", "fbdKeyboardHelp"); port.addEventListener("keydown", handleFbdPortKeydown); }); node.querySelectorAll("[data-fbd-output-handle]").forEach((output) => { const tag = output.dataset.fbdOutputKind === "cv" ? `CV ${block.countTag}` : block.outputTag || ""; output.setAttribute("aria-label", `${accessibilityCopy.output} ${tag}. ${accessibilityCopy.wiringHelp}`); output.setAttribute("aria-describedby", "fbdKeyboardHelp"); output.addEventListener("keydown", handleFbdPortKeydown); }); }
  root.style.position = "relative"; root.style.marginTop = "9px"; root.style.zoom = `${zoom}%`;
  const canvasSize = fbdCanvasSize(blocks); root.style.width = `${canvasSize.width}px`; root.style.height = `${canvasSize.height}px`;
  for (const index of visibleIndices) {
    const block = blocks[index], node = root.querySelector(`[data-fbd-node="${index}"]`), position = positions[index];
    node.dataset.fbdBlockId = block.id; node.style.left = `${position.x}px`; node.style.top = `${position.y}px`; fbdBlockHeights.set(block.id, node.offsetHeight);
    node.insertAdjacentHTML("afterbegin", `<button type="button" class="fbd-drag-handle" data-fbd-drag-handle="${escapeAttr(block.id)}" aria-label="Move function block ${index + 1}" aria-pressed="${fbdSelection.has(block.id)}">⠿</button>`);
    node.classList.toggle("selected", fbdSelection.has(block.id));
    node.addEventListener("contextmenu", (event) => { if (!fbdSelection.has(block.id)) { fbdSelection.clear(); fbdSelection.add(block.id); root.querySelectorAll(".fbd-block").forEach((item) => item.classList.toggle("selected", fbdSelection.has(item.dataset.fbdBlockId))); } const copy = contextCopy[language] || contextCopy.en; showContextMenu(event, [{label:copy.copyBlocks,action:() => copyFbdSelection()},{label:copy.cutBlocks,action:() => copyFbdSelection(true)},{label:copy.duplicateBlocks,action:duplicateFbdSelection},{separator:true},{label:copy.deleteBlocks,danger:true,action:deleteFbdSelection}], copy.fbdMenu); });
  }
  drawFbdConnections(root, blocks);
  root.querySelectorAll("[data-fbd-index]").forEach((field) => field.addEventListener("change", () => { pushHistory(); const block = blocks[Number(field.dataset.fbdIndex)], key = field.dataset.fbdField; block[key] = key === "inputs" ? field.value.split(",").map((x) => x.trim()).filter(Boolean) : ["preset", "rawMin", "rawMax", "scaledMin", "scaledMax"].includes(key) ? Number(field.value) : field.value; if (key === "type" && ["TON", "TOF", "TP", "RTO", "CTU", "CTD"].includes(block.type) && !Number(block.preset)) block.preset = 1000; if (key === "type" && block.type === "SCALE") Object.assign(block, { rawMin:0, rawMax:1000, scaledMin:0, scaledMax:100 }); persist(); render(); }));
  root.querySelectorAll("[data-fbd-delete]").forEach((button) => button.addEventListener("click", () => { pushHistory(); blocks.splice(Number(button.dataset.fbdDelete), 1); render(); persist(); }));
  root.querySelectorAll("[data-fbd-drag-handle]").forEach((handle) => handle.addEventListener("click", () => {
    if (fbdSuppressClick) { fbdSuppressClick = false; return; }
    const id = handle.dataset.fbdDragHandle;
    if (fbdSelection.has(id)) fbdSelection.delete(id); else fbdSelection.add(id);
    root.querySelectorAll("[data-fbd-drag-handle]").forEach((item) => { item.setAttribute("aria-pressed", String(fbdSelection.has(item.dataset.fbdDragHandle))); item.closest(".fbd-block").classList.toggle("selected", fbdSelection.has(item.dataset.fbdDragHandle)); });
  }));
  root.querySelectorAll("[data-fbd-drag-handle]").forEach((handle) => handle.addEventListener("keydown", (event) => {
    const directions = { ArrowLeft:[-FBD_GRID,0], ArrowRight:[FBD_GRID,0], ArrowUp:[0,-FBD_GRID], ArrowDown:[0,FBD_GRID] };
    if (!directions[event.key]) return;
    event.preventDefault(); const id = handle.dataset.fbdDragHandle, selected = fbdSelection.has(id) ? [...fbdSelection] : [id], origins = Object.fromEntries(blocks.map((block,index) => [block.id, fbdBlockPosition(block,index)]));
    pushHistory(); project.fbdBlocks = moveFbdBlocks(blocks, selected, origins, ...directions[event.key], true); render(); persist(); root.querySelector(`[data-fbd-drag-handle="${CSS.escape(id)}"]`)?.focus();
  }));
  if (focusedHandle) root.querySelector(`[data-fbd-drag-handle="${CSS.escape(focusedHandle)}"]`)?.focus({ preventScroll:true });
}
function drawFbdConnections(root, blocks) {
  const svg = root.querySelector(".fbd-wires"); if (!svg) return;
  const box = root.getBoundingClientRect(), scale = (parseFloat(root.style.zoom) || 100) / 100, size = fbdCanvasSize(blocks); svg.setAttribute("viewBox", `0 0 ${size.width} ${size.height}`); svg.setAttribute("width", size.width); svg.setAttribute("height", size.height);
  const anchors = new Map();
  for (const port of root.querySelectorAll("[data-fbd-output-handle], [data-fbd-input-handle]")) {
    const { fbdInputHandle, fbdInputIndex, fbdOutputHandle, fbdOutputKind } = port.dataset;
    const key = fbdOutputHandle === undefined ? `${fbdInputHandle}:in:${fbdInputIndex}` : `${fbdOutputHandle}:out:${fbdOutputKind}`;
    anchors.set(key, { port, point:null });
  }
  const point = (blockIndex, inputIndex = null, outputKind = "main") => {
    const key = inputIndex == null ? `${blockIndex}:out:${outputKind}` : `${blockIndex}:in:${inputIndex}`;
    const anchor = anchors.get(key);
    if (anchor) {
      if (anchor.point) return anchor.point;
      const rect = anchor.port.getBoundingClientRect();
      anchor.point = { x:(rect.left - box.left + rect.width / 2) / scale, y:(rect.top - box.top + rect.height / 2) / scale };
      return anchor.point;
    }
    const block = blocks[blockIndex];
    const position = fbdBlockPosition(block, blockIndex), height = fbdBlockHeights.get(block.id) || (block.type === "SCALE" || ["CTU", "CTD"].includes(block.type) ? 300 : 240);
    if (inputIndex == null) { const offset = fbdWrittenTags(block).length > 1 ? (outputKind === "cv" ? 15 : -15) : 0; return { x:position.x + 370, y:position.y + height / 2 + offset }; }
    const inputs = block.inputs || [], count = Math.max(inputs.length, requiredFbdInputs(block.type)), tag = inputs[inputIndex] || "", portWidth = Math.min(145, Math.max(42, tag.length * 6 + 18));
    return { x:position.x - 9 - portWidth / 2, y:position.y + height / 2 + (inputIndex - (count - 1) / 2) * 22 };
  };
  const paths = [], sourceByTag = new Map(); blocks.forEach((block, index) => { for (const tag of fbdWrittenTags(block)) if (!sourceByTag.has(tag)) sourceByTag.set(tag, { index, kind:tag === block.outputTag ? "main" : "cv" }); });
  for (const [targetIndex, block] of blocks.entries()) for (const [inputIndex, tag] of (block.inputs || []).entries()) {
    const source = sourceByTag.get(tag); if (!source) continue;
    const a = point(source.index, null, source.kind), b = point(targetIndex, inputIndex), x1 = a.x, y1 = a.y, x2 = b.x, y2 = b.y, bend = Math.max(24, Math.abs(x2 - x1) / 2);
    paths.push(`<path d="M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}"/>`);
  }
  svg.innerHTML = paths.join("");
}
function getActiveSfcStep(model) {
  return model.steps?.find((step) => step.id === sim.activeStep)?.id ?? getSfcInitialStep(model)?.id;
}

function renderSfc() {
  const root = $("#sfcChart"), model = project.sfc || makeDefaultSfc(); project.sfc = model;
  const steps = model.steps || [], inputTags = inferTags().inputs;
  const initialStep = getSfcInitialStep(model)?.id;
  const initialSelect = $("#sfcInitialStep"), initialLabel = $("#sfcInitialStepLabel");
  const copy = sfcAccessibilityCopy[language] || sfcAccessibilityCopy.en;
  const signature = JSON.stringify(steps.map(({ id, name }) => [id, name]));
  if (initialSelect.dataset.steps !== signature) {
    initialSelect.replaceChildren(...steps.map(({ id, name }) => new Option(name || id, id)));
    initialSelect.dataset.steps = signature;
  }
  if (initialSelect.value !== (initialStep ?? "")) initialSelect.value = initialStep ?? "";
  initialSelect.disabled = !steps.length;
  if (initialLabel.textContent !== copy.initial) initialLabel.textContent = copy.initial;
  const activeStep = getActiveSfcStep(model);
  root.innerHTML = `<div class="sfc-steps">${steps.map((step, index) => `<article class="sfc-step ${activeStep === step.id ? "active" : ""}" data-sfc-step="${escapeAttr(step.id)}"><span class="step-number">${step.id === initialStep ? "●" : index + 1}</span><label>Step name<input data-step-id="${escapeAttr(step.id)}" data-step-field="name" value="${escapeAttr(step.name)}"></label><label>Active outputs<input data-step-id="${escapeAttr(step.id)}" data-step-field="actions" value="${escapeAttr((step.actions || []).join(", "))}" placeholder="Motor, Lamp"></label><button class="tag-remove" data-step-delete="${escapeAttr(step.id)}" aria-label="Delete step">×</button></article>`).join("")}</div><div class="sfc-transitions"><h3>TRANSITIONS</h3>${(model.transitions || []).map((transition, index) => `<div class="sfc-transition" data-sfc-transition="${index}"><select data-transition-index="${index}" data-transition-field="from">${steps.map((step) => `<option value="${escapeAttr(step.id)}" ${step.id === transition.from ? "selected" : ""}>${escapeHtml(step.name)}</option>`).join("")}</select><span>→</span><select data-transition-index="${index}" data-transition-field="to">${steps.map((step) => `<option value="${escapeAttr(step.id)}" ${step.id === transition.to ? "selected" : ""}>${escapeHtml(step.name)}</option>`).join("")}</select><input data-transition-index="${index}" data-transition-field="condition" value="${escapeAttr(transition.condition)}" list="sfcInputTags" aria-label="Transition condition"><select data-transition-index="${index}" data-transition-field="mode"><option value="NO" ${transition.mode !== "NC" ? "selected" : ""}>NO</option><option value="NC" ${transition.mode === "NC" ? "selected" : ""}>NC</option></select><button class="tag-remove" data-transition-delete="${index}" aria-label="Delete transition">×</button></div>`).join("")}</div><datalist id="sfcInputTags">${inputTags.map((tag) => `<option value="${escapeAttr(tag)}">`).join("")}</datalist>`;
  root.querySelectorAll("[data-step-id]").forEach((field) => field.addEventListener("change", () => { const step = steps.find((item) => item.id === field.dataset.stepId); if (!step) return; pushHistory(); step[field.dataset.stepField] = field.dataset.stepField === "actions" ? field.value.split(",").map((x) => x.trim()).filter(Boolean) : field.value; model.outputs = [...new Set(steps.flatMap((item) => item.actions || []))]; render(); persist(); }));
  root.querySelectorAll("[data-transition-index]").forEach((field) => field.addEventListener("change", () => { pushHistory(); model.transitions[Number(field.dataset.transitionIndex)][field.dataset.transitionField] = field.value; render(); persist(); }));
  root.querySelectorAll("[data-step-delete]").forEach((button) => button.addEventListener("click", () => { if (steps.length <= 1) { toast("SFC needs at least one step"); return; } pushHistory(); const id = button.dataset.stepDelete; model.steps = steps.filter((step) => step.id !== id); model.transitions = model.transitions.filter((transition) => transition.from !== id && transition.to !== id); if (model.initialStep === id) model.initialStep = model.steps[0].id; render(); persist(); }));
  root.querySelectorAll("[data-transition-delete]").forEach((button) => button.addEventListener("click", () => { pushHistory(); model.transitions.splice(Number(button.dataset.transitionDelete), 1); render(); persist(); }));
}
function hmiModel() { project.hmi ||= { title:"Main HMI", widgets:[], alarms:[], alarmEvents:[], recipes:[] }; ensureHmiScreens(project.hmi); project.hmi.alarms ||= []; project.hmi.alarmEvents ||= []; project.hmi.recipes ||= []; return project.hmi; }
const processFields = { tank:["initial","capacity","fillRate","drainRate"], conveyor:["initial","speed","length"], motor:["initial","ratedSpeed","responseSeconds"], thermal:["initial","ambient","heatRate","coolingRate","passiveCoolingRate"], pump:["maxFlow","head","maxHead"], pid:["setpoint","kp","ki","kd","min","max"] };
const processLabels = { initial:"Initial value",capacity:"Capacity",fillRate:"Fill rate / s",drainRate:"Drain rate / s",speed:"Speed / s",length:"Length",ratedSpeed:"Rated speed",responseSeconds:"Response seconds",ambient:"Ambient °C",heatRate:"Heater rate °C / s",coolingRate:"Cooler rate °C / s",passiveCoolingRate:"Passive ambient loss / s",maxFlow:"Maximum flow",head:"System head",maxHead:"Maximum head",setpoint:"Setpoint",kp:"Kp",ki:"Ki",kd:"Kd",min:"Output minimum",max:"Output maximum" };
function showProcessManager() { const types = Object.keys(processFields), inputs = inferTags().inputs, analogTags = (project.tags || []).filter((tag) => tag.type !== "BOOL").map((tag) => tag.name); const drawParams = (type) => { const base = defaultProcessModel(type, "preview", "Process", inputs[0] || "", "ProcessValue"); return processFields[type].map((key) => `<label class="field">${processLabels[key]}<input type="number" step="any" id="processParam-${key}" value="${base[key]}"></label>`).join(""); };
  const form = (type) => `<label class="field">Model<select id="processType">${types.map((item) => `<option value="${item}" ${item === type ? "selected" : ""}>${item[0].toUpperCase()}${item.slice(1)}</option>`).join("")}</select></label><label class="field">Name<input id="processName" value="${type[0].toUpperCase()}${type.slice(1)} ${project.processes.length + 1}"></label><label class="field">${type === "thermal" ? "Heater input" : "Run / enable input"}<select id="processControlTag"><option value="">${type === "pid" ? "Always enabled" : "Select digital input"}</option>${inputs.map((tag, index) => `<option value="${escapeAttr(tag)}" ${index === 0 && type !== "pid" ? "selected" : ""}>${escapeHtml(tag)}</option>`).join("")}</select></label><label class="field">${type === "pid" ? "Process variable input" : type === "tank" ? "Drain input" : type === "thermal" ? "Cooler input (optional)" : "Secondary input (optional)"}<select id="processInputTag"><option value="">None</option>${(type === "pid" ? analogTags : inputs).map((tag, index) => `<option value="${escapeAttr(tag)}" ${index === 0 && type === "pid" ? "selected" : ""}>${escapeHtml(tag)}</option>`).join("")}</select></label><label class="field">Output tag<input id="processOutputTag" value="${type[0].toUpperCase()}${type.slice(1)}Value"></label><div class="process-param-grid">${drawParams(type)}</div><div class="modal-actions"><button class="primary" id="processAdd" ${inputs.length || type === "pid" ? "" : "disabled"}>Add process model</button></div>`;
  const draw = (type = types[0]) => { const models = project.processes || []; modal("Process simulation models", `<div class="modal-body"><p class="safety-copy">Educational, deterministic process models run after each PLC scan. Values are local simulation signals; no physical I/O is connected.</p><div class="project-list">${models.map((model) => `<div class="project-row"><span class="project-open"><b>${escapeHtml(model.name)} · ${escapeHtml(model.type)}</b><small>${escapeHtml(model.outputTag)}${model.controlTag ? ` · ${escapeHtml(model.controlTag)}` : ""}${model.secondaryTag ? ` · ${escapeHtml(model.secondaryTag)}` : ""}</small></span><button data-process-delete="${escapeAttr(model.id)}" title="Remove process">×</button></div>`).join("") || '<p class="safety-copy">No process models configured.</p>'}</div><hr>${form(type)}</div>`); $("#processType").onchange = () => draw($("#processType").value); $("#processAdd").onclick = () => { const selected = $("#processType").value, name = $("#processName").value.trim(), outputTag = $("#processOutputTag").value.trim(), controlTag = $("#processControlTag").value, inputTag = $("#processInputTag").value; if (!name || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(outputTag)) { toast("Enter a name and a valid output tag"); return; } if (selected !== "pid" && !controlTag) { toast("Choose a digital run input"); return; } if (selected === "pid" && !inputTag) { toast("Choose a numeric process variable"); return; } const existing = project.tags.find((tag) => tag.name === outputTag); if (existing && existing.type === "BOOL") { toast("Process output tag must be numeric"); return; } pushHistory(); project.processes ||= []; const model = defaultProcessModel(selected, crypto.randomUUID(), name, controlTag, outputTag, inputTag, ["tank","thermal"].includes(selected) ? inputTag : ""); for (const field of processFields[selected]) model[field] = Number($("#processParam-" + field).value); project.processes.push(model); if (!existing) project.tags.push({ name:outputTag, type:"REAL", role:"internal", address:"" }); $("#modal").close(); render(); persist(); }; document.querySelectorAll("[data-process-delete]").forEach((button) => button.addEventListener("click", () => { if (!confirm("Remove this simulated process model?")) return; pushHistory(); project.processes = (project.processes || []).filter((item) => item.id !== button.dataset.processDelete); persist(); draw(type); renderProcessPanel(); })); };
  project.processes ||= []; draw(types[0]); }
function renderProcessPanel() { const root = $("#processPanel"); if (!root) return; const models = project.processes || [], units = { tank:"%",conveyor:"m",motor:"rpm",thermal:"°C",pump:"L/min",pid:"%" }; root.innerHTML = models.length ? `<div class="process-panel-title">2D PROCESS VIEW · EDUCATIONAL · TAG BOUND</div><div class="process-twin-wrap">${renderProcessTwin(models, sim.processValues || {}, language)}</div><div class="process-cards">${models.map((model) => { const value = Number(sim.processValues?.[model.outputTag] ?? model.initial ?? 0), max = model.type === "tank" ? model.capacity : model.type === "conveyor" ? model.length : model.type === "motor" ? model.ratedSpeed : model.type === "pump" ? model.maxFlow : model.type === "pid" ? model.max : Math.max(100, value); const pct = Math.max(0, Math.min(100, value / (Number(max) || 100) * 100)); return `<article class="process-card"><b>${escapeHtml(model.name)}</b><span>${escapeHtml(model.type)} · ${escapeHtml(model.outputTag)}</span><div class="process-meter ${escapeAttr(model.type)}"><i style="width:${pct}%;height:${pct}%"></i></div><strong>${formatLocaleNumber(Number.isFinite(value) ? value : 0,language,1)} ${units[model.type] || ""}</strong></article>`; }).join("")}</div>` : ""; }
function updateHmiAlarms(values = { ...sim.values, ...sim.outputs }) { const model = hmiModel(), result = evaluateAlarms(model, values); if (!result.events.length) return; model.alarms = result.alarms; model.alarmEvents = retainAlarmEvents(model.alarmEvents,result.events,model.alarmHistoryLimit); for (const event of result.events) logEvent("alarm", `${event.type}: ${event.tag} · ${event.priority}`, event); persist(); }
function hmiTagValue(tag) { return sim.outputs[tag] ?? sim.values[tag] ?? false; }
function addHmiWidget(type, position = null) { if (!["switch", "lamp", "value", "trend"].includes(type)) return; const copy = hmiScreenCopy[language] || hmiScreenCopy.en, model = hmiModel(), tags = inferTags(), options = type === "switch" ? tags.inputs : type === "lamp" ? tags.outputs : [...new Set([...tags.inputs,...tags.outputs])]; if (!options.length) { toast(copy.noTags); return; } pushHistory(); const index = model.widgets.length, widget = { id:crypto.randomUUID(), type, label:copy.widgetLabels[type], tag:options[0], col:position?.col ?? index % 6 + 1, row:position?.row ?? Math.floor(index / 6) + 1, offsetX:position?.offsetX ?? 0, offsetY:position?.offsetY ?? 0 }; model.widgets.push(widget); selectedHmiWidgetId = widget.id; workspaceView = "hmi"; localStorage.setItem("adigun-workspace-view", workspaceView); render(); persist(); }
function sampleHmiHistory() { const widgets = project.hmi?.widgets || []; for (const tag of new Set(widgets.filter((widget) => widget.type === "trend").map((widget) => widget.tag))) { const raw = hmiTagValue(tag), numeric = Number(raw); appendTrendSample(hmiHistory, tag, { time:Date.now(), value:Number.isFinite(numeric) ? numeric : raw ? 1 : 0 }, preferences.trendRetention); } }
function renderHmi() {
  const model = hmiModel(), root = $("#hmiBoard"), tags = inferTags();
  const copy = hmiScreenCopy[language] || hmiScreenCopy.en;
  const previousScroll = {left:root.scrollLeft,top:root.scrollTop};
  const active = document.activeElement;
  const activeWidget = root.contains(active) ? active.closest("[data-hmi-widget]") : null;
  const focusAttribute = activeWidget && ["data-hmi-select", "data-hmi-toggle", "data-hmi-move", "data-hmi-field"]
    .find((attribute) => active.hasAttribute(attribute));
  const focusSelector = focusAttribute
    ? `[data-hmi-widget="${CSS.escape(activeWidget.dataset.hmiWidget)}"] [${focusAttribute}="${CSS.escape(active.getAttribute(focusAttribute))}"]`
    : null;
  if (!model.widgets.some((widget) => widget.id === selectedHmiWidgetId)) selectedHmiWidgetId = null;
  const gesturePointers = createSinglePointerGesture();
  const pointerPosition = (event) => { const bounds = root.getBoundingClientRect(), style = getComputedStyle(root), columns = style.gridTemplateColumns.split(" ").map(parseFloat).filter(Number.isFinite), gapX = parseFloat(style.columnGap)||12, gapY = parseFloat(style.rowGap)||12, paddingLeft = parseFloat(style.paddingLeft)||0, paddingTop = parseFloat(style.paddingTop)||0, cellH = root.querySelector("[data-hmi-widget]")?.getBoundingClientRect().height || 125; return hmiPointerPosition(event.clientX, event.clientY, bounds, { scrollLeft:root.scrollLeft, scrollTop:root.scrollTop, paddingLeft, paddingTop, cellW:columns[0]||115, cellH, gapX, gapY, snap:preferences.snap }); };
  $("#hmiScreenSelectLabel").firstChild.textContent = `${copy.screen} `; $("#hmiTitleLabel").firstChild.textContent = `${copy.name} `;
  $("#hmiScreenSelect").setAttribute("aria-label", copy.select); $("#hmiScreenSelect").innerHTML = model.screens.map((screen) => `<option value="${escapeAttr(screen.id)}">${escapeHtml(screen.title)}</option>`).join(""); $("#hmiScreenSelect").value = model.activeScreenId;
  for (const type of ["switch", "lamp", "value", "trend"]) { const button = $('[data-hmi-add="' + type + '"]'), label = copy[type]; button.setAttribute("aria-label", label); button.title = label; }
  const addScreenButton = $("#addHmiScreen"), deleteScreenButton = $("#deleteHmiScreen");
  addScreenButton.setAttribute("aria-label", copy.add); addScreenButton.title = copy.add;
  deleteScreenButton.setAttribute("aria-label", copy.remove); deleteScreenButton.title = copy.remove;
  $("#hmiTitle").value = model.title || "Main HMI";
  const optionsFor = (widget) => widget.type === "switch" ? tags.inputs : widget.type === "lamp" ? tags.outputs : [...new Set([...tags.inputs,...tags.outputs])];
  root.innerHTML = model.widgets.map((widget, index) => { const choices = optionsFor(widget); const col = Math.max(1, Math.min(6, Number(widget.col) || 1)), row = Math.max(1, Math.min(12, Number(widget.row) || 1)), value = hmiTagValue(widget.tag), samples = hmiHistory[widget.tag] || []; let view = "";
    if (widget.type === "switch") view = `<button class="hmi-switch ${value ? "on" : ""}" data-hmi-toggle="${escapeAttr(widget.id)}" aria-label="${escapeAttr(widget.label)}: ${escapeAttr(value ? copy.a11y.on : copy.a11y.off)}" aria-pressed="${Boolean(value)}"><span data-hmi-value="${escapeAttr(widget.id)}">${escapeHtml(value ? copy.a11y.on : copy.a11y.off)}</span></button>`;
    else if (widget.type === "lamp") view = `<div class="hmi-lamp ${value ? "on" : ""}" data-hmi-lamp="${escapeAttr(widget.id)}" role="img" aria-label="${escapeAttr(widget.label)}: ${escapeAttr(value ? copy.a11y.on : copy.a11y.off)}"><i></i><span data-hmi-value="${escapeAttr(widget.id)}">${escapeHtml(value ? copy.a11y.on : copy.a11y.off)}</span></div>`;
    else if (widget.type === "trend") view = `<div class="hmi-trend" data-hmi-trend="${escapeAttr(widget.id)}" role="img" aria-label="${escapeAttr(widget.label)}: ${escapeAttr(copy.a11y.trendFor)} ${escapeAttr(widget.tag)}">${trendSampleHeights(samples).map((height) => `<i style="height:${height}%"></i>`).join("")}</div>`;
    else view = `<output class="hmi-value" data-hmi-value="${escapeAttr(widget.id)}" aria-label="${escapeAttr(widget.label)}">${escapeHtml(String(value))}</output>`;
    return `<article class="hmi-widget ${selectedHmiWidgetId === widget.id ? "hmi-widget-selected" : ""}" style="grid-column:${col};grid-row:${row};transform:translate(${preferences.snap ? 0 : Number(widget.offsetX)||0}px,${preferences.snap ? 0 : Number(widget.offsetY)||0}px)" data-hmi-widget="${escapeAttr(widget.id)}"><button type="button" class="hmi-widget-title" data-hmi-select="${escapeAttr(widget.id)}" aria-label="${escapeAttr(copy.widgetProperties.title)}: ${escapeAttr(widget.label)}">${escapeHtml(widget.label)}</button><div class="hmi-widget-body">${view}<small>${escapeHtml(widget.tag)}</small></div><div class="hmi-widget-controls"><input data-hmi-field="label" data-hmi-id="${escapeAttr(widget.id)}" aria-label="${escapeAttr(copy.a11y.widgetLabel)}" value="${escapeAttr(widget.label)}"><select data-hmi-field="tag" data-hmi-id="${escapeAttr(widget.id)}" aria-label="${escapeAttr(copy.a11y.widgetTag)}">${choices.map((tag) => `<option value="${escapeAttr(tag)}" ${tag === widget.tag ? "selected" : ""}>${escapeHtml(tag)}</option>`).join("")}</select><span><button data-hmi-move="up" data-hmi-id="${escapeAttr(widget.id)}" aria-label="${escapeAttr(widget.label)}: ${escapeAttr(copy.a11y.moveUp)}">↑</button><button data-hmi-move="down" data-hmi-id="${escapeAttr(widget.id)}" aria-label="${escapeAttr(widget.label)}: ${escapeAttr(copy.a11y.moveDown)}">↓</button><button data-hmi-move="left" data-hmi-id="${escapeAttr(widget.id)}" aria-label="${escapeAttr(widget.label)}: ${escapeAttr(copy.a11y.moveLeft)}">←</button><button data-hmi-move="right" data-hmi-id="${escapeAttr(widget.id)}" aria-label="${escapeAttr(widget.label)}: ${escapeAttr(copy.a11y.moveRight)}">→</button><button data-hmi-delete="${escapeAttr(widget.id)}" aria-label="${escapeAttr(widget.label)}: ${escapeAttr(copy.a11y.deleteWidget)}">×</button></span></div></article>`;
  }).join("") || `<p class="empty-message">${escapeHtml(copy.empty)}</p>`;
  root.querySelectorAll("[data-hmi-widget]").forEach((card) => {
    let drag = null;
    card.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button,input,select,.hmi-widget-controls")) return;
      const widget = model.widgets.find((item) => item.id === card.dataset.hmiWidget); if (!widget) return;
      if (!gesturePointers.begin(event)) { event.preventDefault?.(); return; }
      drag = { pointerId:event.pointerId, startX:event.clientX, startY:event.clientY, widget, col:Number(widget.col)||1, row:Number(widget.row)||1, moved:false };
      card.setPointerCapture(event.pointerId); card.classList.add("drag-ready");
    });
    card.addEventListener("pointermove", (event) => {
      if (!drag || drag.pointerId !== event.pointerId || !gesturePointers.owns(event)) return;
      if (Math.abs(event.clientX-drag.startX) + Math.abs(event.clientY-drag.startY) > 6) drag.moved = true;
      if (!drag.moved) return;
      const position = pointerPosition(event);
      card.style.gridColumn = String(position.col); card.style.gridRow = String(position.row); card.style.transform = `translate(${position.offsetX}px,${position.offsetY}px)`; Object.assign(drag, position);
    });
    const finishDrag = (event) => { if (!drag || drag.pointerId !== event.pointerId || !gesturePointers.finish(event)) return; card.classList.remove("drag-ready"); if (drag.moved) { pushHistory(); Object.assign(drag.widget, { col:drag.col, row:drag.row, offsetX:drag.offsetX, offsetY:drag.offsetY }); persist(); render(); } drag = null; };
    card.addEventListener("pointerup", finishDrag); card.addEventListener("pointercancel", (event) => { if (!drag || drag.pointerId !== event.pointerId || !gesturePointers.finish(event)) return; drag = null; card.classList.remove("drag-ready"); render(); });
  });
  root.querySelectorAll("[data-hmi-select]").forEach((button) => button.addEventListener("click", () => { selectedHmiWidgetId = button.dataset.hmiSelect; renderHmi(); }));
  $("#hmiScreenSelect").onchange = () => { pushHistory(); selectHmiScreen(model, $("#hmiScreenSelect").value); selectedHmiWidgetId = null; renderHmi(); persist(); };
  $("#addHmiScreen").onclick = () => { const title = prompt(copy.prompt); if (!title?.trim()) { if (title !== null) toast(copy.required); return; } if (model.screens.length >= 50) { toast(copy.limit); return; } if (model.screens.some((screen) => screen.title.toLocaleLowerCase() === title.trim().toLocaleLowerCase())) { toast(copy.duplicate); return; } pushHistory(); addHmiScreen(model, title); renderHmi(); persist(); };
  $("#deleteHmiScreen").onclick = () => { if (model.screens.length <= 1) { toast(copy.last); return; } if (!confirm(copy.confirm)) return; pushHistory(); deleteActiveHmiScreen(model); renderHmi(); persist(); };
  $("#hmiTitle").onchange = () => { const title = $("#hmiTitle").value.trim(); if (!title) { toast(copy.required); $("#hmiTitle").value = model.title; return; } if (model.screens.some((screen) => screen.id !== model.activeScreenId && screen.title.toLocaleLowerCase() === title.toLocaleLowerCase())) { toast(copy.duplicate); $("#hmiTitle").value = model.title; return; } pushHistory(); renameHmiScreen(model, title); renderHmi(); persist(); };
  root.querySelectorAll("[data-hmi-field]").forEach((field) => field.addEventListener("change", () => { const widget = model.widgets.find((item) => item.id === field.dataset.hmiId); if (!widget) return; pushHistory(); widget[field.dataset.hmiField] = field.value; persist(); render(); }));
  root.querySelectorAll("[data-hmi-move]").forEach((button) => button.addEventListener("click", () => { const widget = model.widgets.find((item) => item.id === button.dataset.hmiId); if (!widget) return; pushHistory(); if (button.dataset.hmiMove === "up") widget.row = Math.max(1, widget.row - 1); if (button.dataset.hmiMove === "down") widget.row = Math.min(12, widget.row + 1); if (button.dataset.hmiMove === "left") widget.col = Math.max(1, widget.col - 1); if (button.dataset.hmiMove === "right") widget.col = Math.min(6, widget.col + 1); widget.offsetX = 0; widget.offsetY = 0; persist(); render(); }));
  root.querySelectorAll("[data-hmi-delete]").forEach((button) => button.addEventListener("click", () => { pushHistory(); model.widgets = model.widgets.filter((item) => item.id !== button.dataset.hmiDelete); render(); persist(); }));
  root.querySelectorAll("[data-hmi-toggle]").forEach((button) => button.addEventListener("click", () => { const widget = model.widgets.find((item) => item.id === button.dataset.hmiToggle); if (!widget || !tags.inputs.includes(widget.tag)) return; if (Object.hasOwn(forcedInputs, widget.tag)) { toast("Clear the forced value in Watch before using this switch"); return; } sim.values[widget.tag] = !Boolean(sim.values[widget.tag]); project.initialState ||= {}; project.initialState[widget.tag] = sim.values[widget.tag]; logEvent("hmi-input", `${widget.tag} set ${sim.values[widget.tag]}`); doScan(); persist(); }));
  document.querySelectorAll("#hmiPane [data-hmi-add], #editorToolboxDock [data-hmi-add]").forEach((button) => {
    let gesture = null, suppressClickUntil = 0;
    button.draggable = false; button.style.touchAction = "none";
    button.onpointerdown = (event) => { if (event.button !== 0) return; if (!gesturePointers.begin(event)) { event.preventDefault?.(); return; } gesture = { id:event.pointerId, x:event.clientX, y:event.clientY, moved:false }; button.setPointerCapture(event.pointerId); };
    button.onpointermove = (event) => { if (!gesture || gesture.id !== event.pointerId || !gesturePointers.owns(event)) return; if (Math.abs(event.clientX-gesture.x)+Math.abs(event.clientY-gesture.y) > 6) gesture.moved = true; if (gesture.moved) event.preventDefault(); };
    button.onpointerup = (event) => { if (!gesture || gesture.id !== event.pointerId || !gesturePointers.finish(event)) return; const moved = gesture.moved; gesture = null; if (!moved) return; suppressClickUntil = Date.now()+500; if (root.contains(document.elementFromPoint(event.clientX,event.clientY))) addHmiWidget(button.dataset.hmiAdd,pointerPosition(event)); };
    button.onpointercancel = (event) => { if (!gesture || gesture.id !== event.pointerId || !gesturePointers.finish(event)) return; gesture = null; };
    button.onclick = () => { if (Date.now() < suppressClickUntil) return; addHmiWidget(button.dataset.hmiAdd); };
  });
  renderHmiInspector(model,copy); root.scrollLeft = previousScroll.left; root.scrollTop = previousScroll.top;
  if (focusSelector) root.querySelector(focusSelector)?.focus({ preventScroll:true });
  renderHmiAlarms(); renderProcessPanel();
}
function showAlarmManager() {
  const copy = alarmUiCopy(), alarms = project.hmi?.alarms || [];
  modal(copy.manager, `<div class="modal-body"><div class="project-list">${alarms.map((alarm) => `<div class="project-row"><span class="project-open"><b>${escapeHtml(alarm.message)}</b><small>${escapeHtml(alarm.tag)} · ${escapeHtml(alarm.priority)} · ${alarm.active ? copy.active : copy.inactive}</small></span><button data-alarm-config-delete="${escapeAttr(alarm.id)}" title="${copy.remove}">×</button></div>`).join("") || `<p class="safety-copy">${copy.noneConfigured}</p>`}</div><div class="modal-actions"><button class="primary" id="alarmManagerAdd">${copy.add}</button></div></div>`);
  $("#alarmManagerAdd").onclick = showAlarmSetup;
  document.querySelectorAll("[data-alarm-config-delete]").forEach((button) => button.addEventListener("click", () => {
    const id = button.dataset.alarmConfigDelete, alarm = project.hmi.alarms.find((item) => item.id === id); if (!alarm || !confirm(`${copy.confirmDelete} ${alarm.message}?`)) return;
    pushHistory(); project.hmi.alarms = project.hmi.alarms.filter((item) => item.id !== id); const event = { alarmId:id, type:"removed", time:Date.now(), tag:alarm.tag, priority:alarm.priority }; project.hmi.alarmEvents = retainAlarmEvents(project.hmi.alarmEvents,[event],project.hmi.alarmHistoryLimit); logEvent("alarm", `removed: ${alarm.tag}`); persist(); renderHmiAlarms(); showAlarmManager();
  }));
}
function showAlarmSetup() {
  const copy = ({ en:{title:"Add simulated alarm",tag:"Tag",message:"Message",priority:"Priority",trigger:"Trigger",bool:"BOOL becomes true",above:"Numeric ≥ threshold",below:"Numeric ≤ threshold",threshold:"Threshold",hint:"Alarm values come from this local simulation only; this is not a hardware alarm."}, de:{title:"Simulierten Alarm hinzufügen",tag:"Variable",message:"Meldung",priority:"Priorität",trigger:"Auslöser",bool:"BOOL wird wahr",above:"Numerisch ≥ Grenzwert",below:"Numerisch ≤ Grenzwert",threshold:"Grenzwert",hint:"Alarmwerte stammen nur aus dieser lokalen Simulation; dies ist kein Hardwarealarm."}, yo:{title:"Fi ìkìlọ̀ àfarawé kún",tag:"Àmì",message:"Ọ̀rọ̀ ìkìlọ̀",priority:"Pàtàkì",trigger:"Ohun tó ń mú un ṣiṣẹ́",bool:"BOOL di òótọ́",above:"Nọ́ńbà ≥ ààlà",below:"Nọ́ńbà ≤ ààlà",threshold:"Ààlà",hint:"Àwọn iye ìkìlọ̀ wá láti inú àfarawé agbègbè yìí nìkan; kì í ṣe ìkìlọ̀ ẹ̀rọ."}, pcm:{title:"Add simulated alarm",tag:"Tag",message:"Message",priority:"Priority",trigger:"Wetin go trigger am",bool:"BOOL turn true",above:"Number ≥ threshold",below:"Number ≤ threshold",threshold:"Threshold",hint:"Alarm value come from this local simulation only; e no be hardware alarm."} })[language] || {title:"Add simulated alarm",tag:"Tag",message:"Message",priority:"Priority",trigger:"Trigger",bool:"BOOL becomes true",above:"Numeric ≥ threshold",below:"Numeric ≤ threshold",threshold:"Threshold",hint:"Alarm values come from this local simulation only; this is not a hardware alarm."};
  const tags = (project.tags || []).filter((tag) => tag.type === "BOOL" || ["INT", "REAL", "TIME"].includes(tag.type));
  const options = tags.map((tag) => `<option value="${escapeAttr(tag.name)}" data-type="${escapeAttr(tag.type || "BOOL")}">${escapeHtml(tag.name)} · ${escapeHtml(tag.type || "BOOL")}</option>`).join("");
  modal(copy.title, `<div class="modal-body"><label class="field">${copy.tag}<select id="alarmTag">${options}</select></label><label class="field">${copy.trigger}<select id="alarmCondition"><option value="bool">${copy.bool}</option><option value="gte">${copy.above}</option><option value="lte">${copy.below}</option></select></label><label class="field hidden" id="alarmThresholdField">${copy.threshold}<input id="alarmThreshold" type="number" step="any" value="0"></label><label class="field hidden" id="alarmHysteresisField">${({en:"Hysteresis",de:"Hysterese",yo:"Àlà ìpadà",pcm:"Hysteresis"})[language]}<input id="alarmHysteresis" type="number" step="any" min="0" value="0"></label><label class="field">${copy.message}<input id="alarmMessage" placeholder="${escapeAttr(copy.message)}"></label><label class="field">${copy.priority}<select id="alarmPriority"><option value="high">${language === "de" ? "Hoch" : language === "yo" ? "Gíga" : "High"}</option><option value="medium" selected>${language === "de" ? "Mittel" : language === "yo" ? "Àárín" : "Medium"}</option><option value="low">${language === "de" ? "Niedrig" : language === "yo" ? "Kéré" : "Low"}</option></select></label><p class="safety-copy">${copy.hint}</p><div class="modal-actions"><button class="primary" id="alarmCreate" ${tags.length ? "" : "disabled"}>${language === "de" ? "Alarm erstellen" : language === "yo" ? "Ṣẹ̀dá ìkìlọ̀" : "Create alarm"}</button></div></div>`);
  const syncCondition = () => { const selected = $("#alarmTag").selectedOptions[0], numeric = selected?.dataset.type !== "BOOL"; $("#alarmCondition").disabled = !numeric; $("#alarmCondition").querySelector('option[value="bool"]').disabled = numeric; if (!numeric) $("#alarmCondition").value = "bool"; else if ($("#alarmCondition").value === "bool") $("#alarmCondition").value = "gte"; $("#alarmThresholdField").classList.toggle("hidden", !numeric || $("#alarmCondition").value === "bool"); $("#alarmHysteresisField").classList.toggle("hidden", !numeric || $("#alarmCondition").value === "bool"); };
  $("#alarmTag").addEventListener("change", syncCondition); $("#alarmCondition").addEventListener("change", syncCondition); syncCondition();
  $("#alarmCreate").onclick = () => {
    const tag = $("#alarmTag").value, conditionType = $("#alarmCondition").value, threshold = Number($("#alarmThreshold").value);
    if (!tag) return;
    if (conditionType !== "bool" && (!$("#alarmThreshold").value.trim() || !Number.isFinite(threshold))) { toast(({en:"Enter a finite numeric threshold",de:"Geben Sie einen endlichen numerischen Grenzwert ein",yo:"Tẹ iye ààlà nọ́ńbà tí ó lópin",pcm:"Enter numeric threshold wey get finite value"})[language]); return; }
    const hysteresis = Number($("#alarmHysteresis").value);
    if (conditionType !== "bool" && (!$("#alarmHysteresis").value.trim() || !Number.isFinite(hysteresis) || hysteresis < 0)) { toast(({en:"Enter a finite non-negative hysteresis",de:"Geben Sie eine endliche, nicht negative Hysterese ein",yo:"Tẹ àlà ìpadà tí ó lópin, tí kì í ṣe odi",pcm:"Enter finite hysteresis wey no negative"})[language]); return; }
    const condition = conditionType === "bool" ? { kind:"bool" } : { kind:"threshold", operator:conditionType, threshold, hysteresis };
    const model = hmiModel(); pushHistory(); project.hmi = createAlarm(model, { tag, message:$("#alarmMessage").value, priority:$("#alarmPriority").value, condition }); const alarm = project.hmi.alarms.at(-1); project.hmi.alarmEvents = retainAlarmEvents(project.hmi.alarmEvents,[{ alarmId:alarm.id, type:"configured", time:Date.now(), tag:alarm.tag, priority:alarm.priority }],project.hmi.alarmHistoryLimit); $("#modal").close(); renderHmiAlarms(); persist();
  };
}
function alarmUiCopy() { return ({
  en:{ panel:"ALARMS",active:"active",manager:"Manage simulated alarms",history:"Alarm event history",inactive:"Inactive",acknowledged:"Acknowledged",unacknowledged:"Unacknowledged",shelved:"Shelved",suppressed:"Suppressed",ack:"Ack",shelve:"Shelve 5m",unshelve:"Unshelve",suppress:"Suppress",unsuppress:"Unsuppress",noneActive:"No active alarms.",noneConfigured:"No alarms configured.",noneEvents:"No alarm events recorded.",add:"＋ Add alarm",remove:"Delete alarm",confirmDelete:"Delete alarm",export:"Export history JSON",raised:"Raised",cleared:"Cleared",configured:"Configured",removed:"Removed",acknowledge:"Acknowledged",shelveEvent:"Shelved",suppressEvent:"Suppressed"},
  de:{ panel:"ALARME",active:"aktiv",manager:"Simulierte Alarme verwalten",history:"Alarmereignisse",inactive:"Inaktiv",acknowledged:"Bestätigt",unacknowledged:"Nicht bestätigt",shelved:"Zurückgestellt",suppressed:"Unterdrückt",ack:"Bestätigen",shelve:"5 Min. zurückstellen",unshelve:"Zurückstellung aufheben",suppress:"Unterdrücken",unsuppress:"Unterdrückung aufheben",noneActive:"Keine aktiven Alarme.",noneConfigured:"Keine Alarme konfiguriert.",noneEvents:"Keine Alarmereignisse erfasst.",add:"＋ Alarm hinzufügen",remove:"Alarm löschen",confirmDelete:"Alarm löschen",export:"Verlauf als JSON exportieren",raised:"Ausgelöst",cleared:"Zurückgesetzt",configured:"Konfiguriert",removed:"Entfernt",acknowledge:"Bestätigt",shelveEvent:"Zurückgestellt",suppressEvent:"Unterdrückt"},
  yo:{ panel:"ÀWỌN ÌKÌLỌ̀",active:"ń ṣiṣẹ́",manager:"Ṣàkóso àwọn ìkìlọ̀ àfarawé",history:"Ìtàn àwọn ìṣẹ̀lẹ̀ ìkìlọ̀",inactive:"Kò ṣiṣẹ́",acknowledged:"A ti jẹ́rìí",unacknowledged:"A kò tíì jẹ́rìí",shelved:"A dá dúró fún ìgbà díẹ̀",suppressed:"A ti pa mọ́",ack:"Jẹ́rìí",shelve:"Dá dúró fún ìṣẹ́jú 5",unshelve:"Tún mú ṣiṣẹ́",suppress:"Pa mọ́",unsuppress:"Yọ ìdènà kúrò",noneActive:"Kò sí ìkìlọ̀ tó ń ṣiṣẹ́.",noneConfigured:"A kò ṣètò ìkìlọ̀ kankan.",noneEvents:"A kò gba ìṣẹ̀lẹ̀ ìkìlọ̀ kankan sílẹ̀.",add:"＋ Fi ìkìlọ̀ kún",remove:"Pa ìkìlọ̀ rẹ́",confirmDelete:"Pa ìkìlọ̀ rẹ́",export:"Gba ìtàn jáde sí JSON",raised:"Dá sílẹ̀",cleared:"Parẹ́",configured:"Ṣètò",removed:"Yọ kúrò",acknowledge:"Jẹ́rìí",shelveEvent:"Dá dúró",suppressEvent:"Pa mọ́"},
  pcm:{ panel:"ALARMS",active:"dey active",manager:"Manage alarm wey simulation dey use",history:"Alarm events wey don happen",inactive:"No dey active",acknowledged:"Don acknowledge",unacknowledged:"Never acknowledge",shelved:"Shelved",suppressed:"Suppressed",ack:"Ack",shelve:"Shelve 5m",unshelve:"Unshelve",suppress:"Suppress",unsuppress:"Unsuppress",noneActive:"No active alarm.",noneConfigured:"No alarm set.",noneEvents:"No alarm event record.",add:"＋ Add alarm",remove:"Delete alarm",confirmDelete:"Delete alarm",export:"Export history JSON",raised:"Raised",cleared:"Cleared",configured:"Configured",removed:"Removed",acknowledge:"Acknowledged",shelveEvent:"Shelved",suppressEvent:"Suppressed"}
})[language] || { panel:"ALARMS",active:"active",manager:"Manage simulated alarms",history:"Alarm event history",inactive:"Inactive",acknowledged:"Acknowledged",unacknowledged:"Unacknowledged",shelved:"Shelved",suppressed:"Suppressed",ack:"Ack",shelve:"Shelve 5m",unshelve:"Unshelve",suppress:"Suppress",unsuppress:"Unsuppress",noneActive:"No active alarms.",noneConfigured:"No alarms configured.",noneEvents:"No alarm events recorded.",add:"＋ Add alarm",remove:"Delete alarm",confirmDelete:"Delete alarm",export:"Export history JSON",raised:"Raised",cleared:"Cleared",configured:"Configured",removed:"Removed",acknowledge:"Acknowledged",shelveEvent:"Shelved",suppressEvent:"Suppressed"}; }
function renderHmiAlarms() {
  const root = $("#hmiAlarmPanel"); if (!root) return;
  const copy = alarmUiCopy(), alarms = project.hmi?.alarms || [], active = alarms.filter((alarm) => alarm.active);
  root.innerHTML = `<div class="alarm-panel-head"><b>${copy.panel}</b><span>${active.length} ${copy.active}</span></div>${active.map((alarm) => {
    const shelved = alarm.shelvedUntil > Date.now(), condition = alarm.condition?.kind === "threshold" ? `${alarm.condition.operator === "lte" ? "≤" : "≥"} ${alarm.condition.threshold}` : "BOOL";
    return `<div class="alarm-row priority-${escapeAttr(alarm.priority)} ${alarm.suppressed ? "suppressed" : ""}"><strong>${escapeHtml(alarm.priority.toUpperCase())}</strong><span>${escapeHtml(alarm.message)} · ${escapeHtml(alarm.tag)} · ${escapeHtml(condition)}</span><small>${alarm.acknowledged ? copy.acknowledged : copy.unacknowledged}${shelved ? ` · ${copy.shelved}` : ""}${alarm.suppressed ? ` · ${copy.suppressed}` : ""}</small><button data-alarm-action="acknowledge" data-alarm-id="${escapeAttr(alarm.id)}" ${alarm.acknowledged ? "disabled" : ""}>${copy.ack}</button><button data-alarm-action="shelve" data-alarm-id="${escapeAttr(alarm.id)}">${shelved ? copy.unshelve : copy.shelve}</button><button data-alarm-action="suppress" data-alarm-id="${escapeAttr(alarm.id)}">${alarm.suppressed ? copy.unsuppress : copy.suppress}</button></div>`;
  }).join("") || `<p class="safety-copy">${copy.noneActive}</p>`}`;
  root.querySelectorAll("[data-alarm-action]").forEach((button) => button.addEventListener("click", () => {
    const model = hmiModel(), id = button.dataset.alarmId; project.hmi = setAlarmState(model, id, button.dataset.alarmAction);
    const changed = project.hmi.alarms.find((alarm) => alarm.id === id), type = button.dataset.alarmAction, event = { alarmId:id, type, time:Date.now(), tag:changed.tag, priority:changed.priority };
    project.hmi.alarmEvents = retainAlarmEvents(project.hmi.alarmEvents,[event],project.hmi.alarmHistoryLimit); logEvent("alarm", `${type}: ${changed.tag}`); persist(); renderHmiAlarms();
  }));
}
function showAlarmHistory() { const copy = alarmUiCopy(), model = hmiModel(), events = model.alarmEvents || [], retention = ({en:{label:"Event history limit",note:"Reducing the limit removes oldest events. Export first; Undo can restore this change."},de:{label:"Ereignisverlauf-Limit",note:"Ein kleineres Limit entfernt die ältesten Ereignisse. Zuerst exportieren; Rückgängig stellt die Änderung wieder her."},yo:{label:"Iye ìṣẹ̀lẹ̀ ìtàn",note:"Dídín iye kù máa yọ àwọn ìṣẹ̀lẹ̀ àtijọ́. Gba ìtàn jáde kọ́kọ́; Padà sẹ́yìn lè mú ìyípadà padà."},pcm:{label:"Event history limit",note:"Smaller limit go remove oldest events. Export first; Undo fit restore this change."}})[language]; modal(copy.history, `<div class="modal-body"><label class="field">${retention.label}<select id="alarmHistoryLimit"><option value="100">100</option><option value="500">500</option><option value="2000">2000</option></select></label><p class="safety-copy">${retention.note}</p><div class="event-list">${events.map((event) => { const key = event.type === "shelve" ? "shelveEvent" : event.type === "suppress" ? "suppressEvent" : event.type; return `<div class="event-row"><time>${escapeHtml(formatLocaleDateTime(event.time,language))}</time><b>${escapeHtml(copy[key] || event.type)}</b><span>${escapeHtml(event.tag)} · ${escapeHtml(copy[event.priority] || event.priority || "")}</span></div>`; }).join("") || `<p class="safety-copy">${copy.noneEvents}</p>`}</div><div class="modal-actions"><button class="secondary" id="alarmHistoryExport" ${events.length ? "" : "disabled"}>${copy.export}</button></div></div>`); $("#alarmHistoryLimit").value = String(normalizeAlarmHistoryLimit(model.alarmHistoryLimit)); $("#alarmHistoryLimit").onchange = () => { pushHistory(); model.alarmHistoryLimit = normalizeAlarmHistoryLimit($("#alarmHistoryLimit").value); model.alarmEvents = retainAlarmEvents(model.alarmEvents,[],model.alarmHistoryLimit); persist(); showAlarmHistory(); }; $("#alarmHistoryExport").onclick = () => { const blob = new Blob([JSON.stringify({ schema:"adigunsps-alarm-history-v1", events }, null, 2)], { type:"application/json" }); const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = "adigunsps-alarm-history.json"; link.click(); URL.revokeObjectURL(link.href); }; }
function exportTrendHistory() { const trendTags = [...new Set((project.hmi?.widgets || []).filter((widget) => widget.type === "trend").map((widget) => widget.tag))], history = Object.fromEntries(trendTags.map((tag) => [tag, hmiHistory[tag] || []])), samples = Object.values(history).reduce((count, series) => count + series.length, 0); if (!samples) { toast("No trend samples to export"); return; } const docLanguage = reportLanguage(), identity = brandPresentation(docLanguage, currentBrandTheme()), file = new Blob([createTrendHistoryCsv(project, history, identity, docLanguage)], { type:"text/csv;charset=utf-8" }), link = document.createElement("a"); link.href = URL.createObjectURL(file); link.download = "adigunsps-trend-history.csv"; link.click(); URL.revokeObjectURL(link.href); toast(t("exported")); }
function saveHmiRecipe(name) { if (!name?.trim()) return false; const model = hmiModel(); let values; try { values = captureRecipeInputs(inferTags().inputs, project.tags, recipeCurrentInputs()); } catch (error) { toast(error.message); return; } pushHistory(); project.hmi = saveRecipe(model, name, values); const recipe = project.hmi.recipes.at(-1); logEvent("recipe", `Saved ${recipe.name} version ${recipe.version}`); persist(); toast(`${recipeUiCopy().saved}: ${recipe.name} · v${recipe.version}`); return true; }
function recipeUiCopy() { return ({
  en:{title:"Input recipes",note:"Recipes store typed simulated inputs. Review changes before applying.",name:"Recipe name",save:"Save current inputs as recipe",empty:"No saved recipes yet.",review:"Review inputs",remove:"Delete recipe version",confirmDelete:"Delete this recipe version?",reviewTitle:"Review recipe inputs",tag:"Tag",before:"Current",after:"Recipe",apply:"Apply inputs",cancel:"Back to recipes",unchanged:"Unchanged",invalid:"Recipe inputs no longer match this project.",saved:"Recipe saved",applied:"Recipe inputs applied"},
  de:{title:"Eingangsrezepte",note:"Rezepte speichern typisierte simulierte Eingänge. Änderungen vor dem Anwenden prüfen.",name:"Rezeptname",save:"Aktuelle Eingänge als Rezept speichern",empty:"Noch keine Rezepte gespeichert.",review:"Eingänge prüfen",remove:"Rezeptversion löschen",confirmDelete:"Diese Rezeptversion löschen?",reviewTitle:"Rezepteingänge prüfen",tag:"Variable",before:"Aktuell",after:"Rezept",apply:"Eingänge anwenden",cancel:"Zurück zu Rezepten",unchanged:"Unverändert",invalid:"Die Rezepteingänge passen nicht mehr zu diesem Projekt.",saved:"Rezept gespeichert",applied:"Rezepteingänge angewendet"},
  yo:{title:"Àwọn ètò ìwọlé",note:"Àwọn ètò ń pa iye ìwọlé àfarawé mọ́. Ṣàyẹ̀wò ìyípadà kí o tó lò ó.",name:"Orúkọ ètò ìwọlé",save:"Fi àwọn ìwọlé pamọ́ gẹ́gẹ́ bí ètò",empty:"Kò sí ètò tí a fipamọ́ síbẹ̀.",review:"Ṣàyẹ̀wò ìwọlé",remove:"Pa ẹ̀dà ètò rẹ́",confirmDelete:"Pa ẹ̀dà ètò yìí rẹ́?",reviewTitle:"Ṣàyẹ̀wò àwọn ìwọlé ètò",tag:"Àmì",before:"Lọ́wọ́lọ́wọ́",after:"Ètò",apply:"Lo àwọn ìwọlé",cancel:"Padà sí àwọn ètò",unchanged:"Kò yípadà",invalid:"Àwọn ìwọlé ètò kò bá iṣẹ́ yìí mu mọ́.",saved:"A ti fi ètò pamọ́",applied:"A ti lo àwọn ìwọlé ètò"},
  pcm:{title:"Input recipes",note:"Recipes dey save typed simulation inputs. Check changes before you apply.",name:"Recipe name",save:"Save current inputs as recipe",empty:"No saved recipe yet.",review:"Check inputs",remove:"Delete recipe version",confirmDelete:"Delete this recipe version?",reviewTitle:"Check recipe inputs",tag:"Tag",before:"Current",after:"Recipe",apply:"Apply inputs",cancel:"Back to recipes",unchanged:"No change",invalid:"Recipe inputs no match this project again.",saved:"Recipe don save",applied:"Recipe inputs don apply"}
})[language]; }
function showRecipes() {
  const model = hmiModel(), copy = recipeUiCopy(), approvalCopy = recipeApprovalCopy(), member = accountAccess === "member";
  modal(copy.title, `<div class="modal-body"><p class="safety-copy">${copy.note}</p><div class="project-list">${model.recipes.map(recipe => `<div class="project-row"><span class="project-open"><b>${escapeHtml(recipe.name)} · v${formatLocaleNumber(recipe.version,language,0)}</b><small>${formatLocaleDateTime(recipe.createdAt,language)}</small></span><button data-recipe-apply="${escapeAttr(recipe.id)}">${copy.review}</button><button data-recipe-submit="${escapeAttr(recipe.id)}" ${member ? "" : "disabled"}>${approvalCopy.submit}</button><button data-recipe-delete="${escapeAttr(recipe.id)}" title="${copy.remove}">×</button></div>`).join("") || `<p class="safety-copy">${copy.empty}</p>`}</div><div class="modal-actions"><label class="field">${copy.name}<input id="recipeName" maxlength="120" required></label><button class="primary" id="saveRecipeButton">${copy.save}</button><button class="secondary" id="recipeCloudReview" ${member ? "" : "disabled"}>${approvalCopy.title}</button></div></div>`);
  $("#saveRecipeButton").onclick = () => { const field = $("#recipeName"); if (!field.value.trim()) field.value = ""; if (!field.reportValidity()) return; if (saveHmiRecipe(field.value)) showRecipes(); };
  document.querySelectorAll("[data-recipe-apply]").forEach(button => button.onclick = () => showRecipeReview(button.dataset.recipeApply));
  $("#recipeCloudReview").onclick = showRecipeApprovals;
  document.querySelectorAll("[data-recipe-submit]").forEach(button => button.onclick = async () => { const recipe = model.recipes.find(item => item.id === button.dataset.recipeSubmit); if (!recipe || accountAccess !== "member") return; button.disabled = true; try { await accountService.submitRecipeApproval(accountUser, project.name, recipe); toast(approvalCopy.submitted); } catch (error) { toast(`${approvalCopy.error}: ${error.message}`); } finally { button.disabled = false; } });

  document.querySelectorAll("[data-recipe-delete]").forEach(button => button.onclick = () => { if (!confirm(copy.confirmDelete)) return; pushHistory(); project.hmi.recipes = model.recipes.filter(item => item.id !== button.dataset.recipeDelete); persist(); showRecipes(); });
}
function recipeApprovalCopy() { return ({
 en:{title:"Cloud recipe reviews",submit:"Submit for review",submitted:"Recipe snapshot submitted",loading:"Loading reviews…",empty:"No recipe submissions.",pending:"Pending",approved:"Approved",rejected:"Rejected",approve:"Approve",reject:"Reject",snapshot:"Submitted inputs",comment:"Review comment",confirm:"Confirm decision",back:"Back",importCopy:"Import approved copy",imported:"Approved snapshot imported as a local copy",error:"Recipe review request failed",scope:"Independent admin review of a fixed recipe snapshot. This is not engineering or safety certification.",mismatch:"The recipe requires matching typed input tags in this project."},
 de:{title:"Cloud-Rezeptprüfungen",submit:"Zur Prüfung einreichen",submitted:"Rezeptstand eingereicht",loading:"Prüfungen werden geladen…",empty:"Keine eingereichten Rezepte.",pending:"Ausstehend",approved:"Genehmigt",rejected:"Abgelehnt",approve:"Genehmigen",reject:"Ablehnen",snapshot:"Eingereichte Eingänge",comment:"Prüfkommentar",confirm:"Entscheidung bestätigen",back:"Zurück",importCopy:"Genehmigte Kopie importieren",imported:"Genehmigter Stand als lokale Kopie importiert",error:"Rezeptprüfung fehlgeschlagen",scope:"Unabhängige Adminprüfung eines festen Rezeptstands. Keine technische oder Sicherheitszertifizierung.",mismatch:"Das Rezept benötigt passende typisierte Eingangsvariablen in diesem Projekt."},
 yo:{title:"Àyẹ̀wò ètò ìwọlé lórí awọsánmà",submit:"Firanṣẹ́ fún àyẹ̀wò",submitted:"A ti fi ẹ̀dà ètò ránṣẹ́",loading:"A ń gba àwọn àyẹ̀wò…",empty:"Kò sí ètò tí a fi ránṣẹ́.",pending:"Ó ń dúró",approved:"A fọwọ́ sí i",rejected:"A kọ̀ ọ́",approve:"Fọwọ́ sí i",reject:"Kọ̀ ọ́",snapshot:"Àwọn ìwọlé tí a fi ránṣẹ́",comment:"Ọ̀rọ̀ àyẹ̀wò",confirm:"Jẹ́rìí ìpinnu",back:"Padà",importCopy:"Gba ẹ̀dà tí a fọwọ́ sí",imported:"A ti gba ẹ̀dà tí a fọwọ́ sí gẹ́gẹ́ bí ẹ̀dà agbègbè",error:"Ìbéèrè àyẹ̀wò ètò kùnà",scope:"Alábòójútó mìíràn ń ṣàyẹ̀wò ẹ̀dà ètò tó dúró ṣinṣin. Kì í ṣe ìwé ẹ̀rí ẹ̀rọ tàbí ààbò.",mismatch:"Ètò náà nílò àwọn àmì ìwọlé tí irú wọn bá mu nínú iṣẹ́ yìí."},
 pcm:{title:"Cloud recipe reviews",submit:"Send for review",submitted:"Recipe snapshot don submit",loading:"Reviews dey load…",empty:"No recipe submission yet.",pending:"Dey wait",approved:"Approved",rejected:"Rejected",approve:"Approve",reject:"Reject",snapshot:"Inputs wey person submit",comment:"Review comment",confirm:"Confirm decision",back:"Back",importCopy:"Import approved copy",imported:"Approved snapshot don enter as local copy",error:"Recipe review request fail",scope:"Another admin dey review fixed recipe snapshot. E no be engineering or safety certificate.",mismatch:"Recipe need matching typed input tags for this project."}
 })[language]; }
function recipeSnapshotTable(values) { const copy = recipeApprovalCopy(); return `<div style="overflow:auto"><table><caption>${copy.snapshot}</caption><thead><tr><th>${recipeUiCopy().tag}</th><th>${recipeUiCopy().after}</th></tr></thead><tbody>${Object.entries(values || {}).map(([tag,value]) => `<tr><td>${escapeHtml(tag)}</td><td>${escapeHtml(String(value))}</td></tr>`).join("")}</tbody></table></div>`; }
async function showRecipeApprovals() {
 if (accountAccess !== "member" || !accountService) return showAccount();
 const isCurrent=workspaceScope.capture(),copy = recipeApprovalCopy(), requestedUser = accountUser.id;
 modal(copy.title, `<div class="modal-body"><p>${copy.loading}</p></div>`); $("#modal").dataset.view = "recipe-approvals";
 try {
  const rows = await accountService.listRecipeApprovals(accountUser);
  if (!isCurrent() || !$("#modal").open || $("#modal").dataset.view !== "recipe-approvals" || accountUser?.id !== requestedUser) return;
  const admin = accountService.isAdministrator(accountUser);
  const content = rows.map(row => { const decision = Array.isArray(row.adigun_recipe_decisions) ? row.adigun_recipe_decisions[0] : row.adigun_recipe_decisions, status = decision?.decision || "pending"; return `<div class="project-row"><div class="project-open"><b>${escapeHtml(row.project_name)} · ${escapeHtml(row.recipe_name)} · v${row.recipe_version}</b><small>${copy[status]} · ${formatLocaleDateTime(row.submitted_at,language)}</small><details><summary>${copy.snapshot}</summary>${recipeSnapshotTable(row.recipe_values)}</details>${decision?.comment ? `<p>${escapeHtml(decision.comment)}</p>` : ""}</div>${!decision && admin && row.user_id !== requestedUser ? `<button data-recipe-decision="approved" data-submission="${escapeAttr(row.id)}">${copy.approve}</button><button data-recipe-decision="rejected" data-submission="${escapeAttr(row.id)}">${copy.reject}</button>` : ""}${status === "approved" ? `<button data-recipe-import="${escapeAttr(row.id)}">${copy.importCopy}</button>` : ""}</div>`; }).join("");
  modal(copy.title, `<div class="modal-body"><p class="safety-copy">${copy.scope}</p><div class="project-list">${content || `<p>${copy.empty}</p>`}</div></div>`); $("#modal").dataset.view = "recipe-approvals";
  document.querySelectorAll("[data-recipe-decision]").forEach(button => button.onclick = () => showRecipeDecision(rows.find(row => row.id === button.dataset.submission),button.dataset.recipeDecision));
  document.querySelectorAll("[data-recipe-import]").forEach(button => button.onclick = async () => {
   const targetProject = project; button.disabled = true;
   try {
    const approved = await accountService.getApprovedRecipe(accountUser,button.dataset.recipeImport);
    if (!isCurrent() || project !== targetProject || accountUser?.id !== requestedUser || !$("#modal").open || $("#modal").dataset.view !== "recipe-approvals") return;
    const inputs = new Set(inferTags().inputs); if (Object.keys(approved.values).some(tag => !inputs.has(tag))) throw Error(copy.mismatch);
    captureRecipeInputs(Object.keys(approved.values),project.tags,approved.values);
    pushHistory(); project.hmi = saveRecipe(hmiModel(),approved.name,approved.values); project.hmi.recipes.at(-1).sourceApproval = { submissionId:approved.id,...approved.approval };
    persist(); toast(copy.imported); showRecipes();
   } catch(error) { toast(`${copy.error}: ${error.message}`); button.disabled = false; }
  });
 } catch(error) { if ($("#modal").dataset.view === "recipe-approvals") modal(copy.title, `<div class="modal-body"><p>${copy.error}: ${escapeHtml(error.message)}</p></div>`); }
}
function showRecipeDecision(row, decision) {
 if (!row || !accountService?.isAdministrator(accountUser) || row.user_id === accountUser.id) return;
 const copy = recipeApprovalCopy(), reviewer = accountUser.id;
 modal(`${copy.title} · ${copy[decision]}`, `<div class="modal-body"><p>${escapeHtml(row.project_name)} · ${escapeHtml(row.recipe_name)} · v${row.recipe_version}</p>${recipeSnapshotTable(row.recipe_values)}<p class="safety-copy">${copy.scope}</p><label class="field">${copy.comment}<textarea id="recipeDecisionComment" maxlength="1000"></textarea></label><div class="modal-actions"><button class="secondary" id="recipeDecisionCancel">${copy.back}</button><button class="primary" id="recipeDecisionSubmit">${copy.confirm}</button></div></div>`);
 $("#modal").dataset.view = "recipe-decision";
 $("#recipeDecisionCancel").onclick = showRecipeApprovals;
 $("#recipeDecisionSubmit").onclick = async () => {
  if (accountUser?.id !== reviewer) return;
  const button = $("#recipeDecisionSubmit"); button.disabled = true;
  try { await accountService.decideRecipeApproval(accountUser,row.id,decision,$("#recipeDecisionComment").value); if ($("#modal").open && $("#modal").dataset.view === "recipe-decision" && accountUser?.id === reviewer) showRecipeApprovals(); }
  catch(error) { toast(`${copy.error}: ${error.message}`); button.disabled = false; }
 };
}
function showRecipeReview(recipeId) {
  const model = hmiModel(), recipe = model.recipes.find(item => item.id === recipeId), copy = recipeUiCopy(), reviewedProject = project;
  if (!recipe) return;
  const changes = recipeInputChanges(model, recipeId, recipeCurrentInputs()), display = value => value === undefined ? "—" : typeof value === "number" ? formatLocaleNumber(value,language,6) : String(value);
  modal(copy.reviewTitle, `<div class="modal-body"><p>${escapeHtml(recipe.name)} · v${recipe.version}</p><div style="overflow:auto"><table><thead><tr><th>${copy.tag}</th><th>${copy.before}</th><th>${copy.after}</th></tr></thead><tbody>${changes.map(change => `<tr><td>${escapeHtml(change.tag)}</td><td>${escapeHtml(display(change.before))}</td><td>${escapeHtml(display(change.after))}${change.changed ? "" : ` · ${copy.unchanged}`}</td></tr>`).join("")}</tbody></table></div><div class="modal-actions"><button class="secondary" id="recipeReviewCancel">${copy.cancel}</button><button class="primary" id="recipeReviewApply">${copy.apply}</button></div></div>`);
  $("#recipeReviewCancel").onclick = showRecipes;
  let applied = false;
  $("#recipeReviewApply").onclick = () => {
    if (applied) return;
    if (project !== reviewedProject) { toast(copy.invalid); return; }
    const inputs = new Set(inferTags().inputs), values = applyRecipe(model, recipeId);
    try { if (Object.keys(values).some(tag => !inputs.has(tag))) throw Error(copy.invalid); captureRecipeInputs(Object.keys(values), project.tags, values); } catch { toast(copy.invalid); return; }
    const appliedChanges = recipeInputChanges(model, recipeId, recipeCurrentInputs());
    applied = true;
    pushHistory(); Object.assign(sim.values, values); project.initialState ||= {}; Object.assign(project.initialState, values);
    for (const [name, value] of Object.entries(values)) if (typeof value === "number") setNumericInputValue(name, value);
    project.hmi.recipeEvents = [...(project.hmi.recipeEvents || []), { type:"applied",recipeId,version:recipe.version,time:Date.now(),actor:accountUser?.id || null,changes:appliedChanges }].slice(-200);
    logEvent("recipe", `Applied ${recipe.name} version ${recipe.version}`); $("#modal").close(); doScan(); persist(); toast(copy.applied);
  };
}
function refreshHmi() { const copy = hmiScreenCopy[language] || hmiScreenCopy.en; for (const widget of project.hmi?.widgets || []) { const value = hmiTagValue(widget.tag), valueNode = document.querySelector(`[data-hmi-value="${CSS.escape(widget.id)}"]`); if (valueNode) valueNode.textContent = widget.type === "value" ? String(value) : (value ? copy.a11y.on : copy.a11y.off); const lamp = document.querySelector(`[data-hmi-lamp="${CSS.escape(widget.id)}"]`); lamp?.classList.toggle("on", Boolean(value)); if (lamp) lamp.setAttribute("aria-label", widget.label + ": " + (value ? copy.a11y.on : copy.a11y.off)); const sw = document.querySelector(`[data-hmi-toggle="${CSS.escape(widget.id)}"]`); if (sw) { sw.classList.toggle("on", Boolean(value)); sw.setAttribute("aria-pressed", String(Boolean(value))); sw.setAttribute("aria-label", widget.label + ": " + (value ? copy.a11y.on : copy.a11y.off)); } const trend = document.querySelector(`[data-hmi-trend="${CSS.escape(widget.id)}"]`); if (trend) trend.innerHTML = trendSampleHeights(hmiHistory[widget.tag] || []).map((height) => `<i style="height:${height}%"></i>`).join(""); } }
function renderHmiInspector(model, copy) {
  if (workspaceView !== "hmi") return;
  const inspector = $("#inspectorContent"), widget = model.widgets.find((item) => item.id === selectedHmiWidgetId);
  if (!widget) {
    selectedHmiWidgetId = null;
    inspector.innerHTML = `<div class="empty-inspector"><div class="inspector-icon">▣</div><b>${escapeHtml(copy.widgetProperties.title)}</b><p>${escapeHtml(copy.widgetProperties.select)}</p></div>`;
    return;
  }
  const card = $("#hmiBoard").querySelector(`[data-hmi-widget="${CSS.escape(widget.id)}"]`), controls = card?.querySelector(".hmi-widget-controls");
  if (!controls) return;
  const form = document.createElement("div"), heading = document.createElement("h3"), description = document.createElement("p");
  form.className = "property-form hmi-widget-inspector"; heading.textContent = copy.widgetProperties.title; description.className = "field-help"; description.textContent = `${copy.widgetLabels[widget.type]} · ${widget.tag}`;
  form.append(heading,description,controls); inspector.replaceChildren(form);
}
function applyWorkspaceView() {
  const hmi = workspaceView === "hmi", electrical = workspaceView === "electrical", other = hmi || electrical, mode = project.editorType || "LD", canvas = $("#canvasWrap"), wasCanvasHidden = canvas.classList.contains("hidden"); $("#gridSizeStatus").hidden = !electrical;
  $("#hmiPane").classList.toggle("hidden", !hmi); $("#electricalPane").classList.toggle("hidden", !electrical); $(".editor-area").classList.toggle("hmi-mode", hmi || electrical);
  $(".workspace").classList.toggle("electrical-workspace-active", electrical); $(".toolbar .zoom-tools")?.classList.toggle("hidden", electrical); $("#zoomFit")?.classList.toggle("hidden", electrical);
  const offlineStatus=$(".offline-label"),statusHost=matchMedia("(min-width: 1501px)").matches?$("#globalQuickCommands"):(electrical?$(".statusbar-main"):$(".editor-footer"));
  if(offlineStatus&&statusHost&&offlineStatus.parentElement!==statusHost){if(statusHost.id==="globalQuickCommands")statusHost.insertBefore(offlineStatus,statusHost.firstChild);else statusHost.append(offlineStatus);}
  $("#electricalToolboxDock").classList.toggle("hidden", !electrical);
  const faultsHome=$(".toolbar .sim-tools"),workflowHost=$("#electricalLibraryWorkflows"),workflowActions=$("#electricalSimulationWorkflowActions"),faultsButton=faultsHome?.querySelector('[data-action="faults"]')||workflowHost?.querySelector('[data-action="faults"]');
  if(faultsButton&&faultsHome&&workflowHost){if(electrical){if(workflowActions)workflowActions.append(faultsButton);else workflowHost.append(faultsButton);}else faultsHome.append(faultsButton);}
  const editorToolbox = $("#editorToolboxDock"), toolboxMode = hmi ? "HMI" : electrical ? "ELECTRICAL" : mode;
  editorToolbox.classList.toggle("hidden", electrical);
  for (const group of editorToolbox.querySelectorAll("[data-editor-toolbox-mode]")) group.hidden = group.dataset.editorToolboxMode !== toolboxMode;
  canvas.classList.toggle("hidden", other || mode !== "LD"); $("#stPane").classList.toggle("hidden", other || mode !== "ST"); $("#fbdPane").classList.toggle("hidden", other || mode !== "FBD"); $("#sfcPane").classList.toggle("hidden", other || mode !== "SFC");
  for (const [selector, active] of [["#logicTab", !other], ["#electricalTab", electrical], ["#hmiTab", hmi]]) {
    const button = $(selector);
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  }
  for (const item of document.querySelectorAll("[data-project-view]")) { const active = item.dataset.projectView === workspaceView; item.classList.toggle("selected", active); if (active) item.setAttribute("aria-current", "page"); else item.removeAttribute("aria-current"); }
  if (wasCanvasHidden && !other && mode === "LD" && project.rungs.length > 80) requestAnimationFrame(renderLadder);
}
const panelWidthLimits = { left:[218, 360], right:[245, 380] };
function normalizePanelWidth(side, value) {
  const [minimum, maximum] = panelWidthLimits[side];
  return Number.isInteger(value) && value >= minimum && value <= maximum ? value : null;
}
function applyPanelLayout() {
  const workspace = $(".workspace");
  for (const side of ["left", "right"]) {
    workspace.classList.toggle(`panels-${side}-hidden`, !panelLayout[side]);
    if (!mobileDrawerViewport.matches) $("#canvas-chrome-" + side).checked = Boolean(panelLayout[side]);
    const width = normalizePanelWidth(side, panelLayout[`${side}Width`]);
    const property = `--workspace-${side}-width`;
    if (width === null) workspace.style.removeProperty(property);
    else workspace.style.setProperty(property, `${width}px`);
  }
}
const mobileDrawerBreakpoint = "(max-width: 760px)";
const mobileDrawerViewport = matchMedia(mobileDrawerBreakpoint);

function setMobileDrawer(side) {
  const workspace = $(".workspace");
  const wasOpen = workspace.matches(".mobile-left-open, .mobile-right-open");
  workspace.classList.toggle("mobile-left-open", side === "left");
  workspace.classList.toggle("mobile-right-open", side === "right");
  if (mobileDrawerViewport.matches) for (const key of ["left", "right"]) $("#canvas-chrome-" + key).checked = side === key;
  if (side) $(`[data-mobile-drawer-close="${side}"]`).focus();
  else if (wasOpen) $("#panelLayoutButton").focus();
  return wasOpen;
}

function leaveMobileDrawerAtTabBoundary(event) {
  if (event.key !== "Tab" || event.defaultPrevented || $("#modal").open || !$("#contextMenu").hidden) return false;
  const drawer = $(".mobile-left-open .left-sidebar, .mobile-right-open .right-sidebar");
  if (!drawer?.contains(document.activeElement) || !matchMedia(mobileDrawerBreakpoint).matches) return false;
  const stops = [...drawer.querySelectorAll("a[href],button,input,select,textarea,[tabindex]")]
    .filter((element) => element.tabIndex >= 0 && !element.matches(":disabled") &&
      element.getClientRects().length && getComputedStyle(element).visibility === "visible");
  const boundary = event.shiftKey ? stops[0] : stops.at(-1);
  if (document.activeElement !== boundary) return false;
  event.preventDefault();
  setMobileDrawer(null);
  return true;
}
function showPanelLayout() {
  const copy = ({ en:{title:"Panel layout",left:"Project and I/O panel",right:"Inspector and diagnostics",showProject:"Open project and I/O panel",showInspector:"Open inspector and diagnostics",close:"Close side panels"}, de:{title:"Panelanordnung",left:"Projekt- und E/A-Bereich",right:"Inspektor und Diagnose",showProject:"Projekt- und E/A-Bereich öffnen",showInspector:"Inspektor und Diagnose öffnen",close:"Seitenbereiche schließen"}, yo:{title:"Ìṣètò pánẹ́lì",left:"Pánẹ́lì iṣẹ́ àti I/O",right:"Olùṣàyẹ̀wò àti àyẹ̀wò ètò",showProject:"Ṣí pánẹ́lì iṣẹ́ àti I/O",showInspector:"Ṣí olùṣàyẹ̀wò àti àyẹ̀wò ètò",close:"Pa àwọn pánẹ́lì ẹ̀gbẹ́"}, pcm:{title:"Panel layout",left:"Project and I/O panel",right:"Inspector and diagnostics",showProject:"Open project and I/O panel",showInspector:"Open inspector and diagnostics",close:"Close side panels"} })[language];
  const mobile = matchMedia(mobileDrawerBreakpoint).matches;
  if (mobile) {
    modal(copy.title, `<div class="modal-body"><button class="secondary panel-layout-button" id="mobileProjectPanel">${copy.showProject}</button><button class="secondary panel-layout-button" id="mobileInspectorPanel">${copy.showInspector}</button><button class="secondary panel-layout-button" id="mobileClosePanels">${copy.close}</button></div>`);
    const open = (side) => { $("#modal").close(); setMobileDrawer(side); };
    $("#mobileProjectPanel").onclick = () => open("left"); $("#mobileInspectorPanel").onclick = () => open("right"); $("#mobileClosePanels").onclick = () => open(null);
    return;
  }
  const widthCopy = ({
    en:["Width (px)", "Auto"],
    de:["Breite (px)", "Automatisch"],
    yo:["Ìbú (px)", "Aládàáṣiṣẹ́"],
    pcm:["Width (px)", "Auto"]
  })[language];
  const widthField = (side, label) => {
    const [minimum, maximum] = panelWidthLimits[side];
    const value = normalizePanelWidth(side, panelLayout[`${side}Width`]);
    return `<label class="field panel-layout-width">${label} · ${widthCopy[0]} <input data-panel-width="${side}" type="number" min="${minimum}" max="${maximum}" value="${value ?? ""}" placeholder="${widthCopy[1]}"></label>`;
  };
  modal(copy.title, `<div class="modal-body"><label class="field panel-layout-choice"><input id="panelLeftToggle" type="checkbox" ${panelLayout.left ? "checked" : ""}> ${copy.left}</label>${widthField("left", copy.left)}<label class="field panel-layout-choice"><input id="panelRightToggle" type="checkbox" ${panelLayout.right ? "checked" : ""}> ${copy.right}</label>${widthField("right", copy.right)}</div>`);
  const save = () => {
    localStorage.setItem("adigun-panel-layout", JSON.stringify(panelLayout));
    applyPanelLayout();
  };
  for (const field of $("#modal").querySelectorAll("[data-panel-width]")) {
    field.onchange = () => {
      const side = field.dataset.panelWidth;
      const key = `${side}Width`;
      if (!field.validity.valid) {
        field.value = normalizePanelWidth(side, panelLayout[key]) ?? "";
        return;
      }
      panelLayout[key] = normalizePanelWidth(side, field.valueAsNumber);
      save();
    };
  }
  $("#panelLeftToggle").onchange = (event) => { panelLayout.left = event.target.checked; save(); };
  $("#panelRightToggle").onchange = (event) => { panelLayout.right = event.target.checked; save(); };
}
function addFbdBlock() { pushHistory(); project.fbdBlocks ||= []; const inputs = inferTags().inputs, outputs = inferTags().outputs; project.fbdBlocks.push({ id: crypto.randomUUID(), type: "AND", inputs: inputs.slice(0, 2), outputTag: outputs[0] || "Q0.0" }); render(); persist(); }
function addSfcStep() { pushHistory(); project.sfc ||= makeDefaultSfc(); const index = project.sfc.steps.length + 1, id = `step-${index}`; project.sfc.steps.push({ id, name: `Step ${index}`, actions: [] }); render(); persist(); }
function addSfcTransition() { pushHistory(); project.sfc ||= makeDefaultSfc(); if (project.sfc.steps.length < 2) addSfcStep(); const [from, to] = project.sfc.steps; project.sfc.transitions.push({ id: crypto.randomUUID(), from: from.id, to: to.id, condition: inferTags().inputs[0] || "Start", mode: "NO" }); render(); persist(); }
async function compileST(showMessage = true) {
  const source = $("#stSource").value, projectId = project.id, tags = inferTags(), variableNames = [...new Set([...(project.tags || []).map((tag) => tag.name), ...tags.signals, ...tags.outputs])], signature = stCompileSignature(source, variableNames);
  $("#compileState").textContent = "Compiling…";
  const result = await compileSTSource(source, variableNames);
  const currentTags = inferTags(), currentSignature = stCompileSignature($("#stSource").value, [...new Set([...(project.tags || []).map((tag) => tag.name), ...currentTags.signals, ...currentTags.outputs])]);
  if (project.id !== projectId || currentSignature !== signature) return result;
  compiledST = result; compiledSTSignature = signature;
  $("#compileState").textContent = result.ok ? "Compiled" : "Compile errors"; $("#compileState").className = result.ok ? "compile-good" : "compile-bad";
  $("#stErrors").innerHTML = result.errors.map((message) => `<div class="validation-item error">${escapeHtml(message)}</div>`).join("");
  if (showMessage) toast(result.ok ? "Structured Text compiled" : `${result.errors.length} compile error(s)`);
  return result;
}
function setEditorMode(mode) { pushHistory(); if (mode === "ST" && !project.stSource) project.stSource = ladderToStructuredText(); if (mode === "FBD" && !project.fbdBlocks) project.fbdBlocks = ladderToFbdBlocks(); if (mode === "SFC" && !project.sfc) project.sfc = makeDefaultSfc(); project.editorType = mode; zoom = mode === "FBD" ? (project.viewState?.fbdZoom || 100) : (project.viewState?.zoom || 100); render(); persist(); }
function addRung() { selectedContacts.clear(); pushHistory(); const input = inferTags().inputs[0] || "I0.0", output = inferTags().outputs[0] || "Q0.0"; project.rungs.push({ id: crypto.randomUUID(), comment: `Rung ${project.rungs.length + 1}`, branches: [[{ tag: input, mode: "NO" }]], coil: output }); selection = { rung: project.rungs.length - 1, branch: 0, contact: 0, kind: "contact" }; render(); persist(); toast(t("rungAdded")); }
function rungAction(action, rungIndex) {
  const rung = project.rungs[rungIndex];
  if (action === "breakpoint") { if ((project.editorType || "LD") !== "LD") { toast("Rung breakpoints are available in LD simulation"); return; } if (breakpoints.has(rung.id)) breakpoints.delete(rung.id); else breakpoints.add(rung.id); renderLadder(); }
  else selectedContacts.clear();
  if (action === "add") { pushHistory(); rungPaths(rung)[0].push({ tag: `I0.${rungPaths(rung)[0].length}`, mode: "NO" }); rung.contacts = rungPaths(rung)[0]; selection = { rung: rungIndex, branch: 0, contact: rungPaths(rung)[0].length - 1, kind: "contact" }; render(); persist(); toast(t("contactAdded")); }
  if (action === "branch") { pushHistory(); const paths = rungPaths(rung), source = paths[selection?.rung === rungIndex ? selection.branch || 0 : 0] || []; paths.push(source.length ? [structuredClone(source[0])] : [{ tag: inferTags().inputs[0] || "I0.0", mode: "NO" }]); rung.branches = paths; selection = { rung: rungIndex, branch: paths.length - 1, contact: 0, kind: "contact" }; render(); persist(); }
  if (action === "remove-branch" && rungPaths(rung).length > 1) { pushHistory(); const paths = rungPaths(rung), branch = selection?.rung === rungIndex ? selection.branch ?? paths.length - 1 : paths.length - 1; paths.splice(branch, 1); rung.branches = paths; selection = { rung: rungIndex, branch: Math.max(0, branch - 1), contact: 0, kind: "contact" }; render(); persist(); }
  if (action === "timer") { pushHistory(); rung.timer ||= { type:"TON", tag: `T0.${rungIndex}`, preset: 1000, output: "DN" }; render(); persist(); }
  if (action === "counter") { pushHistory(); rung.counter ||= { tag:`C0.${rungIndex}`, preset:5, resetTag:"" }; selection = { rung:rungIndex, kind:"counter" }; render(); persist(); }
  if (action === "res") { pushHistory(); const target = project.rungs.find((item) => item.counter)?.counter?.tag || "C0.0"; rung.res = { counterTag:target }; selection = { rung:rungIndex, kind:"res" }; render(); persist(); }
  if (action === "delete") { pushHistory(); project.rungs.splice(rungIndex, 1); selection = null; render(); persist(); }
}
function deleteSelectedContacts() { const keys = selectedContacts.size ? selectedContacts : selection?.kind === "contact" ? new Set([contactSelectionKey(selection)]) : new Set(); if (!keys.size) return; pushHistory(); const result = removeSelectedContacts(projectRungs(project), keys); if (!result.removed) return; project.rungs = result.rungs; selectedContacts.clear(); selection = null; render(); persist(); }
function undo() { if (!history.length) return; future.push(structuredClone(project)); project = history.pop(); delete sim.numericInputValues; selection = null; selectedContacts.clear(); fbdSelection.clear(); render(); persist(); }
function redo() { if (!future.length) return; history.push(structuredClone(project)); project = future.pop(); delete sim.numericInputValues; selection = null; selectedContacts.clear(); fbdSelection.clear(); render(); persist(); }
function deleteFbdSelection() { if (!fbdSelection.size) return; pushHistory(); project.fbdBlocks = removeFbdBlocks(project.fbdBlocks || [], fbdSelection); fbdSelection.clear(); render(); persist(); }
function copyFbdSelection(cut = false) { if (!fbdSelection.size) { toast("Select a function block first"); return; } copiedFbdBlocks = copyFbdBlocks(project.fbdBlocks || [], fbdSelection); if (cut) deleteFbdSelection(); else toast("Function blocks copied"); }
function pasteFbdSelection() { if (!copiedFbdBlocks?.length) { toast("Copy a function block first"); return; } pushHistory(); const pasted = pasteFbdBlocks(project.fbdBlocks || [], copiedFbdBlocks, () => crypto.randomUUID()), additions = pasted.blocks.slice((project.fbdBlocks || []).length), tagged = assignFbdCopyTags(additions, project.tags || []); project.tags ||= []; project.tags.push(...tagged.tags); project.fbdBlocks = [...(project.fbdBlocks || []), ...tagged.blocks]; fbdSelection.clear(); pasted.pastedIds.forEach((id) => fbdSelection.add(id)); render(); persist(); }
function duplicateFbdSelection() { copiedFbdBlocks = copyFbdBlocks(project.fbdBlocks || [], fbdSelection); if (copiedFbdBlocks.length) pasteFbdSelection(); }
function copyRung(cut = false) { if (selection?.rung == null || !project.rungs[selection.rung]) { toast("Select a rung first"); return; } copiedRung = structuredClone(project.rungs[selection.rung]); if (cut) rungAction("delete", selection.rung); else toast("Rung copied"); }
function pasteRung() { if (!copiedRung) { toast("Copy a rung first"); return; } selectedContacts.clear(); pushHistory(); const copy = structuredClone(copiedRung); copy.id = crypto.randomUUID(); copy.comment = `${copy.comment || "Rung"} copy`; const index = selection?.rung == null ? project.rungs.length : selection.rung + 1; project.rungs.splice(index, 0, copy); selection = { rung:index, kind:"coil" }; render(); persist(); }
function traceKey() { return JSON.stringify({ editorType:project.editorType || "LD", tags:project.tags, rungs:project.rungs, fbdBlocks:project.fbdBlocks, stSource:project.stSource, task:project.task, tasks:project.tasks, programUnits:project.programUnits, sfc:project.sfc, processes:project.processes, breakpoints:[...breakpoints] }); }
function showFaults() {
  const copy = ({ en:{title:"Simulation faults",input:"Simulated I/O",kind:"Fault type",high:"Stuck high",low:"Stuck low",offset:"Numeric offset",amount:"Offset",add:"Inject fault",empty:"No injected faults. Faults affect simulation only and are session-only."}, de:{title:"Simulationsfehler",input:"Simulierte E/A",kind:"Fehlertyp",high:"Dauerhaft 1",low:"Dauerhaft 0",offset:"Numerischer Offset",amount:"Offset",add:"Fehler injizieren",empty:"Keine injizierten Fehler. Fehler wirken nur in der Simulation und nur für diese Sitzung."}, yo:{title:"Àṣìṣe àfarawé",input:"I/O àfarawé",kind:"Irú àṣìṣe",high:"Dúró ní gíga",low:"Dúró ní ìsàlẹ̀",offset:"Àfikún nọ́ńbà",amount:"Àfikún",add:"Fi àṣìṣe sí i",empty:"Kò sí àṣìṣe. Àwọn àṣìṣe yìí kan àfarawé nìkan, wọ́n sì wà fún ìgbà yìí nìkan."}, pcm:{title:"Simulation faults",input:"Simulated I/O",kind:"Fault type",high:"Stuck high",low:"Stuck low",offset:"Numeric offset",amount:"Offset",add:"Inject fault",empty:"No injected fault. E affect simulation only and na for this session."} })[language] || {title:"Simulation faults",input:"Simulated I/O",kind:"Fault type",high:"Stuck high",low:"Stuck low",offset:"Numeric offset",amount:"Offset",add:"Inject fault",empty:"No injected faults. Faults affect simulation only and are session-only."};
  const io = inferTags(), faultTargets = [...io.inputs.map((name) => ({ name, direction:"input" })), ...io.outputs.map((name) => ({ name, direction:"output" }))].map((item) => ({ ...item, ...(project.tags?.find((tag) => tag.name === item.name) || {}) }));
  modal(copy.title, `<div class="modal-body"><div class="find-fields"><label class="field">${copy.input}<select id="faultTag">${faultTargets.map((tag) => `<option value="${escapeAttr(tag.name)}" data-type="${escapeAttr(tag.type || "BOOL")}" data-target="${tag.direction}">${escapeHtml(tag.name)} · ${escapeHtml(tag.type || "BOOL")} · ${escapeHtml(tag.direction)}</option>`).join("")}</select></label><label class="field">${copy.kind}<select id="faultKind"></select></label></div><label class="field hidden" id="faultOffsetField">${copy.amount}<input id="faultOffset" type="number" step="any" value="0"></label><div id="faultList" class="project-list"></div><p class="safety-copy">${copy.empty}</p><div class="modal-actions"><button class="primary" id="faultCreate" ${faultTargets.length ? "" : "disabled"}>${copy.add}</button></div></div>`);
  const kind = $("#faultKind"), syncKind = () => { const tag = $("#faultTag").selectedOptions[0], numeric = tag?.dataset.type !== "BOOL"; kind.innerHTML = numeric ? `<option value="offset">${copy.offset}</option>` : `<option value="stuck-high">${copy.high}</option><option value="stuck-low">${copy.low}</option>`; $("#faultOffsetField").classList.toggle("hidden", !numeric); };
  const draw = () => { $("#faultList").innerHTML = simulationFaults.map((fault, index) => `<div class="project-row"><span class="project-open"><b>${escapeHtml(fault.tag)} · ${escapeHtml(fault.target || "input")}</b><small>${fault.kind === "offset" ? `${copy.offset}: ${fault.offset}` : fault.kind === "stuck-high" ? copy.high : copy.low}</small></span><button data-fault-remove="${index}" aria-label="Remove fault">×</button></div>`).join("") || `<p class="safety-copy">${copy.empty}</p>`; $("#faultList").querySelectorAll("[data-fault-remove]").forEach((button) => button.onclick = () => { const [removed] = simulationFaults.splice(Number(button.dataset.faultRemove), 1); logEvent("fault-clear", `Removed simulated fault on ${removed.tag}`); doScan(); draw(); }); };
  $("#faultTag").addEventListener("change", syncKind); syncKind(); draw();
  $("#faultCreate").onclick = () => { const selected = $("#faultTag").selectedOptions[0], tag = $("#faultTag").value, type = $("#faultKind").value, fault = type === "offset" ? { tag, target:selected.dataset.target, kind:type, offset:Number($("#faultOffset").value) } : { tag, target:selected.dataset.target, kind:type }; if (!tag || (type === "offset" && !Number.isFinite(fault.offset))) { toast("Enter a finite numeric offset"); return; } fault.id = `fault-${Date.now()}-${simulationFaults.length + 1}`; simulationFaults.push(fault); logEvent("fault-injection", `${fault.target} ${fault.kind} fault on ${tag}`, fault); doScan(); draw(); };
}
function showScenarioRunner() {
  const copy = ({ en:{title:"Scripted simulation scenario",field:"Scenario JSON",run:"Run scenario",hint:"Each frame may set digital inputs, numeric inputs, scan time, and expected outputs. Local simulation only."}, de:{title:"Skript-Simulationsszenario",field:"Szenario-JSON",run:"Szenario ausführen",hint:"Jeder Frame kann digitale und numerische Eingänge, Zykluszeit und erwartete Ausgänge festlegen. Nur lokale Simulation."}, yo:{title:"Ìtẹ̀lé ìdánwò àfarawé",field:"JSON ìtẹ̀lé",run:"Ṣe ìtẹ̀lé náà",hint:"Frame kọ̀ọ̀kan lè ṣètò ìwọlé digital àti nọ́ńbà, àkókò scan àti ìjáde tí a retí. Àfarawé agbègbè nìkan."}, pcm:{title:"Scripted simulation scenario",field:"Scenario JSON",run:"Run scenario",hint:"Each frame fit set digital and numeric inputs, scan time, and expected outputs. Local simulation only."} })[language];
  const digital = inferTags().inputs[0], numeric = analogInputNames()[0], initial = { name:"Local scan sequence", frames:[{ inputs:digital ? { [digital]:true } : {}, numericInputs:numeric ? { [numeric]:0 } : {}, dt:getTaskCycleMs(project) }, { inputs:digital ? { [digital]:false } : {}, dt:getTaskCycleMs(project) }] };
  modal(copy.title, `<div class="modal-body"><p class="safety-copy">${copy.hint}</p><label class="field">${copy.field}<textarea id="scenarioScript" rows="12" spellcheck="false"></textarea></label><div id="scenarioResults" class="validation-list" aria-live="polite"></div><div class="modal-actions"><button class="primary" id="scenarioRun">${copy.run}</button><button class="secondary" id="scenarioReportCsv" disabled>CSV</button><button class="secondary" id="scenarioReportPrint" disabled>Print / PDF</button></div></div>`);
  let lastScenario = null, lastResults = null;
  $("#scenarioScript").value = JSON.stringify(initial, null, 2);
  $("#scenarioReportCsv").onclick = () => { if (!lastResults) return; const docLanguage = reportLanguage(), identity = brandPresentation(docLanguage, currentBrandTheme()), file = new Blob([createScenarioTestReportCsv(project, lastScenario, lastResults, identity, docLanguage)], { type:"text/csv;charset=utf-8" }), link = document.createElement("a"); link.href = URL.createObjectURL(file); link.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.scenario-test-report.csv`; link.click(); URL.revokeObjectURL(link.href); };
  $("#scenarioReportPrint").onclick = () => { if (!lastResults) return; const docLanguage = reportLanguage(), report = $("#ioPrintReport"), identity = brandPresentation(docLanguage, "light"); report.innerHTML = createScenarioTestReportHtml(project, lastScenario, lastResults, identity, docLanguage, ui[docLanguage].safety); report.setAttribute("aria-hidden", "false"); const cleanup = () => { report.setAttribute("aria-hidden", "true"); report.replaceChildren(); }; window.addEventListener("afterprint", cleanup, { once:true }); window.print(); };
  $("#scenarioRun").onclick = () => {
    lastScenario = null; lastResults = null; $("#scenarioReportCsv").disabled = true; $("#scenarioReportPrint").disabled = true;
    let scenario;
    try { scenario = JSON.parse($("#scenarioScript").value); } catch { $("#scenarioResults").innerHTML = '<div class="validation-item error">Invalid JSON.</div>'; return; }
    const errors = validateScenario(scenario, project);
    if (errors.length) { $("#scenarioResults").innerHTML = errors.map((error) => `<div class="validation-item error">${escapeHtml(error)}</div>`).join(""); return; }
    if (runTimer) { clearInterval(runTimer); runTimer = null; } if (traceReplay) traceReplay = false; window.adigunPaused = true;
    const run = runScenario(scenario, project, (frame) => {
      sim.values = { ...sim.values, ...(frame.inputs || {}) };
      for (const [name, value] of Object.entries(frame.numericInputs || {})) setNumericInputValue(name, value);
      doScan(Number(frame.dt) || getTaskCycleMs(project));
      const runtimeError = project.programUnits?.length || project.editorType === "ST" ? sim.stRuntimeError : project.editorType === "FBD" ? sim.fbdRuntimeError : "";
      if (runtimeError) throw new Error(runtimeError);
      if (!project.programUnits?.length && project.editorType === "ST" && compiledST && !compiledST.ok) throw new Error(compiledST.errors.join("; "));
      return { ...(sim.outputs || {}), ...(sim.processValues || {}) };
    });
    lastScenario = scenario; lastResults = run.results; $("#scenarioReportCsv").disabled = !run.results.length; $("#scenarioReportPrint").disabled = !run.results.length;
    const rows = run.results.map(({ index, inputs, numericInputs, actual, expected, pass, error }) => `<div class="validation-item ${pass === false ? "error" : pass === true ? "ok" : ""}"><b>Scan ${index}${pass === true ? " · PASS" : pass === false ? " · FAIL" : ""}</b><small>${escapeHtml(JSON.stringify({ inputs, numericInputs, outputs:actual, expected, error }))}</small></div>`);
    $("#scenarioResults").innerHTML = rows.join(""); renderLadder(); updateStatus();
  };
}
function toggleTraceRecording() { if (traceReplay) { toast("Stop replay before recording"); return; } traceRecording = !traceRecording; if (traceRecording) { traceFrames = []; traceBreakpoints.clear(); traceMismatches = []; traceInitial = structuredClone(sim); traceInitialFaults = structuredClone(simulationFaults); traceProjectKey = traceKey(); toast("Recording simulation trace"); } else toast(`Trace recorded · ${traceFrames.length} scans`); $("#recordButton").classList.toggle("active", traceRecording); $("#recordButton").textContent = traceRecording ? "● Stop recording" : "● Record"; }
function replayTrace() { if (traceRecording) toggleTraceRecording(); if (!traceFrames.length || !traceInitial) { toast("Record a trace first"); return; } if (traceKey() !== traceProjectKey) { toast("Trace belongs to an earlier project version"); return; } if (runTimer) { clearInterval(runTimer); runTimer = null; } simulationFaults = structuredClone(traceInitialFaults); traceReplay = true; traceCursor = 0; traceMismatches = []; sim = structuredClone(traceInitial); scans = 0; render(); runSimulation(); }
function showTrace() {
  const latest = traceFrames.length;
  const copy = ({ en:{mark:"Mark scan as historical breakpoint",remove:"Remove historical breakpoint",list:"Historical breakpoints",none:"No historical breakpoints"}, de:{mark:"Scan als historischen Haltepunkt markieren",remove:"Historischen Haltepunkt entfernen",list:"Historische Haltepunkte",none:"Keine historischen Haltepunkte"}, yo:{mark:"Samisi scan gẹ́gẹ́ bí ìdádúró ìtàn",remove:"Yọ ìdádúró ìtàn kúrò",list:"Àwọn ìdádúró ìtàn",none:"Kò sí ìdádúró ìtàn"}, pcm:{mark:"Mark scan as historical breakpoint",remove:"Remove historical breakpoint",list:"Historical breakpoints",none:"No historical breakpoints"} })[language];
  modal("Simulation trace & scan history", `<div class="modal-body"><p class="safety-copy">${latest} recorded scans · ${traceMismatches.length} replay divergences. Select a scan to compare it with the preceding state or restore it.</p><label class="field">Historical scan <input id="traceScrubber" type="range" min="0" max="${latest}" value="${latest}" step="1" ${latest ? "" : "disabled"}><output id="traceScanLabel">Scan ${latest}</output></label><div id="traceStatePreview" class="validation-list"></div><div class="modal-actions"><button class="secondary" id="traceBreakpointToggle" ${latest ? "" : "disabled"}>${copy.mark}</button><button class="secondary" id="traceRestore" ${traceFrames.length ? "" : "disabled"}>Restore selected scan</button><button class="secondary" id="traceExport" ${traceFrames.length ? "" : "disabled"}>Export trace JSON</button></div><h3>${copy.list}</h3><div id="traceBreakpointList" class="project-list"></div>${traceMismatches.slice(-10).map((item) => `<div class="validation-item error">Scan ${item.scan}: expected ${escapeHtml(JSON.stringify(item.expected))}, got ${escapeHtml(JSON.stringify(item.actual))}</div>`).join("") || '<div class="validation-item ok">No replay divergences recorded.</div>'}</div>`);
  const snapshot = (index) => index === 0 ? traceInitial : traceFrames[index - 1]?.state;
  const paintHistory = () => {
    const index = Number($("#traceScrubber").value), current = snapshot(index), previous = index ? snapshot(index - 1) : null;
    $("#traceScanLabel").textContent = index === 0 ? "Initial state" : `Scan ${index}`;
    const sections = ["values", "outputs", "timers", "processValues", "programState", "taskState", "mixedState"];
    const rows = sections.flatMap((section) => {
      const now = traceSectionValues(current,section), before = traceSectionValues(previous,section);
      const keys = new Set([...Object.keys(now), ...Object.keys(before)]);
      return [...keys].filter((key) => JSON.stringify(now[key]) !== JSON.stringify(before[key])).map((key) => `<div class="validation-item"><b>${escapeHtml(section === "programState" ? ({en:"Program locals",de:"Lokale Programmvariablen",yo:"Oníyípadà inú ètò",pcm:"Program locals"})[language] : section === "taskState" ? ({en:"Task timing",de:"Taskzeit",yo:"Àkókò iṣé́",pcm:"Task timing"})[language] : section)} · ${escapeHtml(section === "taskState" ? ({en:"Time (ms)",de:"Zeit (ms)",yo:"Àkókò (ms)",pcm:"Time (ms)"})[language] : key)}</b>: ${escapeHtml(JSON.stringify(before[key] ?? "—"))} → ${escapeHtml(JSON.stringify(now[key] ?? "—"))}</div>`);
    });
    $("#traceStatePreview").innerHTML = index === 0 ? '<div class="validation-item ok">Initial recorded state.</div>' : rows.join("") || '<div class="validation-item ok">No state changes since the preceding scan.</div>';
    const toggle = $("#traceBreakpointToggle"); toggle.disabled = index === 0; toggle.textContent = traceBreakpoints.has(index) ? copy.remove : copy.mark;
    $("#traceBreakpointList").innerHTML = [...traceBreakpoints].sort((a, b) => a - b).map((scan) => `<button class="project-row" type="button" data-trace-breakpoint="${scan}">Scan ${scan} · ${copy.remove}</button>`).join("") || `<p class="safety-copy">${copy.none}</p>`;
    $("#traceBreakpointList").querySelectorAll("[data-trace-breakpoint]").forEach((button) => button.onclick = () => { $("#traceScrubber").value = button.dataset.traceBreakpoint; paintHistory(); });
    $("#traceRestore").dataset.scan = String(index);
  };
  $("#traceScrubber").addEventListener("input", paintHistory); paintHistory();
  $("#traceBreakpointToggle").onclick = () => { const scan = Number($("#traceScrubber").value); if (scan < 1) return; traceBreakpoints.has(scan) ? traceBreakpoints.delete(scan) : traceBreakpoints.add(scan); logEvent("historical-breakpoint", `${traceBreakpoints.has(scan) ? "Set" : "Cleared"} historical breakpoint at scan ${scan}`, { scan }); paintHistory(); };
  $("#traceRestore").onclick = () => { const index = Number($("#traceRestore").dataset.scan), state = snapshot(index); if (!state) return; if (runTimer) { clearInterval(runTimer); runTimer = null; } traceReplay = false; traceRecording = false; simulationFaults = structuredClone(index ? traceFrames[index - 1]?.faults || [] : traceInitialFaults); sim = structuredClone(state); scans = index; window.adigunPaused = true; logEvent("trace-seek", `Restored recorded scan ${index}`); $("#recordButton")?.classList.remove("active"); if ($("#recordButton")) $("#recordButton").textContent = "● Record"; $("#modal").close(); render(); toast(`Restored scan ${index}; Run or Step to continue`); };
  $("#traceExport").onclick = () => { const file = new Blob([JSON.stringify({ schema:"adigunsps-trace-v1", projectKey:traceProjectKey, editorType:project.editorType || "LD", initial:traceInitial, initialFaults:traceInitialFaults, frames:traceFrames, historicalBreakpoints:[...traceBreakpoints].sort((a,b) => a-b), mismatches:traceMismatches }, null, 2)], { type:"application/json" }); const link = document.createElement("a"); link.href = URL.createObjectURL(file); link.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.trace.json`; link.click(); URL.revokeObjectURL(link.href); };
}
function showOperations() {
  const copy = operationsCopy[language] || operationsCopy.en;
  const numericTags = new Set((project.tags || []).filter((tag) => tag.type && tag.type !== "BOOL").map((tag) => tag.name));
  const outputs = inferTags().outputs.filter((name) => !numericTags.has(name));
  project.operations ||= { loadKw:{} }; project.operations.loadKw ||= {};
  const report = calculateOperations(sessionOperations, project.operations, outputs), format = (number, digits=3) => number == null ? copy.unentered : formatLocaleNumber(number,language,digits);
  const rows = report.rows.map((row) => `<tr><th>${escapeHtml(row.name)}${row.dutyAdvisory ? `<small class="ops-advisory">${copy.dutyAlert}</small>` : ""}${row.startsAdvisory ? `<small class="ops-advisory">${copy.startsAlert}</small>` : ""}</th><td><input type="number" min="0" step="any" data-operation-load="${escapeAttr(row.name)}" value="${escapeAttr(project.operations.loadKw[row.name] ?? "")}" aria-label="${escapeAttr(row.name)} ${escapeAttr(copy.load)}"></td><td>${format(row.runtimeHours,4)}</td><td>${formatLocaleNumber(row.starts,language,0)}</td><td>${formatLocaleNumber(row.dutyPct,language,2)}</td><td>${format(row.averageKw,5)}</td><td>${format(row.energyKwh,5)}</td><td>${format(row.cost,5)}</td></tr>`).join("");
  modal(copy.title, `<div class="modal-body"><p class="safety-copy">${copy.note}</p><div class="ops-settings"><label class="field">${copy.tariff}<input id="operationsTariff" type="number" min="0" step="any" value="${escapeAttr(project.operations.tariffPerKwh ?? "")}"></label><label class="field">${copy.threshold}<input id="operationsDutyThreshold" type="number" min="0" max="100" step="1" value="${escapeAttr(project.operations.maxDutyPct ?? "")}"></label><label class="field">${copy.startsThreshold}<input id="operationsStartsThreshold" type="number" min="0" max="${Number.MAX_SAFE_INTEGER}" step="1" value="${escapeAttr(project.operations.maxStarts ?? "")}"></label></div><div class="ops-summary"><article><small>${copy.elapsed}</small><b>${formatLocaleNumber(report.elapsedHours,language,4)}</b></article><article><small>${copy.average}</small><b>${format(report.averagePowerKw,5)}</b></article><article><small>${copy.energy}</small><b>${format(report.energyKwh,5)}</b></article><article><small>${copy.cost}</small><b>${format(report.cost,5)}</b></article><article><small>${copy.advisory}</small><b>${formatLocaleNumber(report.rows.filter((row) => row.advisory).length,language,0)}</b></article></div>${outputs.length ? `<div class="ops-table-wrap"><table class="ops-table"><thead><tr><th>${copy.output}</th><th>${copy.load}</th><th>${copy.runtime}</th><th>${copy.starts}</th><th>${copy.duty}</th><th>${copy.average}</th><th>${copy.energy}</th><th>${copy.cost}</th></tr></thead><tbody>${rows}</tbody></table></div>` : `<p class="safety-copy">${copy.none}</p>`}<div class="modal-actions"><button class="secondary" id="operationsRefresh">${copy.refresh}</button><button class="secondary" id="operationsExport">${copy.export}</button><button class="primary" id="operationsSave">${copy.save}</button></div></div>`);
  $("#operationsRefresh").onclick = showOperations;
  $("#operationsSave").onclick = () => {
    const tariffRaw = $("#operationsTariff").value, thresholdRaw = $("#operationsDutyThreshold").value, tariff = tariffRaw === "" ? null : Number(tariffRaw), threshold = thresholdRaw === "" ? null : Number(thresholdRaw), loads = {};
    for (const input of document.querySelectorAll("[data-operation-load]")) { const raw = input.value, value = raw === "" ? null : Number(raw); if (value !== null && (!Number.isFinite(value) || value < 0)) { toast(copy.invalid); return; } if (value !== null) loads[input.dataset.operationLoad] = value; }
    if ((tariff !== null && (!Number.isFinite(tariff) || tariff < 0)) || (threshold !== null && (!Number.isFinite(threshold) || threshold < 0 || threshold > 100))) { toast(copy.invalid); return; }
    const startsRaw = $("#operationsStartsThreshold").value;
    const maxStarts = startsRaw === "" ? null : Number(startsRaw);
    if (maxStarts !== null && (!Number.isSafeInteger(maxStarts) || maxStarts < 0)) { toast(copy.invalidStarts); return; }
    pushHistory(); project.operations = { loadKw:loads, tariffPerKwh:tariff, maxDutyPct:threshold, maxStarts }; persist(); showOperations();
  };
  $("#operationsExport").onclick = () => { const docLanguage = reportLanguage(), identity = brandPresentation(docLanguage, currentBrandTheme()), data = new Blob([createOperationsReportCsv(project, sessionOperations, identity, docLanguage, outputs)], { type:"text/csv;charset=utf-8" }), link = document.createElement("a"); link.href = URL.createObjectURL(data); link.download = "adigunsps-operations-estimate.csv"; link.click(); URL.revokeObjectURL(link.href); };
}
function showEvents() { const copy = eventLogUi[language] || eventLogUi.en; modal(copy.title, `<div class="modal-body"><p class="safety-copy">${copy.summary.replace("{count}", formatLocaleNumber(eventLog.length,language,0))}</p><div class="event-list">${eventLog.slice(0, 150).map((event) => `<div class="event-row"><time>${escapeHtml(formatLocaleTime(event.time,language))}</time><b>${escapeHtml(copy.types[event.type] || event.type)}</b><span>${escapeHtml(event.message)}</span></div>`).join("") || `<div class="validation-item ok">${copy.empty}</div>`}</div><div class="modal-actions"><button class="secondary" id="eventExport" ${eventLog.length ? "" : "disabled"}>${copy.export}</button></div></div>`); $("#eventExport").onclick = () => { const file = new Blob([JSON.stringify({ schema:"adigunsps-events-v1", events:eventLog }, null, 2)], { type:"application/json" }); const link = document.createElement("a"); link.href = URL.createObjectURL(file); link.download = "adigunsps-events.json"; link.click(); URL.revokeObjectURL(link.href); }; }
function showStandardsChecker() {
  const copy = ({
    en:{title:"Project standards check",scope:"Checks AdigunSPs editor and project-model consistency. It does not assess IEC conformity, electrical codes, safety functions, device ratings, or vendor compliance.",empty:"No consistency findings in the supported project checks.",findings:"Findings",compile:"Structured Text compile",ok:"Passed",error:"Error",warning:"Review",summary:"{errors} errors · {warnings} warnings"},
    de:{title:"Projektstandardprüfung",scope:"Prüft die Konsistenz des AdigunSPs-Editors und Projektmodells. Keine Prüfung auf IEC-Konformität, Elektrovorschriften, Sicherheitsfunktionen, Geräteeignung oder Herstellerkonformität.",empty:"Keine Konsistenzbefunde in den unterstützten Projektprüfungen.",findings:"Befunde",compile:"Structured-Text-Kompilierung",ok:"Bestanden",error:"Fehler",warning:"Prüfen",summary:"{errors} Fehler · {warnings} Hinweise"},
    yo:{title:"Àyẹ̀wò ìlànà iṣẹ́ akanṣe",scope:"Ó ń ṣàyẹ̀wò ìbámu àwọn àṣẹ àti àwòṣe iṣẹ́ AdigunSPs. Kò ṣàyẹ̀wò ìbámu IEC, òfin iná, iṣẹ́ ààbò, ìwọ̀n ẹ̀rọ tàbí ìbámu pẹ̀lú olùṣe ẹ̀rọ.",empty:"Kò sí àbájáde ìṣàyẹ̀wò nínú àwọn àyẹ̀wò iṣẹ́ tó wà.",findings:"Àwọn àbájáde",compile:"Ṣàyẹ̀wò Structured Text",ok:"Ó kọjá",error:"Àṣìṣe",warning:"Ṣàyẹ̀wò",summary:"Àṣìṣe {errors} · Ìkìlọ̀ {warnings}"},
    pcm:{title:"Check project rules",scope:"E check say the AdigunSPs editor and project model dey consistent. E no check IEC rules, electrical code, safety function, device rating, or vendor compliance.",empty:"No issue show for the project checks wey this app support.",findings:"Things to check",compile:"Structured Text compile",ok:"Pass",error:"Error",warning:"Review",summary:"{errors} errors · {warnings} warnings"},
  })[language] || {title:"Project standards check",scope:"Checks supported editor and project-model consistency only; it is not a standards or safety certification.",empty:"No consistency findings.",findings:"Findings",compile:"Structured Text compile",ok:"Passed",error:"Error",warning:"Review",summary:"{errors} errors · {warnings} warnings"};
  const check = runStandardsChecks(project), { issues, errors, warnings } = check;
  const rows = issues.map((issue) => `<div class="validation-item ${issue.level === "error" ? "error" : "warning"}"><b>${issue.level === "error" ? copy.error : copy.warning} · ${escapeHtml(issue.code)}</b>: ${escapeHtml(issue.message)}</div>`).join("");
  const stErrors = issues.filter((issue) => issue.code === "st-compile").length;
  modal(copy.title, `<div class="modal-body"><p class="safety-copy">${copy.scope}</p><p>${copy.summary.replace("{errors}", errors).replace("{warnings}", warnings)}</p><h3>${copy.findings}</h3><div class="validation-list">${rows || `<div class="validation-item ok">${copy.empty}</div>`}</div>${check.structuredText ? `<p class="safety-copy">${copy.compile}: ${stErrors ? copy.error : copy.ok}</p>` : ""}</div>`);
}
function resetProjectSimulation(discardTrace = false) { clearInterval(runTimer); runTimer = null; traceReplay = false; traceRecording = false; simulationFaults = []; narratorEntries = []; priorNarratorOutputs = {}; priorNarratorInputs = {}; priorFaultSignature = ""; priorElectricalFaultSignature = ""; for (const name of Object.keys(forcedInputs)) delete forcedInputs[name]; $("#recordButton")?.classList.remove("active"); if ($("#recordButton")) $("#recordButton").textContent = "● Record"; window.adigunPaused = false; scans = 0; sim = { outputs: {}, timers: {}, energized: {}, processStates:{}, processValues:{}, values: { ...(project.initialState || {}) } }; if (discardTrace) { for (const tag of Object.keys(hmiHistory)) delete hmiHistory[tag]; sessionOperations = { elapsedMs:0, outputRuntimeMs:{} }; traceFrames = []; traceCursor = 0; traceInitial = null; traceInitialFaults = []; traceProjectKey = ""; traceMismatches = []; traceBreakpoints.clear(); history = []; future = []; } updateSimulationHud(); updateStatus(); }
function stopSimulation() { logEvent("reset", `Simulation reset · ${project.name}`); resetProjectSimulation(); render(); updateSimulationHud(); }
function addNarratorEntry(text) { narratorEntries.push(`${formatLocaleTime(Date.now(),language)} · ${text}`); narratorEntries = narratorEntries.slice(-30); updateSimulationHud(); }
function updateSimulationHud() { const hud = $("#simulationHud"); if (!hud) return; hud.hidden = !runTimer && scans === 0; hud.querySelector('[data-hud="scan"]').textContent = String(scans); const activeRungs = project.rungs.filter((rung) => rung.coil && Boolean(sim.outputs?.[rung.coil])).length; hud.querySelector('[data-hud="rungs"]').textContent = String(activeRungs); hud.querySelector('[data-hud="timers"]').textContent = String(Object.values(sim.timers || {}).filter((timer) => timer.active || timer.elapsed > 0 && !timer.done).length); const status = simulationFaults.length || project.electrical?.simulation?.faults?.length || sim.stRuntimeError || sim.fbdRuntimeError ? "FAULT" : runTimer ? "RUNNING" : scans ? "PAUSED" : "READY"; const statusNode = hud.querySelector('[data-hud="status"]'); statusNode.textContent = status; statusNode.dataset.state = status.toLowerCase(); hud.querySelector("#simulationNarrator").innerHTML = `<b>System log</b>${(narratorEntries.length ? narratorEntries.slice(-6) : ["Run or step to observe PLC scan events."]).map((line) => `<span>${escapeHtml(line)}</span>`).join("")}`; updateMotorHum(); }
function playSimulationTone(kind) { if (!soundEnabled) return; try { soundContext ||= new AudioContext(); const oscillator = soundContext.createOscillator(), gain = soundContext.createGain(); oscillator.type = "square"; oscillator.frequency.value = kind === "fault" ? 180 : kind === "motor" ? 95 : 720; gain.gain.value = 0.035; oscillator.connect(gain); gain.connect(soundContext.destination); oscillator.start(); oscillator.stop(soundContext.currentTime + (kind === "motor" ? 0.08 : 0.035)); } catch {} }
function updateMotorHum() { const running = Object.values(project.electrical?.simulation?.componentStates || {}).some((state) => state.running); if (!soundEnabled || !running) { if (motorHumOscillator) { try { motorHumOscillator.stop(); } catch {} motorHumOscillator = null; motorHumGain = null; } return; } try { soundContext ||= new AudioContext(); if (!motorHumOscillator) { motorHumOscillator = soundContext.createOscillator(); motorHumGain = soundContext.createGain(); motorHumOscillator.type = "sine"; motorHumOscillator.frequency.value = 92; motorHumGain.gain.value = 0.012; motorHumOscillator.connect(motorHumGain); motorHumGain.connect(soundContext.destination); motorHumOscillator.start(); } } catch {} }
function runSimulation() { if (runTimer) return; logEvent(traceReplay ? "replay" : "run", traceReplay ? "Trace replay started" : "Simulation started"); addNarratorEntry("PLC scan started; outputs follow the current logic state."); window.adigunPaused = false; const delay = preferences.speed === "slow" ? 1000 : preferences.speed === "fast" ? 100 : 500; runTimer = setInterval(() => doScan(), delay); updateSimulationHud(); updateStatus(); }
function escapeHtml(value) { return String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch])); }
function escapeAttr(value) { return escapeHtml(value).replace(/`/g, "&#96;"); }
function modal(title, content, options = {}) { const botPanel = $("#adigunBotWindow"); if (botPanel && title === adigunAiLabels(language).title) { $("#adigunBotWindowTitle").textContent = title; botPanel.querySelector("[data-window-content]").innerHTML = DOMPurify.sanitize(content, {USE_PROFILES:{html:true}}); if (adigunBotWindow) { if (options.reveal !== false) adigunBotWindow.open(); } else if (options.reveal !== false) botPanel.hidden = false; return; } $("#modal").classList.remove("account-form-popup");$("#modal").dataset.view = ""; $("#modalContent").innerHTML = DOMPurify.sanitize(`<div class="modal-head"><h2 id="workspaceDialogTitle">${title}</h2><button class="modal-close" aria-label="${ui[language].closeDialog}">×</button></div>${content}`, {USE_PROFILES:{html:true}}); if (!$("#modal").open) $("#modal").showModal(); $(".modal-close").onclick = () => $("#modal").close(); }
function confirmProjectChange() {
  if (!hasUnsavedChanges) return Promise.resolve(true);
  return new Promise((resolve) => {
    const dialog = document.createElement("dialog");
    dialog.className = "modal";
    dialog.setAttribute("aria-labelledby", "unsavedChangesTitle");
    dialog.innerHTML = `<div class="modal-head"><h2 id="unsavedChangesTitle">Unsaved changes</h2></div><div class="modal-body"><p class="safety-copy">You have changes since your last file or cloud save. Save a copy before switching projects?</p><div class="modal-actions"><button type="button" class="secondary" data-change-cancel>Cancel</button><button type="button" class="secondary" data-change-continue>Switch without an extra save</button><button type="button" class="primary" data-change-save>Save and continue</button></div></div>`;
    $("#studioView").append(dialog);
    let complete = false;
    const finish = (proceed) => { if (complete) return; complete = true; if (dialog.open) dialog.close(); dialog.remove(); resolve(proceed); };
    dialog.querySelector("[data-change-cancel]").onclick = () => finish(false);
    dialog.querySelector("[data-change-continue]").onclick = () => finish(true);
    dialog.querySelector("[data-change-save]").onclick = async () => { if (await saveProject()) finish(true); };
    dialog.addEventListener("cancel", (event) => { event.preventDefault(); finish(false); });
    dialog.addEventListener("close",()=>finish(false),{once:true});
    dialog.showModal();
  });
}
function renderIoModal() {
  const tags = inferTags(), definitions = new Map((project.tags || []).map((tag) => [tag.name, tag])), body = $("#ioModalBody"); if (!body) return;
  const labels = ({ en:{inputs:"DIGITAL / ANALOG INPUTS", outputs:"DIGITAL / ANALOG OUTPUTS", hint:"Numeric simulated inputs feed numeric FBD blocks. Values are local simulation data only."}, de:{inputs:"DIGITALE / ANALOGE EINGÄNGE", outputs:"DIGITALE / ANALOGE AUSGÄNGE", hint:"Numerische simulierte Eingänge speisen numerische FBD-Bausteine. Werte sind nur lokale Simulationsdaten."}, yo:{inputs:"ÀWỌN ÌWỌLÉ ONÍNÚỌ̀NỌ́ àti ONÍṢIRÒ", outputs:"ÀWỌN ÌJÁDE ONÍNÚỌ̀NỌ́ àti ONÍṢIRÒ", hint:"Àwọn ìwọlé nọ́ńbà àfarawé ń ṣiṣẹ́ pẹ̀lú àwọn bulọ́ọ̀kù FBD nọ́ńbà. Àwọn iye jẹ́ dátà àfarawé agbègbè yìí nìkan."}, pcm:{inputs:"DIGITAL AND ANALOG INPUTS", outputs:"DIGITAL AND ANALOG OUTPUTS", hint:"Numeric input wey dem simulate fit enter numeric FBD blocks. Na local simulation data only."} })[language] || {inputs:"DIGITAL / ANALOG INPUTS", outputs:"DIGITAL / ANALOG OUTPUTS", hint:"Numeric simulated inputs feed numeric FBD blocks. Values are local simulation data only."};
  const inputRow = (name) => { const tag = definitions.get(name) || { type:"BOOL" }, value = tag.type === "BOOL" ? sim.values[name] ?? project.initialState?.[name] ?? 0 : numericInputValue(name); const control = tag.type === "BOOL" ? `<input class="switch" type="checkbox" data-mobile-input="${escapeAttr(name)}" ${value ? "checked" : ""}>` : `<input class="analog-value" type="number" step="${tag.type === "REAL" ? "any" : "1"}" value="${Number.isFinite(Number(value)) ? Number(value) : 0}" data-mobile-input="${escapeAttr(name)}" aria-label="Simulated value for ${escapeAttr(name)}">`; return `<div class="io-row"><label>${control}<span class="io-name">${escapeHtml(name)}</span></label><span class="io-address">${escapeHtml(address(name))}</span></div>`; };
  const outputRow = (name) => { const tag = definitions.get(name) || { type:"BOOL" }, value = sim.outputs[name] ?? sim.values[name] ?? false; return `<div class="io-row">${tag.type === "BOOL" ? `<span class="io-lamp ${value ? "on" : ""}"></span>` : `<output class="analog-output">${escapeHtml(String(value))}</output>`}<span class="io-name">${escapeHtml(name)}</span><span class="io-address">${escapeHtml(address(name))}</span></div>`; };
  body.innerHTML = `<div class="io-modal-grid"><section><h3>${labels.inputs}</h3><div class="io-list">${tags.inputs.map(inputRow).join("")}</div></section><section><h3>${labels.outputs}</h3><div class="io-list">${tags.outputs.map(outputRow).join("")}</div></section></div><p class="safety-copy">${labels.hint}</p><p class="safety-copy">${t("safety")}</p>`;
  body.querySelectorAll("[data-mobile-input]").forEach((input) => input.addEventListener("change", () => { const name = input.dataset.mobileInput, value = input.type === "checkbox" ? input.checked : Number(input.value); if (typeof value === "number" && !Number.isFinite(value)) { toast("Enter a finite numeric input"); return; } sim.values[name] = value; if (typeof value === "number") setNumericInputValue(name, value); project.initialState ||= {}; project.initialState[name] = value; doScan(); persist(); }));
}
function showIo() { modal("I/O · Simulated PLC", `<div class="modal-body" id="ioModalBody"></div>`); $("#modal").dataset.view = "io"; renderIoModal(); }
function refreshWatch() { document.querySelectorAll("[data-watch-value]").forEach((node) => { const name = node.dataset.watchValue; node.textContent = String(sim.outputs[name] ?? sim.values[name] ?? false); }); document.querySelectorAll("[data-watch-force]").forEach((field) => { const name = field.dataset.watchForce; field.value = Object.hasOwn(forcedInputs, name) ? (forcedInputs[name] ? "on" : "off") : "none"; }); }
function showWatch() { const tags = inferTags(), names = [...new Set([...tags.inputs, ...tags.outputs])]; modal("Watch table · Simulated values", `<div class="modal-body"><p class="safety-copy">Live values update after each scan. Force applies to simulated digital inputs only and is session-only.</p><div class="watch-list">${names.map((name) => { const input = tags.inputs.includes(name); return `<div class="watch-row"><span class="io-name">${escapeHtml(name)}</span><b data-watch-value="${escapeAttr(name)}">${escapeHtml(String(sim.outputs[name] ?? sim.values[name] ?? false))}</b>${input ? `<select aria-label="Force ${escapeAttr(name)}" data-watch-force="${escapeAttr(name)}"><option value="none">No force</option><option value="on">Force on</option><option value="off">Force off</option></select>` : '<span class="io-address">OUTPUT</span>'}</div>`; }).join("") || '<p class="safety-copy">No tags to watch.</p>'}</div></div>`); $("#modal").dataset.view = "watch"; document.querySelectorAll("[data-watch-force]").forEach((field) => field.addEventListener("change", () => { if (field.value === "none") delete forcedInputs[field.dataset.watchForce]; else forcedInputs[field.dataset.watchForce] = field.value === "on"; logEvent("force", `${field.dataset.watchForce} forced ${field.value}`); doScan(); })); refreshWatch(); }
async function showExamples(initialSearch = "") {
  const examples = await loadExamples();
  if ($("#studioView").hidden) return;
  const categories = [...new Set(examples.map((example) => example.category[language]))];
  const reportLabel = ({ en:"Export test report CSV", de:"Testbericht als CSV exportieren", yo:"Gba àbájáde ìdánwò jáde sí CSV", pcm:"Export test report CSV" })[language];
  modal(`${t("titleExamples")} <span class="count-pill">${examples.length}</span>`, `<div class="modal-body"><div class="example-tools"><input id="exampleSearch" placeholder="${t("search")}"/><select id="categoryFilter"><option value="">${t("all")}</option>${categories.map((c) => `<option>${escapeHtml(c)}</option>`).join("")}</select></div><div class="example-list" id="exampleList"></div><div class="modal-actions"><button class="secondary" id="examplesMore" type="button">Show 50 more</button><button class="secondary" id="exportExampleTests">${reportLabel}</button></div></div>`);
  $("#exportExampleTests").onclick = exportExampleTestReport;
  if (initialSearch) $("#exampleSearch").value = initialSearch;
  let visibleCount = 50, filtered = [];
  const draw = () => { const query = $("#exampleSearch").value.trim(), category = $("#categoryFilter").value; filtered = (query ? searchExamples(examples, query, language, examples.length).map((match) => match.example) : examples).filter((e) => !category || e.category[language] === category); visibleCount = 50; $("#exampleList").innerHTML = filtered.length ? filtered.slice(0, visibleCount).map((e) => `<button class="example-row" data-example="${e.id}"><span class="example-id">${e.id}</span><span><b>${escapeHtml(e.title[language])}</b><small>${escapeHtml(e.description[language])}<br><strong>How to test:</strong> ${escapeHtml(e.howToTest?.[language] || "Open the project and follow its test sequence.")}</small></span><span class="example-diff">${escapeHtml(e.difficulty[language])}</span></button>`).join("") : `<p class="safety-copy">${t("noMatches")}</p>`; $("#examplesMore").hidden = filtered.length <= visibleCount; bindRows(); };
  const bindRows = () => $("#exampleList").querySelectorAll("[data-example]").forEach((button) => button.onclick = async () => { const example = examples.find((e) => e.id === button.dataset.example); await openExample(example); });
  $("#examplesMore").onclick = () => { visibleCount += 50; const current = $("#exampleList").innerHTML; $("#exampleList").innerHTML = current + filtered.slice(visibleCount - 50, visibleCount).map((e) => `<button class="example-row" data-example="${e.id}"><span class="example-id">${e.id}</span><span><b>${escapeHtml(e.title[language])}</b><small>${escapeHtml(e.description[language])}<br><strong>How to test:</strong> ${escapeHtml(e.howToTest?.[language] || "Open the project and follow its test sequence.")}</small></span><span class="example-diff">${escapeHtml(e.difficulty[language])}</span></button>`).join(""); $("#examplesMore").hidden = filtered.length <= visibleCount; bindRows(); };
  $("#exampleSearch").oninput = draw; $("#categoryFilter").onchange = draw; draw();
}
async function openExample(example) { if (!example || !(await confirmProjectChange())) return false; pushHistory(); project = makeProjectFromExample(example);lastSaveDestination="recovery"; separateElectricalComponentOverlaps(project.electrical); project.name = example.title[language]; project.lastOpenedAt = Date.now(); sim = { outputs:{}, timers:{}, energized:{}, values:{ ...project.initialState } }; scans = 0; if ($("#modal").open) $("#modal").close(); adigunBotWindow?.close(); render(); await persist(false, true, { markDirty:false, markSaved:true }); const checks = runExampleChecks(example); toast(`${example.id}: ${checks.filter((x) => x.pass).length}/${checks.length} ${t("checks")}`); return true; }
async function exportExampleTestReport() {
  const examples = await loadExamples();
  const presentation = brandPresentation(language, currentBrandTheme());
  const rows = examples.flatMap((example) => createExampleTestReportCsv(example, runExampleChecks(example), presentation, language).split("\r\n").slice(1, -1));
  const headings = createExampleTestReportCsv(examples[0], [], presentation, language).split("\r\n")[0];
  const file = new Blob([`${headings}\r\n${rows.join("\r\n")}\r\n`], { type:"text/csv;charset=utf-8" });
  const link = document.createElement("a"); link.href = URL.createObjectURL(file); link.download = "adigunsps-example-test-report.csv"; link.click(); URL.revokeObjectURL(link.href); toast(t("exported"));
}
async function openSavedProject(id) {
  const isCurrent=workspaceScope.capture();
  if (!(await confirmProjectChange()) || !isCurrent()) return;
  let next;
  try {
    next = await store.open(id, ({ electrical }) => separateElectricalComponentOverlaps(electrical));
  } catch (error) {
    toast(error.message || t("projectUnavailable"));
    return;
  }
  if (!isCurrent())return;
  if (!next) { toast(t("projectUnavailable")); return; }
  project = next;
  lastSaveDestination="browser";setUnsavedChanges(false);
  selection = null;
  $("#modal").close();
  stopSimulation();
}

async function saveProjectMetadata(id, fields, properties = {}) {
  let saved;
  try {
    saved = await store.update(id, (latest) => {
      Object.assign(latest, fields);
      if (Object.keys(properties).length) latest.properties = { ...latest.properties, ...properties };
    });
  } catch (error) {
    toast(error.message || t("projectUnavailable"));
    return;
  }
  if (!saved) { toast(t("projectUnavailable")); return; }
  if (project.id === id) {
    project.name = saved.name;
    project.language = saved.language;
    project.properties = saved.properties;
    render();
  }
  await showProjects();
}

async function showProjects() {
  const isCurrent=workspaceScope.capture();
  if (accountAccess !== "member") { showAccount(); return; }
  let projects;try{projects=sortProjectsByRecent(await store.all());}catch(error){if(isCurrent())toast(error.message);return;}
  const recentLabel = ({en:"Recent projects · last opened",de:"Zuletzt geöffnete Projekte",yo:"Àwọn iṣẹ́ tí a ṣí kẹ́yìn",pcm:"Projects wey person open last"})[language];
  if(!isCurrent())return;
  modal(t("titleProjects"), `<div class="modal-body"><p class="safety-copy">${recentLabel}</p><div class="modal-actions">${workspaceScope.readDraft()?`<button id="recoverOwnedDraft">${({en:"Open my recovery draft",de:"Eigenen Wiederherstellungsentwurf öffnen",yo:"Ṣí àkọ́pamọ́ ìgbàpadà mi",pcm:"Open my recovery draft"})[language]}</button>`:""}${workspaceScope.owner!=="guest"&&workspaceScope.readDraft({guestImport:true})?`<button id="importOwnedGuestDraft">${({en:"Import my pending guest draft",de:"Meinen zugeordneten Gastentwurf importieren",yo:"Kó àkọ́pamọ́ àlejò mi wọlé",pcm:"Import my pending guest draft"})[language]}</button>`:""}</div><div class="project-list">${projects.map((p) => `<div class="project-row"><button class="project-open" data-open="${p.id}"><b>${escapeHtml(p.name)}</b><small>${formatLocaleDateTime(p.lastOpenedAt || p.updatedAt,language)}</small></button><button data-properties="${p.id}" title="${({en:"Project properties",de:"Projekteigenschaften",yo:"Àwọn ànímọ́ iṣẹ́",pcm:"Project properties"})[language]}">⚙</button><button data-recover="${p.id}" title="Recover an earlier snapshot">↶</button><button data-duplicate="${p.id}" title="${t("duplicate")}">⧉</button><button data-rename="${p.id}" title="${t("rename")}">✎</button><button data-delete="${p.id}" title="${t("delete")}">×</button></div>`).join("")}</div><div class="modal-actions"><button class="primary" id="newProject">＋ ${t("new")}</button></div></div>`);
  document.querySelectorAll("[data-open]").forEach((button) => button.onclick = () => openSavedProject(button.dataset.open));
  document.querySelectorAll("[data-properties]").forEach((b) => b.onclick = async () => showProjectProperties(b.dataset.properties));
  document.querySelectorAll("[data-recover]").forEach((b) => b.onclick = async () => showRecovery(b.dataset.recover));
  $("#recoverOwnedDraft")?.addEventListener("click",()=>openOwnedRecovery());$("#importOwnedGuestDraft")?.addEventListener("click",()=>openOwnedRecovery(true));
  document.querySelectorAll("[data-duplicate]").forEach((b) => b.onclick = async () => { const source = await store.get(b.dataset.duplicate), copy = structuredClone(source); copy.id = crypto.randomUUID(); copy.name += " copy"; copy.lastOpenedAt = Date.now(); await store.save(copy); showProjects(); });
  document.querySelectorAll("[data-rename]").forEach((button) => button.onclick = async () => {
    const id = button.dataset.rename, saved = await store.get(id);
    if (!saved) { toast(t("projectUnavailable")); return; }
    const name = prompt(t("rename"), saved.name)?.trim();
    if (name && name !== saved.name) await saveProjectMetadata(id, { name });
  });
  document.querySelectorAll("[data-delete]").forEach((b) => b.onclick = async () => { if (project.id === b.dataset.delete && !(await confirmProjectChange())) return; if (confirm(t("confirmDelete"))) { await store.remove(b.dataset.delete); if (project.id === b.dataset.delete) { project = defaultProject(); await persist(false, true, { markDirty:false, markSaved:true }); render(); } showProjects(); } });
  $("#newProject").onclick = async () => { if (!(await confirmProjectChange())) return; project = emptyProject();lastSaveDestination="recovery"; project.lastOpenedAt = Date.now(); sim = { outputs: {}, timers: {}, energized: {}, values: {} }; await persist(false, true, { markDirty:false, markSaved:true }); $("#modal").close(); render(); };
}
async function showProjectProperties(projectId) {
  const target = await store.get(projectId); if (!target) return;
  const copy = ({en:{title:"Project properties",description:"Description",author:"Author",version:"Version",language:"Project language",save:"Save properties"},de:{title:"Projekteigenschaften",description:"Beschreibung",author:"Autor",version:"Version",language:"Projektsprache",save:"Eigenschaften speichern"},yo:{title:"Àwọn ànímọ́ iṣẹ́",description:"Àpèjúwe",author:"Olùkọ̀wé",version:"Ẹ̀dà",language:"Èdè iṣẹ́ akanṣe",save:"Fipamọ́ àwọn ànímọ́"},pcm:{title:"Project properties",description:"Description",author:"Author",version:"Version",language:"Language for this project",save:"Save properties"}})[language];
  target.properties ||= {};
  const projectLanguage = resolveProjectLanguage(target);
  modal(copy.title, `<div class="modal-body"><label class="field">${copy.description}<textarea id="projectDescription" maxlength="1000">${escapeHtml(target.properties.description || "")}</textarea></label><label class="field">${copy.author}<input id="projectAuthor" maxlength="120" value="${escapeAttr(target.properties.author || "")}"></label><label class="field">${copy.version}<input id="projectVersion" maxlength="40" value="${escapeAttr(target.properties.version || "")}"></label><label class="field">${copy.language}<select id="projectLanguage"><option value="en" ${projectLanguage === "en" ? "selected" : ""}>English</option><option value="de" ${projectLanguage === "de" ? "selected" : ""}>Deutsch</option><option value="yo" ${projectLanguage === "yo" ? "selected" : ""}>Yorùbá</option><option value="pcm" ${projectLanguage === "pcm" ? "selected" : ""}>Nigerian Pidgin</option></select></label><div class="modal-actions"><button class="primary" id="saveProjectProperties">${copy.save}</button></div></div>`);
  $("#saveProjectProperties").onclick = async () => {
    const values = { description:$("#projectDescription").value.trim(), author:$("#projectAuthor").value.trim(), version:$("#projectVersion").value.trim() };
    const properties = Object.fromEntries(Object.entries(values).filter(([key, value]) => value !== String(target.properties[key] ?? "").trim()));
    const selectedLanguage = $("#projectLanguage").value;
    const fields = selectedLanguage === projectLanguage ? {} : { language:selectedLanguage };
    if (!Object.keys(fields).length && !Object.keys(properties).length) { await showProjects(); return; }
    await saveProjectMetadata(projectId, fields, properties);
  };
}
const snapshotComparisonCopy = {
  en:{ compare:"Compare logic", title:"Compare saved logic", earlier:"Selected snapshot", latest:"Latest saved snapshot", back:"Back to snapshots", empty:"No logic changes in the compared sections.", line:"Line", editor:"Editor", ladder:"Ladder logic", blocks:"Function blocks", text:"Structured Text", chart:"Sequential chart", units:"Program units", tasks:"Tasks", tags:"Tags", io:"I/O", initial:"Initial values", processes:"Process models" },
  de:{ compare:"Logik vergleichen", title:"Gespeicherte Logik vergleichen", earlier:"Ausgewählter Snapshot", latest:"Letzter gespeicherter Snapshot", back:"Zurück zu den Snapshots", empty:"Keine Logikänderungen in den verglichenen Abschnitten.", line:"Zeile", editor:"Editor", ladder:"Kontaktplan", blocks:"Funktionsbausteine", text:"Strukturierter Text", chart:"Ablaufsprache", units:"Programmeinheiten", tasks:"Aufgaben", tags:"Variablen", io:"E/A", initial:"Initialwerte", processes:"Prozessmodelle" },
  yo:{ compare:"Fi ìlànà wé ara wọn", title:"Fi ìlànà tí a fipamọ́ wé ara wọn", earlier:"Ẹ̀dà tí a yàn", latest:"Ẹ̀dà tuntun tí a fipamọ́", back:"Padà sí àwọn ẹ̀dà", empty:"Kò sí ìyípadà nínú àwọn apá tí a fi wé ara wọn.", line:"Ìlà", editor:"Olóòtú", ladder:"Ìlànà ladder", blocks:"Àwọn function block", text:"Structured Text", chart:"Àwòrán ìtẹ̀lé ìpele", units:"Àwọn ẹ̀ka ètò", tasks:"Àwọn iṣẹ́", tags:"Àwọn tag", io:"I/O", initial:"Iye ìbẹ̀rẹ̀", processes:"Àwòṣe ìlànà iṣẹ́" },
  pcm:{ compare:"Compare logic", title:"Compare saved logic", earlier:"Snapshot wey you choose", latest:"Latest saved snapshot", back:"Go back to snapshots", empty:"Logic for these sections no change.", line:"Line", editor:"Editor", ladder:"Ladder logic", blocks:"Function blocks", text:"Structured Text", chart:"Sequence chart", units:"Program units", tasks:"Tasks", tags:"Tags", io:"I/O", initial:"Starting values", processes:"Process models" }
};

const snapshotPairCopy = {
  en:{ with:"Compare with", other:"Comparison snapshot" },
  de:{ with:"Vergleichen mit", other:"Vergleichs-Snapshot" },
  yo:{ with:"Fi wé", other:"Ẹ̀dà fún àfiwé" },
  pcm:{ with:"Compare with", other:"Snapshot for comparison" }
};

const snapshotHistoryCopy = {
  en:{ save:"Project saved", properties:"Project properties edited", restore:"Restored from", copy:"Copied from", empty:"No older snapshots yet" },
  de:{ save:"Projekt gespeichert", properties:"Projekteigenschaften bearbeitet", restore:"Wiederhergestellt aus", copy:"Kopiert aus", empty:"Noch keine älteren Snapshots vorhanden" },
  yo:{ save:"A fipamọ́ iṣẹ́", properties:"A ṣàtúnṣe ànímọ́ iṣẹ́", restore:"A mú padà láti", copy:"A ṣe ẹ̀dà láti", empty:"Kò tíì sí ẹ̀dà àtijọ́" },
  pcm:{ save:"Project don save", properties:"Project properties don change", restore:"Restore from", copy:"Copy from", empty:"No older snapshot yet" }
};

function snapshotVersionLabel(version) {
  const when = formatLocaleDateTime(version.savedAt, language);
  return version.revision ? `#${formatLocaleNumber(version.revision, language, 0)} · ${when}` : when;
}

function snapshotChangeLabel(version) {
  const { kind, source } = version.change ?? {};
  const label = Object.hasOwn(snapshotHistoryCopy[language], kind) ? snapshotHistoryCopy[language][kind] : "";
  return label && source ? `${label} ${source.projectName} · ${snapshotVersionLabel(source)}` : label;
}

function showSnapshotComparison(projectId, earlier, versions) {
  const copy = snapshotComparisonCopy[language];
  const labels = snapshotPairCopy[language];
  const targets = versions.filter((version) => version.id !== earlier.id);
  modal(copy.title, `<div class="modal-body"><div class="snapshot-diff-versions"><p><b>${copy.earlier}</b><br>${escapeHtml(snapshotVersionLabel(earlier))}</p><label class="field">${labels.with}<select id="snapshotDiffTarget">${targets.map((version, index) => `<option value="${index}">${version === versions[0] ? `${copy.latest} · ` : ""}${escapeHtml(snapshotVersionLabel(version))}</option>`).join("")}</select></label></div><div id="snapshotDiffSections"></div><div class="modal-actions"><button type="button" class="secondary" id="snapshotDiffBack">${copy.back}</button></div></div>`);
  const targetSelect = $("#snapshotDiffTarget");
  const update = () => {
    const target = targets[Number(targetSelect.value)];
    const targetLabel = target === versions[0] ? copy.latest : labels.other;
    renderSnapshotChanges(compareSnapshotLogic(earlier.project, target.project), copy, targetLabel);
  };
  targetSelect.addEventListener("change", update);
  update();
  $("#snapshotDiffBack").onclick = () => showRecovery(projectId, earlier.id);
  targetSelect.focus();
}

function renderSnapshotChanges(changes, copy, targetLabel) {
  const sections = $("#snapshotDiffSections");
  sections.replaceChildren();
  if (!changes.length) sections.textContent = copy.empty;
  for (const change of changes) {
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = `${copy[change.key]} · ${formatLocaleNumber(change.hunks.length, language, 0)}`;
    details.append(summary);
    details.addEventListener("toggle", () => {
      if (!details.open || details.childElementCount > 1) return;
      const fragment = document.createDocumentFragment();
      for (const hunk of change.hunks) {
        const columns = document.createElement("div");
        columns.className = "snapshot-diff-columns";
        for (const [label, firstLine, lines] of [[copy.earlier, hunk.beforeLine, hunk.before], [targetLabel, hunk.afterLine, hunk.after]]) {
          const column = document.createElement("div");
          const heading = document.createElement("b");
          heading.textContent = `${label} · ${copy.line} ${formatLocaleNumber(firstLine, language, 0)}`;
          const source = document.createElement("pre");
          source.tabIndex = 0;
          source.setAttribute("aria-label", heading.textContent);
          source.textContent = lines.join("\n") || "—";
          column.append(heading, source);
          columns.append(column);
        }
        fragment.append(columns);
      }
      details.append(fragment);
    });
    sections.append(details);
    if (sections.childElementCount === 1) details.open = true;
  }
}

async function showRecovery(projectId, focusSnapshot) {
  const copy = ({
    en:{ title:"Recover project snapshot", empty:"No earlier saved version yet", restore:"Restore", rungs:"rungs", copy:"Restore as copy", suffix:"recovered copy", unavailable:"That snapshot is no longer available", restored:"Project snapshot restored", copied:"Project snapshot opened as a copy" },
    de:{ title:"Projekt-Snapshot wiederherstellen", empty:"Keine frühere Version gespeichert", restore:"Wiederherstellen", rungs:"Netzwerke", copy:"Als Kopie wiederherstellen", suffix:"wiederhergestellte Kopie", unavailable:"Dieser Snapshot ist nicht mehr verfügbar", restored:"Projekt-Snapshot wiederhergestellt", copied:"Projekt-Snapshot als Kopie geöffnet" },
    yo:{ title:"Mú àwòrán iṣẹ́ padà", empty:"Kò tíì sí ẹ̀dà tí a fipamọ́ ṣáájú", restore:"Mú padà", rungs:"nẹ́tíwọ́ọ̀kì", copy:"Mú padà gẹ́gẹ́ bí ẹ̀dà", suffix:"ẹ̀dà tí a mú padà", unavailable:"Àwòrán iṣẹ́ yẹn kò sí mọ́", restored:"A ti mú àwòrán iṣẹ́ padà", copied:"A ṣí àwòrán iṣẹ́ gẹ́gẹ́ bí ẹ̀dà" },
    pcm:{ title:"Recover project snapshot", empty:"No earlier save yet", restore:"Restore", rungs:"rungs", copy:"Restore as copy", suffix:"recovered copy", unavailable:"That snapshot no dey available again", restored:"Project snapshot don restore", copied:"Project snapshot don open as copy" },
  })[language];
  const versions = await store.history(projectId);
  if (!versions.length) { toast(copy.empty); return; }
  const { compare, latest } = snapshotComparisonCopy[language];
  const current = versions[0];
  const history = versions.slice(1).map((version, index) => {
    const change = snapshotChangeLabel(version);
    return `<div class="project-row snapshot-row"><button class="project-open" data-restore="${escapeAttr(version.id)}"><b>${escapeHtml(snapshotVersionLabel(version))}</b><small>${escapeHtml(version.project.name)} · ${copy.restore}</small>${change ? `<small>${escapeHtml(change)}</small>` : ""}</button><span class="io-address">${formatLocaleNumber(version.project.rungs?.length ?? 0,language,0)} ${copy.rungs}</span><button class="secondary" data-compare-snapshot="${index + 1}">${compare}</button><button class="secondary" data-restore-copy="${escapeAttr(version.id)}">${copy.copy}</button></div>`;
  }).join("");
  const currentChange = snapshotChangeLabel(current);
  modal(copy.title, `<div class="modal-body"><p id="snapshotLatest"><b>${latest}</b> · ${escapeHtml(snapshotVersionLabel(current))}${currentChange ? `<br>${escapeHtml(currentChange)}` : ""}</p><div class="project-list">${history || `<p>${snapshotHistoryCopy[language].empty}</p>`}</div></div>`);
  document.querySelectorAll("[data-compare-snapshot]").forEach((button) => {
    const version = versions[Number(button.dataset.compareSnapshot)];
    button.onclick = () => showSnapshotComparison(projectId, version, versions);
    if (version.id === focusSnapshot) button.focus();
  });
  document.querySelectorAll("[data-restore], [data-restore-copy]").forEach((button) => button.onclick = async () => {
    if (!(await confirmProjectChange())) return;
    const asCopy = button.hasAttribute("data-restore-copy");
    let restored;
    try {
      restored = await store.restore(projectId, asCopy ? button.dataset.restoreCopy : button.dataset.restore, { copySuffix:asCopy ? copy.suffix : "" });
    } catch (error) {
      toast(error.message || copy.unavailable);
      return;
    }
    if (!restored) { toast(copy.unavailable); return; }
    project = restored;
    setUnsavedChanges(false);
    selection = null;
    $("#modal").close();
    stopSimulation();
    toast(asCopy ? copy.copied : copy.restored);
  });
}
function manualProjectSave(snapshot,preferred="",separateCopy=false) {
  const workspaceCurrent=workspaceScope.capture(),privateCurrent=accountAccess==="member"?accountService.captureVerifiedSession():()=>true,isCurrent=()=>workspaceCurrent()&&privateCurrent(),targetStore=store,user={...accountUser},identity=brandPresentation(language,currentBrandTheme()),expiredGuestExport=accountAccess==="guest-expired";
  return openManualSave({document,window,project:structuredClone(snapshot),locale:language,ownerEmail:accountAccess==="member"?user.email||"":({en:"Guest workspace",de:"Gast-Arbeitsbereich",yo:"Ibi iṣẹ́ àlejò",pcm:"Guest workspace"})[language],fileOnly:accountAccess!=="member",preferred,separateCopy,branding:{product:identity.productName,company:identity.companyName,attribution:identity.attribution},isCurrent,
    saveBrowser:async candidate=>{if(!isCurrent())throw Error("Account changed.");await targetStore.save(candidate);return{durable:true};},
    saveCloud:async candidate=>{if(!isCurrent())throw Error("Account changed.");const saved=await accountService.saveCloudProject(user,candidate,{isCurrent});if(!saved?.id||saved.title!==candidate.name)throw Error("Unconfirmed save.");return{durable:true};},
    onCommit:(candidate,{destination,durable})=>{if(!isCurrent()||expiredGuestExport)return;project=candidate;lastSaveDestination=destination;setUnsavedChanges(!durable);render();}
  });
}
function exportProject(projectToExport = serializeProject()) { if (!["member","guest","guest-expired"].includes(accountAccess)) { showAccount(); return false; } if(accountAccess==="guest-expired"){const draft=workspaceScope.readDraft();if(!draft){toast(({en:"No guest draft is available to export.",de:"Kein Gastentwurf zum Exportieren vorhanden.",yo:"Kò sí àkọ́pamọ́ àlejò láti gbé jáde.",pcm:"No guest draft dey to export."})[language]);return false;}try{projectToExport=normalizeImportedProject(JSON.parse(draft));}catch{toast(t("invalidFile"));return false;}} return manualProjectSave(projectToExport,"file"); }
async function saveProject() { if (accountAccess !== "member") { showAccount(); return false; } return manualProjectSave(serializeProject()); }
function exportPlcopenProject() { try { const data = new Blob([createPlcopenXml(serializeProject())], { type:"application/xml;charset=utf-8" }), link = document.createElement("a"); link.href = URL.createObjectURL(data); link.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.plcopen.xml`; link.click(); URL.revokeObjectURL(link.href); toast(t("exported")); } catch (error) { toast(error.message); } }
function importProject() { $("#fileInput").click(); }
$("#fileInput").addEventListener("change", async (event) => { const file = event.target.files[0]; event.target.value = ""; if (!file) return; const isCurrent=workspaceScope.capture();try { assertProjectFileSize(file.size); const source = await file.text(), parsed = /\.xml$/i.test(file.name) || source.trimStart().startsWith("<") ? parsePlcopenXml(source) : JSON.parse(source), p = normalizeImportedProject(parsed); if (!isCurrent() || !(await confirmProjectChange()) || !isCurrent()) return; const collision=p.id?await store.get(p.id):null;if(!isCurrent())return;if(!p.id||collision)p.id=crypto.randomUUID();for(const field of ["cloudProjectId","cloud_project_id","cloudOwnerId","cloud_owner_id","cloudRevision","cloud_revision"])delete p[field];separateElectricalComponentOverlaps(p.electrical); p.lastOpenedAt = Date.now(); pushHistory(); project = p; lastSaveDestination="recovery";sim = { outputs: {}, timers: {}, energized: {}, values: { ...(p.initialState || {}) } }; await persist(false, true, { markDirty:false, markSaved:true }); render(); toast(t("imported")); } catch (error) { toast(error.message || t("invalidFile")); } });
async function showPalette() {
  const isCurrent=workspaceScope.capture();
  const commands = [{label:t("new"),action:"new"},{label:t("titleProjects"),action:"projects"},{label:t("titleExamples"),action:"examples"},{label:t("import"),action:"import"},{label:t("export"),action:"export"},{label:t("addRung"),action:"add-rung"},{label:t("addContact"),action:"add-contact"},{label:t("run"),action:"run"},{label:t("step"),action:"step"},{label:t("reset"),action:"stop"},{label:t("titleTags"),action:"tags"},{label:({ en:"Fault injection", de:"Fehlerinjektion", yo:"Fifi àṣìṣe", pcm:"Fault injection" })[language],action:"faults"},{label:"Find / Replace",action:"find"},{label:"Copy rung",action:"copy"},{label:"Paste rung",action:"paste"},{label:t("titleHelp"),action:"help"}];
  commands.push({ label:({ en:"Run scripted scenario", de:"Szenario ausführen", yo:"Ṣe ìtẹ̀lé ìdánwò", pcm:"Run scripted scenario" })[language], action:"scenario" });
  for (const entry of Object.values(createApplicationMenuEntries(language)).flat()) if (!commands.some(command => command.action === entry.action)) commands.push(entry);
  let projects;try{projects=await store.all();}catch(error){if(isCurrent())toast(error.message);return;}if(!isCurrent())return;const prefixes = { en:{project:"Project",tag:"Tag",example:"Example"}, de:{project:"Projekt",tag:"Tag",example:"Beispiel"}, yo:{project:"Iṣẹ́ akanṣe",tag:"Àmì",example:"Àpẹẹrẹ"}, pcm:{project:"Project",tag:"Tag",example:"Example"} }[language] || {project:"Project",tag:"Tag",example:"Example"};
  modal(t("titlePalette"), `<div class="modal-body"><input id="paletteSearch" class="palette-input" placeholder="${t("search")}" autofocus><div class="palette-commands" id="paletteResults"></div></div>`);
  const score = (query, candidate) => { let cursor = -1, gaps = 0; for (const char of query) { const found = candidate.indexOf(char, cursor + 1); if (found < 0) return Infinity; gaps += found - cursor - 1; cursor = found; } return gaps; };
  const renderMatches = async () => {
    if(!isCurrent()||!$("#paletteSearch"))return;
    const query = $("#paletteSearch").value.trim().toLocaleLowerCase(), entries = commands.map((item) => ({ ...item, type:"command" }));
    if (query) {
      projects.forEach((item) => entries.push({ label:`${prefixes.project} · ${item.name}`, type:"project", id:item.id }));
      (project.tags || []).forEach((item) => entries.push({ label:`${prefixes.tag} · ${item.name} ${item.address || ""}`, type:"tag" }));
      const examples = await loadExamples();
      if (!isCurrent() || $("#paletteSearch")?.value.trim().toLocaleLowerCase() !== query) return;
      examples.forEach((item) => entries.push({ label:`${prefixes.example} · ${item.title[language]} · ${item.id}`, type:"example", id:item.id, search:`${item.title[language]} ${item.id}` }));
    }
    const matches = entries.map((entry) => ({ entry, rank:query ? score(query, `${entry.label} ${entry.search || ""}`.toLocaleLowerCase()) : 0 })).filter((item) => item.rank < Infinity).sort((a, b) => a.rank - b.rank || a.entry.label.localeCompare(b.entry.label)).slice(0, 40);
    $("#paletteResults").innerHTML = matches.map(({entry}, index) => `<button class="palette-command" data-palette-index="${index}">${escapeHtml(entry.label)}</button>`).join("") || `<p class="safety-copy">${t("noMatches")}</p>`;
    $("#paletteResults").querySelectorAll("[data-palette-index]").forEach((button) => { const entry = matches[Number(button.dataset.paletteIndex)].entry; button.onclick = async () => {
      if (entry.type === "project") { await openSavedProject(entry.id); return; }
      $("#modal").close();
      if (entry.type === "command") { action(entry.action); return; }
      if (entry.type === "tag") { showTags(); return; }
      await showExamples(entry.search);
    }; });
  };
  $("#paletteSearch").addEventListener("input", renderMatches); renderMatches(); $("#paletteSearch").focus();
}
function showTags() { project.tags ||= []; project.io ||= { inputs: [], outputs: [] }; const labels = ({ en:["Export I/O schedule CSV", "Print I/O schedule", "Print wiring reference", "Hardware inventory / BOM"], de:["E/A-Liste als CSV exportieren", "E/A-Liste drucken", "Verdrahtungsreferenz drucken", "Hardware-Inventar / Stückliste"], yo:["Gba àtòjọ I/O jáde sí CSV", "Tẹ àtòjọ I/O jáde", "Tẹ ìtọ́kasí wiring jáde", "Àkọsílẹ̀ hardware / BOM"], pcm:["Export I/O schedule CSV", "Print I/O schedule", "Print wiring reference", "Hardware inventory / BOM"] })[language] || ["Export I/O schedule CSV", "Print I/O schedule", "Print wiring reference", "Hardware inventory / BOM"]; modal(t("titleTags"), `<div class="modal-body"><div id="tagManagerBody"></div><div class="modal-actions"><button class="primary" id="addTag">＋ Add tag</button><button class="secondary" id="openIoAllocator">Allocate I/O</button><button class="secondary" id="exportIoSchedule">${labels[0]}</button><button class="secondary" id="printIoSchedule">${labels[1]}</button><button class="secondary" id="printWiringReference">${labels[2]}</button><button class="secondary" id="openHardwareInventory">${labels[3]}</button></div></div>`); renderTagManager(); $("#openIoAllocator").onclick = showIoAllocator; $("#exportIoSchedule").onclick = exportIoSchedule; $("#printIoSchedule").onclick = printIoSchedule; $("#printWiringReference").onclick = printWiringReference; $("#openHardwareInventory").onclick = showHardwareInventory; }
const ioAllocatorCopy = {
  en:{ title:"Propose I/O allocation", profile:"Address convention", channels:"Channel capacities", inputs:"Digital inputs", outputs:"Digital outputs", analogInputs:"Analog inputs", analogOutputs:"Analog outputs", propose:"Preview allocations", existing:"Current", proposed:"Proposed address", terminal:"Logical terminal", wire:"Wire label", role:"Role", type:"Type", warning:"Draft allocation only. Verify exact CPU/module slots, address offsets, channel types, terminals, field wiring, and electrical ratings against the manufacturer's hardware manuals. This tool does not certify wiring or hardware compatibility.", approve:"Approve allocations", cancel:"Back to tags", blocked:"Resolve all allocation errors before approving." },
  de:{ title:"E/A-Zuordnung vorschlagen", profile:"Adresskonvention", channels:"Kanalanzahl", inputs:"Digitale Eingänge", outputs:"Digitale Ausgänge", analogInputs:"Analoge Eingänge", analogOutputs:"Analoge Ausgänge", propose:"Zuordnung prüfen", existing:"Aktuell", proposed:"Vorgeschlagene Adresse", terminal:"Logische Klemme", wire:"Drahtkennung", role:"Rolle", type:"Typ", warning:"Nur ein Zuordnungsvorschlag. CPU-/Modulsteckplätze, Adressversatz, Kanaltypen, Klemmen, Verdrahtung und Bemessungswerte anhand der Herstellerunterlagen prüfen.", approve:"Zuordnung übernehmen", cancel:"Zurück zu Tags", blocked:"Vor dem Übernehmen alle Zuordnungsfehler beheben." },
  yo:{ title:"Dábàá ìpín I/O", profile:"Ọ̀nà àdírẹ́sì", channels:"Iye channel", inputs:"Digital input", outputs:"Digital output", analogInputs:"Analog input", analogOutputs:"Analog output", propose:"Ṣàyẹ̀wò ìpín", existing:"Lọ́wọ́lọ́wọ́", proposed:"Àdírẹ́sì tí a dábàá", terminal:"Logical terminal", wire:"Wire label", role:"Ipa", type:"Irú", warning:"Àbá ìpín nìkan ni. Ṣàyẹ̀wò CPU/module, address offset, irú channel, terminal àti wiring nínú ìwé hardware olùṣe.", approve:"Fọwọ́sí ìpín", cancel:"Padà sí tags", blocked:"Ṣàtúnṣe gbogbo àṣìṣe kí o tó fọwọ́sí." },
  pcm:{ title:"Propose I/O allocation", profile:"Address convention", channels:"Channel capacities", inputs:"Digital inputs", outputs:"Digital outputs", analogInputs:"Analog inputs", analogOutputs:"Analog outputs", propose:"Preview allocations", existing:"Current", proposed:"Proposed address", terminal:"Logical terminal", wire:"Wire label", role:"Role", type:"Type", warning:"Na draft allocation. Check exact CPU/module, address offsets, channel type, terminals, field wiring and ratings with manufacturer manual. This no certify wiring or hardware fit.", approve:"Approve allocations", cancel:"Back to tags", blocked:"Fix all allocation errors before you approve." },
};
function showIoAllocator(plan = null) {
  const copy = ioAllocatorCopy[language] || ioAllocatorCopy.en, saved = project.ioAllocation || {};
  const renderCapacities = (capacities = saved.capacities || {}) => `<div class="io-allocator-capacities">${[["input",copy.inputs],["output",copy.outputs],["analogInput",copy.analogInputs],["analogOutput",copy.analogOutputs]].map(([key,label]) => `<label class="field">${label}<input type="number" min="0" max="256" step="1" id="ioCapacity-${key}" value="${Number(capacities[key] ?? (key.startsWith("analog") ? 4 : 16))}"></label>`).join("")}</div>`;
  if (!plan) {
    modal(copy.title, `<div class="modal-body"><p class="safety-copy">${copy.warning}</p><label class="field">${copy.profile}<select id="ioProfile">${Object.values(ioHardwareProfiles).map((profile) => `<option value="${profile.id}" ${profile.id === (saved.profileId || "generic") ? "selected" : ""}>${escapeHtml(profile.label)}</option>`).join("")}</select></label><h3>${copy.channels}</h3>${renderCapacities()}<div class="modal-actions"><button class="primary" id="previewIoAllocation">${copy.propose}</button><button class="secondary" id="cancelIoAllocation">${copy.cancel}</button></div></div>`);
    $("#previewIoAllocation").onclick = () => { const capacities = Object.fromEntries(["input","output","analogInput","analogOutput"].map((key) => [key, Number($(`#ioCapacity-${key}`).value)])); showIoAllocator(allocateIoAddresses(serializeProject(), $("#ioProfile").value, capacities)); };
    $("#cancelIoAllocation").onclick = showTags;
    return;
  }
  const renderIssues = (issues) => issues.length ? issues.map((issue) => `<div class="validation-item ${issue.severity === "warning" ? "warning" : "error"}">${escapeHtml(issue.message)}</div>`).join("") : '<div class="validation-item ok">No allocation errors.</div>';
  const rows = plan.rows.map((row,index) => `<tr><td>${escapeHtml(row.tag)}</td><td>${escapeHtml(row.type)}</td><td>${escapeHtml(row.role)}</td><td>${escapeHtml(row.existingAddress || "—")}</td><td>${row.status === "internal" ? "—" : `<input class="tag-edit io-address-edit" data-io-address="${index}" aria-label="${escapeAttr(copy.proposed)} for ${escapeAttr(row.tag)}" value="${escapeAttr(row.address)}">`}</td><td>${escapeHtml(row.terminal || "—")}</td><td>${escapeHtml(row.wire || "—")}</td></tr>`).join("");
  modal(copy.title, `<div class="modal-body"><p class="safety-copy">${copy.warning}</p><p><strong>${escapeHtml(plan.profileLabel)}</strong></p><div class="io-allocator-table-wrap"><table class="tag-table io-allocator-table"><thead><tr><th>Tag</th><th>${copy.type}</th><th>${copy.role}</th><th>${copy.existing}</th><th>${copy.proposed}</th><th>${copy.terminal}</th><th>${copy.wire}</th></tr></thead><tbody>${rows || '<tr><td colspan="7">No tags in this project.</td></tr>'}</tbody></table></div><div class="validation-list" id="ioAllocationIssues">${renderIssues(plan.issues)}</div><p id="ioAllocationBlocked" class="safety-copy" hidden>${copy.blocked}</p><div class="modal-actions"><button class="primary" id="approveIoAllocation">${copy.approve}</button><button class="secondary" id="cancelIoAllocation">${copy.cancel}</button></div></div>`);
  const refreshValidation = () => { plan.issues = plan.issues.filter((issue) => !["missing-address","duplicate-address","direction-mismatch","type-mismatch"].includes(issue.code)); plan.rows.forEach((row,index) => { if (row.status !== "internal") row.address = $(`[data-io-address="${index}"]`)?.value.trim() || ""; }); plan.issues.push(...validateIoAllocation(plan.rows)); $("#ioAllocationIssues").innerHTML = renderIssues(plan.issues); const blocked = plan.issues.some((issue) => issue.severity === "error"); $("#approveIoAllocation").disabled = blocked; $("#ioAllocationBlocked").hidden = !blocked; };
  document.querySelectorAll("[data-io-address]").forEach((field) => field.addEventListener("input", refreshValidation));
  refreshValidation();
  $("#cancelIoAllocation").onclick = showTags;
  $("#approveIoAllocation").onclick = () => {
    refreshValidation(); if (plan.issues.some((issue) => issue.severity === "error")) return;
    pushHistory();
    const allocationByTag = new Map(plan.rows.map((row) => [row.tag,row]));
    project.io ||= { inputs:[], outputs:[] }; project.io.inputs = []; project.io.outputs = [];
    for (const tag of project.tags || []) { const row = allocationByTag.get(tag.name); if (!row || row.status === "internal") continue; tag.role = row.role; tag.address = row.address; project.io[row.role === "input" ? "inputs" : "outputs"].push(tag.name); }
    project.ioAllocation = { profileId:plan.profileId, profileLabel:plan.profileLabel, capacities:plan.capacities, allocations:plan.rows.filter((row) => row.status !== "internal").map(({tag,type,role,direction,address,channel,terminal,wire}) => ({tag,type,role,direction,address,channel,terminal,wire})), approved:true, approvedAt:new Date().toISOString(), verified:false };
    persist(); render(); showTags();
  };
}
function exportIoSchedule() { const docLanguage = reportLanguage(), identity = brandPresentation(docLanguage, currentBrandTheme()), file = new Blob([createIoScheduleCsv(serializeProject(), identity, docLanguage)], { type:"text/csv;charset=utf-8" }), link = document.createElement("a"); link.href = URL.createObjectURL(file); link.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.io-schedule.csv`; link.click(); URL.revokeObjectURL(link.href); toast(t("exported")); }
function printIoSchedule() { const docLanguage = reportLanguage(), report = $("#ioPrintReport"), identity = brandPresentation(docLanguage, "light"); report.innerHTML = createIoSchedulePrintHtml(serializeProject(), identity, docLanguage, ui[docLanguage].safety); report.setAttribute("aria-hidden", "false"); const cleanup = () => { report.setAttribute("aria-hidden", "true"); report.replaceChildren(); }; window.addEventListener("afterprint", cleanup, { once:true }); window.print(); }
function printWiringReference() { const docLanguage = reportLanguage(), report = $("#ioPrintReport"), identity = brandPresentation(docLanguage, "light"); report.innerHTML = createWiringReferenceHtml(serializeProject(), identity, docLanguage, ui[docLanguage].safety); report.setAttribute("aria-hidden", "false"); const cleanup = () => { report.setAttribute("aria-hidden", "true"); report.replaceChildren(); }; window.addEventListener("afterprint", cleanup, { once:true }); window.print(); }
const hardwareCopy = {
  en:{ title:"Hardware inventory / BOM", category:"Category (optional)", manufacturer:"Manufacturer (optional)", part:"Part number (optional)", description:"Description", quantity:"Quantity", notes:"Notes (optional)", add:"Add item", export:"Export BOM CSV", print:"Print BOM", remove:"Remove", required:"Enter a description and a positive whole-number quantity.", scope:"Enter only verified equipment data. No device, manufacturer, part number, rating, or suitability is inferred." },
  de:{ title:"Hardware-Inventar / Stückliste", category:"Kategorie (optional)", manufacturer:"Hersteller (optional)", part:"Artikelnummer (optional)", description:"Beschreibung", quantity:"Menge", notes:"Notizen (optional)", add:"Eintrag hinzufügen", export:"Stückliste als CSV exportieren", print:"Stückliste drucken", remove:"Entfernen", required:"Beschreibung und eine positive ganze Menge eingeben.", scope:"Nur geprüfte Gerätedaten eingeben. Gerät, Hersteller, Artikelnummer, Bemessungswert oder Eignung werden nicht abgeleitet." },
  yo:{ title:"Àkọsílẹ̀ hardware / BOM", category:"Ẹ̀ka (àṣàyàn)", manufacturer:"Olùṣe (àṣàyàn)", part:"Nọ́ńbà apá (àṣàyàn)", description:"Àpèjúwe", quantity:"Iye", notes:"Àkọsílẹ̀ (àṣàyàn)", add:"Fi ohun èlò kún un", export:"Gba BOM CSV jáde", print:"Tẹ BOM jáde", remove:"Yọ kúrò", required:"Tẹ àpèjúwe àti iye odidi tó ju òdo lọ.", scope:"Tẹ dátà ohun èlò tí a ti fìdí rẹ̀ múlẹ̀ nìkan. A kò dá ẹrọ, olùṣe, nọ́ńbà apá, rating tàbí ìbámu sílẹ̀." },
  pcm:{ title:"Hardware inventory / BOM", category:"Category (optional)", manufacturer:"Manufacturer (optional)", part:"Part number (optional)", description:"Description", quantity:"Quantity", notes:"Notes (optional)", add:"Add item", export:"Export BOM CSV", print:"Print BOM", remove:"Remove", required:"Enter description and quantity wey be positive whole number.", scope:"Enter only verified equipment data. We no guess device, manufacturer, part number, rating, or suitability." },
};
const hardwareLinkCopy = {
  en:{tag:"PLC tag link (optional)",position:"Panel position (user-entered)",layout:"Print panel layout reference",none:"— not linked —"},
  de:{tag:"SPS-Variablenverknüpfung (optional)",position:"Schaltschrankposition (manuell)",layout:"Layoutreferenz drucken",none:"— nicht verknüpft —"},
  yo:{tag:"Ìsopọ̀ àmì PLC (àṣàyàn)",position:"Ipo paneli (tí olùlò tẹ̀ sí i)",layout:"Tẹ ìtọ́kasí layout paneli",none:"— kò so mọ́ àmì —"},
  pcm:{tag:"PLC tag link (optional)",position:"Panel position (user-entered)",layout:"Print panel layout reference",none:"— no tag link —"},
};
function showHardwareInventory() { project.hardwareItems ||= []; const copy = hardwareCopy[language] || hardwareCopy.en, links = hardwareLinkCopy[language] || hardwareLinkCopy.en, tagOptions = (selected = "") => `<option value="">${links.none}</option>${(project.tags || []).map((tag) => `<option value="${escapeAttr(tag.name)}" ${selected === tag.name ? "selected" : ""}>${escapeHtml(tag.name)} · ${escapeHtml(tag.address || tag.name)}</option>`).join("")}`; modal(copy.title, `<div class="modal-body"><p class="safety-copy">${copy.scope}</p><div id="hardwareInventoryBody"></div><button class="secondary" id="connectHardwareSerial">Connect USB</button><button class="secondary" id="syncHardwareSerial" disabled>Sync device</button><button class="secondary" id="stopHardwareSerial" disabled>Stop all outputs</button><p role="status" id="hardwareSerialStatus">Device offline</p><div class="input-row"><label class="field">${copy.category}<input id="hardwareCategory" maxlength="80"></label><label class="field">${copy.manufacturer}<input id="hardwareManufacturer" maxlength="120"></label><label class="field">${copy.part}<input id="hardwarePartNumber" maxlength="120"></label></div><div class="input-row"><label class="field">${copy.description}<input id="hardwareDescription" maxlength="240" required></label><label class="field">${copy.quantity}<input id="hardwareQuantity" type="number" min="1" step="1" value="1" required></label><label class="field">${copy.notes}<input id="hardwareNotes" maxlength="500"></label></div><div class="input-row"><label class="field">${links.tag}<select id="hardwareTag">${tagOptions()}</select></label><label class="field">${links.position}<input id="hardwarePosition" maxlength="80"></label></div><div id="hardwareValidation" class="validation-list" aria-live="polite"></div><div class="modal-actions"><button class="primary" id="addHardwareItem">${copy.add}</button><button class="secondary" id="exportHardwareBom">${copy.export}</button><button class="secondary" id="printHardwareBom">${copy.print}</button><button class="secondary" id="printPanelLayout">${links.layout}</button></div></div>`); renderHardwareInventory(); bindHardwareSerial(); $("#addHardwareItem").onclick = () => { const result = validateHardwareItem({ category:$("#hardwareCategory").value, manufacturer:$("#hardwareManufacturer").value, partNumber:$("#hardwarePartNumber").value, description:$("#hardwareDescription").value, quantity:$("#hardwareQuantity").value, notes:$("#hardwareNotes").value, tag:$("#hardwareTag").value, panelPosition:$("#hardwarePosition").value }); if (!result.valid) { $("#hardwareValidation").textContent = copy.required; return; } pushHistory(); project.hardwareItems.push(result.item); persist(); showHardwareInventory(); }; $("#exportHardwareBom").onclick = exportHardwareBom; $("#printHardwareBom").onclick = printHardwareBom; $("#printPanelLayout").onclick = printPanelLayoutReference; document.querySelectorAll("[data-remove-hardware]").forEach((button) => button.onclick = () => { pushHistory(); project.hardwareItems.splice(Number(button.dataset.removeHardware), 1); persist(); showHardwareInventory(); }); document.querySelectorAll("[data-hardware-edit]").forEach((field) => field.onchange = () => { const item = project.hardwareItems[Number(field.dataset.hardwareIndex)]; if (!item) return; pushHistory(); item[field.dataset.hardwareEdit] = field.value; persist(); renderHardwareInventory(); }); }
function showDeviceConfiguration() {
  const copy = ({
    en:{ title:"PLC/device profile", notice:"Optional, user-entered reference only. This does not select a supported controller, validate compatibility or ratings, or connect hardware.", vendor:"Vendor", model:"CPU or device model", firmware:"Firmware version", platform:"Controller family or platform", inputs:"Input modules", outputs:"Output modules", notes:"Notes", save:"Save profile", saved:"Device profile saved" },
    de:{ title:"SPS-/Geräteprofil", notice:"Optionales, selbst eingetragenes Referenzprofil. Es wählt keine unterstützte Steuerung aus, prüft weder Kompatibilität noch Nennwerte und verbindet keine Hardware.", vendor:"Hersteller", model:"CPU- oder Gerätemodell", firmware:"Firmwareversion", platform:"Steuerungsfamilie oder Plattform", inputs:"Eingangsmodule", outputs:"Ausgangsmodule", notes:"Notizen", save:"Profil speichern", saved:"Geräteprofil gespeichert" },
    yo:{ title:"Àlàyé PLC/ẹ̀rọ", notice:"Àlàyé ìtọ́kasí tí o tẹ̀ sílẹ̀ fúnra rẹ ni. Kò yan PLC tó ní ìtìlẹ́yìn, kò ṣàyẹ̀wò ìbáramu tàbí ìwọ̀n, kò sì so hardware pọ̀.", vendor:"Olùpèsè", model:"Àpẹẹrẹ CPU tàbí ẹ̀rọ", firmware:"Ẹ̀dà firmware", platform:"Ìdílé controller tàbí platform", inputs:"Àwọn module ìwọlé", outputs:"Àwọn module ìjáde", notes:"Àwọn àkọsílẹ̀", save:"Fipamọ́ àlàyé", saved:"A ti fipamọ́ àlàyé ẹ̀rọ" },
    pcm:{ title:"PLC/device profile", notice:"Na optional details wey you enter yourself. E no select supported PLC, check compatibility or ratings, or connect hardware.", vendor:"Vendor", model:"CPU or device model", firmware:"Firmware version", platform:"Controller family or platform", inputs:"Input modules", outputs:"Output modules", notes:"Notes", save:"Save profile", saved:"Device profile don save" },
  })[language] || ({ title:"PLC/device profile", notice:"Optional user-entered reference only; it does not validate hardware or connect a controller.", vendor:"Vendor", model:"CPU or device model", firmware:"Firmware version", platform:"Controller family or platform", inputs:"Input modules", outputs:"Output modules", notes:"Notes", save:"Save profile", saved:"Device profile saved" });
  const device = project.device || {};
  modal(copy.title, `<div class="modal-body"><p class="safety-copy">${copy.notice}</p><div class="input-row"><label class="field">${copy.vendor}<input id="deviceVendor" maxlength="120" value="${escapeAttr(device.vendor || "")}"></label><label class="field">${copy.model}<input id="deviceModel" maxlength="160" value="${escapeAttr(device.model || "")}"></label></div><div class="input-row"><label class="field">${copy.platform}<input id="devicePlatform" maxlength="160" value="${escapeAttr(device.platform || "")}"></label><label class="field">${copy.firmware}<input id="deviceFirmware" maxlength="80" value="${escapeAttr(device.firmware || "")}"></label></div><div class="input-row"><label class="field">${copy.inputs}<input id="deviceInputModules" type="number" min="0" max="256" step="1" value="${Number.isInteger(device.inputModules) ? device.inputModules : 0}"></label><label class="field">${copy.outputs}<input id="deviceOutputModules" type="number" min="0" max="256" step="1" value="${Number.isInteger(device.outputModules) ? device.outputModules : 0}"></label></div><label class="field">${copy.notes}<textarea id="deviceNotes" maxlength="1000">${escapeHtml(device.notes || "")}</textarea></label><div class="modal-actions"><button class="primary" id="saveDeviceConfiguration">${copy.save}</button></div></div>`);
  $("#saveDeviceConfiguration").onclick = () => { const inputs = Number($("#deviceInputModules").value), outputs = Number($("#deviceOutputModules").value); if (![inputs, outputs].every((value) => Number.isInteger(value) && value >= 0 && value <= 256)) { toast(copy.notice); return; } pushHistory(); project.device = { vendor:$("#deviceVendor").value.trim(), model:$("#deviceModel").value.trim(), platform:$("#devicePlatform").value.trim(), firmware:$("#deviceFirmware").value.trim(), inputModules:inputs, outputModules:outputs, notes:$("#deviceNotes").value.trim() }; persist(); $("#modal").close(); toast(copy.saved); };
}
function bindHardwareSerial() {
  const button = $("#connectHardwareSerial");
  const status = $("#hardwareSerialStatus");
  const sync = $("#syncHardwareSerial");
  const stop = $("#stopHardwareSerial");
  function showStatus(message, failed = false) {
    status.textContent = message;
    status.classList.toggle("validation-item", failed);
  }

  let session;
  let heartbeat;
  let stopResult;
  sync.onclick = async () => {
    const connected = session;
    if (!connected) return;
    sync.disabled = true;
    try {
      await connected.send("SYNC");
      if (session !== connected) return;
      showStatus("Device synchronized");
      stop.disabled = false;
      heartbeat = setInterval(async () => {
        try {
          await connected.send("HEARTBEAT");
        } catch (error) {
          if (session !== connected || stop.disabled) return;
          clearInterval(heartbeat);
          await connected.close().catch(() => {});
          if (!session || session === connected) showStatus(error.message, true);
        }
      }, 1000);
    } catch (error) {
      if (session === connected) {
        showStatus(error.message, true);
        sync.disabled = false;
      }
    }
  };
  stop.onclick = async () => {
    const connected = session;
    if (!connected) return;
    stop.disabled = true;
    clearInterval(heartbeat);
    try {
      await connected.send("STOP_ALL");
      stopResult = "Device acknowledged stop";
    } catch (error) {
      stopResult = error.message;
    } finally {
      await connected.close().catch(() => {});
    }
  };
  button.disabled = !navigator.serial;
  if (button.disabled) status.textContent = "Web Serial unavailable";
  button.onclick = async () => {
    button.disabled = true;
    try {
      if (session) {
        await session.close();
        return;
      }
      const port = await navigator.serial.requestPort();
      if (!button.isConnected) return;
      stopResult = undefined;
      session = await openSerialExchange(port);
      if (!button.isConnected) {
        await session.close();
        return;
      }
      const connected = session;
      void connected.disconnected.then(reason => {
        clearInterval(heartbeat);
        sync.disabled = true;
        stop.disabled = true;
        session = undefined;
        showStatus(reason?.message || stopResult || "Device offline", Boolean(reason || (stopResult && stopResult !== "Device acknowledged stop")));
        button.textContent = "Connect USB";
        button.disabled = false;
      });
      sync.disabled = false;
      button.textContent = "Disconnect USB";
      showStatus("USB port open");
      const observer = new MutationObserver(() => {
        if (!button.isConnected) {
          observer.disconnect();
          void connected.close().catch(() => {});
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
      void connected.disconnected.then(() => observer.disconnect());
    } catch (error) {
      status.textContent = error.name === "NotFoundError" ? "No USB device selected" : "USB connection failed";
    } finally {
      button.disabled = false;
    }
  };
}
function renderHardwareInventory() { const body = $("#hardwareInventoryBody"), copy = hardwareCopy[language] || hardwareCopy.en, links = hardwareLinkCopy[language] || hardwareLinkCopy.en; if (!body) return; const options = (selected = "") => `<option value="">${links.none}</option>${(project.tags || []).map((tag) => `<option value="${escapeAttr(tag.name)}" ${selected === tag.name ? "selected" : ""}>${escapeHtml(tag.name)} · ${escapeHtml(tag.address || tag.name)}</option>`).join("")}`; body.innerHTML = project.hardwareItems.length ? `<div class="project-list">${project.hardwareItems.map((item, index) => `<div class="project-row"><span class="project-open"><b>${escapeHtml(item.description)} · ${escapeHtml(item.quantity)}</b><small>${escapeHtml([item.category, item.manufacturer, item.partNumber, item.notes].filter(Boolean).join(" · "))}</small><select data-hardware-edit="tag" data-hardware-index="${index}" aria-label="${links.tag}">${options(item.tag)}</select><input data-hardware-edit="panelPosition" data-hardware-index="${index}" aria-label="${links.position}" placeholder="${links.position}" maxlength="80" value="${escapeAttr(item.panelPosition || "")}"></span><button data-remove-hardware="${index}" aria-label="${copy.remove}">×</button></div>`).join("")}</div>` : `<p class="safety-copy">${({ en:"No hardware items entered yet.", de:"Noch keine Hardware eingetragen.", yo:"A kò tíì tẹ hardware kankan sí i.", pcm:"You never enter hardware item yet." })[language]}</p>`; }
function exportHardwareBom() { const docLanguage = reportLanguage(), identity = brandPresentation(docLanguage, currentBrandTheme()), file = new Blob([createHardwareBomCsv(serializeProject(), identity, docLanguage)], { type:"text/csv;charset=utf-8" }), link = document.createElement("a"); link.href = URL.createObjectURL(file); link.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.hardware-bom.csv`; link.click(); URL.revokeObjectURL(link.href); toast(t("exported")); }
function printHardwareBom() { const docLanguage = reportLanguage(), report = $("#ioPrintReport"), identity = brandPresentation(docLanguage, "light"); report.innerHTML = createHardwareBomPrintHtml(serializeProject(), identity, docLanguage, ui[docLanguage].safety); report.setAttribute("aria-hidden", "false"); const cleanup = () => { report.setAttribute("aria-hidden", "true"); report.replaceChildren(); }; window.addEventListener("afterprint", cleanup, { once:true }); window.print(); }
function printPanelLayoutReference() { const docLanguage = reportLanguage(), report = $("#ioPrintReport"), identity = brandPresentation(docLanguage, "light"); report.innerHTML = createPanelLayoutReferenceHtml(serializeProject(), identity, docLanguage, ui[docLanguage].safety); report.setAttribute("aria-hidden", "false"); const cleanup = () => { report.setAttribute("aria-hidden", "true"); report.replaceChildren(); }; window.addEventListener("afterprint", cleanup, { once:true }); window.print(); }
function renderTagManager() {
  const tags = project.tags || [], body = $("#tagManagerBody"); if (!body) return;
  const inputs = new Set(project.io?.inputs || []), outputs = new Set(project.io?.outputs || []);
  body.innerHTML = `<table class="tag-table"><thead><tr><th>Tag name</th><th>Type</th><th>Role</th><th>Address</th><th>Alias</th><th></th></tr></thead><tbody>${tags.map((tag, index) => { const role = tag.role || (outputs.has(tag.name) ? "output" : inputs.has(tag.name) ? "input" : "internal"); return `<tr><td><input class="tag-edit" data-tag-index="${index}" data-field="name" value="${escapeAttr(tag.name)}" aria-label="Tag name"></td><td><select class="tag-edit" data-tag-index="${index}" data-field="type" aria-label="Data type">${["BOOL", "INT", "REAL", "TIME"].map((type) => `<option ${type === (tag.type || "BOOL") ? "selected" : ""}>${type}</option>`).join("")}</select></td><td><select class="tag-edit" data-tag-index="${index}" data-field="role" aria-label="Tag role">${["input", "output", "internal"].map((value) => `<option value="${value}" ${value === role ? "selected" : ""}>${value}</option>`).join("")}</select></td><td><input class="tag-edit" data-tag-index="${index}" data-field="address" value="${escapeAttr(tag.address || "")}" aria-label="Address"></td><td><input class="tag-edit" data-tag-index="${index}" data-field="alias" value="${escapeAttr(tag.alias || "")}" aria-label="Alias"></td><td><button class="tag-remove" data-remove-tag="${index}" aria-label="Delete tag">×</button></td></tr>`; }).join("")}</tbody></table><div id="tagValidation" class="validation-list"></div><p class="safety-copy">Edits save locally. BOOL inputs use switches; INT, REAL, and TIME inputs accept numeric values for FBD math and comparisons.</p>`;
  body.querySelectorAll(".tag-edit").forEach((field) => field.addEventListener("change", () => {
    const tag = tags[Number(field.dataset.tagIndex)], oldName = tag.name, fieldName = field.dataset.field, value = field.value.trim();
    if (fieldName === "name" && (!value || (tags.some((item) => item.name.toLowerCase() === value.toLowerCase() && item !== tag)))) { toast(({en:"Tag name must be unique (ignoring case) and nonempty",de:"Tag-Namen müssen unabhängig von Groß-/Kleinschreibung eindeutig und nicht leer sein",yo:"Orúkọ tag gbọ́dọ̀ yàtọ̀ láìkà lẹ́tà ńlá tàbí kékeré sí, kò sì gbọ́dọ̀ ṣófo",pcm:"Tag name no fit empty or repeat, even if big/small letters differ"})[language]); field.value = oldName; return; }
    pushHistory();
    if (fieldName === "name" && oldName !== value) renameTag(oldName, value);
    else if (fieldName === "role") { tag.role = value; project.io ||= { inputs: [], outputs: [] }; project.io.inputs = project.io.inputs.filter((name) => name !== tag.name); project.io.outputs = project.io.outputs.filter((name) => name !== tag.name); if (value === "input") project.io.inputs.push(tag.name); if (value === "output") project.io.outputs.push(tag.name); }
    else tag[fieldName] = value;
    render(); persist(); renderTagManager();
  }));
  body.querySelectorAll("[data-remove-tag]").forEach((button) => button.addEventListener("click", () => {
    const index = Number(button.dataset.removeTag), tag = tags[index];
    const used = project.programUnits?.some(unit => programUnitUsesTag(unit,tag.name)) || countStructuredTextReferences(project.stSource || "",tag.name) > 0 || project.rungs.some((r) => (r.branches || [r.contacts || []]).flat().some((contact) => contact.tag === tag.name) || r.coil === tag.name || [r.scale?.inputTag, r.scale?.outputTag].includes(tag.name)) || project.fbdBlocks?.some((block) => (block.inputs || []).includes(tag.name) || block.outputTag === tag.name || block.countTag === tag.name) || project.hmi?.widgets?.some((widget) => widget.tag === tag.name) || project.hmi?.alarms?.some((alarm) => alarm.tag === tag.name) || project.hmi?.recipes?.some((recipe) => Object.hasOwn(recipe.values || {}, tag.name)) || project.processes?.some((model) => [model.controlTag, model.inputTag, model.secondaryTag, model.outputTag].includes(tag.name));
    if (used) { toast("Remove this tag from logic, HMI, alarms, recipes, and process models before deleting it"); return; }
    pushHistory(); tags.splice(index, 1); project.io.inputs = (project.io.inputs || []).filter((name) => name !== tag.name); project.io.outputs = (project.io.outputs || []).filter((name) => name !== tag.name); delete project.initialState?.[tag.name]; render(); persist(); renderTagManager();
  }));
  const issues = validateProject(project); $("#tagValidation").innerHTML = issues.length ? issues.map((issue) => `<div class="validation-item ${issue.level}">${escapeHtml(issue.message)}</div>`).join("") : '<div class="validation-item ok">Project tags and ladder references are valid.</div>';
  $("#addTag").onclick = () => { pushHistory(); let number = tags.length + 1; while (tags.some((tag) => tag.name.toLowerCase() === `tag${number}`)) number++; const name = `Tag${number}`; tags.push({ name, type: "BOOL", role: "internal", address: "" }); renderTagManager(); persist(); };
}
function renameTag(oldName, newName) {
  for (const unit of project.programUnits || []) renameProgramUnitTag(unit,oldName,newName);
  if (typeof project.stSource === "string") { project.stSource = renameStructuredTextIdentifier(project.stSource,oldName,newName); compiledST = null; }
  const tag = project.tags.find((item) => item.name === oldName); if (tag) tag.name = newName;
  simulationFaults.forEach((fault) => { if (fault.tag === oldName) fault.tag = newName; });
  for (const model of project.processes || []) for (const field of ["controlTag", "inputTag", "secondaryTag", "outputTag"]) if (model[field] === oldName) model[field] = newName;
  project.rungs.forEach((rung) => { for (const contact of (rung.branches || [rung.contacts || []]).flat()) if (contact.tag === oldName) contact.tag = newName; if (rung.coil === oldName) rung.coil = newName; if (rung.scale?.inputTag === oldName) rung.scale.inputTag = newName; if (rung.scale?.outputTag === oldName) rung.scale.outputTag = newName; });
  for (const block of project.fbdBlocks || []) { block.inputs = (block.inputs || []).map((name) => name === oldName ? newName : name); if (block.outputTag === oldName) block.outputTag = newName; if (block.countTag === oldName) block.countTag = newName; }
  for (const step of project.sfc?.steps || []) step.actions = (step.actions || []).map((name) => name === oldName ? newName : name);
  for (const transition of project.sfc?.transitions || []) if (transition.condition === oldName) transition.condition = newName;
  if (project.sfc?.outputs) project.sfc.outputs = project.sfc.outputs.map((name) => name === oldName ? newName : name);
  for (const widget of project.hmi?.widgets || []) if (widget.tag === oldName) widget.tag = newName;
  for (const alarm of project.hmi?.alarms || []) if (alarm.tag === oldName) alarm.tag = newName;
  for (const event of project.hmi?.alarmEvents || []) if (event.tag === oldName) event.tag = newName;
  for (const recipe of project.hmi?.recipes || []) if (Object.hasOwn(recipe.values || {}, oldName)) { recipe.values[newName] = recipe.values[oldName]; delete recipe.values[oldName]; }
  project.io ||= { inputs: [], outputs: [] }; for (const key of ["inputs", "outputs"]) project.io[key] = (project.io[key] || []).map((name) => name === oldName ? newName : name);
  if (project.initialState && Object.hasOwn(project.initialState, oldName)) { project.initialState[newName] = project.initialState[oldName]; delete project.initialState[oldName]; }
}
const accountCopy = {
  en:{account:"Account",guest:"Guest",signIn:"Sign in",register:"Create account",preserveProject:"Keep this project",email:"Email",name:"Display name (optional)",changeEmail:"Change email",guestStart:"Continue as guest",guestInfo:"Guest access lasts 4 minutes. Create an account to keep this project.",trialPrompt:"Create an account to keep this project in your account. You can continue working as a guest.",member:"Signed in",saveProfile:"Save profile",saveCloud:"Save to Cloud",refresh:"Refresh cloud projects",open:"Open",signOut:"Sign out",cloud:"Your cloud projects",avatar:"Profile image",admin:"Admin overview",guestEmailExists:"That email already has an account. Sign in to it; your current project remains on this device.",saved:"Cloud project saved as a new copy.",config:"Account service is not configured for this deployment.",authDisabled:"Guest access is unavailable. Sign in or create an account.",error:"Account request failed",profileSaved:"Profile saved.",pendingPhoto:"Unsaved photo: "},
  de:{account:"Konto",guest:"Gast",signIn:"Anmelden",register:"Konto erstellen",preserveProject:"Projekt behalten",email:"E-Mail",name:"Anzeigename (optional)",changeEmail:"E-Mail ändern",guestStart:"Als Gast fortfahren",guestInfo:"Der Gastzugang dauert 4 Minuten. Erstelle ein Konto, um dieses Projekt zu behalten.",trialPrompt:"Erstelle ein Konto, um dieses Projekt dort zu speichern. Du kannst als Gast weiterarbeiten.",member:"Angemeldet",saveProfile:"Profil speichern",saveCloud:"In der Cloud speichern",refresh:"Cloud-Projekte laden",open:"Öffnen",signOut:"Abmelden",cloud:"Deine Cloud-Projekte",avatar:"Profilbild",admin:"Admin-Übersicht",guestEmailExists:"Für diese E-Mail gibt es bereits ein Konto. Melde dich dort an; dein aktuelles Projekt bleibt auf diesem Gerät.",saved:"Cloud-Projekt als neue Kopie gespeichert.",config:"Der Kontodienst ist für diese Bereitstellung nicht konfiguriert.",authDisabled:"Gastzugriff ist nicht verfügbar. Melde dich an oder erstelle ein Konto.",error:"Kontoanfrage fehlgeschlagen",profileSaved:"Profil gespeichert.",pendingPhoto:"Ungespeichertes Foto: "},
  yo:{account:"Àkọọ́lẹ̀",guest:"Àlejò",signIn:"Wọlé",register:"Ṣẹ̀dá àkọọ́lẹ̀",preserveProject:"Pa iṣẹ́ yìí mọ́",email:"Íméèlì",name:"Orúkọ ìfihàn (àṣàyàn)",changeEmail:"Yí íméèlì padà",guestStart:"Tẹ̀síwájú gẹ́gẹ́ bí àlejò",guestInfo:"Àǹfààní àlejò wà fún ìṣẹ́jú mẹ́rin. Ṣẹ̀dá àkọọ́lẹ̀ láti pa iṣẹ́ yìí mọ́.",trialPrompt:"Ṣẹ̀dá àkọọ́lẹ̀ kí iṣẹ́ yìí lè wà nínú àkọọ́lẹ̀ rẹ. O lè máa ṣiṣẹ́ gẹ́gẹ́ bí àlejò.",member:"O ti wọlé",saveProfile:"Fipamọ́ profaili",saveCloud:"Fipamọ́ sínú Cloud",refresh:"Tún àwọn iṣẹ́ Cloud ṣe",open:"Ṣí i",signOut:"Jáde",cloud:"Àwọn iṣẹ́ Cloud rẹ",avatar:"Àwòrán profaili",admin:"Àkótán admin",guestEmailExists:"Àkọọ́lẹ̀ kan ti wà fún íméèlì yìí. Wọlé sí i; iṣẹ́ rẹ ṣì wà lórí ẹ̀rọ yìí.",saved:"A ti fipamọ́ ẹ̀dà tuntun sí Cloud.",config:"A kò tíì ṣètò iṣẹ́ àkọọ́lẹ̀ fún ìfisílẹ̀ yìí.",authDisabled:"Àlejò kò sí báyìí. Wọlé tàbí ṣẹ̀dá àkọọ́lẹ̀.",error:"Ìbéèrè àkọọ́lẹ̀ kò ṣiṣẹ́",profileSaved:"A ti fipamọ́ profaili.",pendingPhoto:"Fọ́tò tí a kò tíì fipamọ́: "},
  pcm:{account:"Account",guest:"Guest",signIn:"Sign in",register:"Create account",preserveProject:"Keep this project",email:"Email",name:"Name wey go show (optional)",changeEmail:"Change email",guestStart:"Continue as guest",guestInfo:"Guest access last for 4 minutes. Create account to keep this project.",trialPrompt:"Create account make this project dey inside your account. You fit still continue as guest.",member:"You don sign in",saveProfile:"Save profile",saveCloud:"Save to Cloud",refresh:"Refresh cloud projects",open:"Open",signOut:"Sign out",cloud:"Your cloud projects",avatar:"Profile picture",admin:"Admin overview",guestEmailExists:"This email already get account. Sign in to am; your current project go remain for this device.",saved:"We save new cloud copy.",config:"Account service no set for this deployment.",authDisabled:"Guest access no dey available. Sign in or create account.",error:"Account request fail",profileSaved:"Profile don save.",pendingPhoto:"Photo never save: "}
};
function accountText(key) { return (accountCopy[language] || accountCopy.en)[key] || accountCopy.en[key] || key; }
const accountAuthCopy = {
  en:{password:"Password",forgotPassword:"Forgot password?",sendReset:"Send reset email",newPassword:"New password",setPassword:"Set password",finishAccount:"Set password & finish",signupSent:"Check your email to confirm your account, then sign in with your password.",resetSent:"Password reset email sent. Open it to choose a new password.",guestUpgradeIntro:"Confirm your email first; then return to choose a password and keep this project.",guestUpgradeSent:"Confirmation email sent. Confirm the address, then reopen Account to set a password and keep this project.",guestUpgradeWaiting:"Confirm this email address to continue. You can then set a password for this account.",passwordSaved:"Password updated. Sign in with your new password.",resendConfirmation:"Resend confirmation email",changeEmail:"Change email"},
  de:{password:"Passwort",forgotPassword:"Passwort vergessen?",sendReset:"E-Mail zum Zurücksetzen senden",newPassword:"Neues Passwort",setPassword:"Passwort festlegen",finishAccount:"Passwort festlegen & abschließen",signupSent:"Bestätige dein Konto über die E-Mail und melde dich anschließend mit deinem Passwort an.",resetSent:"E-Mail zum Zurücksetzen gesendet. Öffne sie, um ein neues Passwort festzulegen.",guestUpgradeIntro:"Bestätige zuerst deine E-Mail-Adresse. Kehre danach zurück, um ein Passwort festzulegen und dieses Projekt zu behalten.",guestUpgradeSent:"Bestätigungs-E-Mail gesendet. Bestätige die Adresse und öffne danach Account, um ein Passwort festzulegen und dieses Projekt zu behalten.",guestUpgradeWaiting:"Bestätige diese E-Mail-Adresse, um fortzufahren. Danach kannst du ein Passwort festlegen.",passwordSaved:"Passwort aktualisiert. Melde dich mit dem neuen Passwort an.",resendConfirmation:"Bestätigungs-E-Mail erneut senden",changeEmail:"E-Mail ändern"},
  yo:{password:"Ọ̀rọ̀ aṣínà",forgotPassword:"Ṣé o gbàgbé ọ̀rọ̀ aṣínà?",sendReset:"Fi íméèlì àtúnṣe ránṣẹ́",newPassword:"Ọ̀rọ̀ aṣínà tuntun",setPassword:"Ṣètò ọ̀rọ̀ aṣínà",finishAccount:"Ṣètò ọ̀rọ̀ aṣínà kí o parí",signupSent:"Ṣàyẹ̀wò íméèlì rẹ láti jẹ́rìí àkọọ́lẹ̀ náà, lẹ́yìn náà wọlé pẹ̀lú ọ̀rọ̀ aṣínà rẹ.",resetSent:"A ti fi íméèlì àtúnṣe ọ̀rọ̀ aṣínà ránṣẹ́. Ṣí i láti yan ọ̀rọ̀ aṣínà tuntun.",guestUpgradeIntro:"Jẹ́rìí íméèlì rẹ kọ́kọ́; lẹ́yìn náà padà láti yan ọ̀rọ̀ aṣínà kí iṣẹ́ yìí lè wà.",guestUpgradeSent:"A ti fi íméèlì ìjẹ́rìí ránṣẹ́. Jẹ́rìí àdírẹ́sì náà, lẹ́yìn náà tún Account ṣí láti ṣètò ọ̀rọ̀ aṣínà kí iṣẹ́ yìí lè wà.",guestUpgradeWaiting:"Jẹ́rìí íméèlì yìí láti tẹ̀síwájú. Lẹ́yìn náà, o lè ṣètò ọ̀rọ̀ aṣínà.",passwordSaved:"A ti ṣe àtúnṣe ọ̀rọ̀ aṣínà. Wọlé pẹ̀lú tuntun náà.",resendConfirmation:"Tún fi íméèlì ìjẹ́rìí ránṣẹ́",changeEmail:"Yí íméèlì padà"},
  pcm:{password:"Password",forgotPassword:"You forget password?",sendReset:"Send reset email",newPassword:"New password",setPassword:"Set password",finishAccount:"Set password and finish",signupSent:"Check your email to confirm your account, then sign in with your password.",resetSent:"Password reset email don send. Open am to choose new password.",guestUpgradeIntro:"Confirm your email first; then come back to choose password and keep this project.",guestUpgradeSent:"Confirmation email don send. Confirm the address, then open Account again to set password and keep this project.",guestUpgradeWaiting:"Confirm this email to continue. After that, you fit set password for this account.",passwordSaved:"Password don change. Sign in with the new one.",resendConfirmation:"Send confirmation email again",changeEmail:"Change email"}
};
const signupResendCopy = { en:"Resend signup confirmation",de:"Bestätigungs-E-Mail erneut senden",yo:"Tún fi ìjẹ́rìí àkọọ́lẹ̀ ránṣẹ́",pcm:"Send signup confirmation again" };
function accountAuthText(key) { return accountAuthCopy[language]?.[key] || (key === "resendSignupConfirmation" ? signupResendCopy[language] : "") || accountAuthCopy.en[key] || key; }
function showAccountAvatarFallback(image, icon) {
  if (image) { image.hidden = true; image.removeAttribute("src"); image.onload = null; image.onerror = null; }
  if (icon) icon.toggleAttribute("hidden", false);
}
async function updateAccountAvatar(user, avatarUrl) {
  const requestId = ++accountAvatarRequestId, image = $("#accountAvatarImage"), icon = $("#accountFallbackIcon");
  if (!user || user.is_anonymous || accountAccess !== "member" || !accountService) { showAccountAvatarFallback(image, icon); return; }
  let url = avatarUrl;
  if (url === undefined) {
    try { url = (await accountService.getProfile(user)).avatar_url; } catch { url = null; }
  }
  if (requestId !== accountAvatarRequestId || accountUser?.id !== user.id || accountAccess !== "member") return;
  if (!url || !image) { showAccountAvatarFallback(image, icon); return; }
  const showAvatar = () => { if (requestId === accountAvatarRequestId && accountUser?.id === user.id) { image.hidden = false; if (icon) icon.toggleAttribute("hidden", true); } };
  image.onload = showAvatar;
  image.onerror = () => { if (requestId === accountAvatarRequestId) showAccountAvatarFallback(image, icon); };
  image.src = url;
  if (image.complete && image.naturalWidth > 0) showAvatar();
}
function applyWorkspaceAuthority(state, consent=null) {
  if((state==="checking"&&!nativeAuthTransition)||["account-required","unavailable","unconfigured"].includes(state)){workspaceScope.cancelGuestImportConsent();guestImportConsent=null;}
  const snapshot=project && (hasUnsavedChanges || project.rungs?.length || project.electrical?.components?.length || project.name!=="Untitled project")?JSON.stringify(serializeProject()):null;
  const status=state==="member"?"signed-in":state==="guest"?"guest":state==="guest-expired"?"guest-expired":state==="checking"?"loading":"account-required";
  const change=workspaceScope.transition({status,user:accountUser,event:state==="checking"?"ACCOUNT_SWITCH_CHECK":"ACCOUNT_STATE",guestConsent:consent},snapshot);
  if(!change.changed)return;
  scopedStore();guestDraftStorageKey=null;accountAvatarRequestId++;if(!nativeAuthTransition){productAccountCodePending=false;productAccountEmail="";productAccountRecovery=false;}
  if(!project)return;
  if(adigunAiRequest){adigunAiRequest.closed=true;adigunAiRequest.controller.abort();adigunAiRequest=null;}
  adigunAiMessages=[];adigunBotDraft=null;adigunBotCanvasPreview=null;try{adigunBotRecognition?.stop?.();}catch{}adigunBotWindow?.close();
  document.querySelector("#adigunBotWindow [data-window-content]")?.replaceChildren();
  protocolMemory=createProtocolMemory();protocolTraffic=[];compiledST=null;compiledSTSignature="";ladderRungHeights.clear();fbdBlockHeights.clear();
  copilotGoal="";copilotGoalPending=false;copilotFirstSeen.clear();copilotActiveState={active:null,lastShownAt:0,dismissed:new Set()};clearGuestUpgradeEmail();hideContextMenu();
  stCompilerWorker?.terminate();stCompilerWorker=null;for(const pending of pendingSTCompiles.values())clearTimeout(pending.timeout);pendingSTCompiles.clear();
  for(const dialog of document.querySelectorAll("dialog[open]")){if(dialog.id==="modal")suppressedAccountClose=true;dialog.close();}
  $("#modalContent").replaceChildren();
  project=emptyProject();lastSaveDestination="recovery";selection=null;selectedHmiWidgetId=null;viewProjectId=null;copiedRung=null;copiedFbdBlocks=null;selectedContacts.clear();fbdSelection.clear();breakpoints.clear();eventLog.length=0;
  resetProjectSimulation(true);setUnsavedChanges(false);render();
}
function openOwnedRecovery(guestImport=false){
  const isCurrent=workspaceScope.capture(),saved=workspaceScope.readDraft({guestImport});
  if(!saved || !isCurrent())return;
  if(guestImport&&!confirm(({en:"Import the guest draft from this sign-in into this verified account? This does not save to cloud.",de:"Den diesem verifizierten Konto zugeordneten Gastentwurf importieren? Keine Cloud-Speicherung.",yo:"Ṣé kí a kó àkọ́pamọ́ àlejò tí a so mọ́ àkọọ́lẹ̀ yìí wọlé? Kì í ṣe ìfipamọ́ awọsánmà.",pcm:"Import guest draft wey belong to this verified account? E no save for cloud."})[language])){workspaceScope.cancelGuestImportConsent();return;}
  if(!isCurrent())return;
  if(guestImport&&!workspaceScope.confirmGuestImport())return;
  try{const next=normalizeImportedProject(JSON.parse(saved));if(!isCurrent())return;project=next;lastSaveDestination="recovery";resetProjectSimulation(true);setUnsavedChanges(true);$("#modal").close();render();}catch{toast(t("invalidFile"));}
}
function setAccountAccess(state, guestSession = null, consent=null) {
  if(state==="member"&&!accountService?.captureVerifiedSession()())state="account-required";
  accountAccess = state;
  if(state==="member")try{Promise.resolve(supabaseClient.auth.startAutoRefresh?.()).catch(()=>{});}catch{}
  applyWorkspaceAuthority(state,consent);
  const locked = !["guest", "member"].includes(state);
  if (["guest", "guest-expired"].includes(state) && accountUser?.id) guestDraftStorageKey ||= `adigunsps-guest-draft-v2-${workspaceScope.recentDatabase}`;
  if (state !== "guest" && runTimer) { clearInterval(runTimer); runTimer = null; updateStatus(); }
  for (const selector of [".toolbar", ".app-menus", ".workspace", "#globalQuickCommands"]) { const element = document.querySelector(selector); if (element) element.inert = locked; }
  const button = $("#accountButton"), status = $("#guestSessionStatus"), notice = $("#guestExpiryNotice");
  if (button) {
    const label = state === "member" ? accountText("account") : accountText("signIn");
    button.setAttribute("aria-label", label);
    button.title = label;
    button.dataset.accountState = state;
    button.classList.toggle("is-signed-in", state === "member");
    button.classList.toggle("is-guest", ["guest", "guest-expired"].includes(state));
    button.classList.toggle("is-unavailable", !["member", "guest", "guest-expired"].includes(state));
  }
  void updateAccountAvatar(state === "member" ? accountUser : null);
  if (state === "guest" && accountUser?.id) {
    if (guestSession) startGuestTrialPrompt(guestSession);
    if (status) status.hidden = false;
    if (notice) notice.hidden = true;
    $("#saveState").textContent = guestSessionCopy[language]?.temporary || guestSessionCopy.en.temporary;
  } else if (state === "guest-expired") {
    clearInterval(guestTimer); guestDeadline = 0;
    if (status) status.hidden = true;
    if (notice) notice.hidden = false;
    const message = $("#guestExpiryMessage"); if (message) message.textContent = guestSessionCopy[language]?.expired || guestSessionCopy.en.expired;
    const signIn = $("#guestExpirySignIn"), register = $("#guestExpiryRegister");
    if (signIn) signIn.textContent = accountCopy[language]?.signIn || accountCopy.en.signIn;
    if (register) register.textContent = accountCopy[language]?.register || accountCopy.en.register;
    $("#saveState").textContent = "Account required";
  } else {
    clearInterval(guestTimer); guestDeadline = 0;
    if (status) status.hidden = true;
    if (notice) notice.hidden = true;
    $("#saveState").textContent = state === "member" ? ({en:"Choose a Save destination",de:"Speicherziel wählen",yo:"Yan ibi ìfipamọ́",pcm:"Choose where to save"})[language] : accountText("authDisabled");
  }
}
function startGuestTrialPrompt(guestSession) {
  if (!accountUser?.id || !guestSession?.serverIssued) { setAccountAccess("account-required"); return; }
  clearInterval(guestTimer);
  guestDeadline = performance.now() + Math.max(0, guestSession.remainingMs);
  const tick = () => {
    const remainingMs = Math.max(0, guestDeadline - performance.now());
    if (remainingMs <= 0) { setAccountAccess("guest-expired"); return; }
    const totalSeconds = Math.ceil(remainingMs / 1000), time = `${String(Math.floor(totalSeconds / 60)).padStart(2,"0")}:${String(totalSeconds % 60).padStart(2,"0")}`;
    const status = $("#guestSessionStatus"); if (status) status.textContent = (guestSessionCopy[language]?.remaining || guestSessionCopy.en.remaining).replace("{time}", time);
  };
  tick(); guestTimer = setInterval(tick, 1000);
}
function restoreGuestDraft() {
  if (!guestDraftStorageKey) return false;
  try {
    const stored = sessionStorage.getItem(guestDraftStorageKey);
    if (!stored) return false;
    project = normalizeImportedProject(JSON.parse(stored));
    sim = { outputs:{}, timers:{}, energized:{}, values:{ ...(project.initialState || {}) } };
    scans = 0; selection = null;
    return true;
  } catch { sessionStorage.removeItem(guestDraftStorageKey); return false; }
}
async function initializeAccountAccess({expectedEpoch=null}={}) {
  const revision=++identityRevision,foreground=foregroundGeneration;
  const current=()=>revision===identityRevision&&foreground===foregroundGeneration&&document.visibilityState!=="hidden";
  if (!accountService) { setAccountAccess("unconfigured"); return; }
  try {
    const { data, error } = await supabaseClient.auth.getSession();if(!current())return;if(error)throw error;
    const user=data?.session?.user;
    if(expectedEpoch&&!user){accountUser=null;setAccountAccess("account-required");return;}
    if(new URLSearchParams(location.search).get("account") === "sign-in"&&!user){accountUser=null;setAccountAccess("account-required");return;}
    if(user?.is_anonymous){const session=await accountService.ensureGuestSession(user);if(!current())return;accountUser=user;setAccountAccess(session.remainingMs>0?"guest":"guest-expired",session);delete project.__adigunGuestExpiresAt;return;}
    if(user){const verified=await accountService.verifySession(user,{expectedEpoch});if(!current())return;const resume=pausedVerifiedWorkspace;pausedVerifiedWorkspace=null;accountUser=verified.user;pausedVerifiedEpoch=null;resumeVerification=false;setAccountAccess("member");if(expectedEpoch&&resume?.ownerId===verified.userId&&resume.sessionEpoch===verified.sessionEpoch){project=normalizeImportedProject(structuredClone(resume.project));lastSaveDestination=resume.destination;resetProjectSimulation(true);setUnsavedChanges(resume.dirty);render();}delete project.__adigunGuestExpiresAt;return;}
    if(new URLSearchParams(location.search).get("account") === "sign-in"){accountUser=null;setAccountAccess("account-required");return;}
    const session=await accountService.startGuestSession();if(!current())return;const actual=await supabaseClient.auth.getUser();if(!current())return;if(actual.error)throw actual.error;accountUser=actual.data?.user||null;
    setAccountAccess(accountUser?.is_anonymous?session.remainingMs>0?"guest":"guest-expired":"account-required",session);
  }catch{if(current()){accountUser=null;setAccountAccess("account-required");}}
}

async function updateAccountAfterAuth(user, consent=null) {
  const revision=++identityRevision;
  if(user?.is_anonymous){const session=await accountService.ensureGuestSession(user);if(revision!==identityRevision)return;accountUser=user;setAccountAccess(session.remainingMs>0?"guest":"guest-expired",session);}
  else if(user){const verified=await accountService.verifySession(user);if(revision!==identityRevision||document.visibilityState==="hidden")throw Error("Account changed.");accountUser=verified.user;pausedVerifiedEpoch=null;pausedVerifiedWorkspace=null;resumeVerification=false;setAccountAccess("member",null,consent);}
}
async function loadCloudProjectList() {
  const isCurrent=workspaceScope.capture(),user=accountUser;
  const rows = await accountService.listCloudProjects(user);
  if(!isCurrent()||!$("#cloudProjectList"))return;
  const html = rows.map((row) => { const latest = [...(row.adigun_cloud_project_versions || [])].sort((a,b) => b.version - a.version)[0]; return `<div class="project-row"><span><b>${escapeHtml(row.title)}</b><small>${Number.isInteger(latest?.version) && latest.version > 0 ? `v${latest.version} · ` : ""}${escapeHtml(row.updated_at)}</small></span><button type="button" data-cloud-open="${escapeAttr(row.id)}">${accountText("open")}</button></div>`; }).join("") || `<p class="safety-copy">${language === "de" ? "Noch keine Cloud-Projekte." : language === "yo" ? "Kò sí iṣẹ́ Cloud síbẹ̀." : "No cloud projects yet."}</p>`;
  $("#cloudProjectList").innerHTML = html;
  $("#cloudProjectList").querySelectorAll("[data-cloud-open]").forEach((button) => button.addEventListener("click", async () => {
    try { if(!isCurrent())return;const record = await accountService.openCloudProject(user, button.dataset.cloudOpen);if(!isCurrent())return; const next = normalizeImportedProject(structuredClone(record.payload)); const issues = validateProject(next).filter((issue) => issue.level === "error"); if (issues.length) throw new Error(issues.map((issue) => issue.message).join(" ")); if (!(await confirmProjectChange()) || !isCurrent()) return; lastSaveDestination="cloud";project = next; resetProjectSimulation(true); await persist(false, true, { markDirty:false, markSaved:true }); render(); $("#modal").close(); }
    catch (error) { toast(`${accountText("error")}: ${error.message}`); }
  }));
}
function productAccountLabels() {
  return ({
    en:{ code:"Email code", verify:"Verify code", sent:"Enter the code we emailed you.", active:"Account created. Sign in with your AdigunSPs password.", reset:"Password reset. Sign in with your new AdigunSPs password.", restart:"Start again", invalid:"Check your AdigunSPs email and password.", wrongCode:"That code is incorrect or expired.", requestExpired:"The code request expired or was replaced. Request a fresh code in this tab.", registrationUnavailable:"This registration could not be completed. If you already created your AdigunSPs account, sign in or reset your password.", retry:"Wait before requesting another code." },
    de:{ code:"E-Mail-Code", verify:"Code prüfen", sent:"Geben Sie den zugesandten Code ein.", active:"Konto erstellt. Melden Sie sich mit Ihrem AdigunSPs-Passwort an.", reset:"Passwort geändert. Melden Sie sich mit Ihrem neuen Passwort an.", restart:"Neu beginnen", invalid:"Prüfen Sie Ihre AdigunSPs-E-Mail und Ihr Passwort.", wrongCode:"Der Code ist falsch oder abgelaufen.", requestExpired:"Die Code-Anfrage ist abgelaufen oder wurde ersetzt. Fordern Sie in diesem Tab einen neuen Code an.", registrationUnavailable:"Die Registrierung konnte nicht abgeschlossen werden. Wenn Sie schon ein AdigunSPs-Konto erstellt haben, melden Sie sich an oder setzen Sie Ihr Passwort zurück.", retry:"Warten Sie, bevor Sie einen neuen Code anfordern." },
    yo:{ code:"Kóòdù ímeèlì", verify:"Ṣàyẹ̀wò kóòdù", sent:"Tẹ kóòdù tá a fi ránṣẹ́ sí ímeèlì rẹ.", active:"A ti dá àkọọ́lẹ̀. Wọlé pẹ̀lú ọ̀rọ̀ aṣínà AdigunSPs rẹ.", reset:"A ti yí ọ̀rọ̀ aṣínà rẹ padà. Wọlé pẹ̀lú ọ̀rọ̀ aṣínà tuntun.", restart:"Bẹ̀rẹ̀ padà", invalid:"Ṣàyẹ̀wò ímeèlì àti ọ̀rọ̀ aṣínà AdigunSPs rẹ.", wrongCode:"Kóòdù kò tọ́ tàbí ó ti parí.", requestExpired:"Ìbéèrè kóòdù ti parí tàbí a ti rọ́pò rẹ̀. Béèrè fún kóòdù tuntun ní ojú ìwé yìí.", registrationUnavailable:"Ìforúkọsílẹ̀ kò parí. Tí o bá ti dá àkọọ́lẹ̀ AdigunSPs, wọlé tàbí tún ọ̀rọ̀ aṣínà rẹ ṣe.", retry:"Dúró kí o tó béèrè fún kóòdù míì." },
    pcm:{ code:"Email code", verify:"Check code", sent:"Put di code we send go your email.", active:"Account don ready. Sign in with your AdigunSPs password.", reset:"Password don change. Sign in with your new AdigunSPs password.", restart:"Start again", invalid:"Check your AdigunSPs email and password.", wrongCode:"Di code wrong or e don expire.", requestExpired:"Di code request don expire or another one don replace am. Ask for fresh code for this tab.", registrationUnavailable:"Registration no complete. If you don create AdigunSPs account before, sign in or reset your password.", retry:"Wait before you ask for another code." }
  })[language];
}

function guestReloadWarning(){return ({en:"Reloading or closing this tab starts a new guest workspace. Export your project before leaving.",de:"Neuladen oder Schließen dieses Tabs startet einen neuen Gast-Arbeitsbereich. Projekt vorher exportieren.",yo:"Títún taabu yìí ṣí tàbí pípa á dé máa bẹ̀rẹ̀ ibi iṣẹ́ àlejò tuntun. Gbe iṣẹ́ rẹ jáde kí o tó lọ.",pcm:"Reload or close this tab go start new guest workspace. Export your project before you leave."})[language];}
function accountSignInGuide() {
  return ({en:"Use your AdigunSPs password and an email code to sign in.",de:"Melde dich mit deinem AdigunSPs-Passwort und einem E-Mail-Code an.",yo:"Lo ọ̀rọ̀ aṣínà AdigunSPs rẹ àti kóòdù ìmeèlì láti wọlé.",pcm:"Use your AdigunSPs password and di email code to sign in."})[language];
}
function showAccount() {
  const accountViewCurrent=workspaceScope.capture();
  const presentation = brandPresentation(language, currentBrandTheme());
  const signedIn = accountUser && !accountUser.is_anonymous;
  const lockedText = accountService ? accountText("authDisabled") : accountText("config");
  const isGuest = !signedIn && !!accountUser?.is_anonymous && ["guest", "guest-expired"].includes(accountAccess);
  const pendingGuestEmail = isGuest ? guestUpgradeEmail() : "";
  const guestUpgradeReady = !!pendingGuestEmail && pendingGuestEmail.toLowerCase() === String(accountUser?.email || "").toLowerCase() && !!(accountUser?.email_confirmed_at || accountUser?.confirmed_at);
  const guestSignInMode = isGuest && accountGuestSignInMode;
  const productLabels = productAccountLabels();
  const productButtons = productAccountRecovery
    ? `<button class="primary" id="accountProductReset" type="submit">${accountAuthText("newPassword")}</button><button class="secondary" id="accountRecoveryCancel" type="button">${accountText("signIn")}</button>`
    : `<button class="primary" id="accountProductSignIn" type="submit">${accountText("signIn")}</button><button class="secondary" id="accountProductRegister" type="submit">${accountText("register")}</button><button class="text-link" id="accountRecoveryStart" type="button">${accountAuthText("forgotPassword")}</button>`;
  const productForm = productAccountCodePending
    ? `<form class="account-form" id="accountForm"><label class="field">${productLabels.code}<input id="accountOtp" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" maxlength="10" required></label><div class="modal-actions"><button class="primary" id="accountVerifyOtp" type="submit">${productLabels.verify}</button><button class="secondary" id="accountRestart" type="button">${productLabels.restart}</button></div></form>`
    : `<form class="account-form" id="accountForm"><label class="field">${accountText("email")}<input id="accountEmail" type="email" autocomplete="email" value="${escapeAttr(productAccountEmail)}" required></label><label class="field">${accountAuthText(productAccountRecovery ? "newPassword" : "password")}<input id="accountPassword" type="password" autocomplete="${productAccountRecovery ? "new-password" : "current-password"}" minlength="12" maxlength="256" required></label><button type="button" id="productPasswordToggle" aria-pressed="false">${({en:"Show password",de:"Passwort anzeigen",yo:"Fi ọ̀rọ̀ aṣínà hàn",pcm:"Show password"})[language]}</button><div class="modal-actions">${productButtons}</div></form>`;
  const authForm = productAccountFormEnabled ? productForm : isGuest && !guestSignInMode && guestUpgradeReady ? `<form class="account-form" id="accountForm"><p class="safety-copy">${escapeHtml(accountUser.email)} · ${accountAuthText("guestUpgradeWaiting")}</p><label class="field">${accountAuthText("newPassword")}<input id="accountNewPassword" type="password" autocomplete="new-password" minlength="8" required></label><div class="modal-actions"><button class="primary" id="accountFinishGuestUpgrade" type="button">${accountAuthText("finishAccount")}</button></div></form>` : isGuest && !guestSignInMode && pendingGuestEmail ? `<form class="account-form" id="accountForm"><p class="safety-copy">${accountAuthText("guestUpgradeWaiting")}</p><label class="field">${accountText("email")}<input id="accountEmail" type="email" autocomplete="email" value="${escapeAttr(pendingGuestEmail)}" readonly required></label><div class="modal-actions"><button class="primary" id="accountResendGuestConfirmation" type="button">${accountAuthText("resendConfirmation")}</button><button class="secondary" id="accountChangeGuestEmail" type="button">${accountAuthText("changeEmail")}</button></div></form>` : isGuest && !guestSignInMode ? `<form class="account-form" id="accountForm"><label class="field">${accountText("email")}<input id="accountEmail" type="email" autocomplete="email" required></label><p class="safety-copy">${accountAuthText("guestUpgradeIntro")}</p><div class="modal-actions"><button class="primary" id="accountRegister" type="button">${accountText("preserveProject")}</button><button class="secondary" id="accountGuestSignIn" type="button">${accountText("signIn")}</button></div></form>` : `<form class="account-form" id="accountForm"><label class="field">${accountText("email")}<input id="accountEmail" type="email" autocomplete="email" required></label><label class="field">${accountAuthText("password")}<input id="accountPassword" type="password" autocomplete="current-password" minlength="8" required></label><button class="text-link" id="accountSendReset" type="button">${accountAuthText("forgotPassword")}</button>${!isGuest ? `<label class="field">${accountText("name")}<input id="accountName" maxlength="120" autocomplete="name"></label>` : ""}<div class="modal-actions"><button class="primary" id="accountSignIn" type="button">${accountText("signIn")}</button><button class="secondary" id="accountRegister" type="button">${accountText("register")}</button>${guestSignInMode ? `<button class="secondary" id="accountBackToGuestCreate" type="button">${accountText("preserveProject")}</button>` : ""}</div></form>`;
  const memberContent = signedIn ? `<p class="safety-copy">${accountText("member")}: ${escapeHtml(accountUser.email || "")}</p><label class="field">${accountText("name")}<input id="accountName" maxlength="120" value="${escapeAttr(accountProfileDrafts.get(accountUser.id)?.name??accountUser.user_metadata?.display_name??"")}"></label><label class="field">${accountText("avatar")}<input id="accountAvatar" type="file" accept="image/png,image/jpeg,image/webp"></label><div class="modal-actions"><button class="secondary" id="accountProfileSave">${accountText("saveProfile")}</button><button class="primary" id="accountCloudSave">${accountText("saveCloud")}</button><button class="secondary" id="accountCloudRefresh">${accountText("refresh")}</button>${accountService.isAdministrator(accountUser) ? `<button class="secondary" id="accountAdminShow">${accountText("admin")}</button>` : ""}<button class="secondary" id="accountSignOut">${accountText("signOut")}</button></div><div id="cloudProjectList" class="project-list"></div><div id="accountAdminList" class="project-list"></div>` : authForm;
  const guestMessage = !signedIn && isGuest ? `<p class="safety-copy">${accountText("guestInfo")}</p><p class="safety-copy" data-guest-reload-warning>${guestReloadWarning()}</p>` : "";
  modal(`${presentation.productName} ${accountText("account")}`, `<div class="modal-body">${!signedIn ? `<p class="account-sign-in-guide">${escapeHtml(accountSignInGuide())}</p>` : ""}${accountService ? "" : `<p class="safety-copy" role="alert">${lockedText}</p>`}${memberContent}${guestMessage}${!signedIn && accountService ? `<p class="safety-copy" id="accountFeedback" role="status">${accountAccess === "guest-expired" ? (guestSessionCopy[language]?.expired || guestSessionCopy.en.expired) : accountAccess === "guest" ? accountText("guest") : lockedText}</p>${accountAccess !== "guest-expired" ? `<button class="secondary" id="accountStartGuest">${accountText("guestStart")}</button>` : ""}` : ""}<div class="modal-actions"><button class="primary" id="accountClose">${accountCopy[language]?.close || (language === "de" ? "Schließen" : language === "yo" ? "Pade" : "Close")}</button></div></div>`);
  if (!productAccountFormEnabled && !signedIn && !isGuest) $("#accountForm")?.insertAdjacentHTML("beforeend", `<div class="modal-actions"><button class="secondary" id="accountResendSignup" type="button">${accountAuthText("resendSignupConfirmation")}</button></div>`);
  $("#modal").classList.add("account-form-popup");
  $("#accountClose").onclick = () => $("#modal").close();
  const guestConsentCopy=({en:["Offer this tab's guest draft after this sign-in (confirmation required).","Export guest project before signing in"],de:["Gastentwurf dieses Tabs nach dieser Anmeldung anbieten (Bestätigung erforderlich).","Gastprojekt vor der Anmeldung exportieren"],yo:["Pèsè àkọ́pamọ́ àlejò taabu yìí lẹ́yìn ìwọlé yìí (ìmúdájú ṣe pàtàkì).","Gbe iṣẹ́ àlejò jáde kí o tó wọlé"],pcm:["Offer this tab guest draft after this sign-in (you must confirm again).","Export guest project before sign-in"]})[language];
  if(!signedIn&&workspaceScope.owner==="guest"&&!productAccountCodePending){
    const form=$("#accountForm");if(form){const label=document.createElement("label");label.className="field";const checkbox=document.createElement("input");checkbox.type="checkbox";checkbox.id="accountGuestConsent";label.append(checkbox,document.createTextNode(guestConsentCopy[0]));form.prepend(label);}
    const exportButton=document.createElement("button");exportButton.type="button";exportButton.id="accountGuestExport";exportButton.textContent=guestConsentCopy[1];exportButton.onclick=()=>exportProject();$("#modalContent .modal-body")?.append(exportButton);
  }
  $("#modal").onclose=()=>{if(suppressedAccountClose){suppressedAccountClose=false;return;}workspaceScope.cancelGuestImportConsent();guestImportConsent=null;};

  $("#accountGuestSignIn")?.addEventListener("click", () => { accountGuestSignInMode = true; showAccount(); $("#accountEmail")?.focus(); });
  $("#accountBackToGuestCreate")?.addEventListener("click", () => { accountGuestSignInMode = false; showAccount(); });
  $("#productPasswordToggle")?.addEventListener("click",()=>{const field=$("#accountPassword"),button=$("#productPasswordToggle"),visible=field.type==="password";field.type=visible?"text":"password";button.setAttribute("aria-pressed",String(visible));button.textContent=({en:visible?"Hide password":"Show password",de:visible?"Passwort verbergen":"Passwort anzeigen",yo:visible?"Fi ọ̀rọ̀ aṣínà pamọ́":"Fi ọ̀rọ̀ aṣínà hàn",pcm:visible?"Hide password":"Show password"})[language];});
  const setFeedback = (message) => { const target = $("#accountFeedback"); if (target) target.textContent = message; };
  if (productAccountFormEnabled && !signedIn) {
    const errors = {
      "invalid-product-credentials":productLabels.invalid,
      "invalid-or-expired-email-code":productLabels.wrongCode,
      "email-code-request-required":productLabels.wrongCode,
      "wait-and-retry":productLabels.retry
    };
    if (productAccountCodePending) setFeedback(productLabels.sent);
    $("#accountRecoveryStart")?.addEventListener("click", () => {
      productAccountRecovery = true;
      showAccount();
      $("#accountEmail")?.focus();
    });
    $("#accountRecoveryCancel")?.addEventListener("click", () => {
      productAccountRecovery = false;
      showAccount();
    });
    $("#accountRestart")?.addEventListener("click", () => {
      workspaceScope.cancelGuestImportConsent();guestImportConsent=null;
      productAccountCodePending = false;
      showAccount();
    });
    $("#accountForm")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const submitter = event.submitter;
      if (!submitter || submitter.disabled) return;
      const form = event.currentTarget;
      const buttons = [...form.querySelectorAll("button[type='submit']")];
      buttons.forEach(button => { button.disabled = true; });
      try {
        if (productAccountCodePending) {
          let result;nativeAuthTransition=true;try{result=await accountService.verifyProductAccount($("#accountOtp").value);}finally{nativeAuthTransition=false;}
          productAccountCodePending = false;
          if (result.step === "registered" || result.step === "password-reset") {
            productAccountRecovery = false;
            showAccount();
            $("#accountFeedback").textContent = result.step === "registered" ? productLabels.active : productLabels.reset;
            return;
          }
          if (!result.user || result.user.is_anonymous || !await accountService.hasVerifiedProductSession()) {
            throw new Error("The account service did not grant access.");
          }
          await updateAccountAfterAuth(result.user,guestImportConsent);guestImportConsent=null;if(workspaceScope.readDraft({guestImport:true}))openOwnedRecovery(true);
          if (new URLSearchParams(location.search).has("account")) history.replaceState(null, "", location.pathname + (location.hash.startsWith("#studio") ? location.hash : "#studio"));
          $("#modal").close();
        } else {
          const mode = productAccountRecovery ? "reset-password"
            : submitter.id === "accountProductRegister" ? "register" : "sign-in";
          const pendingEmail = $("#accountEmail").value.trim();
          workspaceScope.cancelGuestImportConsent();guestImportConsent=mode==="sign-in"&&$("#accountGuestConsent")?.checked?workspaceScope.beginGuestImportConsent():null;
          await accountService.beginProductAccount(mode, pendingEmail, $("#accountPassword").value);
          productAccountEmail = pendingEmail;
          productAccountCodePending = true;
          showAccount();
          $("#accountOtp")?.focus();
        }
      } catch (error) {
        workspaceScope.cancelGuestImportConsent();guestImportConsent=null;
        if (error.code === "email-code-request-required") {
          productAccountCodePending = false;
          showAccount();
          $("#accountFeedback").textContent = productLabels.requestExpired;
          $("#accountPassword")?.focus();
        } else if (error.code === "product-registration-unavailable") {
          productAccountCodePending = false;
          productAccountRecovery = false;
          showAccount();
          $("#accountFeedback").textContent = productLabels.registrationUnavailable;
          $("#accountPassword")?.focus();
        } else {
          setFeedback(errors[error.code] || accountText("error"));
        }
      } finally {
        buttons.forEach(button => { button.disabled = false; });
      }
    });
  }
  const emailRedirectTo = "https://adigunsps.hephzibahbehulah.com/";
  const resetPasswordRedirectTo = "https://adigunsps.hephzibahbehulah.com/reset-password";
  const accountEmail = () => $("#accountEmail")?.value.trim().toLowerCase() || "";
  const accountPassword = () => $("#accountPassword")?.value || "";
  $("#accountSignIn")?.addEventListener("click", async () => { try { const email = accountEmail(), password = accountPassword(); if (!$("#accountEmail")?.reportValidity() || !$("#accountPassword")?.reportValidity()) return; const { data, error } = await accountService.signInWithPassword(email, password); if (error) throw error; const user = data?.user || data?.session?.user; if (!user) throw new Error("Sign-in did not return a user session."); accountGuestSignInMode = false; await updateAccountAfterAuth(user); if (new URLSearchParams(location.search).has("account")) history.replaceState(null, "", location.pathname + (location.hash.startsWith("#studio") ? location.hash : "#studio")); $("#modal").close(); } catch (error) { setFeedback(`${accountText("error")}: ${error.message}`); } });
  $("#accountRegister")?.addEventListener("click", async () => { try { const email = accountEmail(); if (!$("#accountEmail")?.reportValidity()) return; if (isGuest) { const result = await accountService.beginGuestUpgradeEmail(accountUser, email, emailRedirectTo); if (result?.error) throw result.error; setGuestUpgradeEmail(email); setFeedback(accountAuthText("guestUpgradeSent")); return; } const password = accountPassword(); if (!$("#accountPassword")?.reportValidity()) return; const { data, error } = await accountService.signUpWithPassword(email, password, $("#accountName")?.value || "", emailRedirectTo); if (error) throw error; if (data?.session?.user || data?.user?.email_confirmed_at) { await updateAccountAfterAuth(data.session?.user || data.user); $("#modal").close(); } else setFeedback(accountAuthText("signupSent")); } catch (error) { setFeedback(error.code === "guest-upgrade-email-exists" ? accountText("guestEmailExists") : `${accountText("error")}: ${error.message}`); } });
  $("#accountResendSignup")?.addEventListener("click", async () => { try { const email = accountEmail(); if (!$("#accountEmail")?.reportValidity()) return; const { error } = await accountService.resendSignupConfirmation(email, emailRedirectTo); if (error) throw error; setFeedback(accountAuthText("signupSent")); } catch (error) { setFeedback(`${accountText("error")}: ${error.message}`); } });
  $("#accountSendReset")?.addEventListener("click", async () => { try { const email = accountEmail(); if (!$("#accountEmail")?.reportValidity()) return; const { error } = await accountService.sendPasswordReset(email, resetPasswordRedirectTo); if (error) throw error; setFeedback(accountAuthText("resetSent")); } catch (error) { setFeedback(`${accountText("error")}: ${error.message}`); } });
  $("#accountFinishGuestUpgrade")?.addEventListener("click", async () => { try { const password = $("#accountNewPassword").value; if (!$("#accountNewPassword").reportValidity()) return; const result = await accountService.finishGuestUpgrade(accountUser, password); const user = result?.user || result?.session?.user; if (!user || user.is_anonymous) throw new Error("The account service did not complete the email identity upgrade."); clearGuestUpgradeEmail(); await updateAccountAfterAuth(user); $("#modal").close(); } catch (error) { setFeedback(`${accountText("error")}: ${error.message}`); } });
  $("#accountResendGuestConfirmation")?.addEventListener("click", async () => { try { const { error } = await accountService.resendGuestUpgradeEmail(pendingGuestEmail, emailRedirectTo); if (error) throw error; setFeedback(accountAuthText("guestUpgradeSent")); } catch (error) { setFeedback(`${accountText("error")}: ${error.message}`); } });
  $("#accountChangeGuestEmail")?.addEventListener("click", () => { clearGuestUpgradeEmail(); showAccount(); $("#accountEmail")?.focus(); });
  $("#accountStartGuest")?.addEventListener("click",async()=>{const revision=++identityRevision;try{const guestSession=await accountService.startGuestSession();if(revision!==identityRevision)return;const current=await supabaseClient.auth.getUser();if(revision!==identityRevision)return;if(current.error||!current.data?.user?.is_anonymous)throw Error("Guest identity changed.");accountUser=current.data.user;setAccountAccess(guestSession.remainingMs>0?"guest":"guest-expired",guestSession);$("#modal").close();}catch(error){if(revision===identityRevision&&$("#accountFeedback"))$("#accountFeedback").textContent=`${accountText("authDisabled")} ${error.message}`;}});
  if(signedIn){const profileUser={...accountUser},nameField=$("#accountName"),fileField=$("#accountAvatar"),existing=accountProfileDrafts.get(profileUser.id);let edited=Boolean(existing);const pending=document.createElement("p");pending.className="safety-copy";pending.style.overflowWrap="anywhere";fileField?.parentElement.append(pending);const paint=()=>{const file=accountProfileDrafts.get(profileUser.id)?.file;pending.textContent=file?accountText("pendingPhoto")+file.name:"";pending.hidden=!file;};const preserve=()=>{if(!accountViewCurrent())return;edited=true;accountProfileDrafts.set(profileUser.id,{name:nameField.value,file:fileField.files?.[0]??accountProfileDrafts.get(profileUser.id)?.file??null});paint();};nameField?.addEventListener("input",preserve);fileField?.addEventListener("change",preserve);paint();void accountService.getProfile(profileUser).then(profile=>{if(accountViewCurrent()&&!edited&&nameField)nameField.value=profile.display_name||"";}).catch(()=>{});}
  $("#accountProfileSave")?.addEventListener("click",async()=>{const user={...accountUser},name=$("#accountName").value,file=$("#accountAvatar").files?.[0]??accountProfileDrafts.get(user.id)?.file;try{if(!accountViewCurrent())return;await accountService.updateProfile(user,name);if(!accountViewCurrent())return;if(file){const profile=await accountService.uploadAvatar(user,file);if(!accountViewCurrent())return;await updateAccountAvatar(user,profile.avatar_url);}if(accountViewCurrent()){accountProfileDrafts.delete(user.id);toast(accountText("profileSaved"));}}catch(error){if(accountViewCurrent())toast(`${accountText("error")}: ${error.message}`);}});
  $("#accountCloudSave")?.addEventListener("click",async()=>{await manualProjectSave(serializeProject(),"cloud");});
  $("#accountCloudRefresh")?.addEventListener("click", async () => { try { await loadCloudProjectList(); } catch (error) { toast(`${accountText("error")}: ${error.message}`); } });
  $("#accountAdminShow")?.addEventListener("click", async () => { try { const profiles = await accountService.listProfilesForAdministrator(accountUser);if(!accountViewCurrent()||!$("#accountAdminList"))return; $("#accountAdminList").innerHTML = `<h3>${accountText("admin")}</h3>${profiles.map((profile) => `<div class="project-row"><span><b>${escapeHtml(profile.display_name || profile.user_id)}</b><small>${escapeHtml(profile.created_at)}</small></span></div>`).join("") || `<p class="safety-copy">0</p>`}`; } catch (error) { toast(`${accountText("error")}: ${error.message}`); } });
  $("#accountSignOut")?.addEventListener("click",async()=>{workspaceScope.cancelGuestImportConsent();guestImportConsent=null;identityRevision++;accountUser=null;setAccountAccess("account-required");productAccountCodePending=false;productAccountEmail="";try{const operation=accountService.signOut();showAccount();const {error}=await operation;if(error)throw error;/* Do not reopen or rebuild a newer login form after cleanup. */}catch(error){if(!accountUser&&!productAccountCodePending)toast(`${accountText("error")}: ${error.message}`);}});
  if (signedIn) loadCloudProjectList().catch((error) => { if(!accountViewCurrent())return;const list = $("#cloudProjectList"); if (list) list.textContent = `${accountText("error")}: ${error.message}`; });
}
document.addEventListener("keydown", (event) => {
  if ($("#studioView").hidden || event.target.closest?.("dialog")) return;
  if(accountAccess==="member"&&!accountService.captureVerifiedSession()()){accountService.invalidateAuthority();accountUser=null;setAccountAccess("account-required");}
  if (accountAccess === "guest-expired") { event.preventDefault(); event.stopImmediatePropagation(); showAccount(); return; }
  if (accountAccess !== "guest" && accountAccess !== "member") { event.preventDefault(); event.stopImmediatePropagation(); }
}, true);
function showWelcome() { const presentation = brandPresentation(language, currentBrandTheme()); modal(presentation.productName, `<div class="modal-body"><div class="welcome-brand-lockup"><img class="welcome-company-logo" src="${presentation.companyLogo}" alt="${presentation.companyName} official corporate logo"><div class="welcome-product-wordmark">${presentation.productName}<small>${presentation.divisionLabel}</small></div></div><p class="brand-attribution">${presentation.attribution}</p><p class="safety-copy">${tour[language].welcome}</p>${workspaceScope.owner==="guest"?`<p class="safety-copy" data-guest-reload-warning>${guestReloadWarning()}</p>`:""}<div class="modal-actions"><button class="secondary" id="welcomeTour">${tour[language].start}</button><button class="primary" id="welcomeContinue">${tour[language].continue}</button></div></div>`); $("#welcomeContinue").onclick = () => { localStorage.setItem("adigun-safety-seen", "yes"); $("#modal").close(); }; $("#welcomeTour").onclick = () => { localStorage.setItem("adigun-safety-seen", "yes"); showTutorial(0); }; }
function showTutorial(stepIndex = 0) { const steps = tour[language].steps, step = steps[stepIndex]; modal(`${tour[language].title} · ${stepIndex + 1}/${steps.length}`, `<div class="modal-body"><h3 class="tour-step-title">${step[0]}</h3><p class="safety-copy">${step[1]}</p><div class="modal-actions">${stepIndex ? `<button class="secondary" id="tourBack">${tour[language].previous}</button>` : ""}${stepIndex < steps.length - 1 ? `<button class="primary" id="tourNext">${tour[language].next}</button>` : `<button class="primary" id="tourFinish">${tour[language].finish}</button>`}</div></div>`); $("#tourBack")?.addEventListener("click", () => showTutorial(stepIndex - 1)); $("#tourNext")?.addEventListener("click", () => showTutorial(stepIndex + 1)); $("#tourFinish")?.addEventListener("click", () => $("#modal").close()); }
function showFindReplace() {
  modal("Find and replace", `<div class="modal-body"><div class="find-fields"><label>Find<input id="findText" autofocus></label><label>Replace<input id="replaceText"></label></div><div class="modal-actions"><button class="secondary" id="findNext">Find</button><button class="primary" id="replaceAll">Replace all</button></div><div id="findResults" class="validation-list"></div><p class="safety-copy">Structured Text replaces text. Other editors replace an exact tag name and keep all references linked.</p></div>`);
  const count = () => { const needle = $("#findText").value; if (!needle) { $("#findResults").textContent = "Enter a search term."; return 0; } const hits = countProjectMatches(project, project.editorType, needle); $("#findResults").textContent = `${hits} match${hits === 1 ? "" : "es"}`; return hits; };
  $("#findText").oninput = count; $("#findNext").onclick = count; $("#replaceAll").onclick = () => { const needle = $("#findText").value, replacement = $("#replaceText").value; if (!needle || !count()) return; if (project.editorType !== "ST") { const tag = project.tags?.find((item) => item.name === needle); if (!tag) { toast("In LD/FBD/SFC, replace an exact tag name from the tag table"); return; } if (!replacement.trim() || project.tags.some((item) => item !== tag && item.name.toLowerCase() === replacement.trim().toLowerCase())) { toast("Replacement tag must be unique and nonempty"); return; } } pushHistory(); if (project.editorType === "ST") { project.stSource = project.stSource.replace(new RegExp(escapeRegex(needle), "gi"), replacement); compiledST = null; } else renameTag(needle, replacement.trim()); $("#modal").close(); render(); persist(); toast("Replacement complete"); };
}
function escapeRegex(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function applyPreferences() { window.dispatchEvent(new Event("adigun-native-view-preferences")); document.body.classList.toggle("high-contrast", preferences.contrast); document.body.classList.toggle("readable-font", preferences.dyslexia); document.body.dataset.theme = currentBrandTheme(); applyBrand(); setupCanvasPanning(); setupFbdPanning(); }
const localizationAuditCopy = {
  en:{button:"Localization audit",title:"Localization coverage",pending:"Review pending",ui:"Core interface",examples:"Learning content",language:"Language",status:"Review status",explanation:"This report checks for missing translations. Human review is still pending.",export:"Download audit",close:"Close"},
  de:{button:"Lokalisierung prüfen",title:"Lokalisierungsabdeckung",pending:"Prüfung ausstehend",ui:"Kernoberfläche",examples:"Lerninhalte",language:"Sprache",status:"Prüfstatus",explanation:"Dieser Bericht prüft fehlende übersetzte Texte, bestätigt aber nicht deren Qualität.",export:"Prüfbericht herunterladen",close:"Schließen"},
  yo:{button:"Àyẹ̀wò ìtumọ̀",title:"Ìwọ̀n ìtumọ̀",pending:"Àtúnyẹ̀wò ṣì ń dúró",ui:"Ojú-iṣẹ́ pàtàkì",examples:"Àkóónú ẹ̀kọ́",language:"Èdè",status:"Ipò àtúnyẹ̀wò",explanation:"Àkọsílẹ̀ yìí ń ṣàyẹ̀wò àwọn ọ̀rọ̀ tí kò tíì ní ìtumọ̀; kò fọwọ́ sí dídára ìtumọ̀.",export:"Gba àkọsílẹ̀ àyẹ̀wò sílẹ̀",close:"Pade"},
  pcm:{button:"Check translation",title:"Translation coverage",pending:"Review still dey wait",ui:"Main interface",examples:"Learning content",language:"Language",status:"Review status",explanation:"This check dey find text wey no get translation; e no approve translation quality.",export:"Download audit",close:"Close"}
};async function showLocalizationReport() {
  const copy = localizationAuditCopy[language] || localizationAuditCopy.en;
  const examples = await loadExamples();
  const report = buildLocalizationReport({ core:ui }, examples);
  const rows = report.rows.map((row) => `<tr><th>${row.locale.toUpperCase()}</th><td>${copy.ui}: ${row.uiComplete}/${row.uiTotal}</td><td>${copy.examples}: ${row.exampleComplete}/${row.exampleTotal}</td><td>${copy.pending}</td></tr>`).join("");
  modal(copy.title, `<div class="modal-body"><p class="safety-copy">${copy.pending}. ${copy.explanation}</p><div class="table-wrap"><table><thead><tr><th>${copy.language}</th><th>${copy.ui}</th><th>${copy.examples}</th><th>${copy.status}</th></tr></thead><tbody>${rows}</tbody></table></div><div class="modal-actions"><button class="secondary" id="exportLocalizationAudit">${copy.export}</button><button class="primary" id="closeLocalizationAudit">${copy.close}</button></div></div>`);
  $("#exportLocalizationAudit").onclick = () => { const blob = new Blob([JSON.stringify(report, null, 2)], { type:"application/json" }); const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = "adigunsps-localization-audit.json"; link.click(); URL.revokeObjectURL(url); };
  $("#closeLocalizationAudit").onclick = () => { $("#modal").close(); showSettings(); };
}function showSettings() {
  const copy = ({ en:{title:"Settings",autosave:"Autosave",autosaveHint:"Save edits automatically on this device",speed:"Simulation speed",slow:"Slow · 1 scan/second",normal:"Normal · 2 scans/second",fast:"Fast · 10 scans/second",task:"Project task",taskName:"Task name",cycleMs:"Task cycle (ms)",taskHint:"Cycle time is simulated; playback speed controls real-time pacing.",invalidCycle:"Task cycle must be a whole number from 1 to 60000 ms.",contrast:"High contrast",contrastHint:"Increase text and control contrast",font:"Readable font",fontHint:"Use a simple sans-serif font",note:"Preferences are stored on this device. Autosave off keeps edits in memory until Save is selected.",done:"Done"}, de:{title:"Einstellungen",autosave:"Automatisch speichern",autosaveHint:"Änderungen automatisch auf diesem Gerät speichern",speed:"Simulationsgeschwindigkeit",slow:"Langsam · 1 Scan/Sekunde",normal:"Normal · 2 Scans/Sekunde",fast:"Schnell · 10 Scans/Sekunde",task:"Projektaufgabe",taskName:"Aufgabenname",cycleMs:"Zykluszeit (ms)",taskHint:"Die Zykluszeit ist simuliert; die Wiedergabegeschwindigkeit steuert das Echtzeittempo.",invalidCycle:"Die Zykluszeit muss eine ganze Zahl von 1 bis 60000 ms sein.",contrast:"Hoher Kontrast",contrastHint:"Text und Bedienelemente kontrastreicher anzeigen",font:"Gut lesbare Schrift",fontHint:"Einfache serifenlose Schrift verwenden",note:"Einstellungen werden auf diesem Gerät gespeichert. Ohne Autospeicherung bleiben Änderungen bis zum manuellen Speichern im Arbeitsspeicher.",done:"Fertig"}, yo:{title:"Àwọn ètò",autosave:"Fipamọ́ laifọwọyi",autosaveHint:"Fipamọ́ àtúnṣe sí ẹ̀rọ yìí laifọwọyi",speed:"Iyára àfarawé",slow:"Díẹ̀ · scan 1 ní ìṣẹ́jú-àáyá kan",normal:"Déédé · scan 2 ní ìṣẹ́jú-àáyá kan",fast:"Yára · scan 10 ní ìṣẹ́jú-àáyá kan",task:"Iṣẹ́ iṣẹ́ náà",taskName:"Orúkọ iṣẹ́",cycleMs:"Àkókò yípo (ms)",taskHint:"Àkókò yípo jẹ́ àfarawé; iyára ìṣeré ló ń ṣàkóso bí àkókò gidi ṣe ń lọ.",invalidCycle:"Àkókò yípo gbọ́dọ̀ jẹ́ nọ́ńbà odidi láti 1 sí 60000 ms.",contrast:"Ìyàtọ̀ gíga",contrastHint:"Jẹ́ kí ọ̀rọ̀ àti bọ́tìnì rọrùn láti rí",font:"Fọ́ǹtì tó rọrùn láti kà",fontHint:"Lo fọ́ǹtì sans-serif tó rọrùn",note:"A máa fi àwọn ètò pamọ́ sínú ẹ̀rọ yìí. Bí autosave bá wà ní pipa, àtúnṣe máa dúró títí o fi yan Save.",done:"Parí"}, pcm:{title:"Settings",autosave:"Autosave",autosaveHint:"Save changes by yourself for this device",speed:"Simulation speed",slow:"Slow · 1 scan every second",normal:"Normal · 2 scans every second",fast:"Fast · 10 scans every second",task:"Project task",taskName:"Task name",cycleMs:"Task cycle (ms)",taskHint:"Cycle time na simulated; playback speed dey control real-time pace.",invalidCycle:"Task cycle must be whole number from 1 to 60000 ms.",contrast:"High contrast",contrastHint:"Make text and controls easier to see",font:"Readable font",fontHint:"Use simple sans-serif font",note:"Settings dey this device. If autosave off, changes go wait until you press Save.",done:"Done"} })[language] || {title:"Settings",autosave:"Autosave",autosaveHint:"Save edits automatically on this device",speed:"Simulation speed",slow:"Slow · 1 scan/second",normal:"Normal · 2 scans/second",fast:"Fast · 10 scans/second",task:"Project task",taskName:"Task name",cycleMs:"Task cycle (ms)",taskHint:"Cycle time is simulated; playback speed controls real-time pacing.",invalidCycle:"Task cycle must be a whole number from 1 to 60000 ms.",contrast:"High contrast",contrastHint:"Increase text and control contrast",font:"Readable font",fontHint:"Use a simple sans-serif font",note:"Preferences are stored on this device. Autosave off keeps edits in memory until Save is selected.",done:"Done"};
  modal(copy.title, `<div class="modal-body"><div class="property-form"><h3>${copy.task}</h3><label class="field">${copy.taskName}<input id="taskName" maxlength="64" value="${escapeAttr(project.task?.name || "Main")}"></label><label class="field">${copy.cycleMs}<input id="taskCycleMs" type="number" min="1" max="60000" step="1" value="${getTaskCycleMs(project)}"></label><p class="safety-copy">${copy.taskHint}</p><label class="field">${copy.autosave} <span><input id="prefAutosave" type="checkbox" ${preferences.autosave ? "checked" : ""}> ${copy.autosaveHint}</span></label><label class="field">${copy.speed}<select id="prefSpeed"><option value="slow">${copy.slow}</option><option value="normal">${copy.normal}</option><option value="fast">${copy.fast}</option></select></label><label class="field">${copy.contrast} <span><input id="prefContrast" type="checkbox" ${preferences.contrast ? "checked" : ""}> ${copy.contrastHint}</span></label><label class="field">${copy.font} <span><input id="prefFont" type="checkbox" ${preferences.dyslexia ? "checked" : ""}> ${copy.fontHint}</span></label><p class="safety-copy">${copy.note}</p></div><div class="modal-actions"><button class="secondary" id="localizationReport">${localizationAuditCopy[language].button}</button><button class="primary" id="settingsDone">${copy.done}</button></div></div>`);
  const themeCopy = ({ en:{title:"Theme",system:"Use device setting",light:"Light",dark:"Dark"}, de:{title:"Design",system:"Geräteeinstellung verwenden",light:"Hell",dark:"Dunkel"}, yo:{title:"Àwọ̀",system:"Lo ètò ẹ̀rọ",light:"Fẹ́ẹ̀rẹ́",dark:"Dúdú"}, pcm:{title:"Theme",system:"Use device setting",light:"Light",dark:"Dark"} })[language];
  $("#prefFont").closest(".field").insertAdjacentHTML("afterend", `<label class="field">${themeCopy.title}<select id="prefTheme"><option value="system">${themeCopy.system}</option><option value="light">${themeCopy.light}</option><option value="dark">${themeCopy.dark}</option></select></label>`);
  $("#prefTheme").value = ["system","light","dark"].includes(preferences.theme) ? preferences.theme : "system";  const retentionLabels = ({ en:"Trend history retention (samples)", de:"Aufbewahrung Trendverlauf (Messpunkte)", yo:"Iye ìtàn trend (àwọn àmì)", pcm:"Trend history retention (samples)" })[language];
  $("#prefSpeed").closest(".field").insertAdjacentHTML("afterend", `<label class="field">${retentionLabels}<select id="prefTrendRetention"><option value="60">60</option><option value="300">300</option><option value="1000">1000</option></select></label>`);
  $("#prefSpeed").value = preferences.speed; $("#prefTrendRetention").value = String([60, 300, 1000].includes(Number(preferences.trendRetention)) ? Number(preferences.trendRetention) : 60);
  $("#localizationReport").onclick = showLocalizationReport;
  $("#settingsDone").onclick = () => { const cycleMs = Number($("#taskCycleMs").value); if (!Number.isInteger(cycleMs) || cycleMs < 1 || cycleMs > 60000) { toast(copy.invalidCycle); return; } project.task = { ...(project.task || {}), name:$("#taskName").value.trim() || "Main", mode:"cyclic", cycleMs }; preferences.autosave = $("#prefAutosave").checked; preferences.speed = $("#prefSpeed").value; preferences.theme = $("#prefTheme").value; preferences.trendRetention = Number($("#prefTrendRetention").value); trimTrendHistory(hmiHistory, preferences.trendRetention); preferences.contrast = $("#prefContrast").checked; preferences.dyslexia = $("#prefFont").checked; localStorage.setItem("adigun-preferences", JSON.stringify(preferences)); applyPreferences(); $("#modal").close(); updateStatus(); if (runTimer) { const delay = preferences.speed === "slow" ? 1000 : preferences.speed === "fast" ? 100 : 500; clearInterval(runTimer); runTimer = setInterval(() => doScan(), delay); } persist(); };
}
function updateAdigunAIRequestUi() {
  const form = $("#adigunAiForm"); if (!form) return;
  const busy = Boolean(adigunAiRequest); form.setAttribute("aria-busy", String(busy));
  form.querySelectorAll("textarea,button").forEach((field) => { field.disabled = busy && field.id !== "adigunAiCancel"; });
  const progress = $("#adigunAiProgress"), cancel = $("#adigunAiCancel"), consent = $("#adigunRemoteConsent");
  if (progress) { progress.hidden = !busy; progress.textContent = adigunAiRemoteLabels(language).pending; }
  if (cancel) cancel.hidden = !busy;
  if (consent) consent.disabled = busy;
}
function showAdigunAI({ reveal = true } = {}) {
  if (adigunBotDraft?.ok) return showAdigunBuildPlan();
  const c = adigunAiLabels(language);
  const remoteCopy = adigunAiRemoteLabels(language);
  const hostedAI = globalThis.ADIGUN_RUNTIME_CONFIG?.ai || {};
  const remoteConsentMarkup = hostedAI.enabled && hostedAI.providerLabel
    ? `<label class="copilot-toggle"><input id="adigunRemoteConsent" type="checkbox"> ${escapeHtml(remoteCopy.consent(hostedAI.providerLabel))}</label>`
    : "";
  const copilotCopy = adigunCopilotLabels(language);
  const transcript = () => adigunAiMessages.map((message) => `<article class="ai-message ${message.role}"><b>${message.role === "user" ? "You" : escapeHtml(c.name)}</b><p>${escapeHtml(message.text)}</p>${message.exampleMatches?.map((item) => `<button type="button" class="secondary" data-load-example="${escapeAttr(item.id)}">Load ${escapeHtml(item.title)}</button>`).join("") || ""}</article>`).join("");
  modal(c.title, `<div class="modal-body adigun-ai"><p class="safety-copy">${escapeHtml(c.privacy)}</p><label class="copilot-toggle"><input id="liveCopilotToggle" type="checkbox" ${liveCopilotEnabled?"checked":""}> ${escapeHtml(copilotCopy.toggle)} · ${liveCopilotEnabled?escapeHtml(copilotCopy.enabled):escapeHtml(copilotCopy.disabled)}</label>${remoteConsentMarkup}<div id="adigunAiTranscript" class="ai-messages" aria-live="polite">${transcript() || `<p class="safety-copy">${escapeHtml(c.source)}</p>`}</div><p id="adigunAiProgress" class="safety-copy ai-request-status" role="status" hidden></p><form id="adigunAiForm" class="ai-form"><label class="field" for="adigunAiQuestion">${escapeHtml(c.title)}<textarea id="adigunAiQuestion" rows="2" maxlength="1000" placeholder="${escapeAttr(c.placeholder)}" required></textarea></label><div class="modal-actions"><button class="secondary" type="button" id="adigunAiVoice">🎙 Voice input</button><button class="secondary" type="button" data-ai-question="scan">${escapeHtml(c.explain)}</button><button class="secondary" type="button" data-ai-question="project">${escapeHtml(c.reviewAction)}</button><button class="secondary" type="button" data-ai-question="network">${escapeHtml(c.network)}</button><button class="primary" type="submit">${escapeHtml(c.ask)}</button><button class="secondary" type="button" id="adigunAiCancel" hidden>${escapeHtml(remoteCopy.cancel)}</button><button class="secondary" type="button" id="adigunAiClear">${escapeHtml(c.clear)}</button></div></form><p class="safety-copy">${escapeHtml(c.source)} Build requests are interpreted locally; review the generated plan before importing. Physical wiring is not generated.</p></div>`, { reveal });
  updateAdigunAIRequestUi();
  document.querySelectorAll("[data-load-example]").forEach((button) => button.onclick = async () => { const examples = await loadExamples(); const chosen = examples.find((example) => example.id === button.dataset.loadExample); await openExample(chosen); });
  $("#liveCopilotToggle").onchange = (event) => { liveCopilotEnabled=event.currentTarget.checked;localStorage.setItem("adigun-live-copilot",liveCopilotEnabled?"on":"off");if(!liveCopilotEnabled){copilotActiveState.active=null;renderCopilotPanel(null);}else scheduleCopilotAnalysis(); };
  const ask = async (question) => {
    if (adigunAiRequest || !question.trim()) return;
    if (copilotGoalPending) { copilotGoal=question.trim();copilotGoalPending=false;adigunAiMessages.push({role:"user",text:question.trim()},{role:"assistant",text:`I’ll use “${question.trim()}” as this project’s goal for live suggestions in this session.`});showAdigunAI();return; }
    if (/\b(hud|dashboard|voltage|current|rpm|active rungs?|active timers?)\b/i.test(question)) { adigunAiMessages.push({role:"user",text:question.trim()},{role:"assistant",text:"The HUD shows live PLC scan count, rungs with energized outputs, active timers, and run/fault status. Voltage, current, and motor RPM are marked Not modeled because this simulator does not calculate those physical quantities."}); showAdigunAI(); return; }
    if (/\b(example|project|load|find|show|search|conveyor|sorter|tank|pump|motor|traffic|hvac|building)\b/i.test(question)) { const examples = await loadExamples(), matches = searchExamples(examples, question, language, 3); if (matches.length) { const found = matches.map(({example}) => ({id:example.id,title:example.title[language],description:example.description[language],test:example.howToTest?.[language]})); adigunAiMessages.push({role:"user",text:question.trim()},{role:"assistant",text:`I found ${found.length} matching library project${found.length === 1 ? "" : "s"}. ${found.map((item) => `${item.title}: ${item.description} How to test: ${item.test}`).join(" ")}`,exampleMatches:found}); showAdigunAI(); return; } }
    if (document.querySelector("#adigunRemoteConsent")?.checked) {
      if (adigunAiRequest) return;
      const request = { controller:new AbortController(), projectId:project.id, projectRef:project, userId:accountUser?.id, closed:false };
      adigunAiRequest = request; updateAdigunAIRequestUi();
      let result;
      try { result = await askAdigunHostedAI({ client:supabaseClient, question, project, diagnostics:validateProject(project), consent:true, workerUrl:hostedAI.workerUrl, signal:request.controller.signal }); }
      catch { result = { error:"hosted-ai-unavailable" }; }
      finally { if (adigunAiRequest === request) { adigunAiRequest = null; updateAdigunAIRequestUi(); } }
      if (request.closed || project !== request.projectRef || project.id !== request.projectId || accountUser?.id !== request.userId) return;
      const answer = result.answer ? `${remoteCopy.hosted}: ${result.answer}` : remoteCopy[adigunAiRemoteErrorLabel(result.error)];
      adigunAiMessages.push({role:"user",text:question.trim()},{role:"assistant",text:answer});
      if (adigunAiMessages.length > 40) adigunAiMessages.splice(0,adigunAiMessages.length - 40);
      showAdigunAI({ reveal:false }); return;
    }
    if (/\b(build|create|make|generate|add|construct|rename|delete|remove)\b/i.test(question)) {
      const draft = await planAdigunBotBuild(question,{ project });
      if (draft.ok) { adigunBotDraft = draft; showAdigunBuildPlan(); return; }
      adigunAiMessages.push({ role:"user", text:question.trim() }, { role:"assistant", text:draft.reason });
      showAdigunAI(); return;
    }
    const diagnostics = validateProject(project);
    adigunAiMessages.push({ role:"user", text:question.trim() }, { role:"assistant", text:answerAdigunQuestion({ question, project, selection, diagnostics, state:sim, language, mode:project.editorType }) });
    if (adigunAiMessages.length > 40) adigunAiMessages.splice(0, adigunAiMessages.length - 40);
    showAdigunAI();
    $("#adigunAiQuestion").focus();
  };
  $("#adigunAiCancel").onclick = () => adigunAiRequest?.controller.abort();
  $("#adigunAiForm").onsubmit = (event) => { event.preventDefault(); ask($("#adigunAiQuestion").value); };
  document.querySelectorAll("[data-ai-question]").forEach((button) => button.onclick = () => ask(button.dataset.aiQuestion === "scan" ? c.scan : button.dataset.aiQuestion === "project" ? "Review project" : "Explain selected network"));
  $("#adigunAiClear").onclick = () => { adigunAiMessages = []; showAdigunAI(); };
  $("#adigunAiVoice").onclick = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) { toast("Voice input is unavailable in this browser. Type your request instead."); return; }
    if (adigunBotRecognition) { adigunBotRecognition.stop(); adigunBotRecognition = null; return; }
    const recognition = new Recognition(); adigunBotRecognition = recognition; recognition.lang = ({ en:"en-US", de:"de-DE", yo:"yo-NG", pcm:"en-NG" })[language] || "en-US"; recognition.interimResults = true; recognition.continuous = false;
    recognition.onresult = (event) => { $("#adigunAiQuestion").value = [...event.results].map((result) => result[0].transcript).join(" "); };
    recognition.onerror = () => toast("Voice recognition could not complete. You can type the request instead.");
    recognition.onend = () => { adigunBotRecognition = null; };
    recognition.start(); toast("Listening… speak your build request.");
  };
}

function renderCopilotPanel(suggestion) {
  const panel=$("#adigunCopilotPanel");if(!panel)return;
  if(!suggestion||!liveCopilotEnabled){panel.hidden=true;panel.replaceChildren();delete panel.dataset.fingerprint;return;}
  if(!panel.hidden&&panel.dataset.fingerprint===suggestion.fingerprint)return;
  const c=adigunCopilotLabels(language),acceptLabel=suggestion.action?.type==="explain-component"?c.inspect:c.accept;
  adigunBotWindow?.setBadge(true);const notice={en:"New Adigun BOT suggestion is ready.",de:"Ein neuer Adigun-BOT-Vorschlag ist verfügbar.",yo:"Àbá tuntun Adigun BOT ti ṣetán.",pcm:"New Adigun BOT suggestion dey ready."}[language]||"New Adigun BOT suggestion is ready.";toast(notice);
  panel.setAttribute("aria-label",`${c.toggle} suggestion`);panel.dataset.fingerprint=suggestion.fingerprint;
  panel.hidden=false;panel.innerHTML=`<h3>${escapeHtml(suggestion.title)}</h3><p class="copilot-more" hidden></p><div class="modal-actions"><button type="button" class="copilot-accept" data-copilot-accept>${escapeHtml(acceptLabel)}</button><button type="button" data-copilot-more>${escapeHtml(c.more)}</button><button type="button" data-copilot-dismiss>${escapeHtml(c.dismiss)}</button></div>`;
  panel.querySelector("[data-copilot-more]").onclick=()=>{const more=panel.querySelector(".copilot-more"),visible=more.hidden;more.textContent=suggestion.action?.message?`${suggestion.details} ${suggestion.action.message}`:suggestion.details;more.hidden=!visible;};
  panel.querySelector("[data-copilot-dismiss]").onclick=()=>{dismissAdigunCopilotSuggestion(copilotActiveState);renderCopilotPanel(null);scheduleCopilotAnalysis();};
  panel.querySelector("[data-copilot-accept]").onclick=async()=>{
    if(suggestion.action?.type==="add-fbd-input"){
      const draft=await planAdigunBotCopilotFix(project,suggestion.action);if(!draft.ok){toast(draft.reason);return;}adigunBotDraft=draft;showAdigunBuildPlan();return;
    }
    if(suggestion.action?.type==="ask-goal")copilotGoalPending=true;
    if(suggestion.action?.type==="explain-component"){workspaceView="electrical";localStorage.setItem("adigun-workspace-view",workspaceView);render();renderCopilotPanel(null);return;}
    const prompt=suggestion.action?.type==="ask-goal"?"":suggestion.action?.type==="explain-diagnostic"?`Explain this project check and suggest a safe next step: ${suggestion.action.message}`:"What is the current project doing?";
    showAdigunAI();if(prompt)$("#adigunAiQuestion").value=prompt;$("#adigunAiQuestion").focus();
  };
}

function refreshAdigunCopilot() {
  if(!liveCopilotEnabled||$("#modal")?.open||adigunBotCanvasPreview)return;
  const now=Date.now(),suggestions=analyzeAdigunCopilot({project,goal:copilotGoal,firstSeenAt:copilotFirstSeen,now,language});
  const suggestion=nextAdigunCopilotSuggestion(suggestions,copilotActiveState,{now,enabled:liveCopilotEnabled,dragging:copilotPointerActive,typingUntil:copilotTypingUntil});
  renderCopilotPanel(suggestion);
}

function scheduleCopilotAnalysis() { clearTimeout(copilotDebounce);copilotDebounce=setTimeout(refreshAdigunCopilot,350); }

function startAdigunCopilotObservers() {
  if(copilotTick)return;
  const editing=(target)=>target?.closest?.("input, textarea, [contenteditable='true']");
  window.addEventListener("adigunsps:canvas-state-changed",scheduleCopilotAnalysis);
  document.addEventListener("pointerdown",(event)=>{if(event.target.closest?.("#canvasWrap, #fbdPane, #electricalPane"))copilotPointerActive=true;if(editing(event.target))copilotTypingUntil=Date.now()+2500;});
  for(const eventName of ["pointerup","pointercancel"] )document.addEventListener(eventName,()=>{if(!copilotPointerActive)return;copilotPointerActive=false;scheduleCopilotAnalysis();});
  document.addEventListener("input",(event)=>{if(editing(event.target)){copilotTypingUntil=Date.now()+2500;scheduleCopilotAnalysis();}});
  document.addEventListener("keydown",(event)=>{if(editing(event.target)&&event.key.length===1){copilotTypingUntil=Date.now()+2500;scheduleCopilotAnalysis();}});
  copilotTick=setInterval(refreshAdigunCopilot,1500);
}

function confirmBotPreviewCommit() {
  if (!hasUnsavedChanges) return Promise.resolve(true);
  return new Promise((resolve) => {
    const dialog = document.createElement("dialog");
    dialog.id = "botPreviewCommitConfirm"; dialog.className = "modal";
    dialog.setAttribute("aria-labelledby", "botPreviewCommitTitle");
    dialog.innerHTML = '<div class="modal-head"><h2 id="botPreviewCommitTitle">Replace current project?</h2></div><div class="modal-body"><p class="safety-copy">The current project has unsaved changes. Commit will replace it with the verified Bot draft. Cancel and discard the preview first if you need to save or keep the current work.</p><div class="modal-actions"><button type="button" class="secondary" data-bot-commit-cancel>Cancel</button><button type="button" class="primary" data-bot-commit-confirm>Replace and commit</button></div></div>';
    $("#studioView").append(dialog);
    let complete = false;
    const finish = (answer) => { if (complete) return; complete = true; if (dialog.open) dialog.close(); dialog.remove(); resolve(answer); };
    dialog.querySelector("[data-bot-commit-cancel]").onclick = () => finish(false);
    dialog.querySelector("[data-bot-commit-confirm]").onclick = () => finish(true);
    dialog.addEventListener("cancel", (event) => { event.preventDefault(); finish(false); });
    dialog.showModal();
  });
}

async function finishAdigunBotCanvasPreview(action) {
  const session = adigunBotCanvasPreview;
  if (!session) return false;
  if (action === "commit" && !(await confirmBotPreviewCommit())) return false;
  const execution = action === "commit" ? await executeAdigunBotTools(session.transaction.before,[{name:"restore",arguments:{project:session.transaction.candidate}}]) : null;
  if (execution && !execution.ok) { toast(`Bot import rolled back: ${execution.error}`); return false; }
  const resolved = resolveAdigunBotCanvasPreview(session.transaction, action);
  if (execution) resolved.project = execution.project;
  adigunBotCanvasPreview = null;
  session.guard.remove();
  project = resolved.project;
  workspaceView = session.workspaceView;
  if (action === "commit") {
    stopSimulation();
    adigunBotDraft = null;
    void persist(false, true, { markDirty:false, markSaved:true }).then(() => render());
    toast("Verified Bot project imported to the canvas");
  } else {
    sim = session.sim; scans = session.scans; viewProjectId = session.viewProjectId; zoom = session.zoom; selection = session.selection;
    selectedContacts.clear(); for (const item of session.selectedContacts) selectedContacts.add(item);
    fbdSelection.clear(); for (const item of session.fbdSelection) fbdSelection.add(item);
    simulationFaults = session.simulationFaults; sessionOperations = session.sessionOperations;
    for (const key of Object.keys(hmiHistory)) delete hmiHistory[key]; Object.assign(hmiHistory, session.hmiHistory);
    render();
    requestAnimationFrame(() => { $("#canvasWrap").scrollLeft = session.scrollLeft; $("#canvasWrap").scrollTop = session.scrollTop; $("#fbdPane").scrollLeft = session.fbdScrollLeft; $("#fbdPane").scrollTop = session.fbdScrollTop; });
    if (session.wasRunning) runSimulation();
    session.focusTarget?.focus?.();
    showAdigunBuildPlan();
  }
  return true;
}

function previewAdigunBotDraftOnCanvas() {
  const draft = adigunBotDraft;
  if (!draft?.ok || adigunBotCanvasPreview) return;
  const verification = verifyAdigunBotDraft(draft);
  if (!verification.passed) { toast("The Bot draft must pass verification before preview."); return; }
  const focusTarget = document.activeElement, wasRunning = Boolean(runTimer);
  if (runTimer) { clearInterval(runTimer); runTimer = null; }
  const transaction = createAdigunBotCanvasPreview(project, draft.project);
  const guard = document.createElement("div");
  guard.id = "botPreviewGuard";
  guard.innerHTML = '<section class="bot-preview-banner" role="dialog" aria-label="Bot project preview"><strong>Previewing verified Bot draft</strong><span>Nothing is saved yet. Commit to replace the current project or discard to restore it.</span><button type="button" id="botPreviewCommit">Commit project</button><button type="button" id="botPreviewDiscard">Discard preview</button></section>';
  $("#studioView").append(guard);
  adigunBotCanvasPreview = { transaction, guard, sim:structuredClone(sim), scans, workspaceView, wasRunning, focusTarget, viewProjectId, zoom, selection:selection ? structuredClone(selection) : null, selectedContacts:[...selectedContacts], fbdSelection:[...fbdSelection], simulationFaults:structuredClone(simulationFaults), sessionOperations:structuredClone(sessionOperations), hmiHistory:structuredClone(hmiHistory), scrollLeft:$("#canvasWrap").scrollLeft, scrollTop:$("#canvasWrap").scrollTop, fbdScrollLeft:$("#fbdPane").scrollLeft, fbdScrollTop:$("#fbdPane").scrollTop };
  project = structuredClone(transaction.candidate);
  workspaceView = "logic";
  sim = { outputs:{}, timers:{}, counters:{}, edges:{}, energized:{}, values:{ ...(project.initialState || {}) } };
  scans = 0;
  $("#modal").close();
  render();
  guard.querySelector("#botPreviewCommit").onclick = () => finishAdigunBotCanvasPreview("commit");
  guard.querySelector("#botPreviewDiscard").onclick = () => finishAdigunBotCanvasPreview("discard");
  guard.addEventListener("click", (event) => { if (event.target === guard) { event.preventDefault(); event.stopPropagation(); } });
  guard.querySelector("#botPreviewDiscard").focus();
}

document.addEventListener("click", (event) => {
  if (!adigunBotCanvasPreview || event.target.closest?.("#botPreviewGuard, #botPreviewCommitConfirm")) return;
  event.preventDefault(); event.stopImmediatePropagation();
}, true);
document.addEventListener("keydown", (event) => {
  if ($("#studioView").hidden || !adigunBotCanvasPreview) return;
  if (event.target.closest?.("#botPreviewCommitConfirm")) { event.stopImmediatePropagation(); return; }
  if (event.target.closest?.("#botPreviewGuard")) {
    if (event.key === "Escape") { event.preventDefault(); void finishAdigunBotCanvasPreview("discard"); return; }
    if (event.key === "Tab") {
      const controls = [...document.querySelectorAll("#botPreviewGuard button")], index = controls.indexOf(document.activeElement);
      event.preventDefault(); controls[(index + (event.shiftKey ? controls.length - 1 : 1)) % controls.length]?.focus(); return;
    }
    event.stopImmediatePropagation(); return;
  }
  event.preventDefault(); event.stopImmediatePropagation();
}, true);

function showAdigunBuildPlan() {
  const draft = adigunBotDraft; if (!draft?.ok) return showAdigunAI();
  const canSave = adigunBotCanSave(accountAccess), gate = canSave ? "" : `<p class="safety-copy">Sign in to save your project. Guest users can still import the draft into the current canvas.</p>`;
  const verification = verifyAdigunBotDraft(draft), model = draft.project;
  const components = model.electrical?.components || [], references = new Map(components.map((item) => [item.id, item.reference]));
  const componentRows = components.map((item) => `${item.reference} ${item.type} at (${item.x}, ${item.y}); terminals ${item.terminals.join(", ")}${item.tag ? `; tag ${item.tag}` : ""}`);
  const wireRows = (model.electrical?.wires || []).map((wire) => `${references.get(wire.from?.componentId) || "?"}.${wire.from?.terminal || "?"} → ${references.get(wire.to?.componentId) || "?"}.${wire.to?.terminal || "?"}`);
  const caseRows = verification.cases.map((item) => `<tr><td>${escapeHtml(item.label)}</td><td><code>${escapeHtml(JSON.stringify(item.inputs))}</code></td><td><code>${escapeHtml(JSON.stringify(item.expected))}</code></td><td><code>${escapeHtml(JSON.stringify(item.actual))}</code></td><td>${item.passed ? "Pass" : "Fail"}</td></tr>`).join("");
  const preview = `<h3>Simulation preview · ${verification.passed ? "All cases pass" : "Verification failed"}</h3>${verification.errors.length ? `<ul role="alert">${verification.errors.map((error) => `<li>${escapeHtml(error)}</li>`).join("")}</ul>` : ""}${verification.warnings.length ? `<details><summary>Project warnings (${verification.warnings.length})</summary><ul>${verification.warnings.map((item) => `<li>${escapeHtml(item.message)}</li>`).join("")}</ul></details>` : ""}<div class="table-wrap"><table><thead><tr><th>Case</th><th>Inputs</th><th>Expected</th><th>Simulated</th><th>Result</th></tr></thead><tbody>${caseRows}</tbody></table></div>`;
  modal("Adigun BOT · Review build plan", `<div class="modal-body"><p class="safety-copy">This is a local, deterministic draft. Review the steps, ladder sketch, component list, terminal connections, assumptions, and simulation results before importing. Generated programs are simulator-only and do not represent physical wiring or safety validation.</p><h3>Build steps</h3><ol>${draft.plan.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ol><h3>Ladder preview</h3><pre class="bot-ladder-preview">${escapeHtml(adigunBotLadderSketch(model))}</pre><details><summary>Components and connections (${componentRows.length} components, ${wireRows.length} wires)</summary><ul>${componentRows.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul><h4>Wires</h4><ul>${wireRows.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></details><h3>Assumptions</h3><ul>${draft.assumptions.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>${preview}${gate}<div class="modal-actions"><button class="primary" id="botPreviewOnCanvas" ${verification.passed ? "" : "disabled"}>Preview on canvas</button><button class="secondary" id="botImportDraft" ${verification.passed ? "" : "disabled"}>Import to canvas</button><button class="secondary" id="botSaveLocal" ${canSave && verification.passed ? "" : "disabled"}>Save locally</button><button class="secondary" id="botSaveCloud" ${canSave && verification.passed ? "" : "disabled"}>Save to cloud</button><button class="secondary" id="botEditDraft">Edit request</button><button class="secondary" id="botDiscardDraft">Discard</button></div></div>`);
  $("#botPreviewOnCanvas").onclick = previewAdigunBotDraftOnCanvas;
  $("#botImportDraft").onclick = async () => { if (!verification.passed || !(await confirmProjectChange())) return; const execution = await executeAdigunBotTools(project,[{name:"restore",arguments:{project:draft.project}}]); if (!execution.ok) { toast(`Bot import rolled back: ${execution.error}`); return; } project = execution.project; project.lastOpenedAt = Date.now(); stopSimulation(); sim = { outputs:{}, timers:{}, counters:{}, edges:{}, energized:{}, values:{ ...project.initialState } }; scans = 0; await persist(false, true, { markDirty:false, markSaved:true }); render(); $("#modal").close(); toast("BOT draft imported to the canvas"); };
  $("#botSaveLocal").onclick = () => { if (!adigunBotCanSave(accountAccess)) return showAccount(); exportProject(draft.project); };
  $("#botSaveCloud").onclick = async () => { if (!adigunBotCanSave(accountAccess)) return showAccount(); try { await accountService.saveCloudProject(accountUser, draft.project); toast("BOT draft saved to your cloud projects"); } catch (error) { toast(`Cloud save failed: ${error.message}`); } };
  $("#botEditDraft").onclick = () => { const promptText = draft.prompt || ""; adigunBotDraft = null; showAdigunAI(); $("#adigunAiQuestion").value = promptText; $("#adigunAiQuestion").focus(); };
  $("#botDiscardDraft").onclick = () => { adigunBotDraft = null; showAdigunAI(); };
}
const resourceUiCopy = {
  en:{title:"External resources",scope:"Local owner registry for this browser only. There are no accounts or organization-wide approvals. Only exact approved HTTPS URLs can open. Link checks may be blocked by the remote site; blocked checks are shown as unverified.",url:"HTTPS URL",en:"English description",de:"German description",yo:"Yoruba description",pcm:"Nigerian Pidgin description",add:"Add resource",invalid:"Enter a valid HTTPS URL and a short description in all four languages.",approve:"Approve URL",revoke:"Revoke approval",approveConfirm:"Approve this exact HTTPS URL for opening?",open:"Open",openConfirm:"Open this approved external resource in a new tab?",remove:"Remove",removeConfirm:"Remove this local resource?",check:"Check link",available:"Available",broken:"Broken link",unverified:"Unverified (network or CORS blocked)",unchecked:"Not checked",unapproved:"Not approved",audit:"Download access audit",empty:"No resources have been added.",saved:"Resource saved locally."},
  de:{title:"Externe Ressourcen",scope:"Lokale Ressourcenliste nur für diesen Browser. Es gibt keine Konten oder organisationsweiten Freigaben. Nur exakt freigegebene HTTPS-URLs lassen sich öffnen. Link-Prüfungen können blockiert sein und werden dann als ungeprüft angezeigt.",url:"HTTPS-URL",en:"Englische Beschreibung",de:"Deutsche Beschreibung",yo:"Yoruba-Beschreibung",pcm:"Nigerianische Pidgin-Beschreibung",add:"Ressource hinzufügen",invalid:"Gib eine gültige HTTPS-URL und kurze Beschreibungen in allen vier Sprachen ein.",approve:"URL freigeben",revoke:"Freigabe widerrufen",approveConfirm:"Diese genaue HTTPS-URL zum Öffnen freigeben?",open:"Öffnen",openConfirm:"Diese freigegebene externe Ressource in einem neuen Tab öffnen?",remove:"Entfernen",removeConfirm:"Diese lokale Ressource entfernen?",check:"Link prüfen",available:"Verfügbar",broken:"Link defekt",unverified:"Ungeprüft (Netzwerk oder CORS blockiert)",unchecked:"Nicht geprüft",unapproved:"Nicht freigegeben",audit:"Zugriffsprotokoll laden",empty:"Keine Ressourcen hinzugefügt.",saved:"Ressource lokal gespeichert."},
  yo:{title:"Àwọn orísun ìta",scope:"Àtòjọ orísun lórí browser yìí nìkan. Kò sí account tàbí ìfọwọ́sí àjọ. HTTPS URL tí a fọwọ́ sí gan-an nìkan ni a lè ṣí. Nẹ́tíwọ́ọ̀kì lè dí àyẹ̀wò link; a ó fi hàn pé a kò lè fìdí rẹ̀ múlẹ̀.",url:"HTTPS URL",en:"Àpèjúwe Gẹ̀ẹ́sì",de:"Àpèjúwe Jámánì",yo:"Àpèjúwe Yorùbá",pcm:"Àpèjúwe Pidgin Nàìjíríà",add:"Fi orísun kún un",invalid:"Tẹ HTTPS URL tó pé àti àpèjúwe kúkúrú ní gbogbo èdè mẹ́rin.",approve:"Fọwọ́ sí URL",revoke:"Yọ ìfọwọ́sí kúrò",approveConfirm:"Ṣé o fẹ́ fọwọ́ sí HTTPS URL yìí gan-an kí a lè ṣí i?",open:"Ṣí i",openConfirm:"Ṣí orísun ìta tí a fọwọ́ sí yìí nínú tab tuntun?",remove:"Yọ kúrò",removeConfirm:"Yọ orísun agbègbè yìí kúrò?",check:"Ṣàyẹ̀wò link",available:"Ó wà",broken:"Link kò ṣiṣẹ́",unverified:"A kò fìdí rẹ̀ múlẹ̀ (nẹ́tíwọ́ọ̀kì tàbí CORS dí i)",unchecked:"A kò tíì ṣàyẹ̀wò",unapproved:"A kò fọwọ́ sí i",audit:"Gbé àkọsílẹ̀ ìwọlé jáde",empty:"A kò tíì fi orísun kún un.",saved:"A fipamọ́ orísun sí ẹ̀rọ yìí."},
  pcm:{title:"External resources",scope:"This resource list dey only for this browser. No account or company-wide approval dey. Only the exact HTTPS URL wey get approval fit open. Remote site fit block link check; if so, we go show am as unverified.",url:"HTTPS URL",en:"English description",de:"German description",yo:"Yoruba description",pcm:"Nigerian Pidgin description",add:"Add resource",invalid:"Enter correct HTTPS URL and short description for all four languages.",approve:"Approve URL",revoke:"Cancel approval",approveConfirm:"Approve this exact HTTPS URL make e fit open?",open:"Open",openConfirm:"Open this approved outside resource for new tab?",remove:"Remove",removeConfirm:"Remove this local resource?",check:"Check link",available:"Available",broken:"Link no work",unverified:"Unverified (network or CORS block am)",unchecked:"Never check am",unapproved:"No approval",audit:"Download access log",empty:"No resource don add.",saved:"Resource don save for this device."}
};
const protocolUiCopy = {
  en:{ title:"Modbus TCP simulator", notice:"Educational protocol simulator only. It builds and parses Modbus TCP frames locally; no network socket, physical PLC, or remote device is contacted.", request:"Request frame (hex)", run:"Send to simulator", reset:"Reset memory", response:"Response frame (hex)", invalid:"Invalid frame", traffic:"Traffic monitor", empty:"No frames yet.", memory:"Initial simulated memory: coils 0–1 are ON/OFF; holding register 0 = 1234; input register 0 = 5678.", error:"Request rejected" },
  de:{ title:"Modbus-TCP-Simulator", notice:"Nur ein Lernsimulator. Er erstellt und verarbeitet Modbus-TCP-Frames lokal. Es wird keine Netzwerkverbindung, SPS oder externes Gerät kontaktiert.", request:"Anfrageframe (Hex)", run:"An Simulator senden", reset:"Speicher zurücksetzen", response:"Antwortframe (Hex)", invalid:"Ungültiger Frame", traffic:"Datenverkehr", empty:"Noch keine Frames.", memory:"Simulierter Anfangsspeicher: Spulen 0–1 EIN/AUS; Holding-Register 0 = 1234; Eingangsregister 0 = 5678.", error:"Anfrage abgelehnt" },
  yo:{ title:"Ìṣàfarawé Modbus TCP", notice:"Ìṣàfarawé ẹ̀kọ́ nìkan. Ó ń ṣe àti ka Modbus TCP frame lórí ẹ̀rọ yìí; kò sopọ̀ mọ́ nẹ́tíwọ́ọ̀kì, PLC gidi tàbí ẹ̀rọ òkèèrè.", request:"Frame ìbéèrè (hex)", run:"Fi ránṣẹ́ sí ìṣàfarawé", reset:"Tún memory bẹ̀rẹ̀", response:"Frame ìdáhùn (hex)", invalid:"Frame kò pé", traffic:"Àbójútó ìfiranṣẹ́", empty:"Kò sí frame síbẹ̀.", memory:"Memory ìṣàfarawé: coil 0–1 TAN/PÀ; holding register 0 = 1234; input register 0 = 5678.", error:"A kọ ìbéèrè yìí" },
  pcm:{ title:"Modbus TCP simulator", notice:"Na learning simulator only. E dey build and check Modbus TCP frames for this device; e no connect network, physical PLC, or outside device.", request:"Request frame (hex)", run:"Send am to simulator", reset:"Reset memory", response:"Response frame (hex)", invalid:"Frame no correct", traffic:"Traffic monitor", empty:"No frame yet.", memory:"Simulated memory start: coil 0–1 ON/OFF; holding register 0 = 1234; input register 0 = 5678.", error:"Request no pass" }
};
function showProtocolSimulator() {
  const c = protocolUiCopy[language] || protocolUiCopy.en, rows = protocolTraffic.map((item) => `<tr><td>${escapeHtml(item.request)}</td><td>${escapeHtml(item.response)}</td></tr>`).join("");
  modal(c.title, `<div class="modal-body"><p class="safety-copy">${escapeHtml(c.notice)}</p><p class="safety-copy">${escapeHtml(c.memory)}</p><label class="field" for="protocolRequest">${escapeHtml(c.request)}<textarea id="protocolRequest" rows="2" maxlength="780" spellcheck="false">12 34 00 00 00 06 01 03 00 00 00 02</textarea></label><div class="modal-actions"><button class="primary" id="runProtocolRequest">${escapeHtml(c.run)}</button><button class="secondary" id="resetProtocolMemory">${escapeHtml(c.reset)}</button></div><label class="field">${escapeHtml(c.response)}<textarea id="protocolResponse" rows="2" readonly></textarea></label><div id="protocolError" class="safety-copy" aria-live="polite"></div><h3>${escapeHtml(c.traffic)}</h3><div class="table-wrap protocol-traffic"><table><thead><tr><th>${escapeHtml(c.request)}</th><th>${escapeHtml(c.response)}</th></tr></thead><tbody id="protocolTrafficRows">${rows || `<tr><td colspan="2">${escapeHtml(c.empty)}</td></tr>`}</tbody></table></div></div>`);
  $("#runProtocolRequest").onclick = () => {
    const result = simulateModbusTcp($("#protocolRequest").value, protocolMemory);
    if (result.ok) protocolMemory = result.memory;
    const response = result.response || `${c.error}: ${result.error || c.invalid}`;
    $("#protocolResponse").value = response;
    $("#protocolError").textContent = result.exception ? `${c.error} · exception ${result.exception}` : result.error ? `${c.error}: ${result.error}` : "";
    protocolTraffic.unshift({ request:result.request || $("#protocolRequest").value, response });
    protocolTraffic = protocolTraffic.slice(0, 50);
    $("#protocolTrafficRows").innerHTML = protocolTraffic.map((item) => `<tr><td>${escapeHtml(item.request)}</td><td>${escapeHtml(item.response)}</td></tr>`).join("");
  };
  $("#resetProtocolMemory").onclick = () => { protocolMemory = createProtocolMemory(); protocolTraffic = []; $("#protocolResponse").value = ""; $("#protocolError").textContent = ""; $("#protocolTrafficRows").innerHTML = `<tr><td colspan="2">${escapeHtml(c.empty)}</td></tr>`; };
}
function showResources() {
  const c = resourceUiCopy[language] || resourceUiCopy.en, statusText = (status) => ({ available:c.available, broken:c.broken, unverified:c.unverified, unapproved:c.unapproved })[status] || c.unchecked;
  const rows = readResourceRegistry().map((resource) => `<article class="resource-card"><strong>${escapeHtml(resource.description?.[language] || resource.description?.en || resource.host)}</strong><code>${escapeHtml(resource.host)}</code><div class="resource-url">${escapeHtml(resource.url)}</div><p class="safety-copy">${statusText(resource.check?.status)}</p><div class="modal-actions"><button class="secondary" data-resource-check="${escapeAttr(resource.id)}">${c.check}</button><button class="secondary" data-resource-approval="${escapeAttr(resource.id)}">${resource.approved ? c.revoke : c.approve}</button><button class="primary" data-resource-open="${escapeAttr(resource.id)}" ${resource.approved ? "" : "disabled"}>${c.open}</button>${resource.builtIn ? "" : `<button class="danger-button" data-resource-remove="${escapeAttr(resource.id)}">${c.remove}</button>`}</div></article>`).join("");
  const audit = readResourceAudit();
  modal(c.title, `<div class="modal-body"><p class="safety-copy">${c.scope}</p><div class="resource-list">${rows || `<p>${c.empty}</p>`}</div><h3>${c.add}</h3><form id="resourceForm"><label class="field">${c.url}<input id="resourceUrl" type="url" placeholder="https://example.org/guide" required maxlength="500"></label><div class="input-row">${[["en",c.en],["de",c.de],["yo",c.yo],["pcm",c.pcm]].map(([key,label]) => `<label class="field">${label}<input id="resourceDescription-${key}" maxlength="240" required></label>`).join("")}</div><div class="modal-actions"><button class="primary" type="submit">${c.add}</button><button class="secondary" type="button" id="resourceAudit" ${audit.length ? "" : "disabled"}>${c.audit}</button></div></form></div>`);
  $("#resourceForm").onsubmit = (event) => { event.preventDefault(); try { saveResource({ url:$("#resourceUrl").value, description:Object.fromEntries(["en", "de", "yo", "pcm"].map((key) => [key, $(`#resourceDescription-${key}`).value])) }); showResources(); toast(c.saved); } catch { toast(c.invalid); } };
  $("#resourceAudit").onclick = () => { const data = new Blob([JSON.stringify({ schema:"adigunsps-resource-access-v1", events:readResourceAudit() }, null, 2)], { type:"application/json" }), link = document.createElement("a"); link.href = URL.createObjectURL(data); link.download = "adigunsps-resource-access.json"; link.click(); URL.revokeObjectURL(link.href); };
  document.querySelectorAll("[data-resource-approval]").forEach((button) => button.onclick = () => { const resource = readResourceRegistry().find((item) => item.id === button.dataset.resourceApproval); if (!resource) return; const approved = !resource.approved; if (approved && !confirm(c.approveConfirm)) return; saveResource({ ...resource, approved }); showResources(); });
  document.querySelectorAll("[data-resource-remove]").forEach((button) => button.onclick = () => { if (!confirm(c.removeConfirm)) return; removeResource(button.dataset.resourceRemove); showResources(); });
  document.querySelectorAll("[data-resource-open]").forEach((button) => button.onclick = () => { const resource = readResourceRegistry().find((item) => item.id === button.dataset.resourceOpen); if (!resource || !isApprovedExternalUrl(resource.url)) return; if (!confirm(c.openConfirm)) return; appendResourceAudit({ resourceId:resource.id, host:resource.host, action:"open" }); window.open(resource.url, "_blank", "noopener,noreferrer"); });
  document.querySelectorAll("[data-resource-check]").forEach((button) => button.onclick = async () => { const resource = readResourceRegistry().find((item) => item.id === button.dataset.resourceCheck); if (!resource) return; const check = await checkResourceLink(resource); saveResource({ ...resource, check }); showResources(); });
}
function showHelp() { const repo = resources.find((resource) => resource.id === "source-repository"), presentation = brandPresentation(language, currentBrandTheme()); modal(t("titleHelp"), `<div class="modal-body"><section class="about-brand"><div class="about-brand-logos"><img src="${presentation.companyLogo}" alt="${presentation.companyName} official corporate logo"><div class="about-product-wordmark">${presentation.productName}<small>${presentation.divisionLabel}</small></div></div><p class="brand-attribution">${presentation.attribution}</p></section><p class="safety-copy"><strong>${t("safety")}</strong></p><p class="safety-copy">Use the input switches to test the ladder. Run scans continuously, Step for one scan, and Reset to clear timers and outputs. Projects and recovery snapshots stay in this browser. Export a JSON file for a portable copy.</p><p class="safety-copy">Keyboard: Ctrl/⌘+K command search · Ctrl/⌘+F find · Ctrl/⌘+C/X/V copy/cut/paste rung · Ctrl/⌘+Z/Y undo/redo · Delete removes the selected contact.</p><p><button class="secondary" id="sourceRepository">${escapeHtml(repo.description[language])} ↗</button></p><div class="modal-actions"><button class="primary" id="helpTour">${tour[language].start}</button></div></div>`); $("#helpTour").onclick = () => showTutorial(0); $("#sourceRepository").onclick = () => { if (isApprovedExternalUrl(repo.url) && confirm(`Open ${repo.host} in a new tab?`)) appendResourceAudit({ resourceId:repo.id, host:repo.host, action:"open" }); window.open(repo.url, "_blank", "noopener,noreferrer"); }; }
function showApplicationMenu(event) {
  if (event.currentTarget.dataset.appMenu === "help") { showHelpGuideMenu(event); return; }
  const entries = createApplicationMenuEntries(language)[event.currentTarget.dataset.appMenu].map((entry) => ({ label:entry.label, action:() => action(entry.action) }));
  showContextMenu(event, entries, event.currentTarget.textContent);
}
function showMixedPrograms() {
  const projectId = project.id;
  const configuration = {programUnits:project.programUnits || [], tasks:project.tasks || []};
  const monitor = configuration.programUnits.map(unit => {
    const states = sim.mixedState?.units || {};
    const key = unit.name.toLowerCase();
    return {unit:unit.name, retainedState:Object.hasOwn(states,key) ? states[key] : null};
  });
  const sharedOutputs = Object.fromEntries((project.io.outputs || []).map(name=>[name,sim.outputs?.[name] ?? false]));

  modal("Mixed-language programs", `<div class="modal-body"><label class="field">Program units and task assignments<textarea id="mixedProgramJson" rows="16" spellcheck="false">${escapeHtml(JSON.stringify(configuration,null,2))}</textarea></label><p>Use an empty program list to return to single-editor execution.</p><details><summary>Latest scan snapshot</summary><pre>${escapeHtml(JSON.stringify({sharedOutputs,units:monitor},null,2))}</pre></details><button id="captureMixedProgram" class="secondary">Add current editor as a unit</button><label class="field">Saved unit<select id="mixedUnitSelection">${configuration.programUnits.map((unit,index)=>`<option value="${index}">${escapeHtml(unit.name)} (${escapeHtml(unit.language)})</option>`).join("")}</select></label><button id="openMixedUnit" class="secondary" ${configuration.programUnits.length ? "" : "disabled"}>Load unit into editor</button><button id="updateMixedUnit" class="secondary" ${configuration.programUnits.length ? "" : "disabled"}>Copy editor changes to selected unit</button><p id="mixedProgramErrors" role="status"></p><button id="saveMixedPrograms" class="primary">Apply configuration</button></div>`);
  const selectedUnit = () => configuration.programUnits[Number($("#mixedUnitSelection").value)];
  $("#openMixedUnit").onclick = () => {
    if (!["member","guest"].includes(accountAccess)) { showAccount(); return; }
    if (project.id !== projectId) return;
    const unit = selectedUnit();
    if (!unit) return;
    pushHistory();
    if (unit.language === "LD") project.rungs = structuredClone(unit.rungs);
    if (unit.language === "FBD") project.fbdBlocks = structuredClone(unit.blocks);
    if (unit.language === "ST") project.stSource = unit.source;
    if (unit.language === "SFC") project.sfc = structuredClone(unit.chart);
    project.editorType = unit.language;
    workspaceView = "logic";
    $("#modal").close();
    render();
    persist();
  };
  $("#updateMixedUnit").onclick = () => {
    try {
      const unit = selectedUnit();
      if (!unit || unit.language !== (project.editorType || "LD")) throw new Error("Open the matching language editor first.");
      const draft = JSON.parse($("#mixedProgramJson").value);
      const target = draft.programUnits.find(item=>item.name === unit.name && item.language === unit.language);
      if (!target) throw new Error("The selected unit is missing from the draft.");
      if (unit.language === "LD") target.rungs = projectRungs(project);
      if (unit.language === "FBD") target.blocks = project.fbdBlocks || [];
      if (unit.language === "ST") target.source = project.stSource || "";
      if (unit.language === "SFC") target.chart = project.sfc;
      $("#mixedProgramJson").value = JSON.stringify(draft,null,2);
      $("#mixedProgramErrors").textContent = "";
    } catch (error) { $("#mixedProgramErrors").textContent = error.message; }
  };
  $("#captureMixedProgram").onclick = () => {
    try {
      const draft = JSON.parse($("#mixedProgramJson").value);
      const language = project.editorType || "LD";
      const unit = {name:"Unit" + (draft.programUnits.length + 1), language, outputs:[...(project.io.outputs || [])]};
      if (language === "LD") unit.rungs = projectRungs(project);
      if (language === "FBD") unit.blocks = project.fbdBlocks || [];
      if (language === "ST") unit.source = project.stSource || "";
      if (language === "SFC") unit.chart = project.sfc;
      const used = new Set(draft.programUnits.map(item=>item.name.toLowerCase()));
      while (used.has(unit.name.toLowerCase())) unit.name += "_";
      draft.programUnits.push(unit);
      $("#mixedProgramJson").value = JSON.stringify(draft,null,2);
      $("#mixedProgramErrors").textContent = "";
    } catch (error) { $("#mixedProgramErrors").textContent = error.message; }
  };
  $("#saveMixedPrograms").onclick = () => {
    if (!["member","guest"].includes(accountAccess)) { showAccount(); return; }
    if (project.id !== projectId) return;
    try {
      const {programUnits,tasks} = JSON.parse($("#mixedProgramJson").value);
      if (!Array.isArray(programUnits) || !Array.isArray(tasks)) throw new Error("Provide programUnits and tasks arrays.");
      const candidate = structuredClone(project);
      delete candidate.programUnits;
      delete candidate.tasks;
      if (programUnits.length) candidate.programUnits = programUnits;
      if (tasks.length) candidate.tasks = tasks;
      const checked = normalizeImportedProject(candidate);
      const errors = validateMixedProgramUnits(checked);
      if (errors.length) throw new Error(errors.map(issue => issue.message).join(" "));
      resetProjectSimulation();
      pushHistory();
      project = checked;
      persist();
      $("#modal").close();
      render();
    } catch (error) { $("#mixedProgramErrors").textContent = error.message; }
  };
}
function showCyclicTasks(draft) {
  const projectId = project.id, source = project.stSource || "", units = project.programUnits, view = cyclicTaskEditor(project,language,draft);
  modal(view.copy.title,view.html);
  const allowed = () => {
    if (!["member","guest"].includes(accountAccess)) { showAccount(); return false; }
    if (project.id !== projectId || (project.stSource || "") !== source || project.programUnits !== units) { toast(view.copy.stale); return false; }
    return true;
  };
  $("#openTaskPrograms").onclick = () => project.programUnits?.length ? showMixedPrograms() : showStructuredTextFunctions("programs");
  $("#defaultCyclicTasks").onclick = () => { if (!allowed()) return; pushHistory(); delete project.tasks; persist(); $("#modal").close(); };
  const form = $("#cyclicTaskForm");
  if (!form) return;
  form.onsubmit = (event) => {
    event.preventDefault(); if (!allowed()) return;
    const tasks = readCyclicTaskRows(form), errors = validateCyclicTasks(tasks,view.programNames);
    if (errors.length) { $("#cyclicTaskErrors").textContent = errors.join(" "); return; }
    pushHistory(); project.tasks = tasks; persist(); $("#modal").close();
  };
  $("#addCyclicTask").onclick = () => { const tasks = readCyclicTaskRows(form); if (tasks.length >= 16) return; let number = tasks.length + 1; while (tasks.some(task=>task.name.toLowerCase() === `task${number}`)) number++; showCyclicTasks([...tasks,{name:`Task${number}`,cycleMs:getTaskCycleMs(project),priority:0,enabled:true,programs:[]}]); };
  form.querySelectorAll("[data-remove-cyclic-task]").forEach(button => { button.onclick = () => showCyclicTasks(readCyclicTaskRows(form).filter((task,index)=>index!==Number(button.dataset.removeCyclicTask))); });
}
function showStructuredTextFunctions(kind = "functions") {
  const view = (kind === "programs" ? structuredTextProgramLibrary : kind === "functionBlocks" ? structuredTextBlockLibrary : structuredTextFunctionLibrary)(project,language);
  modal(view.title,view.html);
  const openSource = (line = 1) => {
    if (!["member","guest"].includes(accountAccess)) { showAccount(); return; }
    $("#modal").close();
    if (project.editorType !== "ST") setEditorMode("ST");
    workspaceView = "logic"; applyWorkspaceView();
    const editor = $("#stSource"), offset = structuredTextLineOffset(project.stSource || "",line);
    editor.focus(); editor.setSelectionRange(offset,offset);
  };
  $("#openFunctionSource").onclick = () => openSource();
  $("#modalContent").querySelectorAll("[data-st-function-line]").forEach(button => { button.onclick = () => openSource(Number(button.dataset.stFunctionLine)); });
}
function action(name) {
  if (name === "mixed-programs") { showMixedPrograms(); return; }
  if (name === "st-function-blocks") { showStructuredTextFunctions("functionBlocks"); return; }
  if (name === "cyclic-tasks") { showCyclicTasks(); return; }
  if (name === "st-programs") { showStructuredTextFunctions("programs"); return; }
  if (name === "st-functions") { showStructuredTextFunctions(); return; }
  if (name === "adigun-ai") { showAdigunAI(); return; }
  if (name === "resources") { showResources(); return; }
  if (name === "protocol-simulator") { showProtocolSimulator(); return; }
  if (name === "export-plcopen") { exportPlcopenProject(); return; }
  if (name === "io") { showIo(); return; }
  if (name === "faults") { showFaults(); return; }
  if (name === "operations") { showOperations(); return; }
  if (name === "standards") { showStandardsChecker(); return; }
  if (name === "scenario") { showScenarioRunner(); return; }
  if (name === "watch") { showWatch(); return; }
  if (name === "print") { window.print(); return; }
  if (name === "panel-layout") { showPanelLayout(); return; }
  if (name === "fullscreen") { document.fullscreenElement ? document.exitFullscreen() : $(".editor-area").requestFullscreen?.(); return; }
  if (name === "hardware-inventory") { showHardwareInventory(); return; }
  if (name === "device-configuration") { showDeviceConfiguration(); return; }
  if (name === "language") { $("#languageButton").click(); return; }
  if (name === "account") { showAccount(); return; }
  if (name.startsWith("mode-")) { const mode = name.slice(5); $("#editorMode").value = mode; setEditorMode(mode); return; }
  if (name === "settings") { showSettings(); return; }
  if (name === "record") { toggleTraceRecording(); return; }
  if (name === "replay") { replayTrace(); return; }
  if (name === "trace") { showTrace(); return; }
  if (name === "events") { showEvents(); return; }
  if (name === "copy") { copyRung(); return; }
  if (name === "cut") { copyRung(true); return; }
  if (name === "paste") { pasteRung(); return; }
  if (name === "find" || name === "replace") { showFindReplace(); return; }
  if (name === "add-fbd-block") { addFbdBlock(); return; }
  if (name === "add-sfc-step") { addSfcStep(); return; }
  if (name === "add-sfc-transition") { addSfcTransition(); return; }
  if (name === "compile-st") { compileST(true); return; }
  if (name === "save") { void saveProject(); return; }
  if (name === "save-local") { exportProject(); return; }
  if (name === "open-local") { importProject(); return; }
  if (name === "save-as"){if(accountAccess!=="member"){showAccount();return;}void manualProjectSave(serializeProject(),"",true);return;}
  if (name === "new") { void (async () => { if (!(await confirmProjectChange())) return; project = emptyProject(); project.lastOpenedAt = Date.now(); stopSimulation(); await persist(false, true, { markDirty:false, markSaved:true }); render(); })(); } else if (name === "examples") showExamples(); else if (name === "import") importProject(); else if (name === "export") exportProject(); else if (name === "add-rung") addRung(); else if (name === "add-contact") { if (selection?.rung != null) rungAction("add", selection.rung); else addRung(); } else if (name === "undo") undo(); else if (name === "redo") redo(); else if (name === "run") runSimulation(); else if (name === "pause") { if (runTimer) { clearInterval(runTimer); runTimer = null; logEvent("pause", "Simulation paused"); addNarratorEntry("Simulation paused; outputs retain their current simulated state."); window.adigunPaused = true; updateSimulationHud(); updateStatus(); } } else if (name === "step") { if (runTimer) return; addNarratorEntry("Single PLC scan requested."); doScan(); } else if (name === "stop") { stopSimulation(); toast(t("resetDone")); } else if (name === "sound") { soundEnabled = !soundEnabled; const button = $("#soundToggle"); button.setAttribute("aria-pressed", String(soundEnabled)); button.textContent = soundEnabled ? "♫ Sound on" : "♫ Sound off"; if (soundEnabled) { playSimulationTone("click"); button.title = "Turn simulation sounds off"; } else button.title = "Turn simulation sounds on"; updateMotorHum(); } else if (name === "zoom-in") setZoom(zoom + 10); else if (name === "zoom-out") setZoom(zoom - 10); else if (name === "grid") { grid = !grid; $("#canvasWrap").classList.toggle("no-grid", !grid); $("#gridToggle").classList.toggle("active", grid); } else if (name === "projects") showProjects(); else if (name === "tags") showTags(); else if (name === "help") showHelp();
}
function applyLocale() {
  window.dispatchEvent(new Event("adigun-native-view-preferences"));
  $(".editor-tabs .tab-add").setAttribute("aria-label", t("addRung"));
  $("#issuesTab").textContent = ({ en:"ISSUES", de:"PROBLEME", yo:"ÌṢÒRO", pcm:"ISSUES" })[language];
  for (const button of document.querySelectorAll("[data-app-menu]")) button.textContent = applicationMenuLabels[language]?.[button.dataset.appMenu] || applicationMenuLabels.en[button.dataset.appMenu];
  const panelTitle = ({ en:"Panel layout", de:"Panelanordnung", yo:"Ìṣètò pánẹ́lì", pcm:"Panel layout" })[language]; $("#panelLayoutButton").title = panelTitle; $("#panelLayoutButton").setAttribute("aria-label", panelTitle);
  const drawerCloseLabels = { left:{en:"Close project panel",de:"Projektbereich schließen",yo:"Pa pánẹ́lì iṣẹ́",pcm:"Close project panel"}, right:{en:"Close inspector panel",de:"Inspektorbereich schließen",yo:"Pa pánẹ́lì olùṣàyẹ̀wò",pcm:"Close inspector panel"} };
  for (const button of document.querySelectorAll("[data-mobile-drawer-close]")) { const label = drawerCloseLabels[button.dataset.mobileDrawerClose]?.[language] || drawerCloseLabels[button.dataset.mobileDrawerClose]?.en; if (label) { button.setAttribute("aria-label", label); button.title = label; } }
  $("#operationsButton").textContent = operationsCopy[language].button; $("#operationsButton").title = operationsCopy[language].title;
  const electricalTabLabel = ({en:"Components / Schematic",de:"Komponenten / Schaltplan",yo:"Àwọn component / àwòrán itanna",pcm:"Components / Schematic"})[language]; $("#electricalTabLabel").textContent = electricalTabLabel; $("#electricalTab").setAttribute("aria-label",electricalTabLabel);
  const commandSearchLabel = ({en:"Search all commands",de:"Befehle suchen",yo:"Wá gbogbo àṣẹ",pcm:"Find all commands"})[language]; $("#paletteButtonLabel").textContent = commandSearchLabel; $("#paletteButton").setAttribute("aria-label",commandSearchLabel); $("#paletteButton").title = commandSearchLabel;
  const quickCommandLabels = { en:{undo:"Undo",redo:"Redo"}, de:{undo:"Rückgängig",redo:"Wiederholen"}, yo:{undo:"Yí padà",redo:"Tún ṣe"}, pcm:{undo:"Undo",redo:"Redo"} }[language];
  for (const [name, icon] of [["undo","↶"],["redo","↷"]]) {
    const button = document.querySelector(`#globalQuickCommands [data-action="${name}"]`) || document.querySelector(`.toolbar [data-action="${name}"]`);
    if (!button) continue;
    button.innerHTML = `${icon} <span>${quickCommandLabels[name]}</span>`;
    button.setAttribute("aria-label", quickCommandLabels[name]);
    button.title = `${quickCommandLabels[name]} (Ctrl+${name === "undo" ? "Z" : "Y"})`;
  }
  const projectViewLabels = {en:{electrical:"Electrical schematic",hmi:"HMI screens"},de:{electrical:"Elektrischer Schaltplan",hmi:"HMI-Bildschirme"},yo:{electrical:"Àwòrán itanna",hmi:"Àwọn ojú ìfihàn HMI"},pcm:{electrical:"Electrical schematic",hmi:"HMI screens"}}[language]; $("#electricalTreeLabel").textContent=projectViewLabels.electrical; $("#hmiTreeLabel").textContent=projectViewLabels.hmi;
  const chrome = {
    en: { editorReady:"EDITOR READY", plcPrefix:"PLC:", gridStatus:"Grid: 20 px", educationalFooter:"Educational simulation · no hardware connected", project:"PROJECT EXPLORER", inputs:"SIMULATED INPUTS", outputs:"OUTPUTS", properties:"PROPERTIES", watch:"WATCH", status:"Project saved on this device", offline:"Offline ready", program:"Program Main [LD]", tags:"Tags & I/O", library:"Example library", education:"Educational simulation only", hardware:"No hardware connected", routine:"Main routine", snap:"Snap", minimap:"Minimap", commands:"commands", scanTime:"Scan:", cycle:"Cycle", new:t("new"), examples:t("examples"), save:t("save"), saveAs:t("saveAs"), import:t("import"), export:t("export"), run:t("run"), pause:t("pause"), step:t("step"), stop:t("reset"), contact:t("addContact"), rung:t("addRung") },
    de: { editorReady:"EDITOR BEREIT", plcPrefix:"SPS:", gridStatus:"Raster: 20 px", educationalFooter:"Lernsimulation · keine Hardware verbunden", project:"PROJEKT-EXPLORER", inputs:"SIMULIERTE EINGÄNGE", outputs:"AUSGÄNGE", properties:"EIGENSCHAFTEN", watch:"BEOBACHTEN", status:"Projekt auf diesem Gerät gespeichert", offline:"Offline bereit", program:"Programm Main [LD]", tags:"Tags & E/A", library:"Beispiele", education:"Nur Lernsimulation", hardware:"Keine Hardware verbunden", routine:"Hauptroutine", snap:"Rasterfang", minimap:"Übersicht", commands:"Befehle", scanTime:"Scan:", cycle:"Zyklus", new:t("new"), examples:t("examples"), save:t("save"), saveAs:t("saveAs"), import:t("import"), export:t("export"), run:t("run"), pause:t("pause"), step:t("step"), stop:t("reset"), contact:t("addContact"), rung:t("addRung") },
    yo: { editorReady:"Ṣetan fún àtúnṣe", plcPrefix:"PLC:", gridStatus:"Grid: 20 px", educationalFooter:"Àfarawé ẹ̀kọ́ · kò sí hardware tó sopọ̀", project:"OLÙṢÀWÁRÍ IṢẸ́", inputs:"ÀWỌN ÌWỌLÉ ÌṢÀFARAWÉ", outputs:"ÀWỌN ÌJÁDE", properties:"ÀWỌN ÀBÙDÁ", watch:"ṢÀKÍYÈSÍ", status:"A fipamọ́ iṣẹ́ sí ẹ̀rọ yìí", offline:"Ṣetan láìsí ayélujára", program:"Ètò Main [LD]", tags:"Tags àti I/O", library:"Àwọn àpẹẹrẹ", education:"Fún ẹ̀kọ́ nìkan", hardware:"Kò sí ẹ̀rọ PLC tó sopọ̀", routine:"Ètò pàtàkì", snap:"Mú mọ́ grid", minimap:"Àwòrán kékeré", commands:"àṣẹ", scanTime:"Scan:", cycle:"Yípo", new:t("new"), examples:t("examples"), save:t("save"), saveAs:t("saveAs"), import:t("import"), export:t("export"), run:t("run"), pause:t("pause"), step:t("step"), stop:t("reset"), contact:t("addContact"), rung:t("addRung") },
    pcm: { editorReady:"EDITOR READY", plcPrefix:"PLC:", gridStatus:"Grid: 20 px", educationalFooter:"Educational simulation · no hardware connected", project:"PROJECT EXPLORER", inputs:"INPUT WEY SIMULATION DEY CONTROL", outputs:"OUTPUTS", properties:"PROPERTIES", watch:"WATCH", status:"Project don save for this device", offline:"Ready without internet", program:"Program Main [LD]", tags:"Tags and I/O", library:"Example library", education:"Na learning simulation only", hardware:"No hardware connect", routine:"Main program", snap:"Snap", minimap:"Minimap", commands:"commands", scanTime:"Scan:", cycle:"Cycle", new:t("new"), examples:t("examples"), save:t("save"), saveAs:t("saveAs"), import:t("import"), export:t("export"), run:t("run"), pause:t("pause"), step:t("step"), stop:t("reset"), contact:t("addContact"), rung:t("addRung") },
  }[language];
  document.documentElement.lang = { en:"en", de:"de", yo:"yo", pcm:"pcm" }[language];
  $("#projectHeading").textContent = chrome.project; $("#workspaceBreadcrumb").textContent = ({en:"Main program",de:"Hauptprogramm",yo:"Ètò pàtàkì",pcm:"Main program"})[language]; $("#inputsHeading").textContent = chrome.inputs; $("#outputsHeading").textContent = chrome.outputs; $("#propertiesTab").textContent = chrome.properties; $("#watchTab").textContent = chrome.watch;
  $("#programTreeLabel").textContent = chrome.program; $("#programTabLabel").textContent = chrome.program.replace(" [LD]", ""); $("#tagsTreeLabel").textContent = chrome.tags; $("#exampleTreeLabel").textContent = chrome.library; $("#educationLabel").textContent = chrome.education; $("#noHardwareLabel").textContent = chrome.hardware; $("#programCrumb").textContent = t("program"); $("#subbarTitle").textContent = chrome.routine; $("#ladderBadge").textContent = language === "de" ? "KOP" : "LADDER"; $("#snapLabelText").textContent = chrome.snap; $("#snapToggle").checked = preferences.snap; $("#minimapButton").textContent = chrome.minimap; $("#commandHint").textContent = chrome.commands; $("#offlineLabel").textContent = chrome.offline; $("#scanTimeLabel").textContent = chrome.scanTime; $("#cycleLabel").textContent = chrome.cycle; $("#editorReadyStatus").textContent=chrome.editorReady; $("#plcPrefix").textContent=chrome.plcPrefix; $("#gridSizeStatus").textContent=chrome.gridStatus; $("#educationalStatus").textContent=chrome.educationalFooter;
  for (const [actionName, label] of Object.entries({ new:chrome.new, examples:chrome.examples, save:chrome.save, "save-as":chrome.saveAs, import:chrome.import, export:chrome.export, run:chrome.run, pause:chrome.pause, step:chrome.step, stop:chrome.stop, "add-contact":chrome.contact, "add-rung":chrome.rung })) { const span = document.querySelector(`[data-action="${actionName}"] span`); if (span) span.textContent = label; } updateGlobalRunLabel();
  $("#scenarioButton").textContent = ({ en:"▹ Scenario", de:"▹ Szenario", yo:"▹ Ìtẹ̀lé", pcm:"▹ Scenario" })[language];
  const trendExportLabel = ({ en:"Export trend CSV", de:"Trend-CSV exportieren", yo:"Gba trend CSV jáde", pcm:"Export trend CSV" })[language]; $("#exportTrendHistoryButton").setAttribute("aria-label", trendExportLabel); $("#exportTrendHistoryButton").title = trendExportLabel;
  $("#saveState").textContent = t("saved"); $("#languageStatus").textContent = t("lang"); applyBrand();
}
function currentBrandTheme() { return resolveTheme(preferences.theme, window.matchMedia?.("(prefers-color-scheme: light)").matches || false); }
function renderCorporateFooter() {
  const nav = $("#corporateFooterLinks");
  if (nav) {
    nav.replaceChildren();
    nav.setAttribute("aria-label", t("footerLinks"));
    for (const item of brand.company.links) {
      const link = document.createElement("a");
      link.href = item.url; link.target = "_blank"; link.rel = "noopener noreferrer";
      link.dataset.brandLink = item.key; link.textContent = t(item.labelKey);
      link.setAttribute("aria-label", t(item.labelKey));
      nav.append(link);
    }
  }
  const help = $("#footerHelpLink"); if (help) help.textContent = t("footerHelp");
  const year = $("#footerYear"); if (year) year.textContent = `© ${new Date().getFullYear()} ${brand.company.name}`;
}
function applyBrand() { renderCorporateFooter(); const theme = currentBrandTheme(), presentation = brandPresentation(language, theme); document.body.dataset.theme = theme; document.documentElement.style.colorScheme = theme; document.querySelector('meta[name="theme-color"]').content = theme === "light" ? brand.colors.ivory : brand.colors.navy; document.querySelector('meta[name="description"]').content = presentation.description; $("#appManifest").href = presentation.manifest; document.documentElement.style.setProperty("--green", theme === "light" ? "#0B7483" : brand.colors.elektroniker); document.documentElement.style.setProperty("--green2", theme === "light" ? "#DFF6F9" : "#103640"); document.documentElement.style.setProperty("--bg", theme === "light" ? brand.colors.ivory : brand.colors.navy); document.documentElement.style.setProperty("--amber", brand.colors.gold); document.documentElement.style.setProperty("--blue", brand.colors.royalBlue); document.title = `${presentation.productName} — ${presentation.divisionName} — ${presentation.companyName}`; $("#versionProductName").textContent = presentation.productName; $("#headerProductName").textContent = presentation.productName; $("#headerDivisionLabel").textContent = presentation.workspaceLabel; $("#footerBrandAttribution").textContent = presentation.attribution; $("#printProductName").textContent = presentation.productName; $("#printDivisionLabel").textContent = presentation.divisionLabel; $("#printBrandAttributionText").textContent = presentation.attribution; for (const id of ["headerCorporateLogo", "footerCorporateLogo", "printCorporateLogo"]) { const image = $("#"+id); if (image) { image.src = presentation.companyLogo; image.alt = `${presentation.companyName} official corporate logo`; } } }
window.matchMedia?.("(prefers-color-scheme: light)").addEventListener?.("change", applyBrand);
let fbdWireStart = null;
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && cancelFbdKeyboardWire()) event.preventDefault(); });
const fbdSelection = new Set();
let fbdDrag = null, fbdSuppressClick = false;
const fbdCanvas = $("#fbdBlocks");
fbdCanvas.addEventListener("pointerdown", (event) => {
  const handle = event.target.closest("[data-fbd-drag-handle]"); if (!handle || event.button !== 0) return;
  event.preventDefault(); const id = handle.dataset.fbdDragHandle;
  if (event.shiftKey) { if (fbdSelection.has(id)) fbdSelection.delete(id); else fbdSelection.add(id); }
  else if (!fbdSelection.has(id)) { fbdSelection.clear(); fbdSelection.add(id); }
  fbdCanvas.querySelectorAll("[data-fbd-drag-handle]").forEach((item) => { item.setAttribute("aria-pressed", String(fbdSelection.has(item.dataset.fbdDragHandle))); item.closest(".fbd-block").classList.toggle("selected", fbdSelection.has(item.dataset.fbdDragHandle)); });
  if (!fbdSelection.has(id)) { fbdSuppressClick = true; setTimeout(() => { fbdSuppressClick = false; }, 0); return; }
  const blocks = project.fbdBlocks || [], origins = Object.fromEntries(blocks.map((block,index) => [block.id, fbdBlockPosition(block,index)]));
  fbdDrag = { pointerId:event.pointerId, id, startX:event.clientX, startY:event.clientY, moved:false, ids:[...fbdSelection], origins };
});
document.addEventListener("pointermove", (event) => {
  if (!fbdDrag || event.pointerId !== fbdDrag.pointerId) return;
  const dx = event.clientX - fbdDrag.startX, dy = event.clientY - fbdDrag.startY;
  if (!fbdDrag.moved && Math.hypot(dx,dy) < 3) return;
  if (!fbdDrag.moved) pushHistory(); fbdDrag.moved = true; fbdSuppressClick = true;
  project.fbdBlocks = moveFbdBlocks(project.fbdBlocks || [], fbdDrag.ids, fbdDrag.origins, dx / (zoom / 100), dy / (zoom / 100), preferences.snap);
  for (const [index, block] of project.fbdBlocks.entries()) { const node = fbdCanvas.querySelector(`[data-fbd-node="${index}"]`), position = fbdBlockPosition(block,index); if (node) { node.style.left = `${position.x}px`; node.style.top = `${position.y}px`; } }
  fbdCanvas.style.height = `${Math.max(180, ...project.fbdBlocks.map((block,index) => fbdBlockPosition(block,index).y + 230))}px`;
  drawFbdConnections(fbdCanvas, project.fbdBlocks);
});
document.addEventListener("pointerup", (event) => {
  if (!fbdDrag || event.pointerId !== fbdDrag.pointerId) return;
  if (fbdDrag.moved) persist(); fbdSuppressClick = true; setTimeout(() => { fbdSuppressClick = false; }, 0); fbdDrag = null;
});
fbdCanvas.addEventListener("pointerdown", (event) => { const port = event.target.closest("[data-fbd-output-handle]"); if (!port || event.button !== 0) return; event.preventDefault(); fbdWireStart = { index:Number(port.dataset.fbdOutputHandle), kind:port.dataset.fbdOutputKind }; fbdCanvas.classList.add("wiring"); });
document.addEventListener("pointermove", (event) => { if (!fbdWireStart) return; const svg = fbdCanvas.querySelector(".fbd-wires"), source = fbdCanvas.querySelector(`[data-fbd-output-handle="${fbdWireStart.index}"][data-fbd-output-kind="${fbdWireStart.kind}"]`); if (!svg || !source) return; const box = fbdCanvas.getBoundingClientRect(), from = source.getBoundingClientRect(), x1 = from.left - box.left + from.width / 2, y1 = from.top - box.top + from.height / 2, x2 = event.clientX - box.left, y2 = event.clientY - box.top, bend = Math.max(24, Math.abs(x2 - x1) / 2); svg.querySelector(".fbd-wire-preview")?.remove(); svg.insertAdjacentHTML("beforeend", `<path class="fbd-wire-preview" d="M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}"/>`); });
document.addEventListener("pointerup", (event) => { if (!fbdWireStart) return; const start = fbdWireStart; fbdWireStart = null; fbdCanvas.classList.remove("wiring"); const target = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-fbd-input-handle]"); fbdCanvas.querySelector(".fbd-wire-preview")?.remove(); if (!target) return; const targetIndex = Number(target.dataset.fbdInputHandle), inputIndex = Number(target.dataset.fbdInputIndex), result = connectFbdPorts(project.fbdBlocks || [], start.index, targetIndex, inputIndex, start.kind === "cv"); if (!result.ok) { const copy = fbdAccessibilityCopy[language] || fbdAccessibilityCopy.en; announceFbdWire(result.code === "cycle" ? copy.cycleError : copy.typeError); return; } pushHistory(); project.fbdBlocks = result.blocks; render(); persist(); });
document.querySelectorAll("[data-action]").forEach((button) => button.addEventListener("click", () => action(button.dataset.action)));
$("#editorMode").addEventListener("change", (event) => setEditorMode(event.target.value));
$("#snapToggle").addEventListener("change", () => { preferences.snap = $("#snapToggle").checked; if (preferences.snap) { pushHistory(); for (const widget of project.hmi?.widgets || []) { widget.offsetX = 0; widget.offsetY = 0; } } localStorage.setItem("adigun-preferences", JSON.stringify(preferences)); renderHmi(); persist(); });
let stEditRecorded = false, stSaveTimer, stCompileTimer;
$("#stSource").addEventListener("focus", () => { if (!stEditRecorded) { pushHistory(); stEditRecorded = true; } });
$("#stSource").addEventListener("input", () => { project.stSource = $("#stSource").value; compiledST = null; compiledSTSignature = ""; $("#compileState").textContent = "Compiling…"; clearTimeout(stSaveTimer); clearTimeout(stCompileTimer); stSaveTimer = setTimeout(() => persist(), 350); stCompileTimer = setTimeout(() => compileST(false), 350); });
$("#stSource").addEventListener("blur", () => { stEditRecorded = false; });
$("#projectMenu").addEventListener("click", () => showProjects()); $("#paletteButton").addEventListener("click", showPalette); $("#helpButton").addEventListener("click", showHelp); $("#footerHelpLink").addEventListener("click", showHelp); $("#zoomFit").addEventListener("click", fitZoom); $("#minimapButton").addEventListener("click", () => $("#minimap").classList.toggle("hidden")); $("#fullscreenButton").addEventListener("click", () => document.fullscreenElement ? document.exitFullscreen() : $(".editor-area").requestFullscreen?.()); $("#languageButton").addEventListener("click", () => { language = supportedLocales[(supportedLocales.indexOf(language) + 1) % supportedLocales.length]; localStorage.setItem("adigun-language", language); $("#languageButton").textContent = language.toUpperCase(); applyLocale(); toast(t("languageChanged")); render(); });
document.addEventListener("keydown", (event) => {
  if ($("#studioView").hidden) return;
  const key = event.key.toLowerCase(), modifier = event.ctrlKey || event.metaKey, active = document.activeElement;
  if (event.key === "Escape" && $("#modal").open) { $("#modal").close(); return; }
  if (event.key === "Escape" && !$("#contextMenu").hidden) { hideContextMenu(); return; }
  if (leaveMobileDrawerAtTabBoundary(event)) return;
  if (event.key === "Escape" && !event.defaultPrevented && matchMedia(mobileDrawerBreakpoint).matches && setMobileDrawer(null)) {
    event.preventDefault();
    return;
  }
  if (["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName) || active.isContentEditable) return;
  if (modifier && key === "k") { event.preventDefault(); showPalette(); }
  else if (modifier && key === "f") { event.preventDefault(); showFindReplace(); }
  else if (modifier && key === "c") { event.preventDefault(); if (project.editorType === "FBD") copyFbdSelection(); else copyRung(); }
  else if (modifier && key === "x") { event.preventDefault(); if (project.editorType === "FBD") copyFbdSelection(true); else copyRung(true); }
  else if (modifier && key === "v") { event.preventDefault(); if (project.editorType === "FBD") pasteFbdSelection(); else pasteRung(); }
  else if (modifier && key === "z") { event.preventDefault(); undo(); }
  else if (modifier && key === "y") { event.preventDefault(); redo(); }
  else if (key === "delete" && project.editorType === "FBD" && fbdSelection.size) { event.preventDefault(); deleteFbdSelection(); }
  else if (key === "delete" && selection?.kind === "contact") { event.preventDefault(); if (selectedContacts.size > 1) deleteSelectedContacts(); else $("#removeContact")?.click(); }
});
document.addEventListener("click", (event) => {
  if (accountAccess !== "guest-expired" || event.target.closest?.("dialog,#guestExpiryNotice,#accountButton,#languageButton,#helpButton,#footerHelpLink,[data-app-menu='help'],#contextMenu.help-guide-menu")) return;
  if (!event.target.closest?.("#projectMenu,.toolbar,.app-menus,.workspace,#globalQuickCommands,#contextMenu")) return;
  event.preventDefault(); event.stopImmediatePropagation(); showAccount();
}, true);
document.addEventListener("visibilitychange", async () => {
  if (document.visibilityState !== "visible" || accountAccess !== "guest" || !accountUser?.id) return;
  const revision=identityRevision,user=accountUser,current=()=>revision===identityRevision&&accountAccess==="guest"&&accountUser?.id===user.id&&document.visibilityState==="visible";
  try{const guestSession=await accountService.ensureGuestSession(user);if(current())setAccountAccess(guestSession.remainingMs>0?"guest":"guest-expired",guestSession);}
  catch{if(current()&&guestDeadline&&performance.now()>=guestDeadline)setAccountAccess("guest-expired");}
});
document.addEventListener("pointerdown", (event) => { const menu = $("#contextMenu"); if (!menu.hidden && !menu.contains(event.target)) hideContextMenu(); });
async function init() {
  document.documentElement.dataset.supabaseStatus = supabaseStatus.ready && supabaseClient ? "ready" : supabaseStatus.reason;
  setAccountAccess("checking");
  try { await store.all(); } catch {}
  project = defaultProject(); project.name = "Untitled project"; project.tags = []; project.io = { inputs:[], outputs:[] }; project.initialState = {}; project.rungs = []; project.lastOpenedAt = Date.now();
  $("#languageButton").textContent = language.toUpperCase(); applyLocale();
  await initializeAccountAccess();
  if (["guest", "guest-expired"].includes(accountAccess)) restoreGuestDraft();
  sim.values = { ...(project.initialState || {}) }; render();
  if (accountAccess === "guest") await persist(false, true, { markDirty:false, markSaved:true });
  setUnsavedChanges(false);
}
$("#accountButton").addEventListener("click", showAccount);
$("#guestExpirySignIn").addEventListener("click", () => { showAccount(); $("#accountEmail")?.focus(); });
$("#guestExpiryRegister").addEventListener("click", () => { showAccount(); $("#accountEmail")?.focus(); });
$("#sfcInitialStep").addEventListener("change", (event) => {
  const id = event.currentTarget.value, chart = project.sfc;
  if (!chart?.steps?.some((step) => step.id === id) || chart.initialStep === id) return;
  pushHistory();
  chart.initialStep = id;
  persist();
  render();
});
applyPreferences(); $("#settingsButton").addEventListener("click", showSettings); document.querySelectorAll("[data-app-menu]").forEach((button) => button.addEventListener("click", showApplicationMenu)); $("#logicTab").addEventListener("click", () => { workspaceView = "logic"; localStorage.setItem("adigun-workspace-view", workspaceView); render(); }); $("#electricalTab").addEventListener("click", () => { workspaceView = "electrical"; localStorage.setItem("adigun-workspace-view", workspaceView); render(); }); $("#hmiTab").addEventListener("click", () => { workspaceView = "hmi"; localStorage.setItem("adigun-workspace-view", workspaceView); render(); }); document.querySelectorAll("[data-project-view]").forEach((button)=>button.addEventListener("click",()=>{workspaceView=button.dataset.projectView;localStorage.setItem("adigun-workspace-view",workspaceView);render();})); $("#processesButton").addEventListener("click", showProcessManager); $("#addAlarmButton").addEventListener("click", showAlarmSetup); $("#manageAlarmsButton").addEventListener("click", showAlarmManager); $("#recipesButton").addEventListener("click", showRecipes); $("#alarmHistoryButton").addEventListener("click", showAlarmHistory); $("#exportTrendHistoryButton").addEventListener("click", exportTrendHistory);
function setupAdigunBotWindow() {
  const identity = accountUser?.id || "guest", config = globalThis.ADIGUN_RUNTIME_CONFIG?.ai || {};
  const key = "adigunsps.bot-window.v1:" + identity;
  adigunBotWindow = createFloatingWindow({ panel:$("#adigunBotWindow"), trigger:$("#adigunAiButton"), storageKey:key, topBoundary:() => Math.max($(".topbar").getBoundingClientRect().bottom, $(".app-menus").getBoundingClientRect().bottom), onOpen:showAdigunAI, onClose:() => { if (adigunAiRequest) { adigunAiRequest.closed = true; adigunAiRequest.controller.abort(); } } });
  const copy={en:["Hosted AI available","Offline helper"],de:["Gehostete KI verfügbar","Offline-Hilfe"],yo:["Hosted AI wà nílẹ̀","Olùrànlọ́wọ́ offline"],pcm:["Hosted AI dey available","Offline helper"]}[language]||["Hosted AI available","Offline helper"];
  $("#adigunBotStatus").textContent=config.enabled&&config.workerUrl?copy[0]:copy[1];
  const labels={en:["Minimize Bot window","Maximize Bot window","Restore Bot window","Close Bot window","Resize Bot window"],de:["Bot-Fenster minimieren","Bot-Fenster maximieren","Bot-Fenster wiederherstellen","Bot-Fenster schließen","Bot-Fenstergröße ändern"],yo:["Dín fèrèsé Bot kù","Mú fèrèsé Bot tóbi","Dá fèrèsé Bot padà","Pa fèrèsé Bot dé","Yí ìwọ̀n fèrèsé Bot"],pcm:["Minimize Bot window","Maximize Bot window","Restore Bot window","Close Bot window","Resize Bot window"]}[language]||["Minimize Bot window","Maximize Bot window","Restore Bot window","Close Bot window","Resize Bot window"];
  $("#adigunBotWindow").querySelectorAll("[data-window-action]").forEach((button,index)=>{button.setAttribute("aria-label",labels[index]);button.title=labels[index];});
  $("#adigunBotWindow").querySelector("[data-window-resize]").setAttribute("aria-label",labels[4]);
  if(adigunBotWindow.isOpen())showAdigunAI();
}
function updateGlobalRunLabel() {
  const run = document.querySelector('#globalQuickCommands [data-action="run"], .toolbar [data-action="run"]');
  if (!run) return;
  const label = run.closest("#globalQuickCommands")
    ? ({en:"Run simulation", de:"Simulation starten", yo:"Bẹ̀rẹ̀ àfarawé", pcm:"Run simulation"})[language] || "Run simulation"
    : t("run");
  const text = run.querySelector("span");
  if (text) text.textContent = label;
  run.setAttribute("aria-label", label);
  run.title = label;
}
function setupResponsiveGlobalCommandDocks() {
  // Move already-bound real buttons, never clone or duplicate global commands.
  const actions=["undo","redo","save","run"].map((key)=>document.querySelector(`.toolbar [data-action="${key}"]`)).filter(Boolean);
  const palette=$("#paletteButton"),offline=$(".offline-label");
  const moved=[...actions,palette].map((button)=>({button,parent:button.parentNode,next:button.nextSibling}));
  const desktop=matchMedia("(min-width: 1501px)");
  const position=()=>{
    if(desktop.matches) { const header=$("#globalQuickCommands"); for(const button of actions) header.append(button); header.insertBefore(offline,header.firstChild); $("#menuCommandDock").append(palette); }
    else { for(const {button,parent,next} of [...moved].reverse()) { if(next?.parentNode===parent) parent.insertBefore(button,next); else parent.append(button); } const host=workspaceView==="electrical"?$(".statusbar-main"):$(".editor-footer"); if(offline&&host&&offline.parentElement!==host)host.append(offline); }
  };
  position(); desktop.addEventListener?.("change", () => { position(); updateGlobalRunLabel(); });
}
function setupContextualEditorToolbox() {
  const host = $("#editorToolboxDock");
  const groups = [
    {mode:"LD",title:"Ladder tools",selectors:['.toolbar [data-action="add-contact"]','.toolbar [data-action="add-rung"]']},
    {mode:"FBD",title:"Function block tools",selectors:['#fbdPane [data-action="add-fbd-block"]']},
    {mode:"ST",title:"Structured Text tools",selectors:['#stPane [data-action="compile-st"]']},
    {mode:"SFC",title:"Sequence chart tools",selectors:['#sfcPane [data-action="add-sfc-step"]','#sfcPane [data-action="add-sfc-transition"]']},
    {mode:"HMI",title:"HMI widgets",selectors:['#hmiPane [data-hmi-add="switch"]','#hmiPane [data-hmi-add="lamp"]','#hmiPane [data-hmi-add="value"]','#hmiPane [data-hmi-add="trend"]']}
  ];
  for (const group of groups) {
    const section = document.createElement("section"), heading = document.createElement("h3"), controls = document.createElement("div");
    section.className = "editor-context-group"; section.dataset.editorToolboxMode = group.mode; section.hidden = true;
    heading.textContent = group.title; controls.className = "editor-context-controls"; section.append(heading,controls);
    for (const selector of group.selectors) { const button = document.querySelector(selector); if (button) controls.append(button); }
    if (controls.childElementCount) host.append(section);
  }
}
setupContextualEditorToolbox();
setupResponsiveGlobalCommandDocks();
applyPanelLayout(); $("#panelLayoutButton").addEventListener("click", showPanelLayout);

const studioChrome = $(".studio-chrome-menu"), studioView = $("#studioView");
const studioChromeInputs = [...studioChrome.querySelectorAll('input[type="checkbox"]')];
const syncStudioChrome = () => {
  const hidden = studioChromeInputs.filter(input => !input.checked && !["left", "right"].includes(input.value)).map(input => input.value);
  if (studioChromeInputs.every(input => !input.checked)) hidden.push("focus");
  studioView.dataset.hiddenChrome = hidden.join(" ");
};
studioChrome.addEventListener("change", event => {
  const input = event.target;
  if (input.value === "left" || input.value === "right") {
    panelLayout[input.value] = input.checked;
    applyPanelLayout();
    if (mobileDrawerViewport.matches) setMobileDrawer(input.checked ? input.value : null);
  }
  syncStudioChrome();
});
studioChrome.addEventListener("click", event => {
  const button = event.target.closest("[data-chrome-all]");
  if (!button) return;
  const visible = button.dataset.chromeAll === "restore";
  for (const input of studioChromeInputs) input.checked = visible;
  panelLayout.left = panelLayout.right = visible;
  applyPanelLayout();
  if (!visible || mobileDrawerViewport.matches) setMobileDrawer(null);
  syncStudioChrome();
  studioChrome.open = false;
});

function selectInspectorTab(tab) {
  const issues = tab === "issues";
  $("#propertiesTab").classList.toggle("active", !issues);
  $("#issuesTab").classList.toggle("active", issues);
  $("#propertiesTab").setAttribute("aria-pressed", String(!issues));
  $("#issuesTab").setAttribute("aria-pressed", String(issues));
  $("#inspectorContent").hidden = issues;
  $("#issuesContent").hidden = !issues;
  if (issues) renderIssuesPanel();
}
$("#propertiesTab").addEventListener("click", () => selectInspectorTab("properties"));
$("#issuesTab").addEventListener("click", () => selectInspectorTab("issues"));
for (const button of document.querySelectorAll("[data-mobile-drawer-close]")) button.addEventListener("click", () => setMobileDrawer(null));
mobileDrawerViewport.addEventListener("change", (event) => {
  if (!event.matches) {
    setMobileDrawer(null);
    applyPanelLayout();
    return;
  }
  const workspace = $(".workspace");
  for (const side of ["left", "right"]) {
    $("#canvas-chrome-" + side).checked = workspace.classList.contains("mobile-" + side + "-open");
  }
});
let studioReady;
window.addEventListener("adigun-view-preferences", ({detail}) => {
  if (!supportedLocales.includes(detail?.language) || !["system","light","dark"].includes(detail?.theme)) return;
  language=detail.language;preferences.theme=detail.theme;
  if (studioReady) { $("#languageButton").textContent=language.toUpperCase();applyLocale();applyPreferences();render(); }
});
let studioEntryHandled = false;
connectStudioRoutes(async (tool) => {
  studioReady ??= init().then(() => { startAdigunCopilotObservers(); setupAdigunBotWindow(); });
  await studioReady;
  if ($("#studioView").hidden || (tool && location.hash !== `#studio/${tool}`)) return;
  const dialog = $("#modal");
  if (!studioEntryHandled) {
    studioEntryHandled = true;
    if (["unconfigured", "account-required"].includes(accountAccess)) showAccount();
    else if (!localStorage.getItem("adigun-safety-seen")) showWelcome();
  }
  if (tool === "logic") $("#logicTab").click();
  if (tool === "electrical") $("#electricalTab").click();
  if (tool === "examples") {
    const browse = () => {
      if (location.hash === "#studio/examples" && ["guest", "member"].includes(accountAccess)) void showExamples();
    };
    if (dialog.open) dialog.addEventListener("close", browse, { once:true });
    else browse();
  }
});
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("./service-worker.js", { updateViaCache:"none" }).catch(() => {});




if(supabaseClient){supabaseClient.auth.onAuthStateChange((event,session)=>{
 if(event==="INITIAL_SESSION")return;
 if(event==="SIGNED_OUT"&&accountAccess==="member"&&accountService.captureVerifiedSession()()){
  const expectedEpoch=accountService.verifiedSession.sessionEpoch;suspendVerifiedWorkspace();setTimeout(()=>void initializeAccountAccess({expectedEpoch}),0);return;
 }
 const known=accountService.verifiedSession,epoch=known?.sessionEpoch??pausedVerifiedEpoch,owner=known?.userId??pausedVerifiedWorkspace?.ownerId??accountUser?.id;
 const same=Boolean(epoch&&owner&&session?.user?.id===owner&&sdkSessionEpoch(session)===epoch);
 if(same&&["SIGNED_IN","TOKEN_REFRESHED"].includes(event)){
  if(accountAccess==="member"&&accountService.captureVerifiedSession()())return;
  if(!nativeAuthTransition)setTimeout(()=>void initializeAccountAccess({expectedEpoch:epoch}),0);
  return;
 }
 if(!nativeAuthTransition){workspaceScope.cancelGuestImportConsent();guestImportConsent=null;if(same)suspendVerifiedWorkspace();else{pausedVerifiedWorkspace=null;pausedVerifiedEpoch=null;resumeVerification=false;}accountService.invalidateAuthority();}
 identityRevision++;accountUser=null;setAccountAccess("checking");
 if(nativeAuthTransition)return;
 setTimeout(()=>{if(event==="SIGNED_OUT")setAccountAccess("account-required");else void initializeAccountAccess({expectedEpoch:same?epoch:null});},0);
});}

const suspendVerifiedWorkspace=()=>{
 if(accountAccess!=="member"&&accountAccess!=="checking")return false;
 resumeVerification=true;
 const session=accountService.verifiedSession;if(accountAccess==="member"&&session&&project)pausedVerifiedWorkspace={ownerId:session.userId,sessionEpoch:session.sessionEpoch,project:structuredClone(serializeProject()),dirty:hasUnsavedChanges,destination:lastSaveDestination};
 pausedVerifiedEpoch=accountService.verifiedSession?.sessionEpoch??pausedVerifiedEpoch;foregroundGeneration++;identityRevision++;accountService.invalidateAuthority();accountUser=null;setAccountAccess("checking");return true;
};
const revalidateWorkspace=async()=>{
 if(accountAccess!=="member"&&!pausedVerifiedEpoch&&!resumeVerification)return;
 if(document.visibilityState==="hidden"){suspendVerifiedWorkspace();return;}
 const expectedEpoch=accountService.verifiedSession?.sessionEpoch??pausedVerifiedEpoch;suspendVerifiedWorkspace();await initializeAccountAccess({expectedEpoch});
};
accountService?.setAuthorityListener((reason,epoch)=>{identityRevision++;foregroundGeneration++;pausedVerifiedEpoch=null;pausedVerifiedWorkspace=null;resumeVerification=false;workspaceScope.cancelGuestImportConsent();guestImportConsent=null;accountUser=null;setAccountAccess("account-required");if(reason==="signed-out"&&epoch)try{accountDenials?.postMessage({epoch})}catch{}});
let accountDenials=null;try{accountDenials=new BroadcastChannel("adigunsps.verified-denials");accountDenials.onmessage=event=>{if(typeof event.data?.epoch==="string")accountService?.acceptSessionDenial(event.data.epoch)}}catch{}
window.addEventListener("storage",event=>{if(event.key===activeSessionKey)accountService?.acceptActiveChange();if(event.key?.startsWith(sessionDenialPrefix)&&["0","3"].includes(event.newValue))accountService?.acceptSessionDenial(event.key.slice(sessionDenialPrefix.length));});
window.addEventListener("pageshow",event=>{if(event.persisted){suspendVerifiedWorkspace();void revalidateWorkspace();}});
window.addEventListener("focus",()=>void revalidateWorkspace());
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")suspendVerifiedWorkspace();else void revalidateWorkspace();});
window.addEventListener("pagehide",()=>{if(project)workspaceScope.checkpoint(JSON.stringify(serializeProject()));suspendVerifiedWorkspace();});
