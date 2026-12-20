import { expect, test as base } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { ADIGUN_SUPABASE_PROJECT_REF } from "../../src/supabase-client.js";
import { connectElectricalTerminals, createElectricalComponent } from "../../src/electrical.js";

const test = base.extend({ startInStudio:[true, { option:true }],memberIdentity:[false,{option:true}] });
const memberTest=test.extend({memberIdentity:[true,{option:true}]});

const viewportCases = [
  { width: 1894, height: 704, minBoardHeight: 300 },
  { width: 1920, height: 1080, minBoardHeight: 400 },
  { width: 1366, height: 768, minBoardHeight: 300 },
  { width: 1024, height: 768, minBoardHeight: 280 },
  { width: 760, height: 900, minBoardHeight: 240 },
  { width: 390, height: 844, minBoardHeight: 200 }
];

async function openSettings(page) {
  await page.locator('[data-app-menu="settings"]').click();
  await page.locator('#contextMenu [role="menuitem"]').first().click();
}

async function cycleLanguage(page) {
  await page.locator('[data-app-menu="settings"]').click();
  await page.locator('#contextMenu [role="menuitem"]').last().click();
}

test.beforeEach(async ({ page, startInStudio,memberIdentity }) => {
  await page.route("**/__live",route=>route.fulfill({contentType:"text/event-stream",body:""})); // Development reloads are outside the product journey under test.
  const user = {
    id: randomUUID(),
    aud: "authenticated",
    role: "authenticated",
    email: "",
    is_anonymous: !memberIdentity,
    app_metadata: { provider: "anonymous", providers: ["anonymous"] },
    user_metadata: {},
    created_at: new Date().toISOString(),
  };
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const session = {
    access_token: "adigunsps-e2e-access-token",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: Math.floor(now / 1000) + 3600,
    refresh_token: "adigunsps-e2e-refresh-token",
    user,
  };
  await page.addInitScript(({ projectRef, cachedSession }) => {
    const key = `sb-${projectRef}-auth-token`;
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(cachedSession));
  }, { projectRef:ADIGUN_SUPABASE_PROJECT_REF, cachedSession:session });
  await page.route(/https:\/\/[^/]+\.supabase\.co\//, async (route) => {
    const request = route.request();
    const requestHeaders = request.headers();
    const headers = {
      "access-control-allow-origin":requestHeaders.origin || "*",
      "access-control-allow-methods":"GET, POST, OPTIONS",
      "access-control-allow-headers":requestHeaders["access-control-request-headers"] || "*"
    };
    if (request.method() === "OPTIONS") return route.fulfill({ status:204, headers });
    const path = new URL(request.url()).pathname;
    if (path === "/auth/v1/signup") return route.fulfill({ json:session, headers });
    if (path === "/auth/v1/user") return route.fulfill({ json:user, headers });
    if(path==="/rest/v1/rpc/adigun_has_verified_product_session")return route.fulfill({json:memberIdentity,headers});
    if(path==="/rest/v1/adigun_profiles")return route.fulfill({json:{user_id:user.id,display_name:"",avatar_path:null},headers});
    if (path === "/rest/v1/rpc/adigun_ensure_guest_session") {
      return route.fulfill({
        headers,
        json: [
          {
            started_at: nowIso,
            expires_at: new Date(now + 4 * 60_000).toISOString(),
            server_now: nowIso,
          },
        ],
      });
    }
    return route.fulfill({
      status: 501,
      headers,
      json: {
        error: "Unexpected Supabase request in browser acceptance test",
        path,
      },
    });
  });
  if (!startInStudio) return;
  await page.goto("/#studio");
  if(memberIdentity){await page.waitForFunction(()=>document.querySelector("#accountButton").dataset.accountState==="member");if(await page.locator("#modal").evaluate(d=>d.open))await page.locator("#modal .modal-close").click();return;}
  const welcomeContinue = page.locator("#welcomeContinue");
  await expect(welcomeContinue).toBeVisible();
  await expect(page.locator("#modal")).toHaveAccessibleName(/AdigunSPs/i);
  await welcomeContinue.click();
  await expect(page.locator("#modal")).toBeHidden();
});

test.describe("Overview and Studio", () => {
  test.use({ startInStudio:false, serviceWorkers:"block" });
  test("landing preferences keep the native scan and company controls on screen at all release sizes", async ({page}) => {
    test.setTimeout(120000); // Twenty locale/viewport combinations retain all assertions on shared CI hosts.
    for (const [width,height] of [[1440,900],[390,844],[320,568],[568,320],[844,390]]) {
      await page.setViewportSize({width,height});await page.goto("/?cinema=0");
      for(const locale of ["en","de","yo","pcm"]){
        await page.locator("#overviewLanguage").selectOption(locale);
        await page.locator("#overviewTheme").selectOption("light");
        for(const expanded of [false,true]){
          if(expanded)await page.locator("#overviewContactToggle").click();
          const layout=await page.evaluate(()=>{const a=document.querySelector('.overview-hero').getBoundingClientRect(),b=document.querySelector('.overview-footer').getBoundingClientRect(),m=document.querySelector('#overviewView>main').getBoundingClientRect();return {top:a.top,bottom:a.bottom,mainTop:m.top,footerTop:b.top,scrollW:document.documentElement.scrollWidth,scrollH:document.documentElement.scrollHeight,w:innerWidth,h:innerHeight};});
          expect(layout.scrollW).toBeLessThanOrEqual(width+1);expect(layout.scrollH).toBeLessThanOrEqual(height+1);expect(layout.top).toBeGreaterThanOrEqual(layout.mainTop-1);expect(layout.bottom).toBeLessThanOrEqual(layout.footerTop+1);
          const scanContentFits = await page.evaluate(() => {
            const main = document.querySelector("#overviewView>main").getBoundingClientRect();
            return ["#overviewStartInput", "#overviewStopInput", "#overviewStepScan", "#overviewScanResult", ".overview-scan-note"].every(selector => {
              const element = document.querySelector(selector), r = element.getBoundingClientRect();
              return r.top >= main.top - 1 && r.bottom <= main.bottom + 1 && (element.tagName !== "BUTTON" || document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest("button") === element);
            });
          });
          expect(scanContentFits).toBe(true);
          if(expanded)await page.locator("#overviewContactToggle").click();
        }
      }
      await page.locator("#overviewLanguage").selectOption("en");
      await page.locator("#overviewStartInput").click();await page.locator("#overviewStepScan").click();await expect(page.locator("#overviewScanResult")).toContainText("Motor ON");await page.locator("#overviewStopInput").click();await page.locator("#overviewStepScan").click();await expect(page.locator("#overviewScanResult")).toContainText("Motor OFF");
      await page.locator("#overviewGuide").click();await expect(page.locator("#overviewReference")).toBeVisible();await page.locator("#overviewReferenceClose").click();await expect(page.locator("#overviewReference")).toBeHidden();
    }
  });
  test("landing preferences persist through native Studio and reload without changing the open project", async ({page}) => {
    await page.goto("/?cinema=0");
    await page.locator("#overviewLanguage").selectOption("de");
    await page.locator("#overviewTheme").selectOption("light");
    await expect(page.locator("#overviewHeading")).toContainText("Logik erstellen");
    await expect(page.locator("body")).toHaveAttribute("data-theme","light");
    await page.locator(".overview-pill").click();
    await page.locator("#welcomeContinue").click();
    await expect(page.locator("#languageButton")).toHaveText("DE");
    await expect(page.locator('[data-app-menu="file"]')).toHaveText("Datei");
    const title=await page.locator("#projectTitle").textContent();
    await page.locator("#languageButton").click();
    await openSettings(page);
    await page.locator("#prefTheme").selectOption("dark");
    await page.locator("#settingsDone").click();
    await page.locator(".studio-back").click();
    await expect(page.locator("#overviewLanguage")).toHaveValue("yo");
    await expect(page.locator("#overviewTheme")).toHaveValue("dark");
    await page.locator(".overview-pill").click();
    await expect(page.locator("#projectTitle")).toHaveText(title);
    await page.locator(".studio-back").click();
    await page.reload();
    await expect(page.locator("#overviewLanguage")).toHaveValue("yo");
    await expect(page.locator("#overviewTheme")).toHaveValue("dark");
  });
  test("Studio navigation keeps the project and scan in the same tab", async ({ page }) => {
    const context = page.context();
    const initialPageCount = context.pages().length;
    await page.goto("/?cinema=0");
    const overview = page.locator("#overviewView");
    const studio = page.locator("#studioView");
    await expect(overview.getByRole("heading", { level:1 })).toHaveText("Build logic.Watch it run.");
    await expect(studio).toBeHidden();
    const screenshot = process.env.ADIGUNSP_OVERVIEW_SCREENSHOT_PATH;
    if (screenshot) await page.screenshot({ path:screenshot, fullPage:true });
    await overview.getByRole("button", { name:"Run preview" }).click();
    const pause = overview.getByRole("button", { name:"Pause preview" });
    await expect(pause).toHaveAttribute("aria-pressed", "true");
    await pause.click();
    await expect(overview.getByRole("button", {name:"Run preview"})).toHaveAttribute("aria-pressed","false");
    await overview.getByRole("button", {name:"Start input",exact:true}).click();
    await overview.getByRole("button", {name:"Step scan",exact:true}).click();
    await expect(overview.locator("#overviewScanResult")).toContainText("Motor ON");
    await overview.getByRole("button", {name:"Stop input",exact:true}).click();
    await overview.getByRole("button", {name:"Step scan",exact:true}).click();
    await expect(overview.locator("#overviewScanResult")).toContainText("Motor OFF");
    await overview.getByRole("link", { name:"Launch Studio" }).first().click();
    await expect(page).toHaveURL(/#studio$/);
    await expect(studio).toBeVisible();
    await page.locator("#welcomeContinue").click();
    await expect(page.locator("#modal")).toBeHidden();
    await page.locator('[data-action="run"]').first().click();
    await expect(page.locator("#plcStatus")).toHaveText("RUNNING");
    const projectName = await page.locator("#projectTitle").textContent();
    await studio.getByRole("link", { name:"Back to Overview" }).click();
    await expect(page).not.toHaveURL(/#studio/);
    await expect(overview).toBeVisible();
    await page.goBack();
    await expect(studio).toBeVisible();
    await expect(page.locator("#projectTitle")).toHaveText(projectName);
    await expect(page.locator("#plcStatus")).toHaveText("RUNNING");
    await page.goForward();
    await expect(overview).toBeVisible();
    expect(context.pages()).toHaveLength(initialPageCount);
    await overview.getByRole("link", { name:"Studio tools", exact:true }).click();
    await overview.getByRole("link", { name:"Open the schematic" }).click();
    await expect(page).toHaveURL(/#studio\/electrical$/);
    await expect(page.locator("#electricalPane")).toBeVisible();
  });

  test("Studio navigation supports mobile, reduced motion, and direct examples", async ({ page }) => {
    await page.setViewportSize({ width:390, height:844 });
    await page.emulateMedia({ reducedMotion:"reduce" });
    await page.goto("/?cinema=0");
    const canvas = page.locator("#overviewTelemetry");
    await expect(canvas).toBeVisible();
    const still = await canvas.evaluate(element => element.toDataURL());
    await expect(canvas).toBeVisible();
    expect(await canvas.evaluate(element => element.toDataURL())).toBe(still);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    await page.goto("/#studio/examples");
    await page.locator("#welcomeContinue").click();
    await expect(page.locator("#exampleSearch")).toBeVisible();
    await page.locator("#modal").press("Escape");
    expect(await page.locator("#studioView").evaluate(view => ({
      width:view.clientWidth, height:view.clientHeight, overflow:getComputedStyle(view).overflow,
    }))).toEqual({ width:390, height:844, overflow:"hidden" });
  });
});

test("PLCopen TON XML preserves timer-done and immediate coil modes", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const { createPlcopenXml, parsePlcopenXml } = await import("/src/plcopen.js");
    const { getTaskCycleMs, scan } = await import("/src/engine.js");
    const source = {
      name:"TON exercise", editorType:"LD", task:{ name:"TimingCycle", mode:"cyclic", cycleMs:750 },
      tags:[{ name:"Start", type:"BOOL", role:"input" }, { name:"Lamp", type:"BOOL", role:"output" }],
      io:{ inputs:["Start"], outputs:["Lamp"] },
      rungs:[{ branches:[[{ tag:"Start", mode:"NO" }]], coil:"Lamp",
        timer:{ tag:"DelayTimer", type:"TON", preset:1500, output:"DN" } }]
    };
    const xml = createPlcopenXml(source);
    const invalidTaskErrors = [
      xml.replace('interval="T#750ms"', 'interval="T#750ms" single="Start"'),
      xml.replace('interval="T#750ms"', 'interval="T#61s"'),
      xml.replace('name="MainInstance" typeName="Main"', 'name="MainInstance" typeName="DifferentProgram"')
    ].map((invalidXml) => {
      try { parsePlcopenXml(invalidXml); } catch (error) { return error.message; }
      return null;
    });
    const check = (importedXml) => {
      const project = parsePlcopenXml(importedXml);
      const { tag, output } = project.rungs[0].timer;
      const period = getTaskCycleMs(project);
      const first = scan(project, { Start:true }, {}, period);
      const second = scan(project, { Start:true }, first, period);
      const reset = scan(project, { Start:false }, second, period);
      return [tag, output, first.outputs.Lamp, second.outputs.Lamp, second.timers[tag].done, reset.outputs.Lamp, reset.timers[tag].done];
    };
    source.rungs[0].timer.output = "EN";
    const enabledXml = createPlcopenXml(source);
    const ambiguous = new DOMParser().parseFromString(enabledXml, "application/xml");
    const block = ambiguous.querySelector("block");
    const secondBlock = block.cloneNode(true);
    secondBlock.setAttribute("localId", "99");
    secondBlock.setAttribute("instanceName", "AnotherTimer");
    block.after(secondBlock);
    const declaration = ambiguous.querySelector('localVars variable[name="DelayTimer"]');
    const secondDeclaration = declaration.cloneNode(true);
    secondDeclaration.setAttribute("name", "AnotherTimer");
    declaration.after(secondDeclaration);
    let ambiguityRejected = false;
    try {
      parsePlcopenXml(new XMLSerializer().serializeToString(ambiguous));
    } catch (error) {
      if (!error.message.includes("multiple timer blocks")) throw error;
      ambiguityRejected = true;
    }
    source.tags.push({ name:"adiguntimer_1", type:"BOOL" });
    source.rungs[0].timer.tag = "T0.0";
    const dottedXml = createPlcopenXml(source);
    const generatedInstance = new DOMParser().parseFromString(dottedXml, "application/xml").querySelector("block").getAttribute("instanceName");
    return {
      modes:[check(xml), check(xml.replace('refLocalId="4" formalParameter="Q"', 'refLocalId="4"')), check(enabledXml), check(dottedXml)],
      alternatePreset:check(xml.replace("T#1500ms", "TIME#1.5s")),
      ambiguityRejected, generatedInstance, invalidTaskErrors,
      task:parsePlcopenXml(xml).task,
      combinedPeriod:parsePlcopenXml(xml.replace("T#750ms", "T#1s250ms")).task.cycleMs,
      decimalPeriod:parsePlcopenXml(xml.replace("T#750ms", "T#1.001s")).task.cycleMs,
      legacyPeriod:parsePlcopenXml(xml.replace(/<configurations>.*?<\/configurations>/, "<configurations/>")).task.cycleMs
    };
  });
  expect(result).toEqual({
    modes:[
      ["DelayTimer", "DN", false, true, true, false, false],
      ["DelayTimer", "DN", false, true, true, false, false],
      ["DelayTimer", "EN", true, true, true, false, false],
      ["T0.0", "EN", true, true, true, false, false]
    ],
    alternatePreset:["DelayTimer", "DN", false, true, true, false, false],
    ambiguityRejected:true,
    generatedInstance:"AdigunTimer_2",
    invalidTaskErrors:[expect.stringContaining("named cyclic task"), expect.stringContaining("named cyclic task"), expect.stringContaining("assigned to the imported program")],
    task:{ name:"TimingCycle", mode:"cyclic", cycleMs:750 }, combinedPeriod:1250, decimalPeriod:1001, legacyPeriod:100
  });
});

test("a PLCopen Structured Text body imports and executes with its declared tags", async ({ page }) => {
  const source = "(* Heat & control *)\nIF Temperature < 20.0 THEN\n  Control := Temperature * 2.0;\nELSE\n  Control := 0.0;\nEND_IF;";
  const xml = await page.evaluate(async (stSource) => {
    const { createPlcopenXml } = await import("/src/plcopen.js");
    return createPlcopenXml({
      name:"Structured Text XML exercise", editorType:"ST", stSource,
      task:{ name:"TemperatureCycle", mode:"cyclic", cycleMs:625 },
      tags:[{ name:"Temperature", type:"REAL", role:"input" }, { name:"Control", type:"REAL", role:"output" }],
      initialState:{ Temperature:10 }
    });
  }, source);
  expect(xml).toContain("Heat &amp; control");
  expect(xml).toContain("Temperature &lt; 20.0");
  await page.locator("#fileInput").setInputFiles({
    name:"structured-text.xml", mimeType:"application/xml", buffer:Buffer.from(xml)
  });
  await expect(page.locator("#projectTitle")).toHaveText("Structured Text XML exercise");
  await expect(page.locator("#taskCycleInfo")).toHaveText("TemperatureCycle · 625 ms");
  await expect(page.locator("#editorMode")).toHaveValue("ST");
  await expect(page.locator("#stSource")).toHaveValue(source);
  await page.locator('[data-app-menu="plc"]').click();
  await page.getByRole("menuitem", { name:"Step", exact:true }).click();
  await page.locator('[data-app-menu="debug"]').click();
  await page.getByRole("menuitem", { name:"Watch table", exact:true }).click();
  await expect(page.locator('[data-watch-value="Control"]')).toHaveText("20");
  await page.locator("#modal .modal-close").click();
  await page.locator('[data-app-menu="file"]').click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("menuitem", { name:"Export PLCopen XML", exact:true }).click()
  ]);
  const chunks = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  expect(Buffer.concat(chunks).toString("utf8")).toContain("<ST><xhtml:pre>");
  await page.locator("#fileInput").setInputFiles({
    name:"invalid-structured-text.xml", mimeType:"application/xml",
    buffer:Buffer.from(xml.replace("END_IF;", "INVALID STATEMENT"))
  });
  await expect(page.locator("#toast")).toContainText("PLCopen ST uses unsupported or invalid statements");
  await expect(page.locator("#stSource")).toHaveValue(source);
});

test("PLCopen FBD reads connected preset literals and older inline presets", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const { createPlcopenXml, parsePlcopenXml } = await import("/src/plcopen.js");
    const xml = createPlcopenXml({
      name:"FBD presets", editorType:"FBD",
      tags:[{ name:"Pulse", type:"BOOL", role:"input" }, { name:"Threshold", type:"INT", role:"input" },
        { name:"Reached", type:"BOOL", role:"output" }, { name:"Timed", type:"BOOL", role:"output" }],
      fbdBlocks:[{ type:"CTU", inputs:["Pulse"], outputTag:"Reached", preset:2 },
        { type:"TON", inputs:["Pulse"], outputTag:"Timed", preset:1250 }]
    });
    const document = new DOMParser().parseFromString(xml, "application/xml");
    const byId = new Map([...document.getElementsByTagNameNS("*","inVariable")].map((node) => [node.getAttribute("localId"),node]));
    const presetPins = [...document.getElementsByTagNameNS("*","variable")].filter((pin) => ["PT","PV"].includes(pin.getAttribute("formalParameter")));
    for (const pin of presetPins) {
      const point = pin.firstElementChild;
      const source = byId.get(point.firstElementChild.getAttribute("refLocalId"));
      const expression = source.getElementsByTagNameNS("*","expression")[0];
      point.replaceChildren(expression);
      source.remove();
    }
    let rejection;
    try { parsePlcopenXml(xml.replace("<expression>2</expression>", "<expression>Threshold</expression>")); }
    catch (error) { rejection = error.message; }
    const presets = (markup) => parsePlcopenXml(markup).fbdBlocks.map(({ preset }) => preset);
    return { connected:presets(xml), inline:presets(new XMLSerializer().serializeToString(document)), rejection };
  });
  expect(result.connected).toEqual([2,1250]);
  expect(result.inline).toEqual(result.connected);
  expect(result.rejection).toContain("CTU PV");
});

test("FBD counter value port shows imported wires and supports keyboard and pointer wiring", async ({ page }) => {
  const xml = await page.evaluate(async () => {
    const { createPlcopenXml } = await import("/src/plcopen.js");
    return createPlcopenXml({ name:"Counter wire", editorType:"FBD",
      tags:[{ name:"Pulse",type:"BOOL",role:"input" }, { name:"Target",type:"INT",role:"input" },
        { name:"Count",type:"INT" }, { name:"Reached",type:"BOOL",role:"output" }, { name:"Matches",type:"BOOL",role:"output" }],
      fbdBlocks:[{ type:"CTU",inputs:["Pulse"],outputTag:"Reached",countTag:"Count",preset:2,layout:{ x:160,y:60 } },
        { type:"EQ",inputs:["Count","Target"],outputTag:"Matches",layout:{ x:740,y:60 } }] });
  });
  await page.locator("#fileInput").setInputFiles({ name:"count.xml", mimeType:"application/xml", buffer:Buffer.from(xml) });
  await expect(page.locator("#editorMode")).toHaveValue("FBD");
  const counter = page.locator('[data-fbd-node="0"]');
  const cv = counter.getByRole("button", { name:/CV Count/ });
  await expect(cv).toBeVisible();
  await expect(page.locator(".fbd-wires path")).toHaveCount(1);
  const secondInput = page.locator('[data-fbd-input-handle="1"][data-fbd-input-index="1"]');
  await cv.press("Enter");
  await secondInput.press("Enter");
  await expect(page.locator('[data-fbd-index="1"][data-fbd-field="inputs"]')).toHaveValue("Count, Count");
  await expect(page.locator(".fbd-wires path")).toHaveCount(2);
  await expect(secondInput).toBeFocused();
  const fields = page.locator('[data-fbd-index="1"][data-fbd-field="inputs"]');
  await fields.fill("Count, Target");
  await fields.press("Tab");
  await expect(page.locator(".fbd-wires path")).toHaveCount(1);
  await cv.dragTo(secondInput);
  await expect(fields).toHaveValue("Count, Count");
  await expect(page.locator(".fbd-wires path")).toHaveCount(2);
  const startError = () => page.locator(".fbd-wires path").evaluateAll((paths) => {
    const cv = document.querySelector('[data-fbd-output-handle="0"][data-fbd-output-kind="cv"]');
    const bounds = cv.getBoundingClientRect();
    return Math.max(...paths.map((path) => {
      const source = path.getPointAtLength(0).matrixTransform(path.getScreenCTM());
      return Math.hypot(source.x - bounds.left - bounds.width / 2, source.y - bounds.top - bounds.height / 2);
    }));
  });
  await expect.poll(startError).toBeLessThan(2);
  const previousLeft = await counter.evaluate((node) => getComputedStyle(node).left);
  await counter.locator("[data-fbd-drag-handle]").press("ArrowRight");
  await expect(counter).not.toHaveCSS("left", previousLeft);
  await expect.poll(startError).toBeLessThan(2);
});

test("PLCopen CTU CV preserves named outputs and unnamed direct wires", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const { createPlcopenXml, parsePlcopenXml } = await import("/src/plcopen.js");
    const { scanFBD } = await import("/src/engine.js");
    const xml = createPlcopenXml({
      name:"CTU count value", editorType:"FBD",
      tags:[{ name:"Pulse", type:"BOOL", role:"input" }, { name:"Target", type:"INT", role:"input" },
        { name:"Matches", type:"BOOL", role:"output" }, { name:"Reached", type:"BOOL", role:"output" },
        { name:"Count", type:"INT", role:"output" }],
      fbdBlocks:[{ type:"EQ", inputs:["Count","Target"], outputTag:"Matches" },
        { type:"CTU", inputs:["Pulse"], outputTag:"Reached", countTag:"Count", preset:2, maxCount:32767 }]
    });
    const named = parsePlcopenXml(xml);
    const document = new DOMParser().parseFromString(xml, "application/xml");
    for (const node of [...document.getElementsByTagNameNS("*","outVariable")]) {
      if (["Count","Reached"].includes(node.textContent)) node.remove();
    }
    const unnamed = parsePlcopenXml(new XMLSerializer().serializeToString(document));
    return [named, unnamed].map((project) => {
      const counter = project.fbdBlocks.find(({ type }) => type === "CTU");
      const state = scanFBD(project.fbdBlocks, { Pulse:true, Target:1 }, {}, project.io.outputs);
      return { matches:state.outputs.Matches, count:state.values[counter.countTag],
        countType:project.tags.find(({ name }) => name === counter.countTag).type,
        exposed:project.io.outputs.includes(counter.countTag), errors:state.errors };
    });
  });
  expect(result).toEqual([{ matches:true, count:1, countType:"INT", exposed:true, errors:[] },
    { matches:true, count:1, countType:"INT", exposed:false, errors:[] }]);
});

test("PLCopen FBD CTU preserves the threshold and reset wiring", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const { createPlcopenXml, parsePlcopenXml } = await import("/src/plcopen.js");
    const { scanFBD } = await import("/src/engine.js");
    const xml = createPlcopenXml({
      name:"CTU threshold exercise", editorType:"FBD",
      tags:[{ name:"Pulse", type:"BOOL", role:"input" }, { name:"Reset", type:"BOOL", role:"input" },
        { name:"Reached", type:"BOOL", role:"output" }],
      fbdBlocks:[{ type:"CTU", inputs:["Pulse","Reset"], outputTag:"Reached", preset:2 }]
    });
    const imported = parsePlcopenXml(xml);
    let state = {};
    const rows = [[true,false], [true,false], [false,false], [true,false], [true,true], [true,false], [false,false], [true,false]].map(([Pulse,Reset]) => {
      state = scanFBD(imported.fbdBlocks, { Pulse,Reset }, state, imported.io.outputs);
      return [state.outputs.Reached, state.values["Reached.CV"]];
    });
    let rejection;
    try { parsePlcopenXml(xml.replace("<expression>2</expression>", "<expression>32768</expression>")); }
    catch (error) { rejection = error.message; }
    return { rows, rejection, inputs:imported.fbdBlocks[0].inputs };
  });
  expect(result.inputs).toEqual(["Pulse","Reset"]);
  expect(result.rows).toEqual([[false,1], [false,1], [false,1], [true,2], [false,0], [false,0], [false,0], [false,1]]);
  expect(result.rejection).toContain("PV must be from 1 to 32767");
});

test("PLCopen FBD timers preserve Q wiring and scan timing", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const { createPlcopenXml, parsePlcopenXml } = await import("/src/plcopen.js");
    const { scanFBD } = await import("/src/engine.js");
    const timerTypes = ["TON","TOF","TP"];
    const xml = createPlcopenXml({
      name:"FBD timer exercise", editorType:"FBD",
      tags:[{ name:"Start", type:"BOOL", role:"input" }, { name:"AdigunTimer_1", type:"BOOL" },
        ...[...timerTypes,"Idle"].map((name) => ({ name, type:"BOOL", role:"output" }))],
      fbdBlocks:[{ type:"NOT", inputs:["TON"], outputTag:"Idle" },
        ...timerTypes.map((type) => ({ type, inputs:["Start"], outputTag:type, preset:200 }))]
    });
    const restored = parsePlcopenXml(xml);
    const malformed = xml.replace('<derived name="TOF"/>', '<derived name="TON"/>');
    let rejection;
    try { parsePlcopenXml(malformed); } catch (error) { rejection = error.message; }
    let state = {};
    const scans = [true,true,true,false,false,false].map((Start) => {
      state = scanFBD(restored.fbdBlocks, { Start }, state, restored.io.outputs, 100);
      return [...timerTypes,"Idle"].map((name) => state.outputs[name]);
    });
    return { scans, rejection, qWired:xml.includes('refLocalId="2" formalParameter="Q"'),
      instanceCollisionAvoided:!xml.includes('instanceName="AdigunTimer_1"') };
  });
  expect(result.qWired).toBe(true);
  expect(result.instanceCollisionAvoided).toBe(true);
  expect(result.rejection).toContain("timer declaration must match its block type");
  expect(result.scans).toEqual([[false,true,true,true], [true,true,true,false], [true,true,false,false],
    [false,true,false,true], [false,false,false,true], [false,false,false,true]]);
});

test("PLCopen FBD negated gate outputs preserve their truth tables", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const { createPlcopenXml, parsePlcopenXml } = await import("/src/plcopen.js");
    const { scanFBD } = await import("/src/engine.js");
    const gates = ["NAND", "NOR", "XNOR"];
    const project = {
      name:"Negated gates", editorType:"FBD",
      tags:[{ name:"A", type:"BOOL", role:"input" }, { name:"B", type:"BOOL", role:"input" },
        ...gates.map((type) => ({ name:type + "Result", type:"BOOL", role:"output" }))],
      fbdBlocks:gates.map((type) => ({ type, inputs:["A","B"], outputTag:type + "Result" }))
    };
    const xml = createPlcopenXml(project);
    const restored = parsePlcopenXml(xml);
    return {
      negatedPins:(xml.match(/formalParameter="OUT" negated="true"/g) || []).length,
      types:restored.fbdBlocks.map(({ type }) => type),
      rows:[[false,false], [false,true], [true,false], [true,true]].map(([A,B]) => {
        const { outputs } = scanFBD(restored.fbdBlocks, { A,B }, {}, restored.io.outputs);
        return gates.map((type) => outputs[type + "Result"]);
      })
    };
  });
  expect(result).toEqual({ negatedPins:3, types:["NAND","NOR","XNOR"],
    rows:[[true,true,true], [true,false,false], [true,false,false], [false,false,true]] });
});

test("PLCopen FBD arithmetic preserves typed unnamed wires", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const { createPlcopenXml, parsePlcopenXml } = await import("/src/plcopen.js");
    const { scanFBD } = await import("/src/engine.js");
    return ["INT", "REAL"].map((type) => {
      const project = {
        name:"Arithmetic wire exercise", editorType:"FBD",
        tags:[{ name:"Left", type, role:"input" }, { name:"Right", type, role:"input" },
          { name:"Sum", type }, { name:"Difference", type }, { name:"Product", type, role:"output" }],
        fbdBlocks:[
          { id:"multiply", type:"MUL", inputs:["Difference", "Right"], outputTag:"Product" },
          { id:"subtract", type:"SUB", inputs:["Sum", "Right"], outputTag:"Difference" },
          { id:"add", type:"ADD", inputs:["Left", "Right"], outputTag:"Sum" }
        ]
      };
      const exported = createPlcopenXml(project);
      const xml = new DOMParser().parseFromString(exported.replaceAll('formalParameter="OUT"', 'formalParameter="OUT1"'), "application/xml");
      for (const node of [...xml.getElementsByTagNameNS("*", "outVariable")]) {
        if (node.textContent !== "Product") node.remove();
      }
      const imported = parsePlcopenXml(new XMLSerializer().serializeToString(xml));
      const reimported = parsePlcopenXml(createPlcopenXml(imported));
      const values = type === "INT" ? { Left:5, Right:3 } : { Left:5.5, Right:2.5 };
      const { outputs, errors } = scanFBD(reimported.fbdBlocks, values, {}, reimported.io.outputs);
      return { wires:reimported.tags.filter(({ name }) => name.startsWith("FbdWire_")).map((tag) => tag.type), product:outputs.Product, errors };
    });
  });
  expect(result).toEqual([{ wires:["INT","INT"], product:15, errors:[] }, { wires:["REAL","REAL"], product:13.75, errors:[] }]);
});

test("PLCopen Boolean FBD and numeric comparisons round-trip with direct dependencies", async ({ page }) => {
  const xml = await page.evaluate(async () => {
    const { createPlcopenXml } = await import("/src/plcopen.js");
    const authored = createPlcopenXml({
      name:"Boolean FBD XML exercise", editorType:"FBD",
      tags:[{ name:"Start", type:"BOOL", role:"input" }, { name:"Stop", type:"BOOL", role:"input" },
        { name:"Permit", type:"BOOL" }, { name:"fbdwire_1", type:"BOOL" }, { name:"Lamp", type:"BOOL", role:"output" },
        { name:"Temperature", type:"REAL", role:"input" }, { name:"Limit", type:"REAL", role:"input" },
        { name:"Above", type:"BOOL", role:"output" }, { name:"Below", type:"BOOL", role:"output" },
        { name:"Equal", type:"BOOL", role:"output" }],
      initialState:{ Start:true, Stop:false, Temperature:12.5, Limit:10 },
      fbdBlocks:[
        { id:"stop-invert", type:"NOT", inputs:["Stop"], outputTag:"Permit", layout:{ x:360, y:140 } },
        { id:"enable", type:"AND", inputs:["Start", "Permit", "Above"], outputTag:"Lamp", layout:{ x:740, y:140 } },
        { id:"above", type:"GT", inputs:["Temperature", "Limit"], outputTag:"Above" },
        { id:"below", type:"LT", inputs:["Temperature", "Limit"], outputTag:"Below" },
        { id:"equal", type:"EQ", inputs:["Temperature", "Limit"], outputTag:"Equal" }
      ]
    });
    const document = new DOMParser().parseFromString(authored, "application/xml");
    const wireOnly = [...document.getElementsByTagNameNS("*", "outVariable")]
      .find((node) => node.getElementsByTagNameNS("*", "expression")[0]?.textContent === "Permit");
    wireOnly.remove();
    const start = [...document.getElementsByTagNameNS("*", "variable")].find((node) => node.getAttribute("name") === "Start");
    start.getElementsByTagNameNS("*", "simpleValue")[0].setAttribute("value", "BOOL#1");
    return new XMLSerializer().serializeToString(document);
  });
  expect(xml).toContain('<block localId="1" typeName="NOT"');
  expect(xml).toContain('<connection refLocalId="1" formalParameter="OUT"/>');
  await page.locator("#fileInput").setInputFiles({
    name:"boolean-gates.xml", mimeType:"application/xml", buffer:Buffer.from(xml)
  });
  await expect(page.locator("#projectTitle")).toHaveText("Boolean FBD XML exercise");
  await expect(page.locator("#editorMode")).toHaveValue("FBD");
  await page.locator('[data-app-menu="plc"]').click();
  await page.getByRole("menuitem", { name:"Step", exact:true }).click();
  await page.locator('[data-app-menu="debug"]').click();
  await page.getByRole("menuitem", { name:"Watch table", exact:true }).click();
  await expect(page.locator('[data-watch-value="Lamp"]')).toHaveText("true");
  await expect(page.locator('[data-watch-value="Above"]')).toHaveText("true");
  await expect(page.locator('[data-watch-value="Below"]')).toHaveText("false");
  await expect(page.locator('[data-watch-value="Equal"]')).toHaveText("false");
  await page.locator("#modal .modal-close").click();
  await page.locator('[data-app-menu="plc"]').click();
  await page.getByRole("menuitem", { name:"I/O and tags", exact:true }).click();
  await page.locator('[data-mobile-input="Stop"]').check();
  await page.locator("#modal .modal-close").click();
  await page.locator('[data-app-menu="debug"]').click();
  await page.getByRole("menuitem", { name:"Watch table", exact:true }).click();
  await expect(page.locator('[data-watch-value="Lamp"]')).toHaveText("false");
  await page.locator("#modal .modal-close").click();
  await expect(page.locator('#fbdBlocks [data-fbd-node="0"]')).toHaveCSS("left", "360px");
  await page.locator('[data-app-menu="file"]').click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("menuitem", { name:"Export PLCopen XML", exact:true }).click()
  ]);
  const chunks = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  const exported = Buffer.concat(chunks).toString("utf8");
  expect(exported).toContain("<FBD>");
  expect(exported).toContain('<simpleValue value="TRUE"/>');
  await page.locator("#fileInput").setInputFiles({
    name:"invalid-bool.xml", mimeType:"application/xml",
    buffer:Buffer.from(xml.replace('value="BOOL#1"', 'value="on"'))
  });
  await expect(page.locator("#toast")).toContainText("BOOL tag Start uses an invalid initial value");
  expect(exported).toContain('<variable name="FbdWire_2"><type><BOOL/>');
  expect(exported).toContain("<expression>FbdWire_2</expression>");
  for (const type of ["GT", "LT", "EQ"]) expect(exported).toContain(`typeName="${type}"`);
  await page.locator("#fileInput").setInputFiles({
    name:"mixed-comparison.xml", mimeType:"application/xml",
    buffer:Buffer.from(xml.replace('<variable name="Limit"><type><REAL/>', '<variable name="Limit"><type><INT/>'))
  });
  await expect(page.locator("#toast")).toContainText("comparisons require two declared inputs of the same INT or REAL type");
  await page.locator("#fileInput").setInputFiles({
    name:"invalid-fbd.xml", mimeType:"application/xml",
    buffer:Buffer.from(xml.replace('refLocalId="1" formalParameter="OUT"', 'refLocalId="1" formalParameter="ET"'))
  });
  await expect(page.locator("#toast")).toContainText("PLCopen FBD source must reference a variable or the declared output pin");
  await expect(page.locator("#projectTitle")).toHaveText("Boolean FBD XML exercise");
});

test("PLCopen LD TOF and TP XML preserve timer coil behavior", async ({ page }) => {
  const result = await page.evaluate(async () => {
    const { createPlcopenXml, parsePlcopenXml } = await import("/src/plcopen.js");
    const { scan } = await import("/src/engine.js");
    const source = {
      name:"Off-delay exercise", editorType:"LD",
      tags:[{ name:"Start", type:"BOOL", role:"input" }, { name:"Lamp", type:"BOOL", role:"output" }],
      rungs:[{ branches:[[{ tag:"Start", mode:"NO" }]], coil:"Lamp",
        timer:{ tag:"T0.0", type:"TOF", preset:200, output:"DN" } }]
    };
    const inputs = [false, true, false, false, true, false, true];
    const execute = (project, inputSequence = inputs) => {
      let state = {};
      return inputSequence.map((Start) => {
        state = scan(project, { Start }, state, 100);
        return state.outputs.Lamp;
      });
    };
    const xml = createPlcopenXml(source), restored = parsePlcopenXml(xml);
    const timer = restored.rungs[0].timer;
    let declarationError;
    try {
      parsePlcopenXml(xml.replace('<derived name="TOF"/>', '<derived name="TON"/>'));
    } catch (error) {
      declarationError = error.message;
    }
    const original = execute({ ...source, io:restored.io });
    const pulse = { ...source, rungs:source.rungs.map((rung) => ({ ...rung, timer:{ ...rung.timer, type:"TP" } })) };
    const restoredPulse = parsePlcopenXml(createPlcopenXml(pulse));
    source.rungs[0].timer.output = "EN";
    return {
      timer, original,
      delayed:execute(restored), immediate:execute(parsePlcopenXml(createPlcopenXml(source))), declarationError,
      pulseTimer:restoredPulse.rungs[0].timer,
      pulse:execute(restoredPulse, [false, true, false, true, true, false, true])
    };
  });
  expect(result.timer).toEqual({ tag:"T0.0", type:"TOF", preset:200, output:"DN" });
  expect(result.delayed).toEqual([false, true, true, false, true, true, true]);
  expect(result.delayed).toEqual(result.original);
  expect(result.immediate).toEqual([false, true, false, false, true, false, true]);
  expect(result.declarationError).toContain("declaration must match its block type");
  expect(result.pulseTimer).toEqual({ tag:"T0.0", type:"TP", preset:200, output:"DN" });
  expect(result.pulse).toEqual([false, true, true, false, false, false, true]);
});

test("imported markup stays authored text while native dialogs remain functional", async ({page}) => {
  const payload = '<img src=x onerror="window.__importedMarkupRan=true">';
  await page.evaluate(() => {window.__importedMarkupRan=false;});
  await page.locator("#fileInput").setInputFiles({name:"authored-markup.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify({name:"Imported "+payload,editorType:"LD",tags:[{name:"Start",type:"BOOL",role:"input"},{name:"Motor",type:"BOOL",role:"output"}],io:{inputs:["Start"],outputs:["Motor"]},initialState:{},rungs:[{id:"native-rung",comment:payload,branches:[[{tag:"Start",mode:"NO"}]],coil:"Motor"}],task:{name:"Main",cycleMs:100}}))});
  await expect(page.locator("#projectTitle")).toHaveText("Imported "+payload);
  await openSettings(page);
  await page.locator("#prefTheme").selectOption("light");
  await page.locator("#settingsDone").click();
  await expect(page.locator("body")).toHaveAttribute("data-theme","light");
  await page.locator("#paletteButton").click();
  await page.locator("#paletteSearch").fill("Watch");
  await page.locator("#paletteResults button").filter({hasText:"Watch"}).first().click();
  await expect(page.locator('[data-watch-value="Motor"]')).toBeVisible();
  await page.locator('[data-watch-force="Start"]').selectOption("on");
  await expect(page.locator('[data-watch-value="Motor"]')).toHaveText("true");
  await page.locator(".modal-close").click();
  expect(await page.evaluate(() => window.__importedMarkupRan)).toBe(false);
  await expect(page.locator('img[onerror],script[data-imported]')).toHaveCount(0);
});

test("large imported ladder and function-block projects keep canvas rendering bounded", async ({ page }) => {
  const rungCount = 2_000;
  const blockCount = 5_000;
  const mountedLimit = 60;
  const outputs = Array.from({ length:999 }, (_, index) => `Output_${index}`);
  const tags = [{ name:"Start", type:"BOOL", role:"input" },
    ...outputs.map((name) => ({ name, type:"BOOL", role:"output" }))];
  const shared = { tags, io:{ inputs:["Start"], outputs }, initialState:{} };
  const importProject = async (project) => {
    await page.locator("#fileInput").setInputFiles({
      name:"large-project.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(project))
    });
    await expect(page.locator("#projectTitle")).toHaveText(project.name);
  };

  await importProject({ ...shared, name:"Large ladder project", editorType:"LD",
    rungs:Array.from({ length:rungCount }, (_, index) => ({ id:`rung-${index}`, branches:[[{ tag:"Start", mode:"NO" }]], coil:outputs[index % outputs.length] }))
  });
  const ladder = page.locator("#ladderCanvas");
  const rungs = ladder.locator(":scope > [data-rung]");
  const lastRung = ladder.locator(`:scope > [data-rung="${rungCount - 1}"]`);
  await expect(ladder).toHaveAttribute("aria-setsize", String(rungCount));
  await expect(rungs.first()).toBeVisible();
  expect(await rungs.count()).toBeLessThan(mountedLimit);
  const outputRow = page.locator("#outputList .io-row").first();
  await outputRow.evaluate((row) => { row.dataset.retainedDuringScroll = "true"; });
  await page.locator("#logicOutlineSummary").press("Enter");
  await page.locator(`[data-outline-parent="${rungCount - 1}"]`).press("Enter");
  await expect(lastRung).toBeInViewport();
  await expect(outputRow).toHaveAttribute("data-retained-during-scroll", "true");
  expect(await rungs.count()).toBeLessThan(mountedLimit);
  const ladderOutline = page.locator("#logicOutline");
  await expect(ladderOutline.locator('[role="treeitem"][tabindex="0"]')).toHaveCount(1);
  await ladderOutline.locator('[data-outline-parent="0"]').press("End");
  const outlineCoil = ladderOutline.locator(`[data-outline-rung="${rungCount - 1}"][data-outline-kind="coil"]`);
  await expect(outlineCoil).toBeFocused();
  await expect(outlineCoil).toHaveAttribute("tabindex", "0");
  await page.keyboard.press("Enter");
  const coil = lastRung.locator(".coil");
  await expect(coil).toBeFocused();
  await coil.press("Enter");
  await expect(coil).toBeFocused();

  await importProject({ ...shared, name:"Large block project", editorType:"FBD", rungs:[],
    fbdBlocks:Array.from({ length:blockCount }, (_, index) => ({
      id:`block-${index}`, type:"NOT", inputs:["Start"], outputTag:outputs[index % outputs.length], x:40, y:index * 300
    }))
  });
  const blocks = page.locator("#fbdBlocks [data-fbd-node]");
  const lastBlock = page.locator(`#fbdBlocks [data-fbd-node="${blockCount - 1}"] [data-fbd-drag-handle]`);
  await expect(blocks.first()).toBeVisible();
  expect(await blocks.count()).toBeLessThan(mountedLimit);
  await page.locator("#fbdLogicOutlineSummary").press("Enter");
  await expect(page.locator('#fbdLogicTree [role="treeitem"][tabindex="0"]')).toHaveCount(1);
  await page.locator('[data-outline-fbd="0"]').press("End");
  await expect(page.locator(`[data-outline-fbd="${blockCount - 1}"]`)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(lastBlock).toBeFocused();
  await expect(lastBlock).toBeInViewport();
  const revealed = await lastBlock.evaluate((handle) => {
    const r = handle.getBoundingClientRect(), pane = document.querySelector("#fbdPane").getBoundingClientRect();
    return r.top >= pane.top && r.bottom <= pane.bottom && r.left >= pane.left && r.right <= pane.right;
  });
  expect(revealed).toBe(true);
  expect(await blocks.count()).toBeLessThan(mountedLimit);
});

for (const editorType of ["LD", "FBD"]) {
  test(`continuous scans preserve every output in a large ${editorType} project`, async ({ page }) => {
    const outputs = Array.from({ length:999 }, (_, index) => `Output_${index}`);
    const ladder = editorType === "LD";
    const project = {
      name:`Continuous ${editorType} workload`, editorType,
      tags:[{ name:"Start", type:"BOOL", role:"input" }, ...outputs.map((name) => ({ name, type:"BOOL", role:"output" }))],
      io:{ inputs:["Start"], outputs }, initialState:{ Start:ladder },
      rungs:ladder ? Array.from({ length:2_000 }, (_, index) => ({
        id:`rung-${index}`, branches:[[{ tag:"Start", mode:"NO" }]], coil:outputs[index % outputs.length]
      })) : [],
      ...(!ladder && { fbdBlocks:outputs.map((outputTag, index) => ({
        id:`block-${index}`, type:"NOT", inputs:["Start"], outputTag, x:40, y:index * 300
      })) })
    };
    await page.locator("#fileInput").setInputFiles({
      name:"continuous-workload.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(project))
    });
    await expect(page.locator("#projectTitle")).toHaveText(project.name);
    const chooseMenu = async (menu, name) => {
      await page.locator(`[data-app-menu="${menu}"]`).click();
      await page.getByRole("menuitem", { name, exact:true }).click();
    };
    await chooseMenu("online", "Record trace");
    await chooseMenu("plc", "Run");
    await expect.poll(async () => Number(await page.locator("#cycleCount").textContent()), { timeout:20_000 })
      .toBeGreaterThanOrEqual(20);
    await chooseMenu("plc", "Pause");
    await chooseMenu("online", "Record trace");
    await chooseMenu("debug", "Trace history");
    const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#traceExport").click()]);
    const chunks = [];
    for await (const chunk of await download.createReadStream()) chunks.push(chunk);
    const { frames } = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    expect(frames.length).toBeGreaterThanOrEqual(20);
    expect(frames.flatMap((frame, index) => outputs.filter((name) => frame.outputs[name] !== true)
      .map((name) => ({ frame:index + 1, output:name }))).slice(0, 5)).toEqual([]);
  });
}

test("scheduled FBD units carry outputs through 5,000 blocks over 60 scans", async ({ page }) => {
  test.setTimeout(65_000);
  const commonOutputs = Array.from({ length:993 }, (_, index) => "Common_" + index);
  const stageOutputs = Array.from({ length:6 }, (_, index) => "Stage_" + (index + 1));
  const programUnits = stageOutputs.map((stage, index) => {
    const unitOutputs = [...(index === 5 ? commonOutputs.slice(0, 29) : commonOutputs), stage];
    const input = stageOutputs[index - 1] || "Start";
    return {
      name:"Fbd_" + (index + 1), language:"FBD", outputs:unitOutputs,
      blocks:unitOutputs.map((outputTag, blockIndex) => ({ id:"block-" + blockIndex, type:"NOT", inputs:[input], outputTag }))
    };
  });
  expect(programUnits.reduce((count, unit) => count + unit.blocks.length, 0)).toBe(5_000);
  const outputs = [...commonOutputs, ...stageOutputs];
  const project = {
    name:"Scheduled FBD workload", editorType:"FBD", rungs:[], fbdBlocks:programUnits[0].blocks,
    tags:[{ name:"Start", type:"BOOL", role:"input" }, ...outputs.map((name) => ({ name, type:"BOOL", role:"output" }))],
    io:{ inputs:["Start"], outputs }, programUnits,
    tasks:[{ name:"Cyclic", cycleMs:100, programs:programUnits.map((unit) => unit.name) }]
  };
  await page.locator("#fileInput").setInputFiles({
    name:"scheduled-workload.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(project))
  });
  await expect(page.locator("#projectTitle")).toHaveText(project.name);
  const chooseMenu = async (menu, name) => {
    await page.locator('[data-app-menu="' + menu + '"]').click();
    await page.getByRole("menuitem", { name, exact:true }).click();
  };
  await chooseMenu("online", "Record trace");
  await chooseMenu("plc", "Run");
  const cycle = page.locator("#cycleCount");
  await expect.poll(async () => Number(await cycle.textContent()), { timeout:24_000 }).toBeGreaterThanOrEqual(30);
  await page.locator('#inputList [data-input="Start"]').check();
  await expect.poll(async () => Number(await cycle.textContent()), { timeout:24_000 }).toBeGreaterThanOrEqual(60);
  await chooseMenu("plc", "Pause");
  await chooseMenu("online", "Record trace");
  await chooseMenu("debug", "Trace history");
  const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#traceExport").click()]);
  const chunks = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  const { frames } = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  expect(frames.length).toBeGreaterThanOrEqual(60);

  // The six NOT stages alternate from true. The final stage rewrites only the first 29 common outputs.
  const expected = Object.fromEntries([
    ...commonOutputs.map((name, index) => [name, index >= 29]),
    ...stageOutputs.map((name, index) => [name, index % 2 === 0])
  ]);
  const reversed = Object.fromEntries(Object.entries(expected).map(([name, value]) => [name, !value]));
  expect(frames[0].inputs.Start).toBe(false);
  expect(frames.at(-1).inputs.Start).toBe(true);
  for (const frame of frames) expect(frame.outputs).toEqual(frame.inputs.Start ? reversed : expected);
});

test("HMI alarm hysteresis, acknowledgement, and exported history agree", async ({ page }) => {
  const project = {
    name:"Alarm hysteresis exercise", editorType:"LD", rungs:[],
    tags:[{ name:"Temperature", type:"REAL", role:"input" }],
    initialState:{ Temperature:65 },
    hmi:{ alarms:[{
      id:"temperature-alarm", tag:"Temperature", message:"Temperature high", priority:"high",
      condition:{ kind:"threshold", operator:"gte", threshold:75, hysteresis:5 }
    }] }
  };
  await page.locator("#fileInput").setInputFiles({
    name:"alarm-hysteresis.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(project))
  });
  await expect(page.locator("#projectTitle")).toHaveText(project.name);
  await page.locator("#hmiTab").click();
  const alarm = page.locator("#hmiAlarmPanel .alarm-row").filter({ hasText:"Temperature high" });
  await expect(alarm).toHaveCount(0);

  const setTemperature = async (temperature) => {
    await page.locator('[data-app-menu="plc"]').click();
    await page.getByRole("menuitem", { name:"I/O and tags", exact:true }).click();
    const field = page.locator('#ioModalBody [data-mobile-input="Temperature"]');
    await field.fill(String(temperature));
    await field.press("Tab");
    await page.locator("#modal .modal-close").click();
  };
  await setTemperature(75);
  await expect(alarm).toBeVisible();
  await expect(alarm).toContainText(/unacknowledged/i);
  await setTemperature(72);
  await expect(alarm).toBeVisible();
  const acknowledge = alarm.locator('[data-alarm-action="acknowledge"]');
  await acknowledge.click();
  await expect(acknowledge).toBeDisabled();
  await setTemperature(70);
  await expect(alarm).toHaveCount(0);

  await page.locator("#alarmHistoryButton").click();
  await expect(page.locator("#modal .event-row")).toHaveCount(3);
  const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#alarmHistoryExport").click()]);
  const chunks = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  const exported = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  expect(exported.schema).toBe("adigunsps-alarm-history-v1");
  expect(exported.events.map(({ type, value }) => [type, value])).toEqual([
    ["cleared", 70], ["acknowledge", undefined], ["raised", 75]
  ]);
});

test("wired analog current feeds raw PLC counts and scales to engineering units", async ({ page }) => {
  const cpu = createElectricalComponent("siemensS71212CG2Relay", 1, 420, 100);
  const input = createElectricalComponent("siemensSM1231G2AI8", 1, 680, 100);
  const transmitter = { ...createElectricalComponent("analogLoopCurrentSource", 1, 220, 440), tag:"PressureRaw" };
  const output = createElectricalComponent("siemensSM1232G2AQ8", 1, 900, 100);
  const indicator = { ...createElectricalComponent("analogCurrentIndicator", 1, 920, 440), tag:"ValveRaw" };
  const supplies = Array.from({ length:4 }, (_, index) => createElectricalComponent("supply24vdc", index + 1, 40, 80 + index * 180));
  input.backplaneCpuId = cpu.id;
  input.analogInputRanges = ["V10", "V10", "V10", "mA4-20"];
  input.ioMap.AI8.tag = "PressureRaw";
  output.backplaneCpuId = cpu.id;
  output.ioMap.AQ8.tag = "ValveRaw";
  output.analogOutputRanges = ["V10", "V10", "V10", "V10", "V10", "V10", "V10", "mA4-20"];
  const electrical = { components:[cpu,input,transmitter,output,indicator,...supplies], wires:[] };
  const connect = (from, fromPin, to, toPin) => {
    const result = connectElectricalTerminals(electrical, { componentId:from.id, terminal:fromPin }, { componentId:to.id, terminal:toPin });
    expect(result.ok, result.error).toBe(true);
    electrical.wires.push(result.wire);
  };
  connect(supplies[0], "+", cpu, "X80-1");
  connect(supplies[0], "−", cpu, "X80-5");
  connect(supplies[1], "+", input, "X11-1");
  connect(supplies[1], "−", input, "X11-2");
  connect(supplies[2], "+", transmitter, "L+");
  connect(transmitter, "IOUT", input, "X11-9");
  connect(supplies[2], "−", input, "X11-10");
  connect(supplies[3], "+", output, "X11-1");
  connect(supplies[3], "−", output, "X11-2");
  connect(output, "X11-9", indicator, "SIG+");
  connect(output, "X11-10", indicator, "SIG−");
  const project = {
    name:"Current-loop pressure scaling", editorType:"LD",
    tags:[{ name:"PressureRaw", type:"INT", role:"input" }, { name:"PressureBar", type:"REAL", role:"output" }, { name:"ValveRaw", type:"INT", role:"output" }],
    io:{ inputs:["PressureRaw"], outputs:["PressureBar","ValveRaw"] }, initialState:{ PressureRaw:12 },
    rungs:[
      { id:"pressure-scale", branches:[[]], scale:{ inputTag:"PressureRaw", outputTag:"PressureBar", rawMin:0, rawMax:27648, scaledMin:0, scaledMax:100 } },
      { id:"valve-scale", branches:[[]], scale:{ inputTag:"PressureBar", outputTag:"ValveRaw", rawMin:0, rawMax:100, scaledMin:0, scaledMax:27648 } },
    ],
    electrical,
  };
  await page.locator("#fileInput").setInputFiles({
    name:"pressure-loop.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(project)),
  });
  await expect(page.locator("#projectTitle")).toHaveText(project.name);
  const chooseMenu = async (menu, action) => {
    await page.locator(`[data-app-menu="${menu}"]`).click();
    await page.getByRole("menuitem", { name:action, exact:true }).click();
  };
  await chooseMenu("online", "Record trace");
  await page.locator("#electricalTab").click();
  await chooseMenu("plc", "Step");
  await expect(page.locator(`[data-electrical-signal="${transmitter.id}"]`)).toHaveText("12 mA");
  await expect(page.locator(`[data-electrical-signal="${indicator.id}"]`)).toHaveText("12 mA");
  await chooseMenu("online", "Record trace");
  await chooseMenu("debug", "Trace history");
  const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#traceExport").click()]);
  const chunks = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  const { frames } = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  expect(frames).toHaveLength(1);
  expect(frames[0].numericInputs.PressureRaw).toBe(12);
  expect(frames[0].inputs.PressureRaw).toBe(13824);
  expect(frames[0].outputs.PressureBar).toBe(50);
  expect(frames[0].outputs.ValveRaw).toBe(13824);
  await page.locator("#modal .modal-close").click();

  const openReturn = {
    ...project, name:"Current-loop output with an open return",
    electrical:{ ...electrical, wires:electrical.wires.slice(0, -1) },
  };
  await page.locator("#fileInput").setInputFiles({
    name:"pressure-loop-open-return.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(openReturn)),
  });
  await expect(page.locator("#projectTitle")).toHaveText(openReturn.name);
  await page.locator("#electricalTab").click();
  await chooseMenu("plc", "Step");
  await expect(page.locator(`[data-electrical-signal="${transmitter.id}"]`)).toHaveText("12 mA");
  await expect(page.locator(`[data-electrical-signal="${indicator.id}"]`)).toHaveText("—");
});

test("analog input fault offsets stay constant through process scans and replay", async ({ page }) => {
  const project = {
    name:"Analog offset exercise", editorType:"LD", rungs:[],
    tags:[{ name:"Level", type:"REAL", role:"input" }, { name:"Fill", type:"BOOL", role:"input" },
      { name:"Control", type:"REAL" }, { name:"TankLevel", type:"REAL" }],
    initialState:{ Level:40, Fill:true },
    processes:[
      { id:"control", type:"pid", name:"Process controller", inputTag:"Level", outputTag:"Control", setpoint:50, kp:1 },
      { id:"tank", type:"tank", name:"Fill tank", controlTag:"Fill", outputTag:"TankLevel", initial:0, capacity:100, fillRate:10 }
    ]
  };
  await page.locator("#fileInput").setInputFiles({
    name:"analog-offset.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(project))
  });
  await expect(page.locator("#projectTitle")).toHaveText(project.name);
  const chooseMenu = async (menu, name) => {
    await page.locator(`[data-app-menu="${menu}"]`).click();
    await page.getByRole("menuitem", { name, exact:true }).click();
  };
  await chooseMenu("online", "Record trace");
  await chooseMenu("online", "Fault injection");
  await page.locator("#faultTag").selectOption("Level");
  await page.locator("#faultOffset").fill("5");
  await page.locator("#faultCreate").click();
  await page.locator("#modal .modal-close").click();
  await chooseMenu("plc", "Step");
  await chooseMenu("plc", "Step");
  await chooseMenu("online", "Fault injection");
  await page.getByRole("button", { name:"Remove fault" }).click();
  await page.locator("#modal .modal-close").click();
  await chooseMenu("online", "Record trace");

  await chooseMenu("debug", "Trace history");
  const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#traceExport").click()]);
  const chunks = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  const { frames } = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  expect(frames.map((frame) => frame.numericInputs.Level)).toEqual([40, 40, 40, 40]);
  expect(frames.map((frame) => frame.processValues.Control)).toEqual([5, 5, 5, 10]);
  expect(frames.map((frame) => frame.processValues.TankLevel)).toEqual([1, 2, 3, 4]);
  await page.locator("#modal .modal-close").click();
  await chooseMenu("online", "Replay trace");
  await expect(page.locator("#plcStatus")).toHaveText("RUNNING");
  await expect(page.locator("#plcStatus")).toHaveText("STOPPED");
  await expect(page.locator("#cycleCount")).toHaveText("4");
  await chooseMenu("debug", "Trace history");
  await expect(page.locator("#modal .safety-copy").first()).toContainText("4 recorded scans · 0 replay divergences");
});

test("reviewed HMI recipe versions apply typed numeric inputs only after confirmation", async ({ page }) => {
  const project = {
    name:"Recipe version exercise", editorType:"LD", rungs:[],
    tags:[{ name:"Level", type:"REAL", role:"input" }],
    initialState:{ Level:40 },
    hmi:{ widgets:[{ id:"level-value", type:"value", label:"Level", tag:"Level", x:0, y:0 }] }
  };
  await page.locator("#fileInput").setInputFiles({
    name:"recipe-versions.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(project))
  });
  await expect(page.locator("#projectTitle")).toHaveText(project.name);
  await page.locator("#hmiTab").click();
  const value = page.locator('[data-hmi-value="level-value"]');
  const setLevel = async (number) => {
    const input = page.locator('#inputList [data-input="Level"]');
    await input.fill(String(number));
    await input.press("Tab");
    await expect(value).toHaveText(String(number));
  };
  const saveVersion = async (version) => {
    await page.locator("#recipesButton").click();
    await page.locator("#recipeName").fill("Batch A");
    await page.locator("#saveRecipeButton").click();
    await expect(page.locator("#modal .project-row").filter({ hasText:`Batch A · v${version}` })).toBeVisible();
    await page.locator("#modal .modal-close").click();
  };
  await expect(value).toHaveText("40");
  await saveVersion(1);
  await setLevel(60);
  await saveVersion(2);
  await setLevel(70);

  await page.locator("#recipesButton").click();
  const firstVersion = page.locator("#modal .project-row").filter({ hasText:"Batch A · v1" });
  await firstVersion.locator("[data-recipe-apply]").click();
  const review = page.locator("#modal tbody tr").filter({ hasText:"Level" });
  await expect(review.locator("td").nth(1)).toHaveText("70.000000");
  await expect(review.locator("td").nth(2)).toHaveText("40.000000");
  await page.locator("#recipeReviewCancel").click();
  await expect(value).toHaveText("70");
  await firstVersion.locator("[data-recipe-apply]").click();
  await page.locator("#recipeReviewApply").click();
  await expect(value).toHaveText("40");
});

test("a simulated scan exposes configured PID limits in HMI", async ({ page }) => {
  const project = {
    name:"PID limit exercise", editorType:"LD", rungs:[],
    tags:["Temperature", "ZeroControl", "BoundedControl"].map((name) => ({ name, type:"REAL" })),
    initialState:{ Temperature:0 },
    processes:[
      { id:"zero-pid", type:"pid", name:"Zero ceiling", inputTag:"Temperature", outputTag:"ZeroControl", setpoint:10, kp:1, min:-10, max:0 },
      { id:"bounded-pid", type:"pid", name:"Five percent ceiling", inputTag:"Temperature", outputTag:"BoundedControl", setpoint:10, kp:1, min:0, max:5 }
    ]
  };
  await page.locator("#fileInput").setInputFiles({
    name:"pid-limits.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(project))
  });
  await expect(page.locator("#projectTitle")).toHaveText(project.name);
  await page.locator("#hmiTab").click();
  await page.locator('[data-app-menu="plc"]').click();
  await page.getByRole("menuitem", { name:"Step", exact:true }).click();
  await expect(page.locator(".process-card").filter({ hasText:"Zero ceiling" }).locator("strong")).toHaveText(/^0(?:\.0)? %$/);
  await expect(page.locator(".process-card").filter({ hasText:"Five percent ceiling" }).locator("strong")).toHaveText(/^5(?:\.0)? %$/);
});

test("trace history exports, restores, and replays a recorded ladder timer", async ({ page }, testInfo) => {
  const project = {
    name:"Trace timer exercise", editorType:"LD",
    tags:[{ name:"Start", type:"BOOL", role:"input" }, { name:"Lamp", type:"BOOL", role:"output" }],
    initialState:{ Start:true },
    rungs:[{
      id:"trace-timer", branches:[[{ tag:"Start", mode:"NO" }]], coil:"Lamp",
      timer:{ tag:"TraceTimer", type:"TON", preset:200, output:"DN" }
    }]
  };
  await page.locator("#fileInput").setInputFiles({
    name:"trace-timer.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(project))
  });
  await expect(page.locator("#projectTitle")).toHaveText(project.name);
  const chooseMenu = async (menu, name) => {
    await page.locator(`[data-app-menu="${menu}"]`).click();
    await page.getByRole("menuitem", { name, exact:true }).click();
  };
  await chooseMenu("online", "Record trace");
  await chooseMenu("plc", "Step");
  await chooseMenu("plc", "Step");
  await chooseMenu("online", "Record trace");
  const coil = page.locator("#ladderCanvas .coil");
  await expect(coil).toHaveClass(/energized/);

  await chooseMenu("debug", "Trace history");
  const scrubber = page.locator("#traceScrubber");
  await expect(scrubber).toHaveValue("2");
  await scrubber.press("ArrowLeft");
  await expect(scrubber).toHaveValue("1");
  await page.locator("#traceBreakpointToggle").click();
  const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#traceExport").click()]);
  await download.saveAs(testInfo.outputPath("recorded.trace.json"));
  const chunks = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  const exported = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  expect(exported.schema).toBe("adigunsps-trace-v1");
  expect(exported.frames.map((frame) => frame.outputs.Lamp)).toEqual([false, true]);
  expect(exported.historicalBreakpoints).toEqual([1]);

  await page.locator("#traceRestore").click();
  await expect(coil).not.toHaveClass(/energized/);
  await chooseMenu("online", "Replay trace");
  await expect(page.locator("#toast")).toContainText("Historical breakpoint · scan 1");
  await expect(page.getByRole("heading", { name:"Simulation trace & scan history" })).toBeVisible();
  await page.locator("#modal .modal-close").click();
  await chooseMenu("plc", "Run");
  await expect(page.locator("#toast")).toContainText("Replay complete · 0 divergence(s)");
  await expect(coil).toHaveClass(/energized/);
});

test("Operations CSV includes active and idle Boolean outputs shown in the dashboard", async ({ page }) => {
  const project = {
    name:"Operations output coverage", editorType:"LD", task:{ cycleMs:36_000 },
    tags:[{ name:"Start", type:"BOOL", role:"input" }, { name:"ActiveLamp", type:"BOOL", role:"output" },
      { name:"IdleLamp", type:"BOOL", role:"output" }, { name:"AnalogOutput", type:"REAL", role:"output" }],
    io:{ inputs:["Start"], outputs:["ActiveLamp"] }, initialState:{ Start:true },
    rungs:[{ id:"active-lamp", branches:[[{ tag:"Start", mode:"NO" }]], coil:"ActiveLamp" }]
  };
  await page.locator("#fileInput").setInputFiles({
    name:"operations-coverage.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(project))
  });
  await expect(page.locator("#projectTitle")).toHaveText(project.name);
  await page.locator('[data-app-menu="plc"]').click();
  await page.getByRole("menuitem", { name:"Step", exact:true }).click();
  const input = page.locator('#inputList [data-input="Start"]');
  await input.uncheck();
  await input.check();
  await page.locator('[data-app-menu="online"]').click();
  await page.getByRole("menuitem", { name:"Operations estimates", exact:true }).click();
  const table = page.locator(".ops-table");
  await expect(table.getByRole("rowheader")).toHaveText(["ActiveLamp","IdleLamp"]);
  await expect(table.getByRole("columnheader", { name:"Simulated starts" })).toBeVisible();
  await page.locator("#operationsStartsThreshold").fill("1");
  await page.locator("#operationsSave").click();
  await expect(table.getByText("Start threshold exceeded")).toHaveCount(1);
  await expect(table.getByRole("rowheader").first()).toContainText("Start threshold exceeded");
  const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#operationsExport").click()]);
  const chunks = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  const csv = Buffer.concat(chunks).toString("utf8");
  expect(csv).toContain('"ActiveLamp","0.0200","2","66.67"');
  expect(csv).toContain('"IdleLamp","0.0000","0","0.00"');
  expect(csv).toContain("Start threshold exceeded");
  expect(csv).not.toContain("AnalogOutput");
});

test("Ladder and Function Block outlines retain keyboard focus during scans", async ({ page }) => {
  const fixtures = [
    { mode: "LD", summary: "#logicOutlineSummary", outline: "#logicOutline", logic: { rungs: [
      { id: "rung-1", branches: [[{ tag: "Start", mode: "NO" }]], coil: "Lamp" }
    ] } },
    { mode: "FBD", summary: "#fbdLogicOutlineSummary", outline: "#fbdLogicTree", logic: { rungs: [], fbdBlocks: [
      { id: "block-1", type: "NOT", inputs: ["Start"], outputTag: "Signal", x: 40, y: 40 },
      { id: "block-2", type: "NOT", inputs: ["Signal"], outputTag: "Lamp", x: 260, y: 40 }
    ] } }
  ];
  for (const { mode, summary, outline, logic } of fixtures) {
    const project = { name: `${mode} keyboard outline`, editorType: mode,
      tags: [{ name: "Start", type: "BOOL", role: "input" }, { name: "Lamp", type: "BOOL", role: "output" }],
      io: { inputs: ["Start"], outputs: ["Lamp"] }, ...logic };
    await page.locator("#fileInput").setInputFiles({
      name: "outline.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project))
    });
    await expect(page.locator("#projectTitle")).toHaveText(project.name);
    await page.locator(summary).press("Enter");
    await page.locator('[data-app-menu="plc"]').click();
    await page.getByRole("menuitem", { name: "Run", exact: true }).click();
    const items = page.locator(outline).getByRole("treeitem");
    await items.first().press("End");
    const cycle = page.locator("#cycleCount");
    const before = Number(await cycle.textContent());
    await expect.poll(async () => Number(await cycle.textContent())).toBeGreaterThan(before);
    await expect(items.last()).toBeFocused();
    await expect(items.last()).toHaveAttribute("tabindex", "0");
    await page.keyboard.press("Home");
    await expect(items.first()).toBeFocused();
    await page.locator('[data-app-menu="plc"]').click();
    await page.getByRole("menuitem", { name: "Pause", exact: true }).click();
  }
});

test("SFC starts and resets to the configured step in an imported chart", async ({ page }) => {
  const project = {
    name:"Configured SFC start", editorType:"SFC", rungs:[],
    tags:[{ name:"Advance", type:"BOOL", role:"input" }, { name:"Lamp", type:"BOOL", role:"output" }],
    io:{ inputs:["Advance"], outputs:["Lamp"] }, initialState:{ Advance:false },
    sfc:{ initialStep:"ready", outputs:["Lamp"],
      steps:[{ id:"idle", name:"Idle", actions:[] }, { id:"ready", name:"Ready", actions:["Lamp"] }],
      transitions:[
        { id:"advance", from:"ready", to:"idle", condition:"Advance", mode:"NO" },
        { id:"return", from:"idle", to:"ready", condition:"Advance", mode:"NC" }
      ]
    }
  };
  await page.locator("#fileInput").setInputFiles({
    name:"sfc-start.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(project))
  });
  await expect(page.locator("#projectTitle")).toHaveText(project.name);
  const ready = page.locator('[data-sfc-step="ready"]');
  await expect(ready).toHaveClass(/active/);
  await expect(ready.locator(".step-number")).toHaveText("●");
  await page.locator("#sfcLogicOutlineSummary").press("Enter");
  const outline = page.locator("#sfcLogicTree");
  const currentStep = outline.locator('[aria-current="step"]');
  await expect(currentStep).toHaveAccessibleName(/Step: Ready/);
  await page.locator('[data-app-menu="plc"]').click();
  await page.getByRole("menuitem", { name:"Step", exact:true }).click();
  await expect(ready).toHaveClass(/active/);
  await page.locator('[data-app-menu="debug"]').click();
  await page.getByRole("menuitem", { name:"Watch table", exact:true }).click();
  await expect(page.locator('[data-watch-value="Lamp"]')).toHaveText("true");
  await page.locator("#modal .modal-close").click();
  await page.locator('#inputList [data-input="Advance"]').check();
  await expect(page.locator('[data-sfc-step="idle"]')).toHaveClass(/active/);
  await expect(currentStep).toHaveAccessibleName(/Step: Idle/);
  await page.locator('[data-app-menu="plc"]').click();
  await page.getByRole("menuitem", { name:"Reset", exact:true }).click();
  await expect(ready).toHaveClass(/active/);
  await expect(currentStep).toHaveAccessibleName(/Step: Ready/);

  await page.locator('[data-app-menu="plc"]').click();
  await page.getByRole("menuitem", { name:"Run", exact:true }).click();
  const firstOutlineItem = outline.getByRole("treeitem").first();
  await firstOutlineItem.press("End");
  const transition = outline.getByRole("treeitem").last();
  const cycle = page.locator("#cycleCount");
  const before = Number(await cycle.textContent());
  await expect.poll(async () => Number(await cycle.textContent())).toBeGreaterThan(before);
  await expect(transition).toBeFocused();
  await page.locator('[data-app-menu="plc"]').click();
  await page.getByRole("menuitem", { name:"Pause", exact:true }).click();

  await page.locator('#inputList [data-input="Advance"]').uncheck();
  await page.locator('[data-app-menu="plc"]').click();
  await page.getByRole("menuitem", { name:"Step", exact:true }).click();
  const initial = page.getByRole("combobox", { name:"Initial step" });
  await expect(initial).toHaveValue("ready");
  await expect(ready).toHaveClass(/active/);
  await initial.focus();
  await initial.selectOption("idle");
  await expect(initial).toBeFocused();
  await expect(ready).toHaveClass(/active/);
  const idle = page.locator('[data-sfc-step="idle"]');
  await expect(idle.locator(".step-number")).toHaveText("●");
  await page.locator('[data-app-menu="plc"]').click();
  await page.getByRole("menuitem", { name:"Reset", exact:true }).click();
  await expect(idle).toHaveClass(/active/);
  await page.locator('[data-app-menu="file"]').click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("menuitem", { name:"Export PLCopen XML", exact:true }).click()
  ]);
  const chunks = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  expect(Buffer.concat(chunks).toString("utf8")).toMatch(/<step localId="\d+" name="Idle" initialStep="true">/);
});

test("PLCopen SFC sequence round-trips step actions, conditions, and the initial step", async ({ page }) => {
  const xml = await page.evaluate(async () => {
    const { createPlcopenXml } = await import("/src/plcopen.js");
    return createPlcopenXml({
      name:"SFC XML sequence", editorType:"SFC", rungs:[],
      tags:[{ name:"Advance", type:"BOOL", role:"input" }, { name:"Lamp", type:"BOOL", role:"output" }],
      initialState:{ Advance:false },
      sfc:{ initialStep:"ready", outputs:["Lamp"],
        steps:[{ id:"idle", name:"Idle", actions:[] }, { id:"ready", name:"Ready to run", actions:["Lamp"] }],
        transitions:[
          { id:"advance", from:"ready", to:"idle", condition:"Advance", mode:"NO" },
          { id:"return", from:"idle", to:"ready", condition:"Advance", mode:"NC" }
        ] }
    });
  });
  expect(xml).toContain('<jumpStep');
  expect(xml).toContain('<reference name="Lamp"/>');
  const importXml = async (name, value) => page.locator("#fileInput").setInputFiles({
    name, mimeType:"application/xml", buffer:Buffer.from(value)
  });
  await importXml("sequential.xml", xml);
  await expect(page.locator("#projectTitle")).toHaveText("SFC XML sequence");
  await expect(page.locator("#editorMode")).toHaveValue("SFC");
  const ready = page.locator('[data-sfc-step="plcopen-step-2"]');
  await expect(ready).toHaveClass(/active/);
  await expect(ready.locator('[data-step-field="name"]')).toHaveValue("Ready to run");
  await page.locator('[data-app-menu="plc"]').click();
  await page.getByRole("menuitem", { name:"Step", exact:true }).click();
  await page.locator('[data-app-menu="debug"]').click();
  await page.getByRole("menuitem", { name:"Watch table", exact:true }).click();
  await expect(page.locator('[data-watch-value="Lamp"]')).toHaveText("true");
  await page.locator("#modal .modal-close").click();
  const advance = page.locator('#inputList [data-input="Advance"]');
  await advance.check();
  await expect(page.locator('[data-sfc-step="plcopen-step-1"]')).toHaveClass(/active/);
  await page.locator('[data-app-menu="debug"]').click();
  await page.getByRole("menuitem", { name:"Watch table", exact:true }).click();
  await expect(page.locator('[data-watch-value="Lamp"]')).toHaveText("false");
  await page.locator("#modal .modal-close").click();
  await advance.uncheck();
  await expect(ready).toHaveClass(/active/);
  await page.locator('[data-app-menu="file"]').click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("menuitem", { name:"Export PLCopen XML", exact:true }).click()
  ]);
  const chunks = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  const exported = Buffer.concat(chunks).toString("utf8");
  expect(exported).toContain('<SFC>');
  expect(exported).toContain('AdigunSPs step label: Ready to run');
  const roundTrip = await page.evaluate(async (value) => {
    const { parsePlcopenXml } = await import("/src/plcopen.js");
    const chart = parsePlcopenXml(value).sfc;
    return {
      initialName:chart.steps.find((step) => step.id === chart.initialStep).name,
      conditions:chart.transitions.map(({ condition, mode }) => ({ condition, mode }))
    };
  }, exported);
  expect(roundTrip).toEqual({
    initialName:"Ready to run", conditions:[{ condition:"Advance", mode:"NC" }, { condition:"Advance", mode:"NO" }]
  });
  await importXml("two-initial-steps.xml", exported.replace('initialStep="false"', 'initialStep="true"'));
  await expect(page.locator("#toast")).toContainText("exactly one initial step");
  await importXml("latched-action.xml", exported.replace('qualifier="N"', 'qualifier="S"'));
  await expect(page.locator("#toast")).toContainText("only nonstored N actions");
  await expect(ready).toHaveClass(/active/);
});

memberTest("opening a palette result uses the latest saved project and cannot restore a deleted one", async ({ page }) => {
  const writer = await page.context().newPage();
  try {
    await writer.route("**/project-store-fixture", (route) => route.fulfill({
      contentType:"text/html", body:"<!doctype html><title>Second project tab</title>"
    }));
    await writer.goto(new URL("/project-store-fixture", page.url()).href);
    const fixture = { id:"shared-local-project", name:"Saved before search", editorType:"LD", rungs:[], tags:[],
      io:{ inputs:[], outputs:[] }, initialState:{} };
    const deleted = { ...fixture, id:"deleted-local-project", name:"Project removed in another tab" };
    await writer.evaluate(async (projects) => {
      const module = await import("/src/store.js");const cached=JSON.parse(localStorage.getItem(`sb-${new URL(globalThis.ADIGUN_RUNTIME_CONFIG?.supabase?.url||"https://fqcbfnktdvqojyezxeis.supabase.co").hostname.split(".")[0]}-auth-token`)||"null");const store=module.selectProjectStoreWorkspace({namespace:"adigunsps-recent-projects.user:"+encodeURIComponent(cached.user.id)});
      for (const project of projects) await store.save(project);
    }, [fixture, deleted]);
    const search = async (name) => {
      await page.keyboard.press("Control+k");
      await page.locator("#paletteSearch").fill(name);
      const entry = page.getByRole("button", { name:`Project · ${name}`, exact:true });
      await expect(entry).toBeVisible();
      return entry;
    };
    const stale = await search(fixture.name);
    const updated = { ...fixture, name:"Saved in the second tab", properties:{ version:"2" } };
    await writer.evaluate(async (project) => {
      const module = await import("/src/store.js");const cached=JSON.parse(localStorage.getItem(`sb-${new URL(globalThis.ADIGUN_RUNTIME_CONFIG?.supabase?.url||"https://fqcbfnktdvqojyezxeis.supabase.co").hostname.split(".")[0]}-auth-token`)||"null");const store=module.selectProjectStoreWorkspace({namespace:"adigunsps-recent-projects.user:"+encodeURIComponent(cached.user.id)});
      await store.save(project);
    }, updated);
    await stale.click();
    await expect(page.locator("#projectTitle")).toHaveText(updated.name);
    const record = await writer.evaluate(async (id) => {
      const module = await import("/src/store.js");const cached=JSON.parse(localStorage.getItem(`sb-${new URL(globalThis.ADIGUN_RUNTIME_CONFIG?.supabase?.url||"https://fqcbfnktdvqojyezxeis.supabase.co").hostname.split(".")[0]}-auth-token`)||"null");const store=module.selectProjectStoreWorkspace({namespace:"adigunsps-recent-projects.user:"+encodeURIComponent(cached.user.id)});
      return { project:await store.get(id), revisions:(await store.history(id)).length };
    }, fixture.id);
    expect(record.project).toMatchObject({ name:updated.name, properties:{ version:"2" } });
    expect(record.project.lastOpenedAt).toBeGreaterThanOrEqual(record.project.updatedAt);
    expect(record.revisions).toBe(2);

    const removed = await search(deleted.name);
    await writer.evaluate(async (id) => {
      const module = await import("/src/store.js");const cached=JSON.parse(localStorage.getItem(`sb-${new URL(globalThis.ADIGUN_RUNTIME_CONFIG?.supabase?.url||"https://fqcbfnktdvqojyezxeis.supabase.co").hostname.split(".")[0]}-auth-token`)||"null");const store=module.selectProjectStoreWorkspace({namespace:"adigunsps-recent-projects.user:"+encodeURIComponent(cached.user.id)});
      await store.remove(id);
    }, deleted.id);
    await removed.click();
    await expect(page.locator("#toast")).toContainText("Saved project is no longer available");
    await expect(page.locator("#projectTitle")).toHaveText(updated.name);
    const missing = await writer.evaluate(async (id) => {
      const module = await import("/src/store.js");const cached=JSON.parse(localStorage.getItem(`sb-${new URL(globalThis.ADIGUN_RUNTIME_CONFIG?.supabase?.url||"https://fqcbfnktdvqojyezxeis.supabase.co").hostname.split(".")[0]}-auth-token`)||"null");const store=module.selectProjectStoreWorkspace({namespace:"adigunsps-recent-projects.user:"+encodeURIComponent(cached.user.id)});
      return await store.get(id);
    }, deleted.id);
    expect(missing).toBeUndefined();
  } finally {
    await writer.close();
  }
});

test("status strip shows editor and PLC state, local autosave setting, and electrical grid context", async ({ page }) => {
  await page.setViewportSize({ width: 1894, height: 850 });
  await expect(page.locator("#editorReadyStatus")).toHaveText("EDITOR READY");
  await expect(page.locator("#plcPrefix")).toHaveText("PLC:");
  await expect(page.locator("#scanTimeLabel")).toHaveText("Scan:");
  await expect(page.locator("#autosaveStatus")).toHaveText("Local autosave active");
  await expect(page.locator("#gridSizeStatus")).toBeHidden();
  await page.locator('[data-project-view="electrical"]').click();
  await expect(page.locator("#gridSizeStatus")).toHaveText("Grid: 20 px");
  await expect(page.locator("#gridSizeStatus")).toBeVisible();
  await openSettings(page);
  await expect(page.locator("#prefAutosave")).toBeChecked();
  await page.locator("#prefAutosave").uncheck();
  await page.locator("#settingsDone").click();
  await expect(page.locator("#autosaveStatus")).toHaveText("Autosave off");
});

test("global header places offline readiness before Undo, Redo, Save, and Run", async ({ page }) => {
  await page.setViewportSize({ width: 1894, height: 850 });
  await expect(page.locator("#globalQuickCommands #offlineLabel")).toHaveText("Offline ready");
  const state=await page.evaluate(()=>({inHeader:document.querySelector("#offlineLabel").closest("#globalQuickCommands")!==null,commandOrder:[...document.querySelectorAll("#globalQuickCommands button")].map(button=>button.dataset.action)}));
  expect(state.inHeader).toBe(true);
  expect(state.commandOrder).toEqual(["undo","redo","save","run"]);
});

test("wide workspace header keeps five brands and native project/command controls separate", async ({ page }) => {
  await page.setViewportSize({ width: 1894, height: 850 });
  await expect(page.locator('#globalQuickCommands [data-action="run"]')).toHaveAccessibleName("Run simulation");
  await page.locator("#electricalTab").click();
  await expect(page.locator(".electrical-empty")).toHaveCount(0);
  const layout = await page.evaluate(() => {
    const box = (selector) => {
      const rect = document.querySelector(selector).getBoundingClientRect();
      return { x: Math.round(rect.x), width: Math.round(rect.width), height: Math.round(rect.height), right: Math.round(rect.right) };
    };
    return {
      project: box(".project-name"),
      identity: box("#studioView > .topbar > .product-company-identity"),
      brandLinks: [...document.querySelectorAll("#studioView > .topbar .product-company-brands a")].map(link=>({name:link.getAttribute("aria-label"),href:link.getAttribute("href"),right:Math.round(link.getBoundingClientRect().right)})),
      commands: box("#globalQuickCommands"),
      offline: box("#offlineLabel"),
      menus: box(".app-menus"),
      tabs: box(".editor-tabs"),
      left: box(".left-sidebar"),
      right: box(".right-sidebar"),
      topActions: getComputedStyle(document.querySelector(".top-actions")).display,
      commandLabels: [...document.querySelectorAll("#globalQuickCommands button")].map((button) => button.innerText.trim()),
    };
  });
  expect(layout.brandLinks.map(link=>link.name)).toEqual(["Elektroniker","Trading","AI","Evangelist","Politics"]);
  for(const link of layout.brandLinks) { expect(link.href).toBe(`https://hephzibahbehulah.com/brands/${link.name.toLowerCase()}`);expect(link.right).toBeLessThanOrEqual(layout.identity.right); }
  const corporateLink=page.locator('#studioView > .topbar a[href="https://hephzibahbehulah.com/brands/elektroniker"]');
  await expect(corporateLink).toHaveAttribute('target','_blank');
  await expect(corporateLink).toHaveAttribute('rel','noopener noreferrer');
  const popupPromise=page.waitForEvent('popup');await corporateLink.click();const popup=await popupPromise;await popup.close();
  await expect(page.locator("#productLocalInfo")).not.toBeVisible();
  await expect(page.locator("#studioView")).toBeVisible();
  await expect(page).toHaveURL(/#studio/);
  expect(layout.project.x).toBeGreaterThanOrEqual(layout.identity.right);
  expect(layout.project.right).toBeLessThanOrEqual(layout.offline.x);
  expect(layout.offline.x).toBeGreaterThan(1200);
  expect(layout.commands.right).toBeLessThanOrEqual(1876);
  expect(layout.menus.height).toBe(39);
  expect(layout.tabs.height).toBe(52);
  expect(layout.left.width).toBe(270);
  expect(layout.right.width).toBe(339);
  expect(layout.topActions).toBe("flex");
  const account = page.locator("#accountButton");
  await expect(account).toBeVisible();
  const accountBox = await account.boundingBox();
  expect(accountBox.x).toBeGreaterThanOrEqual(layout.commands.right);
  expect(accountBox.x + accountBox.width).toBeLessThanOrEqual(1894);
  await account.click();
  await expect(page.locator("#modal")).toBeVisible();
  await page.locator("#modal .modal-close").click();
  expect(layout.commandLabels).toEqual(["↶", "↷", "▣ Save", "▶"]);

  await page.locator('[data-app-menu="project"]').click();
  await page.getByRole("menuitem", { name: "Account", exact: true }).click();
  await expect(page.locator("#modal")).toBeVisible();
});

test.describe("Product OTP account flow", () => {
 test.use({ serviceWorkers:"block" });
 test("product account registration and sign-in each require their own email OTP", async ({ page }) => {
  const email="otp-registration@example.test",password="Synthetic SPS password 42",memberId=randomUUID();
  const member={id:memberId,email,is_anonymous:false,email_confirmed_at:new Date().toISOString(),app_metadata:{},user_metadata:{}};
  const expiry=Math.floor(Date.now()/1000)+3600;
  const token=[{alg:"HS256",typ:"JWT"},{sub:memberId,aud:"authenticated",role:"authenticated",exp:expiry},{fixture:"not-a-real-server-signature"}].map(part=>Buffer.from(JSON.stringify(part)).toString("base64url")).join(".");
  let registered=false,signedIn=false,challenge=null;const requests=[];
  await page.route("**/runtime-config.js*",async route=>{const response=await route.fetch();const text=await response.text();expect(text).toContain('"productAccount":false');expect(text).toContain('"productAccountForm":false');await route.fulfill({response,body:text.replace('"productAccountForm":false','"productAccountForm":true')});});
  await page.route(/https:\/\/[^/]+\.supabase\.co\/auth\/v1\/user/,route=>signedIn&&route.request().method()==="GET"?route.fulfill({json:member,headers:{"access-control-allow-origin":"*"}}):route.fallback());
  await page.route(/https:\/\/[^/]+\.supabase\.co\/rest\/v1\/rpc\/adigun_has_verified_product_session/,route=>route.request().method()==="POST"?route.fulfill({json:signedIn,headers:{"access-control-allow-origin":"*"}}):route.fallback());
  await page.route("**/api/account",async route=>{
    const body=route.request().postDataJSON();requests.push(body);
    if(body.step==="begin"){
      expect(body.email).toBe(email);expect(body.password).toBe(password);
      expect(body.mode).toBe(registered?"sign-in":"register");challenge=body.mode;
      return route.fulfill({json:{step:"verify"}});
    }
    expect(body.step).toBe("verify");expect(challenge).not.toBeNull();
    if(body.code!=="123456")return route.fulfill({status:401,json:{error:"invalid-or-expired-email-code"}});
    if(challenge==="register"){registered=true;challenge=null;return route.fulfill({json:{step:"registered"}});}
    signedIn=true;challenge=null;return route.fulfill({json:{step:"signed-in",session:{access_token:token,refresh_token:"synthetic-refresh-only"}}});
  });
  await page.reload();
  await page.locator("#accountButton").click();await page.locator("#accountEmail").fill(email);await page.locator("#accountPassword").fill(password);
  await page.locator("#accountProductRegister").click();await expect(page.locator("#accountOtp")).toBeVisible();
  await expect(page.locator("#accountButton")).toHaveAttribute("data-account-state","guest");
  await page.locator("#accountOtp").fill("123456");await page.locator("#accountVerifyOtp").click();
  await expect(page.locator("#accountFeedback")).toHaveText("Account created. Sign in with your AdigunSPs password.");
  expect(registered).toBe(true);expect(signedIn).toBe(false);
  await expect(page.locator("#accountButton")).toHaveAttribute("data-account-state","guest");
  await page.locator("#accountPassword").fill(password);await page.locator("#accountProductSignIn").click();await expect(page.locator("#accountOtp")).toBeVisible();
  await page.locator("#accountOtp").fill("000000");await page.locator("#accountVerifyOtp").click();
  await expect(page.locator("#accountFeedback")).toHaveText("That code is incorrect or expired.");expect(signedIn).toBe(false);
  await page.locator("#accountOtp").fill("123456");await page.locator("#accountVerifyOtp").click();
  await expect(page.locator("#accountButton")).toHaveAttribute("data-account-state","member");
  await expect(page.locator("#accountButton")).toHaveCSS("color","rgb(70, 195, 123)");
  expect(requests.map(request=>request.step==="begin"?request.mode:request.step)).toEqual(["register","verify","sign-in","verify","verify"]);
});
});

test("global Run action matches the reference simulation label without losing its command", async ({ page }) => {
  await page.setViewportSize({ width: 1894, height: 850 });
  const run=page.locator("#globalQuickCommands [data-action=\"run\"]");
  await expect(run).toBeVisible();
  await expect(run).toHaveAttribute("aria-label","Run simulation");
  await expect(run.locator("span")).toHaveText("Run simulation");
  await expect(run).toHaveCSS("text-transform","uppercase");
  expect((await run.boundingBox()).width).toBe(44);
  await expect(run).toHaveAttribute("title", "Run simulation");
  await expect(run.locator("span")).toBeHidden();
  await page.setViewportSize({ width: 1366, height: 768 });
  await expect(page.locator('.toolbar [data-action="run"]')).toHaveAccessibleName("Run");
});

test("fresh AdigunSPs workspaces use the approved dark interface by default", async ({ page }) => {
  await expect(page.locator("body")).toHaveAttribute("data-theme", "dark");
});

test("project explorer switches between the existing logic, electrical, and HMI workspaces", async ({ page }) => {
  const activeEditor = page.locator('.editor-tabs [aria-current="page"]');
  await expect(activeEditor).toHaveAttribute("id", "logicTab");
  await expect(page.locator(".editor-tabs .tab-add")).toHaveAccessibleName("Add rung");
  await page.locator('[data-project-view="electrical"]').click();
  await expect(page.locator("#electricalPane")).toBeVisible();
  await expect(activeEditor).toHaveAttribute("id", "electricalTab");
  await expect(page.locator('[data-project-view="electrical"]')).toHaveAttribute("aria-current", "page");
  await page.locator('[data-project-view="hmi"]').click();
  await expect(page.locator("#hmiPane")).toBeVisible();
  await expect(activeEditor).toHaveAttribute("id", "hmiTab");
  await expect(page.locator('[data-project-view="hmi"]')).toHaveAttribute("aria-current", "page");
  await page.locator("#logicTab").press("Enter");
  await expect(activeEditor).toHaveAttribute("id", "logicTab");
  await expect(page.locator('[data-project-view="logic"]')).toHaveAttribute("aria-current", "page");
  await page.locator('[data-project-view="logic"]').click();
  await expect(page.locator("#logicTab")).toHaveClass(/active/);
  await expect(page.locator('[data-project-view="logic"]')).toHaveAttribute("aria-current", "page");
  await expect(page.locator('.toolbar [data-action="examples"]')).toHaveCount(1);
});

test("project header shows the reference breadcrumb at desktop widths and localizes it", async ({ page }) => {
  await page.setViewportSize({ width: 1894, height: 850 });
  await expect(page.locator("#projectTitle")).toBeVisible();
  await expect(page.locator("#workspaceBreadcrumb")).toHaveText("Main program");
  await cycleLanguage(page);
  await expect(page.locator("#workspaceBreadcrumb")).toHaveText("Hauptprogramm");
  await expect(page.locator(".editor-tabs .tab-add")).toHaveAccessibleName("Netzwerk hinzufügen");
  await page.setViewportSize({ width: 1366, height: 768 });
  await expect(page.locator("#workspaceBreadcrumb")).toBeHidden();
});

test("command search matches the labeled reference field and opens the existing searchable palette", async ({ page }) => {
  await page.setViewportSize({ width: 1894, height: 850 });
  const search = page.getByRole("button", { name: "Search all commands" });
  await expect(search).toBeVisible();
  expect((await search.boundingBox()).width).toBeGreaterThanOrEqual(180);
  await search.click();
  await expect(page.locator("#paletteSearch")).toBeVisible();
  await page.locator("#paletteSearch").fill("New project");
  await expect(page.locator("#paletteResults")).toContainText("New project");
  await page.keyboard.press("Escape");
  await cycleLanguage(page);
  await expect(page.getByRole("button", { name: "Befehle suchen" })).toBeVisible();
});

test("electrical workspace uses one compact status row and docks the bot without hiding editor status elsewhere", async ({ page }) => {
  await page.setViewportSize({ width:1894, height:850 });
  await page.locator("#electricalTab").click();
  await expect(page.locator("#offlineLabel")).toBeVisible();
  await expect(page.locator(".editor-footer")).toBeHidden();
  await expect(page.locator(".corporate-footer")).toBeVisible();
  await expect(page.locator("#corporateFooterLinks a")).toHaveCount(9);
  const electricalLayout=await page.evaluate(()=>{
    const box=(selector)=>{const r=document.querySelector(selector).getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height}};
    return {status:box(".statusbar"),bot:box(".floating-bot"),board:box(".electrical-board-wrap"),offlineInHeader:document.querySelector("#offlineLabel").closest("#globalQuickCommands")!==null};
  });
  expect(electricalLayout.status.height).toBe(59);
  expect((await page.locator(".statusbar-main").boundingBox()).height).toBe(35);
  const company=await page.locator(".corporate-footer").boundingBox();
  expect(electricalLayout.bot.bottom).toBeLessThanOrEqual(company.y);
  expect(electricalLayout.bot.top).toBeGreaterThanOrEqual(electricalLayout.status.top);
  expect(electricalLayout.bot.bottom).toBeLessThanOrEqual(electricalLayout.status.bottom+1);
  expect(electricalLayout.board.bottom).toBeLessThanOrEqual(electricalLayout.status.top);
  expect(electricalLayout.offlineInHeader).toBe(true);

  await page.locator("#logicTab").click();
  await expect(page.locator(".editor-footer")).toBeVisible();
  await expect(page.locator(".corporate-footer")).toBeVisible();
  expect(await page.locator("#offlineLabel").evaluate((node)=>node.closest("#globalQuickCommands")!==null)).toBe(true);
});

test("editor visual matrix keeps all workspaces usable at required viewports", async ({ page }) => {
  test.setTimeout(90_000);
  const project = {
    name: "Workspace visual example", editorType: "LD",
    tags: [{ name: "Start", type: "BOOL", role: "input" }, { name: "Lamp", type: "BOOL", role: "output" }],
    io: { inputs: ["Start"], outputs: ["Lamp"] },
    rungs: [{ id: "lamp", branches: [[{ tag: "Start", mode: "NO" }]], coil: "Lamp" }],
    fbdBlocks: [{ id: "invert", type: "NOT", inputs: ["Start"], outputTag: "Lamp", x: 60, y: 60 }],
    stSource: "Lamp := NOT Start;",
    sfc: { initialStep: "idle", outputs: ["Lamp"], steps: [
      { id: "idle", name: "Idle", actions: [] }, { id: "run", name: "Running", actions: ["Lamp"] }
    ], transitions: [{ id: "start", from: "idle", to: "run", condition: "Start", mode: "NO" }] },
    hmi: { title: "Main panel", widgets: [
      { id: "switch", type: "switch", label: "Start", tag: "Start", col: 1, row: 1 },
      { id: "lamp", type: "lamp", label: "Lamp", tag: "Lamp", col: 2, row: 1 }
    ] },
    electrical: { components: [
      { id: "s1", type: "pushbuttonNO", reference: "S1", label: "Start", x: 40, y: 60, terminals: ["13", "14"] },
      { id: "h1", type: "pilotLamp", reference: "H1", label: "Lamp", x: 280, y: 60, terminals: ["X1", "X2"] }
    ], wires: [{ id: "lamp-wire", from: { componentId: "s1", terminal: "14" }, to: { componentId: "h1", terminal: "X1" } }] }
  };
  await page.locator("#fileInput").setInputFiles({
    name: "workspace-visual-example.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project))
  });
  await expect(page.locator("#projectTitle")).toHaveText(project.name);
  if (process.env.ADIGUNSP_EDITOR_SCREENSHOT_DIR) await expect(page.locator("#toast")).not.toHaveClass(/\bshow\b/);
  const editors = [
    { mode: "LD", panel: "#canvasWrap", content: ".rung" },
    { mode: "FBD", panel: "#fbdPane", content: ".fbd-block" },
    { mode: "ST", panel: "#stPane", content: "#stSource" },
    { mode: "SFC", panel: "#sfcPane", content: ".sfc-step" },
    { mode: "HMI", button: "#hmiTab", panel: "#hmiPane", content: ".hmi-widget" },
    { mode: "Electrical", button: "#electricalTab", panel: "#electricalPane", content: ".electrical-component" }
  ];
  for (const { mode, button, panel, content } of editors) {
    await page.setViewportSize({ width: 1280, height: 768 });
    if (button) await page.locator(button).click();
    else await page.locator("#editorMode").selectOption(mode);
    const editor = page.locator(panel);
    await expect(editor.locator(content).first()).toBeVisible();

    for (const { width, height, minBoardHeight } of viewportCases) {
      await page.setViewportSize({ width, height });
      const context = `${mode} at ${width}×${height}`;
      const bounds = await editor.boundingBox();
      const dock = await page.locator(".editor-area").boundingBox();
      expect(bounds.height, `${context} has usable editor height`).toBeGreaterThanOrEqual(minBoardHeight);
      const tabs = await page.locator(".editor-tabs").boundingBox();
      expect(bounds.y + 1, `${context} editor stays below its tabs`).toBeGreaterThanOrEqual(tabs.y + tabs.height);
      expect(bounds.x + bounds.width, `${context} editor stays within its dock`).toBeLessThanOrEqual(dock.x + dock.width + 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${context} has no page overflow`).toBeLessThanOrEqual(width);
      if (process.env.ADIGUNSP_EDITOR_SCREENSHOT_DIR) {
        const filename = `${mode.toLowerCase()}-${width}x${height}.png`;
        await page.screenshot({ path: `${process.env.ADIGUNSP_EDITOR_SCREENSHOT_DIR}/${filename}`, animations: "disabled" });
      }
    }
  }
});

test("Canvas panels independently hide controls and recover the full editor", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const canvas = page.locator("#canvasWrap");
  const menu = page.getByText("Canvas panels", { exact: true });
  const toolbar = page.getByRole("navigation", { name: "Main commands" });
  await menu.click();
  await page.getByRole("checkbox", { name: "Toolbar", exact: true }).uncheck();
  await expect(toolbar).toBeHidden();
  await expect(page.locator(".topbar")).toBeVisible();
  await page.getByRole("button", { name: "Hide all", exact: true }).click();
  await expect(page.locator(".topbar")).toBeHidden();
  await expect.poll(() => canvas.boundingBox()).toEqual({ x: 0, y: 0, width: 1440, height: 900 });
  await menu.click();
  await page.getByRole("button", { name: "Restore all", exact: true }).click();
  await expect(toolbar).toBeVisible();
  await page.locator("#electricalTab").click();
  await expect(page.locator("#electricalBoard")).toBeVisible();
  await page.locator("#logicTab").click();
  await page.setViewportSize({ width: 390, height: 844 });
  await menu.click();
  await page.getByRole("checkbox", { name: "Project explorer", exact: true }).check();
  await expect(page.locator(".left-sidebar")).toBeVisible();
});

test("electrical workspace stays usable without overlap at required viewports", async ({ page }) => {
  await page.locator("#electricalTab").click();
  await expect(page.locator("#electricalBoard")).toBeVisible();

  for (const viewport of viewportCases) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    if (viewport.width <= 760) {
      await page.locator("#panelLayoutButton").click();
      await expect(page.locator("#mobileProjectPanel")).toBeVisible();
      await page.locator("#mobileProjectPanel").click();
      await expect(page.locator(".workspace")).toHaveClass(/mobile-left-open/);
    }
    const board = page.locator(".electrical-board-wrap");
    const boardBox = await board.boundingBox();
    const toolbarBox = await page.locator("#electricalToolboxDock .electrical-toolbar").boundingBox();
    const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const overflowNodes = await page.evaluate(() => { const board = document.querySelector(".electrical-board-wrap"); return [...document.body.querySelectorAll("*")].map((element) => {
      const box = element.getBoundingClientRect();
      const parent = element.parentElement;
      const style = getComputedStyle(parent || element);
      return { tag:element.tagName, id:element.id, className:typeof element.className === "string" ? element.className.slice(0,80) : "", right:Math.round(box.right), parent:`${parent?.tagName || ""}#${parent?.id || ""}.${String(parent?.className || "").slice(0,60)}`, parentOverflowX:style.overflowX, insideBoard:Boolean(board?.contains(element)) };
    }).filter((element) => element.right > innerWidth + 1 && element.right <= innerWidth + 40 && !element.insideBoard).sort((a,b) => b.right - a.right).slice(0,12); });
    const overlap = boardBox && toolbarBox && toolbarBox.x < boardBox.x + boardBox.width && toolbarBox.x + toolbarBox.width > boardBox.x && toolbarBox.y < boardBox.y + boardBox.height && toolbarBox.y + toolbarBox.height > boardBox.y;

    expect(boardBox, `${viewport.width}x${viewport.height}: board is rendered`).not.toBeNull();
    expect(boardBox.height, `${viewport.width}x${viewport.height}: useful board height`).toBeGreaterThanOrEqual(viewport.minBoardHeight);
    expect(documentWidth, `${viewport.width}x${viewport.height}: no page horizontal overflow; nearby elements: ${JSON.stringify(overflowNodes)}`).toBeLessThanOrEqual(viewport.width);
    expect(toolbarBox, `${viewport.width}x${viewport.height}: electrical tools remain docked`).not.toBeNull();
    if (viewport.width > 760) expect(overlap, `${viewport.width}x${viewport.height}: toolbox does not overlap board`).toBe(false);
    await expect(page.locator("#inspectorContent .electrical-inspector")).toHaveCount(1);
    await expect(page.locator("#electricalPane .electrical-inspector")).toHaveCount(0);
    if (viewport.width <= 760) await page.locator('[data-mobile-drawer-close="left"]').click();
  }
});

test.describe("touch workspace", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test("both mobile drawers open and close by touch", async ({ page }) => {
    await page.locator("#electricalTab").tap();
    const workspace = page.locator(".workspace");

    await page.locator("#panelLayoutButton").tap();
    await page.locator("#mobileProjectPanel").tap();
    await expect(workspace).toHaveClass(/mobile-left-open/);
    await expect(page.locator(".electrical-toolbox-dock")).toBeVisible();
    await page.locator('[data-mobile-drawer-close="left"]').tap();
    await expect(workspace).not.toHaveClass(/mobile-left-open/);

    await page.locator("#panelLayoutButton").tap();
    await page.locator("#mobileInspectorPanel").tap();
    await expect(workspace).toHaveClass(/mobile-right-open/);
    await expect(page.locator("#inspectorContent")).toBeVisible();
    await page.locator('[data-mobile-drawer-close="right"]').tap();
    await expect(workspace).not.toHaveClass(/mobile-right-open/);
    await expect(page.locator(".electrical-board")).toBeVisible();
  });
});

test("mobile drawer keyboard focus enters each drawer and returns on Escape", async ({ page }) => {
  const phoneLayout = () => page.evaluate(() => matchMedia("(max-width: 760px)").matches);
  await page.setViewportSize({ width:390, height:844 });
  await expect.poll(phoneLayout).toBe(true);
  const opener = page.locator("#panelLayoutButton");
  for (const [side, choice] of [["left", "#mobileProjectPanel"], ["right", "#mobileInspectorPanel"]]) {
    await opener.press("Enter");
    await page.locator(choice).press("Enter");
    const close = page.locator(`[data-mobile-drawer-close="${side}"]`);
    await expect(close).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(close).toBeHidden();
    await expect(opener).toBeFocused();
    for (const backwards of [true, false]) {
      await opener.press("Enter");
      await page.locator(choice).press("Enter");
      await page.locator(`.${side}-sidebar`).evaluate((drawer, backwards) => {
        const stops = [...drawer.querySelectorAll("a[href],button,input,select,textarea,[tabindex]")]
          .filter((element) => element.tabIndex >= 0 && !element.matches(":disabled") &&
            element.getClientRects().length && getComputedStyle(element).visibility === "visible");
        (backwards ? stops[0] : stops.at(-1)).focus();
      }, backwards);
      await page.keyboard.press(backwards ? "Shift+Tab" : "Tab");
      await expect(close).toBeHidden();
      await expect(opener).toBeFocused();
    }
    await opener.press("Enter");
    await page.locator(choice).press("Enter");
    await page.setViewportSize({ width:1024, height:768 });
    await expect.poll(phoneLayout).toBe(false);
    await expect(page.locator(".workspace")).not.toHaveClass(/mobile-(left|right)-open/);
    await page.setViewportSize({ width:390, height:844 });
    await expect.poll(phoneLayout).toBe(true);
    await expect(close).toBeHidden();
  }
});

test("inspector and mobile drawer keyboard controls expose the current panel", async ({ page }) => {
  await page.setViewportSize({ width:390, height:844 });
  await expect.poll(() => page.evaluate(() => matchMedia("(max-width: 760px)").matches)).toBe(true);
  await page.locator("#panelLayoutButton").press("Enter");
  await page.locator("#mobileInspectorPanel").press("Enter");
  const properties = page.getByRole("button", { name:/^properties$/i });
  const issues = page.getByRole("button", { name:/^issues$/i });
  await expect(properties).toHaveAttribute("aria-pressed", "true");
  await issues.press("Enter");
  await expect(issues).toHaveAttribute("aria-pressed", "true");
  await expect(properties).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("region", { name:/^issues$/i })).toBeVisible();
  await expect(page.locator("#inspectorContent")).toBeHidden();
  const watch = page.getByRole("button", { name:/^watch$/i });
  await expect(watch).toHaveAttribute("aria-haspopup", "dialog");
  await watch.press("Enter");
  await expect(page.getByRole("dialog", { name:/Watch table/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(issues).toHaveAttribute("aria-pressed", "true");
  await properties.press("Space");
  await expect(page.getByRole("region", { name:/^properties$/i })).toBeVisible();
  await expect(issues).toHaveAttribute("aria-pressed", "false");
});

test("contextual toolboxes keep the existing editor actions reachable", async ({ page }) => {
  await expect(page.locator("#electricalTab")).toHaveAttribute("aria-label", "Components / Schematic");
  const logicTab = page.locator("#logicTab");
  const mode = page.locator("#editorMode");
  for (const editor of ["LD", "FBD", "ST", "SFC"]) {
    await logicTab.click();
    await mode.selectOption(editor);
    const group = page.locator(`#editorToolboxDock [data-editor-toolbox-mode="${editor}"]`);
    await expect(group).toBeVisible();
    await expect(group.locator("button:visible").first()).toBeVisible();
  }

  await page.locator("#hmiTab").click();
  const hmiTools = page.locator('#editorToolboxDock [data-editor-toolbox-mode="HMI"]');
  await expect(hmiTools).toBeVisible();
  await expect(hmiTools.locator("[data-hmi-add]:visible")).toHaveCount(4);

  await page.locator("#electricalTab").click();
  await expect(page.locator("#electricalToolboxDock .electrical-toolbox-heading h2")).toHaveText("COMPONENT TOOLS");
  await expect(page.locator("#electricalToolboxDock .electrical-toolbox-heading span")).toHaveText("ACTIVE");
  await expect(page.locator("#electricalToolboxDock .electrical-toolbar [data-electrical-action]")).toHaveCount(8);
  await expect(page.locator('#electricalToolboxDock [data-electrical-action="select"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#electricalLibraryWorkflows > h2")).toHaveText("LIBRARY & WORKFLOWS");
  await page.locator("#electricalLibraryWorkflows > .electrical-library-link").click();
  await expect(page.locator("#electricalPalette")).toBeFocused();
  const simulatedWorkflow = page.locator("#electricalSimulationWorkflow");
  await expect(simulatedWorkflow.locator("summary")).toHaveText("Simulated I/O / faults");
  await simulatedWorkflow.locator("summary").click();
  await expect(page.locator('#electricalLibraryWorkflows [data-action="faults"]')).toBeVisible();
  await expect(page.locator("#electricalLibraryWorkflows .industrial-catalog > summary")).toContainText("Manufacturer references");
  await page.locator("#electricalLibraryWorkflows .industrial-catalog > summary").click();
  await expect(page.locator("#electricalToolboxDock .industrial-catalog li").first()).toBeVisible();
  await page.locator('#electricalLibraryWorkflows [data-action="faults"]').click();
  const faultDialog = page.locator("#modal");
  await expect(faultDialog).toHaveAccessibleName(await faultDialog.getByRole("heading", { level:2 }).textContent());
  await page.keyboard.press("Escape");
  await expect(page.locator("#modal")).toBeHidden();
  await page.locator("#logicTab").click();
  await expect(page.locator('.toolbar .sim-tools [data-action="faults"]')).toHaveCount(1);
  await expect(page.locator('#electricalLibraryWorkflows [data-action="faults"]')).toHaveCount(0);
});

test("approved wide Electrical layout keeps the compact toolbox and project workflows in view", async ({ page }) => {
  await page.setViewportSize({ width: 1894, height: 850 });
  await page.locator("#electricalTab").click();
  await expect(page.locator('.project-tree [data-action="examples"]')).toBeHidden();
  await expect(page.locator("#electricalModelSearch")).toHaveAttribute("placeholder", "Find component or instruction");
  await expect(page.locator("#electricalPalette")).toBeVisible();
  await expect(page.locator('#electricalToolboxDock [data-electrical-action="delete"]')).toBeHidden();
  await expect(page.locator("#electricalLibraryWorkflows > .electrical-library-link")).toBeVisible();
  await expect(page.locator("#electricalLibraryWorkflows .industrial-catalog > summary")).toBeInViewport();
  await expect(page.locator("#electricalSimulationWorkflow > summary")).toBeInViewport();

  const positions = await page.evaluate(() => {
    const y = (selector) => document.querySelector(selector).getBoundingClientRect().y;
    return {
      search: y("#electricalModelSearch"), palette: y("#electricalPalette"),
      place: y('#electricalToolboxDock [data-electrical-action="add"]'),
      select: y('#electricalToolboxDock [data-electrical-action="select"]'),
      rotate: y('#electricalToolboxDock [data-electrical-action="rotate"]'),
      library: y("#electricalLibraryWorkflows > h2"),
      generic: y("#electricalLibraryWorkflows > .electrical-library-link"),
      manufacturer: y("#electricalLibraryWorkflows .industrial-catalog > summary"),
      faults: y("#electricalSimulationWorkflow > summary")
    };
  });
  expect(positions.search).toBeGreaterThanOrEqual(347);
  expect(positions.search).toBeLessThanOrEqual(359);
  expect(positions.palette).toBeGreaterThanOrEqual(396);
  expect(positions.palette).toBeLessThanOrEqual(413);
  expect(positions.place).toBeGreaterThanOrEqual(449);
  expect(positions.place).toBeLessThanOrEqual(466);
  expect(positions.select).toBeGreaterThanOrEqual(504);
  expect(positions.select).toBeLessThanOrEqual(521);
  expect(positions.rotate).toBeGreaterThanOrEqual(554);
  expect(positions.rotate).toBeLessThanOrEqual(571);
  expect(positions.library).toBeGreaterThanOrEqual(627);
  expect(positions.library).toBeLessThanOrEqual(639);
  expect(positions.generic).toBeGreaterThanOrEqual(650);
  expect(positions.generic).toBeLessThanOrEqual(662);
  expect(positions.manufacturer).toBeGreaterThanOrEqual(690);
  expect(positions.manufacturer).toBeLessThanOrEqual(702);
  expect(positions.faults).toBeGreaterThanOrEqual(728);
  expect(positions.faults).toBeLessThanOrEqual(740);

  await page.locator('#electricalToolboxDock [data-electrical-action="add"]').click();
  const inspectorDelete = page.locator('#inspectorContent [data-electrical-action="delete"]');
  await expect(inspectorDelete).toBeVisible();
  await inspectorDelete.click();
  await expect(page.locator("#electricalBoard [data-component-id]")).toHaveCount(0);

  await page.locator('[data-app-menu="file"]').click();
  const exampleMenuItem = page.getByRole("menuitem", { name: "Example browser", exact: true });
  await expect(exampleMenuItem).toBeVisible();
  await exampleMenuItem.click();
  await expect(page.locator("#exampleSearch")).toBeVisible();
});

test("opening an example keeps schematic component cards from overlapping", async ({ page }) => {
  await page.setViewportSize({ width: 1894, height: 850 });
  await page.locator('[data-app-menu="file"]').click();
  await page.getByRole("menuitem", { name: "Example browser", exact: true }).click();
  const examples = page.locator("#exampleList [data-example]");
  await expect(examples.first()).toBeVisible();
  await examples.first().click();
  await page.locator("#electricalTab").click();

  const components = page.locator("#electricalBoard .electrical-component");
  await expect(components.first()).toBeVisible();
  const overlaps = await components.evaluateAll((cards) => {
    const boxes = cards.map((card) => {
      const { left, top, right, bottom } = card.getBoundingClientRect();
      return { left, top, right, bottom };
    });
    const collisions = [];
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j];
        if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) {
          collisions.push([i, j]);
        }
      }
    }
    return collisions;
  });
  expect(overlaps).toEqual([]);
});

test("wide Electrical canvas actions align in the compact toolbar", async ({ page }) => {
  await page.setViewportSize({ width: 1894, height: 850 });
  await page.locator("#electricalTab").click();
  const toolbar = page.locator("#electricalCanvasContext");
  const actions = toolbar.locator("button");
  await expect(actions).toHaveCount(10);
  const labels = await actions.evaluateAll((buttons) => buttons.map((button) => button.getAttribute("aria-label")));
  expect(labels).toEqual(["Select", "Connect terminals", "Validate diagram", "Simulate circuit", "Grid 20", "Fit view", "Snap on", "Zoom out", "Zoom in", "Expand"]);
  const yPositions = await actions.evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().y));
  expect(Math.max(...yPositions) - Math.min(...yPositions)).toBeLessThanOrEqual(2);
  await expect(toolbar).toHaveCSS("overflow-y", "hidden");
});

test("electrical canvas exposes the reference-aligned contextual title and actions", async ({ page }) => {
  await page.locator("#electricalTab").click();
  const context = page.locator("#electricalCanvasContext");
  await expect(context).toBeVisible();
  const boardLabel = page.locator(".electrical-board-label");
  await expect(boardLabel).toContainText("MAIN CIRCUIT");
  await expect(boardLabel.locator(".electrical-safety-badge")).toHaveAttribute("aria-label", /Verify all device ratings/);
  const select = context.locator('[data-electrical-action="select"]');
  const wire = context.locator('[data-electrical-action="wire"]');
  await select.click();
  await expect(select).toHaveAttribute("aria-pressed", "true");
  await wire.click();
  await expect(wire).toHaveAttribute("aria-pressed", "true");
  await wire.click();
  await expect(wire).toHaveAttribute("aria-pressed", "false");
  await context.locator('[data-electrical-action="validate"]').click();
  await expect(page.locator("#inspectorContent .electrical-status")).not.toBeEmpty();
});
test("wide board Snap and Expand controls operate on persisted movement and full-screen views", async ({ page }) => {
  await page.setViewportSize({ width: 1894, height: 850 });
  await page.locator("#electricalTab").click();
  const snap = page.locator("#electricalCanvasContext [data-electrical-action=\"snap\"]");
  await expect(snap).toHaveAttribute("title", "Snap on");
  await expect(snap).toHaveAttribute("aria-pressed", "true");
  await snap.click();
  await expect(snap).toHaveAttribute("title", "Snap off");
  await expect(snap).toHaveAttribute("aria-pressed", "false");

  await page.locator('#electricalToolboxDock [data-electrical-action="add"]').click();
  const component = page.locator("#electricalBoard [data-component-id]").first();
  const head = component.locator("[data-drag-component]");
  const start = await head.boundingBox();
  await page.mouse.move(start.x + start.width / 2, start.y + 12);
  await page.mouse.down();
  await page.mouse.move(start.x + start.width / 2 + 13, start.y + 25);
  await page.mouse.up();
  await expect(component).toHaveCSS("left", "133px");
  await expect(component).toHaveCSS("top", "133px");

  await snap.click();
  await expect(snap).toHaveAttribute("title", "Snap on");
  const snappedHead = component.locator("[data-drag-component]");
  const snappedStart = await snappedHead.boundingBox();
  await page.mouse.move(snappedStart.x + snappedStart.width / 2, snappedStart.y + 12);
  await page.mouse.down();
  await page.mouse.move(snappedStart.x + snappedStart.width / 2 + 7, snappedStart.y + 19);
  await page.mouse.up();
  await expect(component).toHaveCSS("left", "140px");
  await expect(component).toHaveCSS("top", "140px");

  const expand = page.locator("#electricalCanvasContext [data-electrical-action=\"expand\"]");
  await expand.click();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.classList.contains("editor-area") || false)).toBe(true);
  await expand.click();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement === null)).toBe(true);
});

test("wide Electrical board frame and labels align with the approved reference", async ({ page }) => {
  await page.setViewportSize({ width: 1894, height: 850 });
  await page.locator("#electricalTab").click();
  const boxes = await page.evaluate(() => {
    const box = (selector) => { const r = document.querySelector(selector).getBoundingClientRect(); return { x:r.x, y:r.y, width:r.width, height:r.height, bottom:r.bottom }; };
    return {
      board:box(".electrical-board-wrap"), drawing:box(".electrical-board-scroll"),
      legend:box(".electrical-canvas-legend"), title:box(".electrical-board-label > strong"),
      caption:box(".electrical-board-label > span"), safety:box(".electrical-safety-badge")
    };
  });
  expect(boxes.drawing.x).toBeGreaterThanOrEqual(305);
  expect(boxes.drawing.x).toBeLessThanOrEqual(310);
  expect(boxes.drawing.y).toBeGreaterThanOrEqual(246);
  expect(boxes.drawing.y).toBeLessThanOrEqual(250);
  expect(boxes.caption.x).toBeGreaterThanOrEqual(330);
  expect(boxes.caption.x).toBeLessThanOrEqual(335);
  expect(boxes.caption.y).toBeGreaterThanOrEqual(268);
  expect(boxes.caption.y).toBeLessThanOrEqual(274);
  expect(boxes.safety.x).toBeGreaterThanOrEqual(480);
  expect(boxes.safety.x).toBeLessThanOrEqual(487);
  expect(boxes.legend.x).toBe(boxes.drawing.x);
  expect(boxes.legend.bottom).toBeGreaterThanOrEqual(756);
  expect(boxes.legend.bottom).toBeLessThanOrEqual(762);
});

test("electrical canvas keeps the connection legend visible beside its scrollable drawing", async ({ page }) => {
  await page.locator("#electricalTab").click();
  const legend = page.locator(".electrical-canvas-legend");
  await expect(legend).toBeVisible();
  await expect(legend).toContainText("Terminal connection");
  await expect(legend).toContainText("Connected signal");
  await expect(page.locator(".electrical-board-scroll #electricalBoard")).toBeVisible();
  const box = await legend.boundingBox();
  const viewport = await page.locator(".electrical-board-wrap").boundingBox();
  expect(box && viewport && Math.abs(box.y + box.height - (viewport.y + viewport.height)) < 2).toBe(true);
});
test("electrical canvas view controls zoom and grid without changing component geometry", async ({ page }) => {
  await page.locator("#electricalTab").click();
  const board = page.locator("#electricalBoard");
  await page.locator("#electricalToolboxDock [data-electrical-action=\"add\"]").click();
  const component = page.locator("#electricalBoard [data-component-id]").first();
  await expect(component).toBeVisible();
  const initialLeft = await component.getAttribute("style");
  await expect(page.locator("[data-electrical-action=\"grid\"]")).toBeVisible();
  await expect(page.locator("[data-electrical-action=\"fit-view\"]")).toBeVisible();
  await expect(page.locator("[data-electrical-zoom]")).toHaveText("100%");
  await page.locator("[data-electrical-action=\"grid\"]").click();
  await expect(board).toHaveClass(/no-grid/);
  await page.locator("[data-electrical-action=\"zoom-in\"]").click();
  await expect(page.locator("[data-electrical-zoom]")).toHaveText("110%");
  expect(await component.getAttribute("style")).toBe(initialLeft);
  await page.locator("[data-electrical-action=\"fit-view\"]").click();
  await expect(page.locator("[data-electrical-zoom]")).not.toHaveText("110%");
});

test("electrical canvas retains its viewport across workspace switches and redraws", async ({ page }) => {
  const electrical = page.locator("#electricalTab");
  const hmi = page.locator("#hmiTab");
  await electrical.press("Enter");
  const canvas = page.locator(".electrical-board-scroll");
  await expect(canvas).toBeVisible();
  const position = () => canvas.evaluate((host) => [host.scrollLeft, host.scrollTop]);
  await canvas.evaluate((host) => host.scrollTo(360, 240));
  await expect.poll(position).toEqual([360, 240]);
  await hmi.press("Enter");
  await expect(hmi).toBeFocused();
  await expect(canvas).toBeHidden();
  await electrical.press("Enter");
  await expect(electrical).toBeFocused();
  await expect.poll(position).toEqual([360, 240]);
  await page.locator('[data-electrical-action="grid"]').click();
  await expect.poll(position).toEqual([360, 240]);
  await page.locator('[data-electrical-action="fit-view"]').click();
  await expect.poll(position).toEqual([0, 0]);
});

test("electrical inspector exposes live rotate, duplicate, and delete actions", async ({ page }) => {
  await page.locator("#electricalTab").click();
  await page.locator("#electricalToolboxDock [data-electrical-action=\"add\"]").click();
  const actions = page.locator("#inspectorContent .electrical-selected-actions");
  const component = page.locator("#electricalBoard [data-component-id]").first();
  await expect(actions.locator('[data-electrical-action="rotate"]')).toBeVisible();
  await expect(actions.locator('[data-electrical-action="duplicate"]')).toBeVisible();
  await expect(actions.locator('[data-electrical-action="delete"]')).toBeVisible();
  await actions.locator('[data-electrical-action="rotate"]').click();
  await expect(component).toHaveAttribute("style", /rotate\(90deg\)/);
  await actions.locator('[data-electrical-action="duplicate"]').click();
  await expect(page.locator("#electricalBoard [data-component-id]")).toHaveCount(2);
  await page.locator("#inspectorContent .electrical-selected-actions [data-electrical-action=\"delete\"]").click();
  await expect(page.locator("#electricalBoard [data-component-id]")).toHaveCount(1);
});

test("electrical duplicate placement avoids rotated component collisions", async ({ page }) => {
  await page.locator("#electricalTab").click();
  const add=page.locator('#electricalToolboxDock [data-electrical-action="add"]');
  const rotate=page.locator('#electricalToolboxDock [data-electrical-action="rotate"]');
  const duplicate=page.locator('#electricalToolboxDock [data-electrical-action="duplicate"]');
  await add.click();
  await add.click();
  await rotate.click();
  const components = page.locator("#electricalBoard [data-component-id]");
  const terminals = page.locator("#electricalBoard [data-terminal-component]");
  await page.locator('#electricalToolboxDock [data-electrical-action="wire"]').click();
  await terminals.first().click();
  await terminals.last().click();
  const wire = page.locator("#electricalBoard .electrical-wire");
  await expect(wire).toHaveCount(1);
  const wireId = await wire.getAttribute("data-wire-id");
  const wirePath = await wire.getAttribute("d");
  await duplicate.click();
  await duplicate.click();

  const boxes=await components.evaluateAll(nodes=>nodes.map(node=>{
    const {left,top,right,bottom}=node.getBoundingClientRect();
    return {left,top,right,bottom};
  }));
  const collisions=[];
  for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
    const a=boxes[i],b=boxes[j];
    if(a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1)collisions.push([i,j]);
  }
  expect(boxes).toHaveLength(4);
  expect(collisions).toEqual([]);

  const componentState = () => components.evaluateAll((nodes) => nodes.map((node) => ({
    id: node.dataset.componentId, left: node.style.left, top: node.style.top, transform: node.style.transform
  })));
  const duplicated = await componentState();
  await page.locator('[data-app-menu="edit"]').click();
  await page.getByRole("menuitem", { name: "Undo", exact: true }).click();
  await expect(components).toHaveCount(3);
  expect(await componentState()).toEqual(duplicated.slice(0, -1));
  await expect(page.locator("#electricalBoard [data-component-id].selected")).toHaveCount(1);
  await expect(duplicate).toBeEnabled();
  await expect(wire).toHaveAttribute("data-wire-id", wireId);
  await expect(wire).toHaveAttribute("d", wirePath);

  await page.locator('[data-app-menu="edit"]').click();
  await page.getByRole("menuitem", { name: "Redo", exact: true }).click();
  await expect(components).toHaveCount(4);
  expect(await componentState()).toEqual(duplicated);
  await expect(wire).toHaveAttribute("data-wire-id", wireId);
  await expect(wire).toHaveAttribute("d", wirePath);
});
test("component toolbox uses the approved placement and wire labels without losing actions", async ({ page }) => {
  await page.setViewportSize({ width: 1894, height: 850 });
  await page.locator("#electricalTab").click();
  const toolbox = page.locator("#electricalToolboxDock");
  const place = toolbox.locator('[data-electrical-action="add"]');
  const wire = toolbox.locator('[data-electrical-action="wire"]');
  await expect(place).toContainText("Place component");
  await expect(wire).toContainText("Connect wire");
  await place.click();
  await expect(page.locator("#electricalBoard [data-component-id]")).toHaveCount(1);
  await cycleLanguage(page);
  await expect(place).toContainText("Komponente platzieren");
  await expect(wire).toContainText("Draht verbinden");
});

test("electrical validation and simulation stay in the canvas action row", async ({ page }) => {
  await page.locator("#electricalTab").click();
  const toolbox = page.locator("#electricalToolboxDock");
  const canvasActions = page.locator("#electricalCanvasContext");
  await expect(toolbox.locator('[data-electrical-action="validate"]')).toBeHidden();
  await expect(toolbox.locator('[data-electrical-action="simulate"]')).toBeHidden();
  await expect(canvasActions.locator('[data-electrical-action="validate"]')).toBeVisible();
  await expect(canvasActions.locator('[data-electrical-action="simulate"]')).toBeVisible();
});

test("electrical inspector disclosures retain terminal details when validation rerenders", async ({ page }) => {
  await page.locator("#electricalTab").click();
  const add = page.locator('#electricalToolboxDock [data-electrical-action="add"]');
  await add.click();
  await add.click();
  const components = page.locator("#electricalBoard [data-component-id]");
  const ids = [await components.nth(0).getAttribute("data-component-id"),await components.nth(1).getAttribute("data-component-id")];
  const terminals = await page.locator(`[data-terminal-component="${ids[0]}"]`).evaluateAll(nodes=>nodes.map(node=>node.dataset.terminal));
  await page.locator('#electricalCanvasContext [data-electrical-action="wire"]').click();
  await page.locator(`[data-terminal-component="${ids[0]}"][data-terminal="${terminals[0]}"]`).click();
  const secondTerminal = await page.locator(`[data-terminal-component="${ids[1]}"]`).first().getAttribute("data-terminal");
  await page.locator(`[data-terminal-component="${ids[1]}"][data-terminal="${secondTerminal}"]`).click();

  const connections = page.locator('#inspectorContent details[data-inspector-section="connections"]');
  const diagnostics = page.locator('#inspectorContent details[data-inspector-section="diagnostics"]');
  await expect(connections.locator("summary")).toContainText("Terminal connections");
  await expect(connections.locator("summary")).toContainText("1");
  await expect(connections).not.toHaveAttribute("open", "");
  await expect(diagnostics.locator("summary")).toContainText("Validation & diagnostics");
  await connections.locator("summary").click();
  await expect(connections.locator(".electrical-wire-row")).toHaveCount(1);
  await page.locator('#electricalCanvasContext [data-electrical-action="validate"]').click();
  await expect(connections).toHaveAttribute("open", "");
  await expect(connections.locator(".electrical-wire-row")).toHaveCount(1);
  await expect(page.locator("#inspectorContent .electrical-status")).toBeVisible();
});
test("electrical inspector identifies the selected component above its editable fields", async ({ page }) => {
  await page.locator("#electricalTab").click();
  await page.locator("#electricalToolboxDock [data-electrical-action=\"add\"]").click();
  const component = page.locator("#electricalBoard [data-component-id]").first();
  const reference = (await component.locator("[data-drag-component]").innerText()).split(" · ")[0];
  const summary = page.locator("#inspectorContent .electrical-selected-component");
  await expect(page.locator("#propertiesTab")).toHaveText("PROPERTIES");
  await expect(page.locator("#inspectorContent .electrical-inspector > h3").filter({hasText:"Properties"})).toHaveCount(0);
  await expect(summary.locator("small")).toContainText("SELECTED COMPONENT");
  await expect(summary.locator("h2")).toContainText(reference);
  await expect(summary.locator("p")).toContainText("simulation model");
  await expect(page.locator("#electricalProperties input[name=\"reference\"]")).toHaveValue(reference);
  const label = page.locator('#electricalProperties input[name="label"]');
  await label.fill("Inspector focus check");
  await label.press("Enter");
  await expect(label).toHaveValue("Inspector focus check");
  await expect(label).toBeFocused();
  const apply = page.locator('#electricalProperties button[type="submit"]');
  await apply.press("Space");
  await expect(apply).toBeFocused();
});

test("Issues tab shows active-workspace validation and returns to properties", async ({ page }) => {
  const issuesTab = page.locator("#issuesTab");
  await issuesTab.click();
  await expect(page.locator("#issuesContent")).toBeVisible();
  await expect(page.locator("#issuesContent")).toContainText("Active workspace issues");
  await expect(page.locator(".issues-count")).toHaveText(/\d+/);
  await page.locator("#editorMode").selectOption("FBD");
  const status = page.locator("#issuesContent").getByRole("status");
  await expect(status).toHaveText(/Errors \d+\. Warnings \d+\./);
  const initial = await status.textContent();
  await page.locator('#editorToolboxDock [data-editor-toolbox-mode="FBD"] [data-action="add-fbd-block"]').click();
  await expect(status).not.toHaveText(initial);
  const repeated = await status.evaluate((element) => {
    const observer = new MutationObserver(() => {});
    observer.observe(element, { childList:true, characterData:true, subtree:true });
    document.querySelector("#issuesTab").click();
    const mutations = observer.takeRecords().length;
    observer.disconnect();
    return mutations;
  });
  expect(repeated).toBe(0);
  await page.locator("#electricalTab").click();
  await issuesTab.click();
  await expect(page.locator("#issuesContent")).toContainText("Active workspace issues");
  await expect(page.locator(".issues-count")).toHaveText(/\d+/);
  await page.locator("#propertiesTab").click();
  await expect(page.locator("#issuesContent")).toBeHidden();
  await expect(page.locator("#inspectorContent")).toBeVisible();
});
test("electrical component search filters models and restores the full picker", async ({ page }) => {
  await page.locator("#electricalTab").click();
  const search = page.locator("#electricalToolboxDock #electricalModelSearch");
  const palette = page.locator("#electricalToolboxDock #electricalPalette");
  const add = page.locator('#electricalToolboxDock [data-electrical-action="add"]');
  await expect(search).toBeVisible();
  const allModels = await palette.locator("option").count();
  await search.fill("motor");
  await expect(palette.locator("option")).toHaveCount(5);
  await expect(palette.locator("option").filter({ hasText: "WEG W22 IE2 three-phase motor" })).toHaveCount(1);
  await expect(add).toBeEnabled();
  await search.fill("no-model-can-match-this");
  await expect(palette.locator("option")).toHaveCount(1);
  await expect(palette.locator("option")).toHaveText("No matching model.");
  await expect(palette).toBeDisabled();
  await expect(add).toBeDisabled();
  await search.fill("");
  await expect(palette.locator("option")).toHaveCount(allModels);
  await expect(add).toBeEnabled();
  await search.fill("3209549");
  await expect(palette.locator("option")).toHaveCount(1);
  await expect(palette.locator("option")).toContainText("PT 2,5-TWIN");
  await add.click();
  const terminal = page.locator('#electricalBoard [data-component-type="phoenixPT25Twin"]');
  await expect(terminal.locator("[data-terminal]")).toHaveText(["1", "2", "3"]);
  await search.fill("3212316");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const disconnect = page.locator('#electricalBoard [data-component-type="phoenixPT25KnifeDisconnect"]');
  await expect(disconnect.locator("[data-terminal]")).toHaveText(["1", "2"]);
  const knifeClosed = page.locator('#electricalProperties input[name="closed"]');
  await expect(knifeClosed).toBeChecked();
  await knifeClosed.uncheck();
  await page.locator("#electricalProperties button[type=submit]").click();
  await expect(knifeClosed).not.toBeChecked();
  await search.fill("2966171");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const interfaceRelay = page.locator('#electricalBoard [data-component-type="phoenixPlcRsc24Dc21"]');
  await expect(interfaceRelay.getByRole("button", { name:/A2.*Negative control input/ })).toBeEnabled();
  await expect(interfaceRelay.getByRole("button", { name:/14.*Normally open contact/ })).toBeEnabled();
  await search.fill("6ES7212-1HG50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const relayCpu = page.locator('#electricalBoard [data-component-type="siemensS71212CG2Relay"]');
  await expect(relayCpu.locator("[data-terminal]")).toHaveCount(23);
  await expect(relayCpu.getByRole("button", { name: /X80-3.*unassigned/ })).toBeDisabled();
  await search.fill("6ES7221-1BH50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const inputModule = page.locator('#electricalBoard [data-component-type="siemensSM1221G2DI16"]');
  await expect(inputModule.locator("[data-terminal]")).toHaveCount(20);
  await expect(inputModule.getByRole("button", { name: /X11-2.*common 4M/ })).toBeEnabled();
  await expect(page.locator('#electricalProperties input[name="mapAddress:I1"]')).toHaveValue("I1.0");
  const cpuId = await relayCpu.getAttribute("data-component-id");
  const backplane = page.getByRole("combobox", { name: "Backplane CPU" });
  await backplane.selectOption(cpuId);
  await page.locator("#electricalProperties button[type=submit]").click();
  await expect(backplane).toHaveValue(cpuId);
  await search.fill("6ES7222-5HH50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const relayModule = page.locator('#electricalBoard [data-component-type="siemensSM1222G2Relay16"]');
  await expect(relayModule.locator(".electrical-port")).toHaveCount(28);
  await expect(relayModule.locator("[data-terminal]")).toHaveCount(22);
  await expect(relayModule.locator(".port-left")).toHaveCount(14);
  await expect(relayModule.locator(".port-right")).toHaveCount(14);
  await expect(relayModule.getByRole("button", { name: /X11-3.*unassigned/ })).toBeDisabled();
  await expect(page.locator('#electricalProperties input[name="mapAddress:Q1"]')).toHaveValue("Q0.6");
  await expect(relayModule.getByRole("button", { name: /X11-14.*common 2L/ })).toBeEnabled();
  await backplane.selectOption(cpuId);
  await page.locator("#electricalProperties button[type=submit]").click();
  await expect(backplane).toHaveValue(cpuId);
  await search.fill("6ES7222-5BH50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const transistorModule = page.locator('#electricalBoard [data-component-type="siemensSM1222G2Transistor16"]');
  await expect(transistorModule.locator("[data-terminal]")).toHaveCount(20);
  await expect(transistorModule.getByRole("button", { name:/X11-2.*Output group 2M/ })).toBeEnabled();
  await search.fill("6ES7231-4HF50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const analogModule = page.locator('#electricalBoard [data-component-type="siemensSM1231G2AI8"]');
  await expect(analogModule.locator("[data-terminal]")).toHaveCount(18);
  await expect(analogModule.getByRole("button", { name:/X10-9.*unassigned/ })).toBeDisabled();
  await expect(analogModule.getByRole("button", { name:/X11-9.*Differential analog input AI 7/ })).toBeEnabled();
  const inputRanges = page.locator('#electricalProperties select[name="analogInputRanges"]');
  await expect(inputRanges).toHaveCount(4);
  await expect(inputRanges.nth(3)).toHaveValue("V10");
  await inputRanges.nth(3).selectOption("mA4-20");
  await page.locator("#electricalProperties button[type=submit]").click();
  await expect(inputRanges.nth(3)).toHaveValue("mA4-20");
  await expect(inputRanges.nth(0)).toHaveValue("V10");
  await search.fill("Two-wire loop-powered transmitter");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const transmitter = page.locator('#electricalBoard [data-component-type="analogLoopCurrentSource"]');
  await expect(transmitter.locator("[data-terminal]")).toHaveText(["L+", "IOUT"]);
  await search.fill("6ES7212-1BG50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const acCpu = page.locator('#electricalBoard [data-component-type="siemensS71212CG2AcRelay"]');
  await expect(acCpu.getByRole("button", { name:/X80-1.*CPU AC supply L1/ })).toBeEnabled();
  await expect(acCpu.getByRole("button", { name:/X80-5.*CPU AC supply N/ })).toBeEnabled();
  await search.fill("6ES7214-1HH50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const relay1214 = page.locator('#electricalBoard [data-component-type="siemensS71214CG2Relay"]');
  await expect(relay1214.locator("[data-terminal]")).toHaveCount(33);
  await expect(relay1214.getByRole("button", { name:/X10-16.*Digital input common 1M/ })).toBeEnabled();
  await expect(relay1214.getByRole("button", { name:/X11-12.*Relay output DQ b\.1/ })).toBeEnabled();
  await search.fill("6ES7214-1BH50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const acRelay1214 = page.locator('#electricalBoard [data-component-type="siemensS71214CG2AcRelay"]');
  await expect(acRelay1214.getByRole("button", { name:/X80-1.*CPU AC supply L1/ })).toBeEnabled();
  await expect(acRelay1214.getByRole("button", { name:/X80-5.*CPU AC supply N/ })).toBeEnabled();
  await search.fill("6ES7214-1AH50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const transistor1214 = page.locator('#electricalBoard [data-component-type="siemensS71214CG2Transistor"]');
  await expect(transistor1214.getByRole("button", { name:/X11-1.*DC output return 2M/ })).toBeEnabled();
  await expect(transistor1214.getByRole("button", { name:/X11-2.*DC output supply 2L/ })).toBeEnabled();
  await search.fill("6ES7232-4HF50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const analogOutput = page.locator('#electricalBoard [data-component-type="siemensSM1232G2AQ8"]');
  await expect(analogOutput.locator("[data-terminal]")).toHaveCount(18);
  await expect(analogOutput.getByRole("button", { name:/X11-10.*Output return 7M/ })).toBeEnabled();
  const outputRanges = page.locator('#electricalProperties select[name="analogOutputRanges"]');
  await expect(outputRanges).toHaveCount(8);
  await outputRanges.nth(7).selectOption("mA4-20");
  await page.locator("#electricalProperties button[type=submit]").click();
  await expect(outputRanges.nth(7)).toHaveValue("mA4-20");
  await search.fill("6ES7233-4HF50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const mixed = page.locator('#electricalBoard [data-component-type="siemensSM1233G2AI4AQ4"]');
  await expect(mixed.locator("[data-terminal]")).toHaveCount(18);
  await expect(mixed.getByRole("button", { name:/X10-8.*AI 3/ })).toBeEnabled();
  await expect(mixed.getByRole("button", { name:/X11-10.*Output return 3M/ })).toBeEnabled();
  await expect(inputRanges).toHaveCount(2);
  await expect(outputRanges).toHaveCount(4);
  await inputRanges.nth(1).selectOption("V5");
  await outputRanges.nth(3).selectOption("mA4-20");
  await page.locator("#electricalProperties button[type=submit]").click();
  await expect(inputRanges.nth(1)).toHaveValue("V5");
  await expect(outputRanges.nth(3)).toHaveValue("mA4-20");
  await search.fill("6ES7223-5BH50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const digitalModule = page.locator('#electricalBoard [data-component-type="siemensSM1223G2DI8DQ8"]');
  await expect(digitalModule.getByRole("button", { name:/X10-2.*Field input common 2M/ })).toBeEnabled();
  await expect(digitalModule.getByRole("button", { name:/X11-10.*Sourcing output DQ b\.7/ })).toBeEnabled();
  await search.fill("6ES7223-5PH50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const mixedRelayModule = page.locator('#electricalBoard [data-component-type="siemensSM1223G2DI8Relay8"]');
  await expect(mixedRelayModule.getByRole("button", { name:/X11-14.*Isolated load common 1L/ })).toBeEnabled();
  await expect(mixedRelayModule.getByRole("button", { name:/X11-12.*Relay output DQ a\.7/ })).toBeEnabled();
  await search.fill("3211861");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  await expect(page.getByText("Blow fuse (manual test)", { exact:true })).toBeVisible();
  await search.fill("3209578");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const quattro = page.locator('#electricalBoard [data-component-type="phoenixPT25Quattro"]');
  await expect(quattro.getByRole("button", { name:/terminal 4/ })).toBeEnabled();
  await search.fill("6ES7222-5BF50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const outputBoard = page.locator('#electricalBoard [data-component-type="siemensSB1222G2DQ8"]');
  await expect(outputBoard.getByRole("button", { name:/X19-1.*Output supply L\+/ })).toBeEnabled();
  await expect(outputBoard.getByRole("button", { name:/X19-2.*Output return M/ })).toBeEnabled();
  await expect(outputBoard.getByRole("button", { name:/X19-10.*Push-pull output DQ c\.7/ })).toBeEnabled();
  await search.fill("6ES7223-7BF50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const mixedBoard = page.locator('#electricalBoard [data-component-type="siemensSB1223G2DI4DQ4"]');
  await expect(mixedBoard.getByRole("button", { name:/X19-9.*Digital input DI c\.3/ })).toBeEnabled();
  await expect(mixedBoard.getByRole("button", { name:/X19-10.*Push-pull output DQ c\.3/ })).toBeEnabled();
  const inputCommon = page.locator('#electricalProperties [name="inputCommonRail"]');
  await expect(inputCommon).toHaveValue("negative");
  await inputCommon.selectOption("positive");
  await page.locator('#electricalProperties [type="submit"]').click();
  await expect(inputCommon).toHaveValue("positive");
  await search.fill("6ES7223-7AF50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const fiveVoltBoard = page.locator('#electricalBoard [data-component-type="siemensSB1223G2DI4DQ4_5V"]');
  await expect(fiveVoltBoard.getByRole("button", { name:/X19-10.*Push-pull output DQ c\.3/ })).toBeEnabled();
  await expect(inputCommon).toHaveCount(0);
  await search.fill("5 V DC supply");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  await expect(page.locator('#electricalBoard [data-component-type="supply5vdc"]')).toHaveCount(1);
  await search.fill("6ES7231-4HD50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const analogBoard = page.locator('#electricalBoard [data-component-type="siemensSB1231G2AI4"]');
  await expect(analogBoard.getByRole("button", { name:/X19-1.*Board supply L\+/ })).toBeEnabled();
  await expect(analogBoard.getByRole("button", { name:/X19-10.*Differential analog input AI 3/ })).toBeEnabled();
  await expect(page.locator('#electricalProperties [name="analogInputRanges"]')).toHaveCount(4);
  await search.fill("6ES7232-4HD50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const outputSignalBoard = page.locator('#electricalBoard [data-component-type="siemensSB1232G2AQ4"]');
  await expect(outputSignalBoard.getByRole("button", { name:/X19-10.*Output return AQ 3M/ })).toBeEnabled();
  await expect(page.locator('#electricalProperties [name="analogOutputRanges"]')).toHaveCount(4);
  await search.fill("6ES7233-4HD50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const mixedSignalBoard = page.locator('#electricalBoard [data-component-type="siemensSB1233G2AI2AQ2"]');
  await expect(mixedSignalBoard.getByRole("button", { name:/X19-9.*Differential analog input AI 1/ })).toBeEnabled();
  await expect(mixedSignalBoard.getByRole("button", { name:/X19-10.*Output return AQ 1M/ })).toBeEnabled();
  await expect(page.locator('#electricalProperties [name="analogInputRanges"]')).toHaveCount(2);
  await expect(page.locator('#electricalProperties [name="analogOutputRanges"]')).toHaveCount(2);
  await search.fill("6ES7231-5QD50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const thermocoupleBoard = page.locator('#electricalBoard [data-component-type="siemensSB1231G2TC4"]');
  await expect(thermocoupleBoard.getByRole("button", { name:/X19-8.*Thermocouple input AI 3/ })).toBeEnabled();
  await expect(page.locator('#electricalProperties [name="analogInputRanges"]').first()).toHaveValue("K");
  await search.fill("6ES7231-5PB50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const rtdBoard = page.locator('#electricalBoard [data-component-type="siemensSB1231G2RTD2"]');
  await expect(rtdBoard.getByRole("button", { name:/X19-2.*AI I1\+ excitation/ })).toBeEnabled();
  await expect(rtdBoard.getByRole("button", { name:/X19-8.*AI M1− sense/ })).toBeEnabled();
  await expect(page.locator('#electricalProperties [name="analogInputRanges"]').first()).toHaveValue("Pt100");
  await search.fill("6ES7221-3BF50-0XB0");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const inputBoard = page.locator('#electricalBoard [data-component-type="siemensSB1221G2DI8"]');
  await expect(inputBoard.getByRole("button", { name:/X19-2.*Field input common 1M/ })).toBeEnabled();
  await expect(inputBoard.getByRole("button", { name:/X19-10.*Digital input DI c\.7/ })).toBeEnabled();
  await search.fill("HMIST6500");
  await expect(palette.locator("option")).toHaveCount(1);
  await add.click();
  const harmony = page.locator('#electricalBoard [data-component-type="schneiderHMIST6500"]');
  await expect(harmony.getByRole("button", { name:/FG.*Functional ground/ })).toBeEnabled();
  await expect(harmony.getByRole("button", { name:/Panel return 0 V DC/ })).toBeEnabled();
  for (const [size, code] of [[400,"6AV2123-3DB32-0AW0"], [1200,"6AV2123-3MB32-0AW0"]]) {
    await search.fill(code);
    await expect(palette.locator("option")).toHaveCount(1);
    await add.click();
    const basicPanel = page.locator(`#electricalBoard [data-component-type="siemensMtp${size}UnifiedBasic"]`);
    await expect(basicPanel.getByRole("button", { name:/X80-1.*Panel supply/ })).toBeEnabled();
    await expect(basicPanel.getByRole("button", { name:/X80-2.*Panel supply ground/ })).toBeEnabled();
  }
});


test("manufacturer reference lookup finds exact order codes and source links", async ({ page }) => {
  await page.locator("#electricalTab").click();
  const form = page.locator("#industrialCatalogSearch");
  const catalog = page.locator("details").filter({ has: form });
  await catalog.locator(":scope > summary").click();
  await form.getByLabel("Manufacturer", { exact:true }).selectOption("Doepke");
  await form.getByLabel("Category", { exact:true }).selectOption("Protection");
  await form.getByRole("button", { name:"Search", exact:true }).click();
  await expect(catalog.getByRole("status")).toContainText("Results 1–8");
  const firstPage = await catalog.locator(":scope > ul > li > strong").allTextContents();
  await catalog.getByRole("button", { name:"Next", exact:true }).click();
  await expect(catalog.getByRole("status")).toContainText("Results 9–16");
  const secondPage = await catalog.locator(":scope > ul > li > strong").allTextContents();
  expect(secondPage).toHaveLength(8);
  expect(secondPage.every((label) => label.startsWith("Doepke ") && !firstPage.includes(label))).toBe(true);
  await catalog.getByRole("button", { name:"Previous", exact:true }).click();
  await expect(catalog.getByRole("status")).toContainText("Results 1–8");
  await form.getByLabel("Manufacturer", { exact:true }).selectOption("");
  await form.getByLabel("Category", { exact:true }).selectOption("");
  for (const [orderCode, manufacturer, host, editable = false] of [
    ["936100247", "Finder", "findernet.com"],
    ["09112601", "Doepke", "doepke.de"],
    ["6ES7231-5QD50-0XB0", "Siemens", "docs.tia.siemens.cloud", true],
    ["6ES7231-5PB50-0XB0", "Siemens", "docs.tia.siemens.cloud", true],
    ["6AV2128-3XB36-0AX0", "Siemens", "docs.tia.siemens.cloud"],
    ["6ES7317-7UL10-0AB0", "Siemens", "support.industry.siemens.com"],
    ["6ES7410-5HM08-0AB0", "Siemens", "support.industry.siemens.com"],
    ["6ES7417-5HT06-0AB0", "Siemens", "support.industry.siemens.com"],
    ["6ES7626-DG03-0AE3", "Siemens", "support.industry.siemens.com"],
    ["6AV2124-1DC01-0AX0", "Siemens", "support.industry.siemens.com"],
    ["6AV2124-0QC02-0AX2", "Siemens", "support.industry.siemens.com"],
    ["6AV2143-6DB00-0AA0", "Siemens", "support.industry.siemens.com"],
    ["6AV2125-2JB23-0AX0", "Siemens", "support.industry.siemens.com"],
    ["2711R-T4T", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["2711P-T4W21D8S-B", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["2711P-T19C22D9PK", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["2080-LC10-12AWA", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["2080-L70E-24QWBK", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["5069-L310ER-NSE", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["5069-L310ERMS3K", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["5069-4100ERMW", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["3044665", "Phoenix Contact", "www.phoenixcontact.com"],
    ["EL3062", "Beckhoff", "www.beckhoff.com"],
    ["ELX3314-0090", "Beckhoff", "www.beckhoff.com"],
    ["ED3362-0100", "Beckhoff", "www.beckhoff.com"],
    ["EL1124", "Beckhoff", "www.beckhoff.com"],
    ["EL2124", "Beckhoff", "www.beckhoff.com"],
    ["EL4001", "Beckhoff", "www.beckhoff.com"],
    ["PFXGP6600TADFZ26", "Pro-face", "www.pro-face.com"],
    ["PFXSTM6400WADE", "Pro-face", "www.pro-face.com"],
    ["PFXSP5790WAD", "Pro-face", "www.pro-face.com"],
    ["CP2E-N60DT-D", "Omron", "www.ia.omron.com"],
    ["NX1P2-1140DT1", "Omron", "www.ia.omron.com"],
    ["CJ2M-CPU35", "Omron", "www.ia.omron.com"],
    ["FX5UC-32MR/DS-TS", "Mitsubishi Electric", "dl.mitsubishielectric.com"],
    ["R120ENCPU", "Mitsubishi Electric", "www.mitsubishielectric.com"],
    ["Q26UDVCPU", "Mitsubishi Electric", "fa-faq.mitsubishielectric.com"],
    ["L26CPU-PBT", "Mitsubishi Electric", "www.mitsubishielectric.com"],
    ["1756-L980TSXT", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["1756-L84E-NSEXT", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["1756-L73EROMS", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["NA5-9W001S-V2", "Omron", "www.ia.omron.com"],
    ["NB15W-TW01B-V1-S", "Omron", "www.ia.omron.com"],
    ["cMT3218XP", "Weintek", "www.weintek.com"],
    ["MT8106iP", "Weintek", "www.weintek.com"],
    ["TM221ME32TK", "Schneider Electric", "download.se.com"],
    ["TM241CEC24U", "Schneider Electric", "product-help.schneider-electric.com"],
    ["BMXP3420302H", "Schneider Electric", "download.se.com"],
    ["BMEH586040", "Schneider Electric", "download.se.com"],
    ["FX3S-30MT/ESS-2AD", "Mitsubishi Electric", "www.mitsubishielectric.com"],
    ["FX3GC-32MT/DSS", "Mitsubishi Electric", "www.mitsubishielectric.com"],
    ["FX3UC-96MT/DSS", "Mitsubishi Electric", "www.mitsubishielectric.com"],
    ["DVP28SV311S", "Delta Electronics", "filecenter.deltaww.com"],
    ["AS332T-A", "Delta Electronics", "filecenter.deltaww.com"],
    ["AHCPU530-EN", "Delta Electronics", "filecenter.deltaww.com"],
    ["AFP0RC10CRM", "Panasonic Industry", "industry.panasonic.com"],
    ["AFPXHC30PD", "Panasonic Industry", "industry.panasonic.com"],
    ["AFP7CPS4RES", "Panasonic Industry", "industry.panasonic.com"],
    ["AFPE224305", "Panasonic Industry", "industry.panasonic.com"],
    ["1761-L32AAA", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["1762-L24BXBR", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["1766-L32BXBA", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["1747-L553", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["6PPT50.0502-10A", "B&R Industrial Automation", "www.br-automation.com"],
    ["4PPC70.101N-23B", "B&R Industrial Automation", "www.br-automation.com"],
    ["4PPC650.101E-020", "B&R Industrial Automation", "www.br-automation.com"],
    ["HMIGTO6315", "Schneider Electric", "download.se.com"],
    ["HMIDT65X", "Schneider Electric", "productinfo.se.com"],
    ["DOP-107SV", "Delta Electronics", "filecenter.deltaww.com"],
    ["6PFT50.215C-10B", "B&R Industrial Automation", "www.br-automation.com"],
    ["EP1839-0022", "Beckhoff", "www.beckhoff.com"],
    ["EP2008-0001", "Beckhoff", "www.beckhoff.com"],
    ["EP1859-0042", "Beckhoff", "www.beckhoff.com"],
    ["KL1124", "Beckhoff", "www.beckhoff.com"],
    ["KL2124", "Beckhoff", "www.beckhoff.com"],
    ["NX-ID3317", "Omron", "www.ia.omron.com"],
    ["NX-MD6256", "Omron", "www.ia.omron.com"],
    ["CJ1W-OA201-1", "Omron", "www.ia.omron.com"],
    ["RX40C7-TS", "Mitsubishi Electric", "www.mitsubishielectric.com"],
    ["QX41Y41P", "Mitsubishi Electric", "www.mitsubishielectric.com"],
    ["LX40C6", "Mitsubishi Electric", "dl.mitsubishielectric.com"],
    ["LH42C4PT1P", "Mitsubishi Electric", "dl.mitsubishielectric.com"],
    ["TWDDDO8UT", "Schneider Electric", "www.se.com"],
    ["TWDDMM24DRF", "Schneider Electric", "www.se.com"],
    ["STBDDI3725KC", "Schneider Electric", "iportal.se.com"],
    ["STBDDO3705KS", "Schneider Electric", "iportal.se.com"],
    ["TM5C12D6T6L", "Schneider Electric", "download.se.com"],
    ["TM7BDM16A", "Schneider Electric", "download.se.com"],
    ["TM5SDI2DF", "Schneider Electric", "download.se.com"],
    ["TM5SDM8DTS", "Schneider Electric", "download.se.com"],
    ["BMXDDI3202KH", "Schneider Electric", "download.se.com"],
    ["BMXDDO6402KC", "Schneider Electric", "ckm-content.se.com"],
    ["TSXDEY64D2KC", "Schneider Electric", "iportal.se.com"],
    ["TSXDMY28RFK", "Schneider Electric", "iportal.se.com"],
    ["140DAI35300", "Schneider Electric", "download.se.com"],
    ["140DDM39000", "Schneider Electric", "download.se.com"],
    ["170ADI74050", "Schneider Electric", "download.se.com"],
    ["170ADM39030C", "Schneider Electric", "www.se.com"],
    ["BMXDDI6402KH", "Schneider Electric", "download.se.com"],
    ["BMXDDM16022H", "Schneider Electric", "download.se.com"],
    ["TM2DDI32DK", "Schneider Electric", "download.se.com"],
    ["TM3DM24RG", "Schneider Electric", "download.se.com"],
    ["6ES7288-2DE16-0AA0", "Siemens", "cache.industry.siemens.com"],
    ["6ES7288-5DT04-0AA0", "Siemens", "cache.industry.siemens.com"],
    ["6ES7221-1JF00-0XA0", "Siemens", "cache.industry.siemens.com"],
    ["6ES7223-1PM22-0XA0", "Siemens", "cache.industry.siemens.com"],
    ["6ES7143-4BF50-0AA0", "Siemens", "cache.industry.siemens.com"],
    ["6ES7141-6BH00-0BB0", "Siemens", "mall.industry.siemens.com"],
    ["6ES7131-4BF00-0AA0", "Siemens", "support.industry.siemens.com"],
    ["6ES7132-4HB50-0AB0", "Siemens", "support.industry.siemens.com"],
    ["6ES7421-1BL01-0AA0", "Siemens", "cache.industry.siemens.com"],
    ["6ES7422-1FH00-0AB0", "Siemens", "cache.industry.siemens.com"],
    ["6ES7321-1BH50-0AA0", "Siemens", "cache.industry.siemens.com"],
    ["6ES7323-1BL00-0AA0", "Siemens", "cache.industry.siemens.com"],
    ["6DL1132-6BF20-0PK0", "Siemens", "cache.industry.siemens.com"],
    ["X20cDIF371", "B&R Industrial Automation", "www.br-automation.com"],
    ["X67DI1371.L08", "B&R Industrial Automation", "www.br-automation.com"],
    ["X67DM1321.L12-1", "B&R Industrial Automation", "www.br-automation.com"],
    ["X20DI9371", "B&R Industrial Automation", "www.br-automation.com"],
    ["X20cDO4332-1", "B&R Industrial Automation", "www.br-automation.com"],
    ["X20DMF320", "B&R Industrial Automation", "www.br-automation.com"],
    ["I-87053W-AC1-G", "ICP DAS", "www.icpdas.com"],
    ["I-87068W-2A-G", "ICP DAS", "www.icpdas.com"],
    ["I-87063W-G", "ICP DAS", "www.icpdas.com"],
    ["ET-7242-UT", "ICP DAS", "www.icpdas.com"],
    ["PET-7259", "ICP DAS", "www.icpdas.com"],
    ["M-7055-NPN", "ICP DAS", "www.icpdas.com"],
    ["750-508/020-001", "WAGO", "www.wago.com"],
    ["753-540", "WAGO", "www.wago.com"],
    ["750-439/040-000", "WAGO", "www.wago.com"],
    ["753-434", "WAGO", "www.wago.com"],
    ["966EN-6006", "Acromag", "www.acromag.com"],
    ["tM-AD4P2C2", "ICP DAS", "www.icpdas.com"],
    ["X20ST4492", "B&R Industrial Automation", "www.br-automation.com"],
    ["753-469", "WAGO", "www.wago.com"],
    ["XT1233-000", "Acromag", "www.acromag.com"],
    ["NTX2241-0011", "Acromag", "www.acromag.com"],
    ["ADAM-4019+-F", "Advantech", "advdownload.advantech.com"],
    ["ADAM-6217-B", "Advantech", "buy.advantech.com"],
    ["X20cAT6402", "B&R Industrial Automation", "www.br-automation.com"],
    ["X67AM1323", "B&R Industrial Automation", "www.br-automation.com"],
    ["750-471/040-000", "WAGO", "www.wago.com"],
    ["PET-7217-10", "ICP DAS", "www.icpdas.com"],
    ["I-87017W-A5", "ICP DAS", "www.icpdas.com"],
    ["I-8018W-G/S1", "ICP DAS", "www.icpdas.com"],
    ["M-7017R-A5", "ICP DAS", "www.icpdas.com"],
    ["972EN-6006", "Acromag", "www.acromag.com"],
    ["ECAT-2028C", "ICP DAS", "www.icpdas.com"],
    ["AJ65SBT2B-64DA", "Mitsubishi Electric", "dl.mitsubishielectric.com"],
    ["I-87028VW-20V", "ICP DAS", "www.icpdas.com"],
    ["PET-7224", "ICP DAS", "www.icpdas.com"],
    ["TM2AMO1HT", "Schneider Electric", "product-help.se.com"],
    ["6DL1135-6TB00-0HX1", "Siemens", "support.industry.siemens.com"],
    ["L60DAVL8", "Mitsubishi Electric", "www.mitsubishielectric.com"],
    ["G7F-DA2V", "LS ELECTRIC", "sol.ls-electric.com"],
    ["GX-DA0271", "OMRON", "www.ia.omron.com"],
    ["170AAO92100", "Schneider Electric", "download.se.com"],
    ["6ES7432-1HF00-0AB0", "Siemens", "support.industry.siemens.com"],
    ["6ES7135-4LB02-0AB0", "Siemens", "cache.industry.siemens.com"],
    ["6AG1135-6TD00-2CA1", "Siemens", "sieportal.siemens.com"],
    ["XBF-DC04C", "LS ELECTRIC", "sol.ls-electric.com"],
    ["EJ4018", "Beckhoff", "www.beckhoff.com"],
    ["IP4132-B520", "Beckhoff", "www.beckhoff.com"],
    ["F2-02DAS-2", "AutomationDirect", "cdn.automationdirect.com"],
    ["1756-OF8IHK", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["1771-OFE3", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["IC695ALG708", "Emerson", "discreteautomation.emerson.com"],
    ["EP-42A2", "Emerson", "www.emerson.com"],
    ["ADAM-5024-A2E", "Advantech", "buy.advantech.com"],
    ["NTSAHO0212H", "Schneider Electric", "download.se.com"],
    ["TM7BAM4CLA", "Schneider Electric", "download.se.com"],
    ["750-559/025-000", "WAGO", "www.wago.com"],
    ["3BSE038415R1", "ABB", "library.e.abb.com"],
    ["CJ1W-DA042V", "OMRON", "www.ia.omron.com"],
    ["CP1W-MAD44", "OMRON", "www.ia.omron.com"],
    ["X20cAO4632-1", "B&R Industrial Automation", "www.br-automation.com"],
    ["X67AO1323", "B&R Industrial Automation", "www.br-automation.com"],
    ["1769-OF8VK", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["6827324", "Turck", "www.turck.com"],
    ["1506930000", "Weidmüller", "assets.dam.weidmueller.com"],
    ["140ACO02000", "Schneider Electric", "download.se.com"],
    ["DVP04DA-S2", "Delta Electronics", "filecenter.deltaww.com"],
    ["C0-04DA-1", "AutomationDirect", "cdn.automationdirect.com"],
    ["753-553", "WAGO", "www.wago.com"],
    ["2688527", "Phoenix Contact", "assets.phoenixcontact.com"],
    ["BX-4UT4DA-3", "AutomationDirect", "cdn.automationdirect.com"],
    ["P2-04DAL-1", "AutomationDirect", "www.automationdirect.com"],
    ["TM3AQ4G", "Schneider Electric", "product-help.schneider-electric.com"],
    ["R60DA16-G", "Mitsubishi Electric", "fa-faq.mitsubishielectric.com"],
    ["NX-DA3205", "OMRON", "www.ia.omron.com"],
    ["1756-OF6CI", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["KL4494", "Beckhoff", "www.beckhoff.com"],
    ["EP4174-0002", "Beckhoff", "www.beckhoff.com"],
    ["5069-OF4IH", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["1734-IE8CK", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["5069-IB6F-3W", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["1734-8CFGDLX", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["1734-OBV2SK", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["1756-IB16XT", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["1756-OB16IEFSK", "Rockwell Automation", "literature.rockwellautomation.com"],
    ["FX5-16EYT/ESS", "Mitsubishi Electric", "www.mitsubishielectric.com"],
  ]) {
    await form.locator("input").fill(orderCode);
    await form.locator('button[type="submit"]').click();
    const result = catalog.locator("li").filter({ hasText: `${manufacturer} ${orderCode} ·` });
    await expect(result).toContainText(manufacturer);
    await expect(result.locator(`a[href*="${host}"]`)).toHaveCount(1);
    await expect(result.getByRole("button", { name:"Find schematic model" })).toHaveCount(editable ? 1 : 0);
  }
  await form.locator("input").fill("6ES7212-1AG50-0XB0");
  await form.getByRole("button", { name:"Search", exact:true }).click();
  await catalog.getByRole("button", { name:"Find schematic model" }).click();
  const palette = page.locator("#electricalToolboxDock #electricalPalette");
  await expect(palette).toHaveValue("siemensS71212CG2");
  await expect(palette).toBeFocused();
  await page.locator('#electricalToolboxDock [data-electrical-action="add"]').click();
  await expect(page.locator('#electricalBoard [data-component-type="siemensS71212CG2"]')).toHaveCount(1);
});

test("redesigned toolboxes still execute core LD, FBD, ST, SFC, HMI, and electrical actions", async ({ page }) => {
  const ladderRungs = page.locator("#ladderCanvas .rung");
  const initialRungs = await ladderRungs.count();
  await page.locator('[data-action="add-rung"]').first().click();
  await expect(ladderRungs).toHaveCount(initialRungs + 1);

  await page.locator("#editorMode").selectOption("FBD");
  const blocks = page.locator("#fbdBlocks .fbd-block");
  const initialBlocks = await blocks.count();
  await page.locator('#editorToolboxDock [data-editor-toolbox-mode="FBD"] [data-action="add-fbd-block"]').click();
  await expect(blocks).toHaveCount(initialBlocks + 1);

  await page.locator("#editorMode").selectOption("ST");
  await page.locator('#editorToolboxDock [data-editor-toolbox-mode="ST"] [data-action="compile-st"]').click();
  await expect(page.locator("#compileState")).toHaveText("Compiled");

  await page.locator("#editorMode").selectOption("SFC");
  const steps = page.locator("#sfcChart .sfc-step");
  const initialSteps = await steps.count();
  await page.locator('#editorToolboxDock [data-editor-toolbox-mode="SFC"] [data-action="add-sfc-step"]').click();
  await expect(steps).toHaveCount(initialSteps + 1);
  await page.locator("#sfcLogicOutlineSummary").press("Enter");
  const sfcTree = page.locator("#sfcLogicTree");
  await expect(sfcTree.locator('[role="treeitem"][tabindex="0"]')).toHaveCount(1);
  await sfcTree.locator('[role="treeitem"]').first().press("ArrowDown");
  await expect(sfcTree.locator('[role="treeitem"]').nth(1)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(steps.nth(1).locator("input").first()).toBeFocused();

  await page.locator('[data-action="tags"]').click();
  await page.locator("#addTag").click();
  await page.locator('[data-tag-index="0"][data-field="role"]').selectOption("input");
  await page.locator("#modal .modal-close").click();
  await page.locator("#hmiTab").click();
  const widgets = page.locator("#hmiBoard [data-hmi-widget]");
  const initialWidgets = await widgets.count();
  await page.locator('#editorToolboxDock [data-editor-toolbox-mode="HMI"] [data-hmi-add="switch"]').click();
  await expect(widgets).toHaveCount(initialWidgets + 1);

  await page.locator("#electricalTab").click();
  const components = page.locator("#electricalBoard [data-component-id]");
  await page.locator('#electricalToolboxDock [data-electrical-action="add"]').click();
  await expect(components).toHaveCount(1);
  await page.locator('#electricalToolboxDock [data-electrical-action="rotate"]').click();
  await page.locator('#electricalToolboxDock [data-electrical-action="duplicate"]').click();
  await expect(components).toHaveCount(2);
  const firstPair = await components.evaluateAll(nodes => nodes.map(node => { const {left,top,right,bottom}=node.getBoundingClientRect();return {left,top,right,bottom}; }));
  expect(firstPair[0].right + 8 <= firstPair[1].left || firstPair[1].right + 8 <= firstPair[0].left || firstPair[0].bottom + 8 <= firstPair[1].top || firstPair[1].bottom + 8 <= firstPair[0].top).toBe(true);
  await page.locator('#electricalToolboxDock [data-electrical-action="delete"]').click();
  await expect(components).toHaveCount(1);
  await page.locator('#electricalCanvasContext [data-electrical-action="simulate"]').click();
  await expect(page.locator("#inspectorContent .electrical-status")).not.toBeEmpty();
});


test("selected schematic components can be replaced while compatible routed wires stay connected", async ({ page }) => {
  await page.setViewportSize({width:1900,height:1100});
  await page.locator("#electricalTab").click();
  const palette=page.locator("#electricalToolboxDock #electricalPalette"),add=page.locator('#electricalToolboxDock [data-electrical-action="add"]'),components=page.locator("#electricalBoard [data-component-id]");
  await add.click();await palette.selectOption("pilotLamp");await add.click();await expect(components).toHaveCount(2);
  const ids=await components.evaluateAll(nodes=>nodes.map(node=>node.dataset.componentId)),wireTool=page.locator('#electricalToolboxDock [data-electrical-action="wire"]');
  await wireTool.click();await page.locator(`[data-terminal-component="${ids[0]}"][data-terminal="+"]`).click();await page.locator("#electricalBoard").click({position:{x:500,y:300}});await page.locator(`[data-terminal-component="${ids[1]}"][data-terminal="X1"]`).click();
  const wire=page.locator("#electricalBoard .electrical-wire");await expect(wire).toHaveCount(1);const wireId=await wire.getAttribute("data-wire-id");await expect(wire).toHaveAttribute("d",/L500 300/u);
  await palette.selectOption("siemens3SU1152AmberIndicator");await page.locator('#inspectorContent [data-electrical-action="replace"]').click();
  await page.getByRole("dialog", { name:"Replace component" }).getByRole("button", { name:"Replace", exact:true }).click();
  await expect(page.locator(`[data-component-id="${ids[1]}"]`)).toHaveAttribute("data-component-type","siemens3SU1152AmberIndicator");await expect(page.locator("#electricalBoard .electrical-component")).toHaveCount(2);await expect(wire).toHaveAttribute("data-wire-id",wireId);await expect(wire).toHaveAttribute("d",/L500 300/u);
});
test("electrical wire endpoints track rotation and keyboard movement while selection and focus persist", async ({ page }) => {
  await page.locator("#electricalTab").click();
  const add = page.locator('#electricalToolboxDock [data-electrical-action="add"]');
  await add.click();
  await add.click();
  const components = page.locator("#electricalBoard [data-component-id]");
  await expect(components).toHaveCount(2);
  const componentIds = await components.evaluateAll(nodes => nodes.map(node => node.dataset.componentId));
  const terminals = await Promise.all(componentIds.map(id => page.locator('[data-terminal-component="' + id + '"]').first().getAttribute("data-terminal")));

  const wireTool = page.locator('#electricalToolboxDock [data-electrical-action="wire"]');
  const selectTool = page.locator('#electricalToolboxDock [data-electrical-action="select"]');
  await expect(selectTool).toHaveAttribute("aria-pressed", "true");
  await wireTool.click();
  await expect(wireTool).toHaveAttribute("aria-pressed", "true");
  await selectTool.click();
  await expect(wireTool).toHaveAttribute("aria-pressed", "false");
  await wireTool.click();
  await page.locator('[data-terminal-component="' + componentIds[0] + '"][data-terminal="' + terminals[0] + '"]').click();
  await selectTool.click();
  await page.locator('[data-terminal-component="' + componentIds[1] + '"][data-terminal="' + terminals[1] + '"]').click();
  await expect(page.locator("#electricalBoard .electrical-wire")).toHaveCount(0);
  await wireTool.click();
  await page.locator('[data-terminal-component="' + componentIds[0] + '"][data-terminal="' + terminals[0] + '"]').click();
  await page.locator('[data-terminal-component="' + componentIds[1] + '"][data-terminal="' + terminals[1] + '"]').click();
  const wire = page.locator("#electricalBoard .electrical-wire");
  await expect(wire).toHaveCount(1);
  const wireId = await wire.getAttribute("data-wire-id");

  const assertWireMatchesPorts = async () => {
    const result = await page.evaluate(({ componentIds, terminals }) => {
      const board=document.querySelector("#electricalBoard"), boardRect=board.getBoundingClientRect(), path=board.querySelector(".electrical-wire"), match=path?.getAttribute("d")?.match(/^M(-?[\d.]+) (-?[\d.]+)H(-?[\d.]+)V(-?[\d.]+)H(-?[\d.]+)$/);
      const ports=componentIds.map((id,index)=>{const button=[...board.querySelectorAll("[data-terminal-component]")].find(item=>item.dataset.terminalComponent===id&&item.dataset.terminal===terminals[index]),rect=button.getBoundingClientRect();return [rect.left+rect.width/2-boardRect.left,rect.top+rect.height/2-boardRect.top];});
      return { match:Boolean(match), pathEnds:match?[[Number(match[1]),Number(match[2])],[Number(match[5]),Number(match[4])]]:[], ports };
    }, { componentIds, terminals });
    expect(result.match).toBe(true);
    for (let index=0;index<2;index++) {
      expect(Math.abs(result.pathEnds[index][0]-result.ports[index][0])).toBeLessThan(1.5);
      expect(Math.abs(result.pathEnds[index][1]-result.ports[index][1])).toBeLessThan(1.5);
    }
  };
  await assertWireMatchesPorts();

  const originalPath = await wire.getAttribute("d");
  await components.nth(1).click();
  await page.locator('#electricalToolboxDock [data-electrical-action="rotate"]').click();
  await expect(wire).not.toHaveAttribute("d", originalPath);
  await assertWireMatchesPorts();

  const movedPath = await wire.getAttribute("d");
  const head = page.locator('[data-drag-component="' + componentIds[1] + '"]');
  await head.focus();
  await head.press("ArrowRight");
  await expect(wire).not.toHaveAttribute("d", movedPath);
  await expect(page.locator('[data-drag-component="' + componentIds[1] + '"]')).toBeFocused();
  await expect(wire).toHaveAttribute("data-wire-id", wireId);
  await assertWireMatchesPorts();
});

test("electrical canvas draws, edits, pauses, and resumes routed wires", async ({ page }) => {
  await page.setViewportSize({width:1900,height:1100});
  await page.locator("#electricalTab").click();
  const add=page.locator('#electricalToolboxDock [data-electrical-action="add"]'),components=page.locator("#electricalBoard [data-component-id]");await add.click();await expect(components).toHaveCount(1);await add.click();await expect(components).toHaveCount(2);
  const ids=await components.evaluateAll(nodes=>nodes.map(node=>node.dataset.componentId));
  const pins=await Promise.all(ids.map(async id=>page.locator(`[data-terminal-component="${id}"]`).evaluateAll(nodes=>nodes.map(node=>node.dataset.terminal))));
  const wireTool=page.locator('#electricalToolboxDock [data-electrical-action="wire"]'),board=page.locator("#electricalBoard");
  await wireTool.click();await page.locator(`[data-terminal-component="${ids[0]}"][data-terminal="${pins[0][0]}"]`).click();
  await board.click({position:{x:500,y:300}});await expect(page.locator("#inspectorContent .electrical-status")).toContainText("Route point 1 added");await page.locator(`[data-terminal-component="${ids[1]}"][data-terminal="${pins[1][0]}"]`).click();console.log("rewire-stage: initial cable drawn");
  const wire=page.locator("#electricalBoard .electrical-wire").first();await expect(wire).toHaveAttribute("d",/L500 300/);console.log("rewire-stage: route exists");
  const wireId=await wire.getAttribute("data-wire-id"),boardBox=await board.boundingBox();await page.mouse.click(boardBox.x+400,boardBox.y+226);
  const bend=page.locator(`#electricalBoard [data-wire-waypoint="${wireId}"]`),box=await bend.boundingBox();expect(box).not.toBeNull();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2+40,box.y+box.height/2+40);await page.mouse.up();await expect(wire).toHaveAttribute("d",/L540 340/);
  await bend.focus();await page.keyboard.press("Delete");await expect(wire).not.toHaveAttribute("d",/L540 340/);

  await wireTool.click();await page.locator(`[data-terminal-component="${ids[0]}"][data-terminal="${pins[0][1]}"]`).click();await board.click({position:{x:600,y:250}});await wireTool.click();
  const draft=page.locator("#electricalBoard .electrical-wire-draft-end");await expect(draft).toHaveCount(1);await expect(wireTool).toHaveText("Connect wire");
  await wireTool.click();await draft.click();await page.locator(`[data-terminal-component="${ids[1]}"][data-terminal="${pins[1][1]}"]`).click();
  await expect(page.locator("#electricalBoard .electrical-wire-draft-end")).toHaveCount(0);await expect(page.locator("#electricalBoard .electrical-wire")).toHaveCount(2);
  const firstBox=await components.nth(0).boundingBox(),secondHead=page.locator(`[data-drag-component="${ids[1]}"]`),secondHeadBox=await secondHead.boundingBox();
  await page.mouse.move(secondHeadBox.x+secondHeadBox.width/2,secondHeadBox.y+secondHeadBox.height/2);await page.mouse.down();await page.mouse.move(firstBox.x+60,firstBox.y+16);await page.mouse.up();
  const afterDrag=await components.evaluateAll(nodes=>nodes.map(node=>{const {left,top,right,bottom}=node.getBoundingClientRect();return {left,top,right,bottom};}));
  expect(afterDrag[1].right+8<=afterDrag[0].left||afterDrag[0].right+8<=afterDrag[1].left||afterDrag[1].bottom+8<=afterDrag[0].top||afterDrag[0].bottom+8<=afterDrag[1].top).toBe(true);
});


test("side-panel layout changes do not mutate saved PLC or electrical project data", async ({ page }) => {
  const fixture = {
    name: "Workspace execution and wiring parity", editorType: "LD",
    tags: [{ name: "Start", type: "BOOL", role: "input" }, { name: "Lamp", type: "BOOL", role: "output" }],
    io: { inputs: ["Start"], outputs: ["Lamp"] }, initialState: { Start: true },
    rungs: [{ id: "run-lamp", branches: [[{ tag: "Start", mode: "NO" }]], coil: "Lamp" }],
    electrical: {
      components: [
        { id: "switch", type: "pushbuttonNO", reference: "S1", label: "Start", x: 140, y: 140, terminals: ["13", "14"] },
        { id: "lamp", type: "pilotLamp", reference: "H1", label: "Lamp", x: 500, y: 140, terminals: ["X1", "X2"] }
      ],
      wires: [{ id: "lamp-wire", from: { componentId: "switch", terminal: "14" },
        to: { componentId: "lamp", terminal: "X1" }, waypoints: [{ x: 380, y: 220 }] }]
    }
  };
  await page.locator("#fileInput").setInputFiles({
    name: "workspace-parity.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture))
  });
  await expect(page.locator("#projectTitle")).toHaveText(fixture.name);
  const runAndCheckLamp = async () => {
    await page.locator('[data-app-menu="plc"]').click();
    await page.getByRole("menuitem", { name: "Reset", exact: true }).click();
    await page.locator('[data-app-menu="plc"]').click();
    await page.getByRole("menuitem", { name: "Step", exact: true }).click();
    await expect(page.locator("#cycleCount")).toHaveText("1");
    await page.locator('[data-app-menu="debug"]').click();
    await page.getByRole("menuitem", { name: "Watch table", exact: true }).click();
    await expect(page.locator('[data-watch-value="Lamp"]')).toHaveText("true");
    await page.locator("#modal .modal-close").click();
  };
  await runAndCheckLamp();
  const wire = page.locator('#electricalBoard [data-wire-id="lamp-wire"]');
  await page.locator("#electricalTab").click();
  await expect(wire).toHaveAttribute("d", /L380 220/);
  const originalPath = await wire.getAttribute("d");
  await page.locator("#logicTab").click();
  const readPersistedState = () => page.evaluate(() => new Promise((resolve, reject) => {
    const guestDrafts=Object.keys(sessionStorage).filter(key=>key.startsWith("adigunsps-guest-draft-")).map(key=>[key,sessionStorage.getItem(key)]);
    const request=indexedDB.open("adigunsps-local");
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{
      const database=request.result;
      if(!database.objectStoreNames.contains("projects")){database.close();resolve({guestDrafts,projects:[]});return;}
      const transaction=database.transaction("projects","readonly"), query=transaction.objectStore("projects").getAll();
      query.onsuccess=()=>{database.close();resolve({guestDrafts,projects:query.result});};
      query.onerror=()=>{database.close();reject(query.error);};
    };
  }));
  const before = await readPersistedState();
  expect(JSON.stringify(before)).toContain(fixture.name);

  await page.setViewportSize({ width: 1280, height: 768 });
  await page.locator("#panelLayoutButton").click();
  await expect(page.locator("#panelLeftToggle")).toBeChecked();
  await expect(page.locator("#panelRightToggle")).toBeChecked();
  await page.locator('[data-panel-width="left"]').fill("310");
  await page.locator('[data-panel-width="right"]').fill("345");
  await page.locator('[data-panel-width="right"]').press("Tab");
  await expect(page.locator(".left-sidebar")).toHaveCSS("width", "310px");
  await expect(page.locator(".right-sidebar")).toHaveCSS("width", "345px");
  await page.locator("#modal .modal-close").click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("adigun-panel-layout"))))
    .toEqual({ left:true, right:true, leftWidth:310, rightWidth:345 });
  await page.setViewportSize({ width: 1894, height: 704 });
  await page.locator("#electricalTab").click();
  await expect(wire).toHaveAttribute("d", originalPath);
  await expect(page.locator(".left-sidebar")).toHaveCSS("width", "310px");
  await expect(page.locator(".right-sidebar")).toHaveCSS("width", "345px");
  await page.locator("#logicTab").click();
  await page.setViewportSize({ width: 1280, height: 768 });
  await page.locator("#panelLayoutButton").click();
  await expect(page.locator('[data-panel-width="left"]')).toHaveValue("310");
  await page.locator('[data-panel-width="left"]').fill("");
  await page.locator('[data-panel-width="left"]').press("Tab");
  await expect(page.locator(".left-sidebar")).toHaveCSS("width", "218px");
  await page.locator("#panelLeftToggle").uncheck();
  await page.locator("#panelRightToggle").uncheck();
  await page.locator("#modal .modal-close").click();
  await expect(page.locator(".workspace")).toHaveClass(/panels-left-hidden/);
  await expect(page.locator(".workspace")).toHaveClass(/panels-right-hidden/);

  await expect(await readPersistedState()).toEqual(before);
  await runAndCheckLamp();
});

test("workspace starts with an unsupported saved interface language", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("adigun-language", "fr"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("#languageButton")).toHaveText("EN");
  await expect(page.locator("#accountButton")).toHaveAttribute("data-account-state", /^(guest|member|account-required)$/);
  await page.evaluate(() => localStorage.setItem("adigun-language", "de"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(page.locator("#languageButton")).toHaveText("DE");
});

test("workspace dialog controls follow the interface language", async ({ page }) => {
  for (const [locale, closeLabel] of [["EN", "Close dialog"], ["DE", "Dialog schließen"], ["YO", "Pa àpótí ìjíròrò"], ["PCM", "Close this window"]]) {
    await expect(page.locator("#languageButton")).toHaveText(locale);
    await page.locator("#settingsButton").click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.locator(".modal-close")).toHaveAccessibleName(closeLabel);
    await page.locator("#localizationReport").click();
    await expect(dialog.locator(".modal-close")).toHaveAccessibleName(closeLabel);
    if (locale === "EN") {
      await expect(dialog).toContainText("This report checks for missing translations.");
    }
    await dialog.locator(".modal-close").click();
    await expect(dialog).toBeHidden();
    if (locale !== "PCM") await cycleLanguage(page);
  }
});

test("workspace layout remains bounded across all locales, themes, and scaled text", async ({ page }) => {
  test.setTimeout(120000); // Preserve all 56 locale/theme/viewport assertions under shared-host load.
  const name = "Workspace acceptance project — ".padEnd(64, "W");
  await page.locator("#fileInput").setInputFiles({
    name: "long-project-name.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ name, editorType: "LD", tags: [], rungs: [] }))
  });
  await expect(page.locator("#projectTitle")).toHaveText(name);
  await page.locator("#electricalTab").click();
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  const layoutCases = [...viewportCases, { width: 1200, height: 768, minBoardHeight: 280 }];

  for (const locale of ["en", "de", "yo", "pcm"]) {
    for (let attempt = 0; attempt < 4 && (await page.locator("#languageButton").textContent())?.toLowerCase() !== locale; attempt++) {
      await cycleLanguage(page);
    }
    await expect(page.locator("#languageButton")).toHaveText(locale.toUpperCase());

    for (const theme of ["dark", "light"]) {
      await page.locator("#settingsButton").click();
      await page.locator("#prefTheme").selectOption(theme);
      await page.locator("#settingsDone").click();
      await expect(page.locator("body")).toHaveAttribute("data-theme", theme);
      await expect(page.locator("#projectTitle")).toHaveText(name);
      await expect(page.locator("#treeProjectName")).toHaveText(name);

      for (const viewport of layoutCases) {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        if (viewport.width <= 760) {
          await page.locator("#panelLayoutButton").click();
          await expect(page.locator("#mobileProjectPanel")).toBeVisible();
          await page.locator("#mobileProjectPanel").click();
          await expect(page.locator(".workspace")).toHaveClass(/mobile-left-open/);
          const treeNameFits = await page.locator("#treeProjectName").evaluate((label) =>
            label.getBoundingClientRect().right <= label.closest(".left-sidebar").getBoundingClientRect().right);
          expect(treeNameFits, "The long project name stays inside the drawer").toBe(true);
        }

        const metrics = await page.evaluate(() => {
          const board = document.querySelector(".electrical-board-wrap");
          const emptyHint = document.querySelector(".electrical-empty");
          const boardRect = board?.getBoundingClientRect();
          const hintRect = emptyHint?.getBoundingClientRect();
          const emptyHintWithinViewport = !emptyHint || emptyHint.classList.contains("hidden") || Boolean(boardRect && hintRect && hintRect.left >= boardRect.left && hintRect.right <= boardRect.right && hintRect.top >= boardRect.top && hintRect.bottom <= boardRect.bottom);
          const buttons = ["#projectMenu", "#accountButton", "#languageButton", "#settingsButton", "#paletteButton", "#helpButton"]
            .map((selector) => document.querySelector(selector))
            .filter((element) => element && element.getClientRects().length)
            .map((element) => {
              const rect = element.getBoundingClientRect();
              return { selector:element.id, left:rect.left, right:rect.right, top:rect.top, bottom:rect.bottom };
            });
          const overlaps = [];
          for (let i = 0; i < buttons.length; i++) for (let j = i + 1; j < buttons.length; j++) {
            const a = buttons[i], b = buttons[j];
            if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) overlaps.push([a.selector, b.selector]);
          }
          const emptyHintGeometry = { hint:hintRect && {left:hintRect.left,right:hintRect.right,top:hintRect.top,bottom:hintRect.bottom}, viewport:boardRect && {left:boardRect.left,right:boardRect.right,top:boardRect.top,bottom:boardRect.bottom}, className:emptyHint?.className };
          const overflowNodes = [...document.querySelectorAll("body *")].flatMap((element) => {
            const rect = element.getBoundingClientRect();
            if (!rect.width || rect.right <= innerWidth) return [];
            for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
              if (getComputedStyle(parent).overflowX !== "visible" && parent.getBoundingClientRect().right <= innerWidth) return [];
            }
            return [{ tag: element.tagName, id: element.id, className: String(element.className || ""), right: rect.right }];
          }).slice(0, 12);
          return { scrollWidth:document.documentElement.scrollWidth, boardHeight:boardRect?.height ?? 0, emptyHintWithinViewport, emptyHintGeometry, buttons, overlaps, overflowNodes };
        });

        expect(metrics.scrollWidth, `${locale}/${theme} at ${viewport.width}px has no horizontal page overflow; elements beyond edge: ${JSON.stringify(metrics.overflowNodes)}`).toBeLessThanOrEqual(viewport.width);
        expect(metrics.boardHeight, `${locale}/${theme} at ${viewport.width}px retains useful canvas height`).toBeGreaterThanOrEqual(viewport.minBoardHeight);
        expect(metrics.emptyHintWithinViewport, `${locale}/${theme} at ${viewport.width}px keeps empty-canvas guidance in view: ${JSON.stringify(metrics.emptyHintGeometry)}`).toBe(true);
        expect(metrics.buttons.every((button) => button.left >= 0 && button.right <= viewport.width), `${locale}/${theme} header controls stay within viewport`).toBe(true);
        expect(metrics.overlaps, `${locale}/${theme} header controls do not overlap`).toEqual([]);
        if (viewport.width <= 760) await page.locator('[data-mobile-drawer-close="left"]').click();
      }
    }
  }
});


test("all application menus stay reachable within desktop viewports", async ({ page }) => {
  const expectedKeys = ["file","edit","view","project","plc","ioTags","programs","online","debug","tools","window","settings","help"];
  for (const viewport of [{ width:1894, height:850 }, { width:1366, height:768 }]) {
    await page.setViewportSize(viewport);
    const actualKeys = await page.locator(".app-menus [data-app-menu]").evaluateAll((buttons) => buttons.map((button) => button.dataset.appMenu));
    expect(actualKeys).toEqual(expectedKeys);

    for (const key of expectedKeys) {
      const trigger = page.locator(`[data-app-menu="${key}"]`);
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await trigger.click();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      const menu = page.locator("#contextMenu");
      await expect(menu, `${key} menu opens at ${viewport.width}px`).toBeVisible();
      if (key === "help") {
        await expect(menu.locator(".help-guide-content")).toBeVisible();
        await expect(menu).toHaveRole("region");
      } else {
        await expect(menu).toHaveRole("menu");
        await expect(menu).toHaveAccessibleName(await trigger.textContent());
        await expect(menu.getByRole("menuitem").first()).toBeVisible();
        expect(await menu.getByRole("menuitem").count(), `${key} menu has actions`).toBeGreaterThan(0);
      }
      const bounds = await menu.boundingBox();
      expect(bounds, `${key} menu has visible geometry`).not.toBeNull();
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.y).toBeGreaterThanOrEqual(0);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(viewport.width);
      expect(bounds.y + bounds.height).toBeLessThanOrEqual(viewport.height);
      await page.keyboard.press("Escape");
      await expect(menu).toBeHidden();
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
    }
  }

  const file = page.locator('[data-app-menu="file"]');
  await file.press("Enter");
  const menu = page.getByRole("menu", { name:"File", exact:true });
  await expect(menu.getByRole("menuitem").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(file).toBeFocused();
  await file.press("Enter");
  await menu.getByRole("menuitem", { name:"Project manager" }).press("Enter");
  await expect(page.locator("#modal")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(file).toBeFocused();

  const edit = page.locator('[data-app-menu="edit"]');
  const view = page.locator('[data-app-menu="view"]');
  const editMenu = page.getByRole("menu", { name:"Edit", exact:true });
  await edit.press("Enter");
  await expect(editMenu.getByRole("menuitem").first()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(editMenu).toBeHidden();
  await expect(view).toBeFocused();
  await edit.press("Enter");
  await expect(editMenu.getByRole("menuitem").first()).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(editMenu).toBeHidden();
  await expect(file).toBeFocused();
});

test("Help menu switches between workspace topics, quickstart, and the navigable manual", async ({ page }) => {
  const menu = page.locator("#contextMenu");
  await page.locator('[data-app-menu="help"]').click();
  await expect(menu.locator(".help-guide-content")).toContainText("Components / Schematic");
  await expect(menu.locator(".help-guide-content")).toContainText("Program Main");
  await expect(menu.locator(".help-guide-content")).toContainText("HMI");

  await menu.getByRole("button", { name:"2-minute start" }).click();
  await expect(menu.locator(".help-guide-content h1")).toHaveText("AdigunSPs in 2 minutes");
  await expect(menu.locator(".help-guide-content")).toContainText("Components / Schematic");

  await menu.getByRole("button", { name:"Full manual" }).click();
  await expect(menu.locator(".help-guide-content h1")).toHaveText("User guide");
  await menu.locator('.help-guide-content a[href="#hmi-screen"]').click();
  await expect(menu.locator("#hmi-screen")).toBeVisible();
  await expect(menu.locator("#hmi-screen")).toHaveText("HMI screen");
});

test("canvas toolbars stay compact, accessible, single-line, and operational", async ({ page }) => {
  await page.setViewportSize({ width:1894, height:850 });
  const menuBefore = await page.locator(".app-menus").evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return {x:Math.round(rect.x),y:Math.round(rect.y),width:Math.round(rect.width),height:Math.round(rect.height)};
  });
  await page.locator("#electricalTab").click();
  const electrical = page.locator("#electricalCanvasContext");
  await expect(electrical).toBeVisible();
  await expect(electrical.locator(".electrical-canvas-heading")).toHaveCount(0);
  const electricalMetrics = await electrical.evaluate((row) => {
    const buttons = [...row.querySelectorAll("button")];
    const boxes = buttons.map((button) => button.getBoundingClientRect());
    return {
      buttonCount:buttons.length,
      unnamed:buttons.filter((button) => !button.title || !button.getAttribute("aria-label")).length,
      ySpread:boxes.length ? Math.max(...boxes.map((box) => box.y)) - Math.min(...boxes.map((box) => box.y)) : Infinity,
      scrollWidth:row.scrollWidth,
      clientWidth:row.clientWidth,
      height:row.getBoundingClientRect().height
    };
  });
  expect(electricalMetrics.buttonCount).toBe(10);
  expect(electricalMetrics.unnamed).toBe(0);
  expect(electricalMetrics.ySpread).toBeLessThanOrEqual(2);
  expect(electricalMetrics.scrollWidth).toBeLessThanOrEqual(electricalMetrics.clientWidth + 1);
  expect(electricalMetrics.height).toBeLessThanOrEqual(40);
  const grid = page.locator('#electricalCanvasContext [data-electrical-action="grid"]');
  await grid.click();
  await expect(grid).toHaveAttribute("aria-pressed", "false");
  await grid.click();
  await expect(grid).toHaveAttribute("aria-pressed", "true");

  await page.locator("#hmiTab").click();
  const hmi = page.locator("#hmiPane .hmi-canvas-toolbar");
  await expect(hmi).toBeVisible();
  const hmiMetrics = await hmi.evaluate((row) => {
    const buttons = [...row.querySelectorAll("button")];
    const boxes = buttons.map((button) => button.getBoundingClientRect());
    return {
      buttonCount:buttons.length,
      unnamed:buttons.filter((button) => !button.title || !button.getAttribute("aria-label")).length,
      ySpread:boxes.length ? Math.max(...boxes.map((box) => box.y)) - Math.min(...boxes.map((box) => box.y)) : Infinity,
      scrollWidth:row.scrollWidth,
      clientWidth:row.clientWidth,
      height:row.getBoundingClientRect().height
    };
  });
  expect(hmiMetrics.buttonCount).toBe(8);
  expect(hmiMetrics.unnamed).toBe(0);
  expect(hmiMetrics.ySpread).toBeLessThanOrEqual(2);
  expect(hmiMetrics.scrollWidth).toBeLessThanOrEqual(hmiMetrics.clientWidth + 1);
  expect(hmiMetrics.height).toBeLessThanOrEqual(40);
  expect(await page.locator(".app-menus").evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return {x:Math.round(rect.x),y:Math.round(rect.y),width:Math.round(rect.width),height:Math.round(rect.height)};
  })).toEqual(menuBefore);
  await page.once("dialog", (dialog) => dialog.accept("Secondary HMI"));
  await page.locator("#addHmiScreen").click();
  await expect(page.locator("#hmiScreenSelect option")).toHaveCount(2);
  await page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#deleteHmiScreen").click();
  await expect(page.locator("#hmiScreenSelect option")).toHaveCount(1);
  const snap = page.locator("#snapToggle");
  await snap.uncheck();
  await expect(snap).not.toBeChecked();
  await snap.check();
  await expect(snap).toBeChecked();
  await page.locator('[data-action="tags"]').click();
  await page.locator("#addTag").click();
  await page.locator('[data-tag-index="0"][data-field="role"]').selectOption("input");
  await page.locator("#addTag").click();
  await page.locator('[data-tag-index="1"][data-field="role"]').selectOption("output");
  await page.locator("#modal .modal-close").click();
  await page.locator("#hmiTab").click();
  const widgets = page.locator("#hmiBoard [data-hmi-widget]");
  for (const type of ["switch", "lamp", "value", "trend"]) {
    const count = await widgets.count();
    await page.locator(`#editorToolboxDock [data-editor-toolbox-mode="HMI"] [data-hmi-add="${type}"]`).click();
    await expect(widgets).toHaveCount(count + 1);
  }
  const widgetTitle = widgets.first().locator("[data-hmi-select]");
  await widgetTitle.press("Enter");
  await expect(widgetTitle).toBeFocused();
  const toggle = widgets.first().locator("[data-hmi-toggle]");
  const initial = await toggle.getAttribute("aria-pressed");
  await toggle.press("Space");
  await expect(toggle).not.toHaveAttribute("aria-pressed", initial);
  await expect(toggle).toBeFocused();
  await page.locator("#processesButton").click();
  await expect(page.locator("#modal")).toBeVisible();
  if (process.env.ADIGUNSP_HMI_SCREENSHOT_PATH) {
    await page.locator("#modal .modal-close").click();
    await page.screenshot({ path: process.env.ADIGUNSP_HMI_SCREENSHOT_PATH });
  }
});

test("1894px electrical workspace geometry matches the approved reference", async ({ page }) => {
  await page.setViewportSize({ width:1894, height:850 });
  await page.locator("#electricalTab").click();
  const layout = await page.evaluate(() => {
    const box = (selector) => {
      const rect = document.querySelector(selector).getBoundingClientRect();
      return { x:Math.round(rect.x), y:Math.round(rect.y), width:Math.round(rect.width), height:Math.round(rect.height) };
    };
    return {
      topbar:box(".topbar"),
      menu:box(".app-menus"),
      tabs:box(".editor-tabs"),
      left:box(".left-sidebar"),
      right:box(".right-sidebar"),
      board:box(".electrical-board-wrap"),
      status:box(".statusbar"),
    };
  });
  expect(layout).toEqual({
    topbar:{x:0,y:0,width:1894,height:50},
    menu:{x:0,y:50,width:1894,height:39},
    tabs:{x:270,y:89,width:1285,height:52},
    left:{x:0,y:89,width:270,height:702},
    right:{x:1555,y:89,width:339,height:702},
    board:{x:284,y:189,width:1260,height:593},
    status:{x:0,y:791,width:1894,height:59},
  });
  if (process.env.ADIGUNSP_SCREENSHOT_PATH) {
    await page.screenshot({ path: process.env.ADIGUNSP_SCREENSHOT_PATH });
  }
});

test("Snap remains visible and operable in compact desktop view toolbars", async ({ page }) => {
  for (const viewport of [{ width:1366, height:768 }, { width:1280, height:800 }]) {
    await page.setViewportSize(viewport);
    await page.locator("#electricalTab").click();
    const snap = page.locator("#electricalCanvasContext [data-electrical-action=\"snap\"]");
    await expect(snap, `Snap control is visible at ${viewport.width}px`).toBeVisible();
    await expect(snap).toHaveAttribute("aria-pressed", "true");
    await snap.click();
    await expect(snap).toHaveAttribute("aria-pressed", "false");
    await expect(snap).toHaveAttribute("title", "Snap off");
    await snap.click();
    await expect(snap).toHaveAttribute("aria-pressed", "true");
    await expect(snap).toHaveAttribute("title", "Snap on");
  }
});


test("electrical wire endpoints can be reconnected without losing route bends", async ({ page }) => {
  await page.setViewportSize({width:1900,height:1100});
  await page.locator("#electricalTab").click();
  const palette=page.locator("#electricalToolboxDock #electricalPalette"),add=page.locator('#electricalToolboxDock [data-electrical-action="add"]'),components=page.locator("#electricalBoard [data-component-id]");
  await palette.selectOption("supply24vdc");await add.click();await add.click();await add.click();await expect(components).toHaveCount(3);
  const ids=await components.evaluateAll(nodes=>nodes.map(node=>node.dataset.componentId)),pins=await Promise.all(ids.map(async id=>page.locator(`[data-terminal-component="${id}"]`).evaluateAll(nodes=>nodes.map(node=>node.dataset.terminal))));
  const wireTool=page.locator('#electricalToolboxDock [data-electrical-action="wire"]'),board=page.locator("#electricalBoard");
  await wireTool.click();await page.locator(`[data-terminal-component="${ids[0]}"][data-terminal="${pins[0][0]}"]`).click();await board.click({position:{x:500,y:300}});await page.locator(`[data-terminal-component="${ids[1]}"][data-terminal="${pins[1][0]}"]`).click();
  const wire=page.locator("#electricalBoard .electrical-wire").first(),wireId=await wire.getAttribute("data-wire-id");await expect(wire).toHaveAttribute("d",/L500 300/);
  const connections=page.locator('#inspectorContent details[data-inspector-section="connections"]');
  await connections.locator("summary").click();
  await expect(connections.locator(".electrical-wire-row")).toHaveCount(1);
  await page.locator(`#inspectorContent [data-select-wire="${wireId}"]`).click();
  await page.locator('#inspectorContent [data-electrical-action="rewire-from"]').click();
  await page.locator(`[data-terminal-component="${ids[2]}"][data-terminal="${pins[2][0]}"]`).click();
  await expect(wire).toHaveAttribute("data-wire-id",wireId);await expect(wire).toHaveAttribute("d",/L500 300/);
  await expect(connections.locator(".electrical-wire-row").first()).toContainText("PS3");
});

test("electrical component replacement keeps compatible wires and rejects incompatible terminals", async ({ page }) => {
  await page.setViewportSize({ width: 1894, height: 850 });
  await page.locator("#electricalTab").click();
  const palette = page.locator("#electricalToolboxDock #electricalPalette");
  const add = page.locator('#electricalToolboxDock [data-electrical-action="add"]');
  await palette.selectOption("fuse");
  await add.click();
  const components = page.locator("#electricalBoard [data-component-id]");
  const fuseId = await components.nth(0).getAttribute("data-component-id");
  await palette.selectOption("terminal");
  await add.click();
  const terminalId = await components.nth(1).getAttribute("data-component-id");
  const wireTool = page.locator('#electricalToolboxDock [data-electrical-action="wire"]');
  await wireTool.click();
  await page.locator(`[data-terminal-component="${fuseId}"][data-terminal="2"]`).click();
  await page.locator(`[data-terminal-component="${terminalId}"][data-terminal="1"]`).click();
  const wire = page.locator("#electricalBoard .electrical-wire").first();
  const wireId = await wire.getAttribute("data-wire-id");
  const route = await wire.getAttribute("d");
  await page.locator("#electricalSelection").selectOption(fuseId);
  const replace = page.getByRole("button", { name: "Replace component", exact: true });
  await expect(replace).toBeVisible();
  await palette.selectOption("pilotLamp");
  await replace.click();
  await expect(page.locator("#electricalBoard [data-component-id=\"" + fuseId + "\"]")).toHaveAttribute("data-component-type", "fuse");
  const mapping = page.getByRole("dialog", { name:"Replace component" });
  await expect(mapping.getByLabel("Terminal 2")).toHaveValue("");
  await mapping.getByRole("button", { name:"Cancel", exact:true }).click();
  await palette.selectOption("terminal");
  await replace.click();
  await expect(mapping.getByLabel("Terminal 2")).toHaveValue("2");
  await mapping.getByRole("button", { name:"Replace", exact:true }).click();
  await expect(page.locator("#electricalBoard [data-component-id=\"" + fuseId + "\"]")).toHaveAttribute("data-component-type", "terminal");
  await expect(page.locator("#electricalBoard .electrical-wire").first()).toHaveAttribute("data-wire-id", wireId);
  await expect(page.locator("#electricalBoard .electrical-wire").first()).toHaveAttribute("d", route);
  const replacementReference = (await page.locator("#inspectorContent .electrical-selected-component h2").innerText()).split(" · ")[0];
  await expect(page.locator("#inspectorContent .electrical-wire-row").first()).toContainText(`${replacementReference}.2`);
});

test("imported overlapping schematic components can be dragged clear without losing wires", async ({ page }) => {
  await page.setViewportSize({ width: 1894, height: 850 });
  const project = {
    name: "Legacy overlap recovery fixture",
    rungs: [],
    tags: [],
    io: { inputs: [], outputs: [] },
    initialState: {},
    electrical: {
      components: [
        { id: "moved", type: "pilotLamp", reference: "H1", label: "Moved lamp", x: 200, y: 200, rotation: 0, terminals: ["X1", "X2"] },
        { id: "ahead", type: "pilotLamp", reference: "H2", label: "Obstacle ahead", x: 280, y: 260, rotation: 0, terminals: ["X1", "X2"] },
        { id: "behind", type: "pilotLamp", reference: "H3", label: "Obstacle behind", x: 140, y: 200, rotation: 0, terminals: ["X1", "X2"] }
      ],
      wires: [{ id: "legacy-wire", from: { componentId: "moved", terminal: "X1" }, to: { componentId: "ahead", terminal: "X1" }, waypoints: [{ x: 240, y: 400 }] }],
      inputStates: {}
    }
  };
  await page.locator("#fileInput").setInputFiles({ name: "legacy-overlap.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)) });
  await page.locator("#electricalTab").click();
  const component = page.locator('#electricalBoard [data-component-id="moved"]');
  const wire = page.locator('#electricalBoard [data-wire-id="legacy-wire"]');
  await expect(component).toBeVisible();
  await expect(wire).toHaveAttribute("d", /L240 400/);
  const symbol = component.locator(".electrical-symbol");
  const start = await symbol.boundingBox();
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(start.x + start.width / 2 + 420, start.y + start.height / 2);
  await page.mouse.up();
  const boxes = await page.locator("#electricalBoard [data-component-id]").evaluateAll(nodes => nodes.map(node => { const { left, top, right, bottom } = node.getBoundingClientRect(); return { left, top, right, bottom }; }));
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    expect(a.right + 8 <= b.left || b.right + 8 <= a.left || a.bottom + 8 <= b.top || b.bottom + 8 <= a.top).toBe(true);
  }
  await expect(component).toHaveAttribute("data-component-id", "moved");
  await expect(wire).toHaveAttribute("data-wire-id", "legacy-wire");
  await expect(wire).toHaveAttribute("d", /L240 400/);
});

memberTest("saved projects repair overlapping schematic components when reopened", async ({ page }) => {
  await page.setViewportSize({ width: 1894, height: 850 });
  const name="Saved overlap recovery fixture", project={
    id:"saved-overlap-"+randomUUID(),name,language:"en",updatedAt:Date.now(),tags:[],io:{inputs:[],outputs:[]},initialState:{},rungs:[],
    electrical:{
      components:[
        {id:"saved-s1",type:"pushbuttonNO",reference:"S1",label:"Start",x:300,y:300,rotation:0,terminals:["13","14"]},
        {id:"saved-h1",type:"pilotLamp",reference:"H1",label:"Run lamp",x:320,y:320,rotation:0,terminals:["X1","X2"]}
      ],
      wires:[{id:"saved-wire",from:{componentId:"saved-s1",terminal:"14"},to:{componentId:"saved-h1",terminal:"X1"},waypoints:[{x:560,y:500}]}],
      inputStates:{}
    }
  };
  await page.evaluate((saved)=>new Promise((resolve,reject)=>{
    const request=indexedDB.open("adigunsps-local.v2."+encodeURIComponent("adigunsps-recent-projects.user:"+encodeURIComponent(JSON.parse(localStorage.getItem("sb-fqcbfnktdvqojyezxeis-auth-token")).user.id)),1);
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{
      const database=request.result,transaction=database.transaction("projects","readwrite");
      transaction.objectStore("projects").put(saved);
      transaction.oncomplete=()=>{database.close();resolve(true);};
      transaction.onerror=()=>{database.close();reject(transaction.error);};
    };
  }),project);
  await page.keyboard.press("Control+k");
  await page.locator("#paletteSearch").fill("Saved overlap recovery fixture");
  await page.locator("#paletteResults .palette-command").filter({hasText:name}).click();
  await expect(page.locator("#modal")).toBeHidden();
  await page.locator("#electricalTab").click();

  const first=page.locator('#electricalBoard [data-component-id="saved-s1"]');
  const second=page.locator('#electricalBoard [data-component-id="saved-h1"]');
  const wire=page.locator('#electricalBoard [data-wire-id="saved-wire"]');
  await expect(first).toBeVisible();
  await expect(second).toBeVisible();
  await expect(wire).toHaveAttribute("d",/L560 500/);
  const a=await first.boundingBox(),b=await second.boundingBox();
  expect(a.x+a.width+12<=b.x||b.x+b.width+12<=a.x||a.y+a.height+12<=b.y||b.y+b.height+12<=a.y,"saved project components open without overlapping").toBe(true);
  const persisted=await page.evaluate((id)=>new Promise((resolve,reject)=>{
    const request=indexedDB.open("adigunsps-local.v2."+encodeURIComponent("adigunsps-recent-projects.user:"+encodeURIComponent(JSON.parse(localStorage.getItem("sb-fqcbfnktdvqojyezxeis-auth-token")).user.id)),1);
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{
      const database=request.result,transaction=database.transaction("projects","readonly"),query=transaction.objectStore("projects").get(id);
      query.onsuccess=()=>{database.close();resolve(query.result);};
      query.onerror=()=>{database.close();reject(query.error);};
    };
  }),project.id);
  expect(persisted.electrical.components.find((item)=>item.id==="saved-h1").x).not.toBe(320);
  expect(persisted.electrical.wires[0]).toEqual(project.electrical.wires[0]);
});

test("real multi-pin schematic models recover from example-style overlap without changing wires", async ({ page }) => {
  await page.setViewportSize({ width: 1894, height: 850 });
  const cpuTerminals=["X80-1","X80-2","X80-4","X80-5","X80-6",...Array.from({length:10},(_,i)=>`X10-${i+1}`),...Array.from({length:8},(_,i)=>`X11-${i+1}`)];
  const project = {
    name: "Imported pump schematic overlap fixture",
    rungs: [], tags: [], io: { inputs: [], outputs: [] }, initialState: {},
    electrical: {
      components: [
        { id:"ps1", type:"sitopPSU100C", reference:"PS1", label:"SITOP PSU100C", x:120, y:80, rotation:0, terminals:["L","N","PE","+","−A","−B"] },
        { id:"xr1", type:"phoenixPT25FeedThrough", reference:"XR1", label:"PT 2,5 feed-through", x:300, y:80, rotation:0, terminals:["1","2"] },
        { id:"plc1", type:"siemensS71212CG2", reference:"PLC1", label:"CPU 1212C G2", x:460, y:80, rotation:0, terminals:cpuTerminals },
        { id:"xr2", type:"phoenixPT25FeedThrough", reference:"XR2", label:"PT 2,5 feed-through", x:800, y:80, rotation:0, terminals:["1","2"] },
        { id:"pe1", type:"phoenixPT25PE", reference:"PE1", label:"PT 2,5-PE", x:480, y:210, rotation:0, terminals:["1","2"] },
        { id:"s1", type:"siemens3SU1400NOContact", reference:"S1", label:"3SU1 NO contact", x:120, y:360, rotation:0, terminals:["3","4"] },
        { id:"s2", type:"siemens3SU1400NOContact", reference:"S2", label:"3SU1 NO contact", x:120, y:520, rotation:0, terminals:["3","4"] },
        { id:"h1", type:"siemens3SU1152AmberIndicator", reference:"H1", label:"3SU1152 indicator", x:1000, y:360, rotation:0, terminals:["X1","X2"] }
      ],
      wires: [
        { id:"earth-lead", from:{componentId:"ps1",terminal:"PE"}, to:{componentId:"pe1",terminal:"1"}, waypoints:[{x:700,y:460}] },
        { id:"run-signal", from:{componentId:"plc1",terminal:"X11-3"}, to:{componentId:"h1",terminal:"X1"}, waypoints:[{x:700,y:340}] }
      ],
      inputStates: {}
    }
  };
  await page.locator("#fileInput").setInputFiles({ name:"pump-overlap.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(project)) });
  await page.locator("#electricalTab").click();
  const plc=page.locator('#electricalBoard [data-component-id="plc1"]');
  const pe=page.locator('#electricalBoard [data-component-id="pe1"]');
  const wire=page.locator('#electricalBoard [data-wire-id="earth-lead"]');
  await expect(plc).toBeVisible();
  await expect(pe).toBeVisible();
  await expect(wire).toHaveAttribute("d", /L700 460/);
  const diagnostics=page.locator(".electrical-inspector details[data-inspector-section=\"diagnostics\"]");
  await expect(diagnostics.locator("summary")).toContainText(/warning/i);
  await diagnostics.locator("summary").click();
  await expect(diagnostics).not.toContainText("Overlapping component cards: PLC1 and PE1");
  const plcBox=await plc.boundingBox(),peBox=await pe.boundingBox();
  expect(plcBox.x+plcBox.width+12<=peBox.x||peBox.x+peBox.width+12<=plcBox.x||plcBox.y+plcBox.height+12<=peBox.y||peBox.y+peBox.height+12<=plcBox.y, "legacy imported PLC and PE cards are automatically separated on open").toBe(true);
  const symbol=pe.locator(".electrical-symbol"),start=await symbol.boundingBox();
  await page.mouse.move(start.x+start.width/2,start.y+start.height/2);
  await page.mouse.down();
  await page.mouse.move(start.x+start.width/2+220,start.y+start.height/2+330,{steps:12});
  await page.mouse.up();
  const boxes=await page.locator("#electricalBoard [data-component-id]").evaluateAll(nodes=>nodes.map(node=>{const {left,top,right,bottom}=node.getBoundingClientRect();return {left,top,right,bottom};}));
  for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];expect(a.right+12<=b.left||b.right+12<=a.left||a.bottom+12<=b.top||b.bottom+12<=a.top).toBe(true);}
  await expect(pe).toHaveAttribute("data-component-id","pe1");
  await expect(wire).toHaveAttribute("data-wire-id","earth-lead");
  await expect(wire).toHaveAttribute("d",/L700 460/);
});


test("source-backed Siemens NO contact manually switches its wired simulation load", async ({ page }) => {
  const project = {
    name:"Siemens contact simulation fixture", rungs:[], tags:[], io:{inputs:[],outputs:[]}, initialState:{},
    electrical:{
      components:[
        {id:"ps1",type:"supply24vdc",reference:"PS1",label:"24 V DC supply",x:80,y:80,rotation:0,terminals:["+","−"]},
        {id:"s1",type:"siemens3SU1400NOContact",reference:"S1",label:"Siemens 3SU1400 NO contact",x:320,y:80,rotation:0,terminals:["3","4"]},
        {id:"h1",type:"pilotLamp",reference:"H1",label:"Pilot lamp",x:560,y:80,rotation:0,terminals:["X1","X2"]}
      ],
      wires:[
        {id:"feed",from:{componentId:"ps1",terminal:"+"},to:{componentId:"s1",terminal:"3"}},
        {id:"switched",from:{componentId:"s1",terminal:"4"},to:{componentId:"h1",terminal:"X1"}},
        {id:"return",from:{componentId:"h1",terminal:"X2"},to:{componentId:"ps1",terminal:"−"}}
      ],
      inputStates:{}
    }
  };
  await page.locator("#fileInput").setInputFiles({name:"siemens-contact.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(project))});
  await page.locator("#electricalTab").click();
  await page.locator('#electricalCanvasContext [data-electrical-action="simulate"]').click();
  const contactInput=page.locator('[data-electrical-input="S1"]'),contact=page.locator('#electricalBoard [data-component-id="s1"]'),lamp=page.locator('#electricalBoard [data-component-id="h1"]');
  await expect(contactInput).toBeVisible();
  await expect(contact).toHaveAttribute("data-contact-state","open");
  await expect(lamp).not.toHaveClass(/energized/);
  await contactInput.check();
  await expect(contact).toHaveAttribute("data-contact-state","closed");
  await expect(lamp).toHaveClass(/energized/);
});
test("Siemens 3RV2 breaker inspector opens all three schematic poles", async ({ page }) => {
  await page.setViewportSize({width:1894,height:850});
  await page.locator("#electricalTab").click();
  await page.locator("#electricalToolboxDock #electricalPalette").selectOption("siemensSirius3RV20111JA10");
  await page.locator('#electricalToolboxDock [data-electrical-action="add"]').click();
  const breaker=page.locator('#electricalBoard [data-component-type="siemensSirius3RV20111JA10"]').last();
  await expect(breaker.locator('.electrical-port')).toHaveCount(6);
  const control=page.locator('#electricalProperties input[name="breakerOpen"]');
  await expect(control).toBeVisible();await control.check();
  await page.locator('#electricalProperties button[type="submit"]').click();
  await expect(breaker).toHaveAttribute("data-contact-state","open");
  await expect(breaker).toHaveAttribute("aria-label",/Open/);
});

test("component bodies remain draggable while wire mode is armed", async ({ page }) => {
  await page.setViewportSize({width:1894,height:850});
  await page.locator("#electricalTab").click();
  const palette=page.locator("#electricalToolboxDock #electricalPalette"),add=page.locator('#electricalToolboxDock [data-electrical-action="add"]'),components=page.locator("#electricalBoard [data-component-id]");
  await palette.selectOption("supply24vdc");
  const countBefore=await components.count();
  await add.click();await add.click();await expect(components).toHaveCount(countBefore+2);
  const ids=await components.evaluateAll(nodes=>nodes.slice(-2).map(node=>node.dataset.componentId)),source=page.locator(`#electricalBoard [data-component-id="${ids[0]}"]`),moved=page.locator(`#electricalBoard [data-component-id="${ids[1]}"]`),before=await moved.boundingBox(),symbol=await moved.locator(".electrical-symbol").boundingBox();
  const wireTool=page.locator('#electricalCanvasContext [data-electrical-action="wire"]');
  await wireTool.click();
  await page.mouse.move(symbol.x+symbol.width/2,symbol.y+symbol.height/2);await page.mouse.down();await page.mouse.move(symbol.x+symbol.width/2+160,symbol.y+symbol.height/2+160,{steps:8});await page.mouse.up();
  const after=await moved.boundingBox();expect(after.x).toBeGreaterThan(before.x+80);expect(after.y).toBeGreaterThan(before.y+80);
  await page.locator(`[data-terminal-component="${ids[0]}"][data-terminal="+"]`).click();
  await page.locator(`[data-terminal-component="${ids[1]}"][data-terminal="−"]`).click();
  await expect(page.locator("#electricalBoard .electrical-wire")).toHaveCount(1);
});


test("mobile official footer remains reachable below the floating Bot", async ({page}) => {
  for(const width of [320,390,760]){
    await page.setViewportSize({width,height:900});
    const footer=page.locator('.corporate-footer');
    await expect(footer).toBeVisible();
    await expect(footer.locator('#corporateFooterLinks a')).toHaveCount(9);
    const area=await footer.boundingBox(),bot=await page.locator('.floating-bot').boundingBox();
    expect(bot.y+bot.height).toBeLessThanOrEqual(area.y);
    await footer.locator('#corporateFooterLinks a').last().focus();
    await page.locator('#electricalTab').click();
    await expect(footer).toBeVisible();
    const electricalFooter=await footer.boundingBox(),electricalBot=await page.locator('.floating-bot').boundingBox();
    expect(electricalBot.y+electricalBot.height).toBeLessThanOrEqual(electricalFooter.y);
    await page.locator('#logicTab').click();
    await expect(footer).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  }
});

