# User guide

## Contents

- [Start your first project](#first-project-across-three-workspaces)
- [Program Main and logic](#edit-logic)
- [Components / Schematic](#electrical-components)
- [HMI screen](#hmi-screen)
- [Run and test](#simulate)
- [Open projects](#open-a-project)
- [Save and recover work](#account-access-and-guest-work)
- [Use the workspace layout](#electrical-engineering-workspace-docked-tools-and-properties)

## First project across three workspaces

From the overview, select **Launch Studio** to open the engineering workspace in the same tab. Use **Back to Overview** to leave the workspace and return to the same open project when you come back. The overview also links directly to the schematic, logic editor, and project examples.

1. Open **File → Example browser** and load a small example that lists **How to test** steps. This gives you known tags, logic, inputs, and expected outputs.
2. In **Program Main**, review the tags and logic. Follow **How to test** using the **Simulated inputs** panel; use **Run** or **Step**, then read the output and diagnostics.
3. In **Components / Schematic**, select each part to inspect its source and terminal names. Move parts by their headers; connect two terminal markers with **Connect wire**, add route bends, then **Validate**.
4. In **HMI**, add a Switch bound to a BOOL input and a Lamp bound to a BOOL output. Run again and confirm the widgets follow the same tags.
5. Sign in and use **Save** for a cloud copy, or download **Save locally (JSON)** for a portable project. Guest work is temporary in the current tab.

If a result differs from the example, check the exact input values, selected program, and **Issues/Diagnostics** before changing the schematic. The editor is an educational simulator; it does not connect to or validate physical hardware.



## Refresh an older application version

Open `update/` under the application URL, select **Update application**, and wait for **Update ready**. Select **Return to AdigunSPs**. This reinstalls application files without clearing saved projects or your account session; a failed download can be retried.

## Electrical components

Use PT 2,5-QUATTRO (3209578) to join four conductors at one potential. Its schematic port numbers identify editor connections.

Place PT 4-HESI (3211861) to simulate continuity through a 5 × 20 mm fuse. In Properties, select **Blow fuse (manual test)** and apply to open the circuit. Use **Replace** to fit a new model or delete the blown fuse and place a new one. The simulation uses manual trips.

For SM 1223 (6ES7223-5BH50-0XB0), assign its **Backplane CPU** and map the eight input and output channels. X10 uses separate 1M and 2M input commons. Wire the DC output supply to X11-1 (L+) and X11-2 (M) before using the sourcing outputs. The SM 1223 relay variant (6ES7223-5PH50-0XB0) uses the same X10 input wiring. Power its relay control at X11-1/X11-2, and connect a separate load feed to 1L at X11-13 or X11-14.

Place a Siemens MTP400, MTP700, MTP1000, or MTP1200 Unified Basic to show simulated panel power. Its X80 supply accepts the documented 19.2–28.8 V DC range on X80-1 and X80-2. The schematic shows power presence. Use the HMI workspace separately for tag-bound controls and displays. Schneider Harmony ST6 models HMIST6200, HMIST6400, HMIST6500, HMIST6600, and HMIST6700 also show power presence. Their + and − terminals accept 19.2–28.8 V DC. FG represents the separate functional ground connection.

The Phoenix Contact PLC-RSC-24DC/21 (`2966171`) uses polarized DC control on A1 and A2. In simulation, common 11 connects to 12 when the coil is off and to 14 when it is energized. The field circuit needs its own wired feed.

For the Siemens G2 1214C DC/DC/relay (`6ES7214-1HH50-0XB0`), connect simulated CPU power on X80. For the AC/DC/relay model (`6ES7214-1BH50-0XB0`), use a simulated single-phase supply on L1 and N and a separate DC field input circuit. Bind the 14 inputs on X10 and 10 relay outputs on X11 to project tags. An input needs a complete circuit through its 1M common. The relay contacts switch the external load feed on 1L. On the DC/DC/DC variant (`6ES7214-1AH50-0XB0`), the output bank requires its own 2L+ and 2M connections as well as CPU power.

For the Siemens SM 1233 (`6ES7233-4HF50-0XB0`), bind inputs and outputs in the same component inspector. Select a compatible **Backplane CPU** and set the **Signal range** separately for each input pair and each output channel. Connect the module supply at X11-1 and X11-2. Differential input pairs are on X10 and output pairs are on X11.

Focus a component header and use the arrow keys to move it one grid step. Hold Shift for five steps. Connected wires follow its terminals.

Canvas actions use compact icons on one row. Hover or keyboard-focus an icon to read its name; Select, Connect terminals, Validate, Simulate, Grid, Fit view, zoom, Snap, and Expand remain available.

Open the **Components / Schematic** tab to add generic educational electrical symbols. Select an existing connection in the inspector and use **Reconnect start** or **Reconnect end** to attach that cable end to another unused terminal while keeping its routed bends. Choose a component category and symbol, add it to the grid, select it to edit its reference, label, contact state, ratings, and supported PLC channel mappings, then use **Connect terminals** and click two terminal markers to save a wire. **Select / Move** cancels a pending wire and returns to normal selection. In **Manufacturer references**, submit an order code or product name to find sourced reference entries. Filter by manufacturer or category, then select Search. Use Previous and Next to browse the matching references. When an exact sourced schematic model is available, choose Find schematic model to select it in the picker, then choose Place component. To replace a placed device, choose the new model in Component tools and select **Replace component**. Review or assign each connected terminal and PLC channel with a tag or custom address in the dialog, then select **Replace**. Resolve any mapping warning before applying. Wire routes, IDs, and mapped channel addresses carry over. If a mapped address conflicts with a default, the unassigned channel gets a free address. Search `3209549` to place the Phoenix Contact PT 2,5-TWIN, whose three conductor connections share one simulated potential. Its port numbers are editor labels. Search `6ES7212-1HG50-0XB0` for the Siemens 1212C relay model. A mapped output switches the externally wired 1L common only while the CPU is powered. For the AC-powered variant, search `6ES7212-1BG50-0XB0`. Supply the CPU at X80-1 and X80-5 from a single-phase AC source in the simulator and use a separate DC field supply for the input circuits. For the digital inputs, a sinking arrangement uses 1M on DC negative and a field signal from positive. A sourcing arrangement uses 1M on DC positive and a field signal from negative. Search `6ES7221-1BH50-0XB0` for the SM 1221 module. Each group of four inputs uses its own common on X10 or X11. In Properties, choose its Backplane CPU and apply. The module reads field inputs only while that compatible CPU has DC power. New digital channels use the next free bit addresses, wrapping to the next byte after bit 7. Review the generated assignments in Properties. Search `6ES7221-3BF50-0XB0` for SB 1221. Assign a powered Backplane CPU and use either 1M terminal on X19 for the shared input common. Map the inputs in Properties. The model reads static input states. Search `6ES7222-5BF50-0XB0` for SB 1222. Choose the Backplane CPU, supply X19-1 (L+) and X19-2 (M) with 24 V DC, and map the outputs in Properties. In a scan, a true tag drives L+ and a false tag drives M. Search `6ES7223-7BF50-0XB0` for the 24 V SB 1223. Wire the same supply and set **Input common** to M for inputs driven from L+, or to L+ for inputs driven from M. The linked CPU and board must both have power. Map the four inputs and four outputs in Properties. For the 5 V SB 1223, search `6ES7223-7AF50-0XB0` and use the **5 V DC supply** for X19. The fixed L+ input common reads a contact to M. The CPU still needs its own supply. Search `6ES7222-5HH50-0XB0` for the SM 1222. Assign its Backplane CPU, wire nominal 24 V DC control power to X11-1 and X11-2, and feed each used relay bank through its own load common, 1L or 2L. For the SM 1222 sourcing-output variant, search `6ES7222-5BH50-0XB0`. Assign its Backplane CPU and connect each used bank through its L+ and M terminals. For the SB 1231 RTD board (`6ES7231-5PB50-0XB0`), assign a powered Backplane CPU and set **Signal range**. Map a numeric input tag and use the same tag on an **RTD temperature source** or **Resistance source**. For a four-wire circuit, connect the matching sense and excitation leads on each side. For two or three wires, use junctions for the shared sensor connections. Enter Celsius or ohms. Standard temperature modes report tenths of a degree and climatic mode reports hundredths. Resistance modes report 27648 at nominal full scale. For the SB 1231 thermocouple board (`6ES7231-5QD50-0XB0`), assign a powered Backplane CPU. Select the thermocouple type in **Signal range**, map an input tag, and wire a **Thermocouple temperature source** with the same tag to the selected X19 pair. Enter an already compensated Celsius value. The PLC reads tenths of a degree. For ±80 mV mode use a Differential voltage source and enter volts, such as 0.04 for 40 mV. For the SB 1231 analog input board, search `6ES7231-4HD50-0XB0`, assign a powered Backplane CPU and wire 24 V DC to X19-1 and X19-2. Configure **Signal range** per channel and connect a differential voltage or current source to its X19 pair. The supported ranges and nominal raw counts match those described below for SM 1231. For SM 1231 analog input, search `6ES7231-4HF50-0XB0`, assign its Backplane CPU, and wire local 24 V DC power. Assign the same numeric input tag to a Differential voltage source and the selected AI channel, and wire both signal terminals. Enter volts in the numeric input control. Choose ±10 V, ±5 V, or ±2.5 V for each input pair in Properties. The PLC reads nominal raw counts from −27648 to 27648 across the selected range. For 0–20 mA or 4–20 mA, use a Four-wire current source with 24 V DC power and enter milliamps. For a Two-wire loop-powered transmitter, wire supply positive to L+, IOUT to the selected channel positive terminal, and the channel negative terminal to the same supply return. A source must match the configured signal unit, be powered if required, and connect to both channel terminals. Two powered sources driving the same pair trigger a fault. Current maps to raw counts from 0 to 27648. In 4–20 mA mode, an open pair or measured current below 1.185 mA reports a wire break. For the mixed SB 1233, search `6ES7233-4HD50-0XB0`. Assign its Backplane CPU and wire 24 V DC to X19-1 and X19-2. Configure separate ranges for its two inputs and two outputs, and use each channel’s own signal and return terminals. For the SB 1232 analog output board, search `6ES7232-4HD50-0XB0`, assign its Backplane CPU, and supply 24 V DC on X19-1 and X19-2. Set each AQ range to ±10 V, 0–20 mA, or 4–20 mA and wire its output and return to a matching indicator. For SM 1232 analog output, search `6ES7232-4HF50-0XB0`, assign its Backplane CPU, and wire module power. Choose the AQ signal range, map a numeric output, and wire the output and return to a voltage or current indicator with the same tag. The schematic shows the indicator reading with its unit, V or mA. The PLC tag keeps its raw value. Use an explicit junction or 24 V DC rail for branches; geometric wire crossings do not create electrical connections. Move components by dragging their header. Undo and Redo preserve existing wire routes when reverting or restoring a duplicate. If Undo removes the selected duplicate, Properties selects an existing component. Project save, export, and import preserve the electrical diagram. Use **Grid 20** to toggle the grid, **Fit view** to fit the diagram, and the zoom controls to adjust magnification. **Snap on/off** applies or removes 20 px increments to dragging and arrow-key movement; with Snap off, components move in 1 px increments. The Snap preference is saved with the project. On wide screens, **Expand** toggles full-screen electrical editing; press Escape to exit.

Use **Find component or instruction** above the model picker to filter generic models by category, name, or model identifier. Clear the search to restore the complete picker. Manufacturer references remain informational and are not placeable device models.

The built-in generic PLC provides four digital inputs and outputs. Its input contacts and output lamps can be simulated; an auxiliary NO/NC contact can be linked to a contactor or relay in **Associated coil**, so it follows that coil’s A1/A2 state. Leave it unlinked to control it with the manual contact input. The source-backed Siemens SIRIUS 3RU2126-4BC0 overload relay exposes 1/L1–2/T1, 3/L2–4/T2, 5/L3–6/T3, 95/96 NC and 97/98 NO terminals. Its power poles are ideal pass-through paths; **Overload tripped** is a manual simulation flag that changes 95/96 and 97/98. Wire 95/96 in series with a contactor coil to drop the contactor and disconnect its main poles when tripped. The thermal trip curve, current measurement, and motor protection are not modeled. The Schneider Electric Harmony XB5AA31 is a green flush spring-return pushbutton with one normally-open contact at terminals 13–14; its editor input is manual, and button mechanics, ratings and life are not simulated. The Schneider Electric Harmony XB5AA42 is a red flush spring-return pushbutton with one normally-closed contact at terminals 21–22; its editor input is manual, and button mechanics, ratings and life are not simulated. Manual input checkboxes keep keyboard focus after a change. The source-backed Siemens SIRIUS ACT 3SU1400-1AA10-1BA0 contact module also has a manual simulation input: toggle it to open or close its manufacturer-marked 3/4 path. This models the electrical contact only; its actuator mechanism and ratings are not simulated. The two-position selector is an SPDT model: **Position I** connects common terminal 11 to 12, and **Position II** connects 11 to 14; choose the position in the selected component’s properties. During circuit simulation, coil status, selector position, and computed contact open/closed positions appear in the schematic and accessible component labels. The three-phase motor only reports a Boolean on/off educational state. Analog signal physics, manufacturer data, motor torque/speed, protection calculations, wire sizing, code compliance, and safety function validation are outside the model. No listed generic component represents or claims compatibility with a commercial part number.

A circuit breaker can be opened and manually reset in its properties. To test a fuse opening, select **Blow fuse (manual test)**; a blown fuse stays open. Delete it and add a replacement to restore the path. The fuse model does not calculate current or automatically detect overcurrent.

## Open a project

Use **Undo**, **Redo**, **Save**, and **Run** in the header on wide screens. At narrower widths, scroll the toolbar to reach these same commands.

Both the project tree and the editor buttons expose the current workspace to assistive technology. Focus an editor button and press Enter to switch views.

The header breadcrumb shows the current project and **Main program**. Open the project selector beside the project name. The project manager and command palette open the latest local save. Renaming or editing Project properties changes only the selected metadata in the latest save and creates one recovery snapshot. Create a blank starter project, open a saved project, duplicate it, rename it, or delete it. Changes save to IndexedDB on this device. Use the restore button beside a project to review its saved revisions. History shows saves, property edits, restores, and copies, including the source revision where available. **Compare logic** shows changed program and configuration text side by side against the latest saved snapshot by default. Use **Compare with** to choose another saved revision. Expand each section to review its separate changes and line numbers before restoring. **Restore** replaces the saved project and records the restoration. **Restore as copy** opens the snapshot as a new project and keeps the original save and its history. Use **Save as** to make a named copy; use **Export** to keep a portable JSON file, or **File → Export PLCopen XML** for the supported TC6 2.01 LD, ST, FBD, and sequential SFC subset. **Import** opens JSON projects or supported PLCopen TC6 2.00 and 2.01 XML as a new local project. XML import accepts one program POU in the supported ladder, Structured Text, FBD, or sequential SFC subset. XML interchange handles series NO/NC and rising/falling edge contacts, parallel OR paths, normal/set/reset coils, and TON on-delay, TOF off-delay, and TP pulse timers with integer-millisecond presets. The coil can follow Q or energize immediately from the contact paths that enable the timer. AdigunSPs exports default addresses such as T0.0 with a valid PLCopen instance name and restores the original address on import. Retentive timers and counters are outside this subset.

On first use, the welcome popup explains the workspace and offers **Start quick tour** or **Continue**. The six-step tour covers the ladder canvas, Components and Examples, schematic terminal wiring, Adigun BOT, Run/Step and the simulation HUD, and the hardware-model boundary. Reopen it later via **? → Safety and help → Start quick tour**; use **Back** and **Next** to navigate and **Finish** to close it. Physical-device control is not available in this build; electrical components are software models. Physical control unavailable.

## Account access and guest work

In the product-account preview, open the **user icon at the top right of Studio**, or **Project → Account** to create a separate AdigunSPs account with your email and a password of at least 12 characters. Enter the code we email you to activate the account. Each sign-in requires the AdigunSPs password and a new email code. If you forget your product password, choose **Forgot password?**, enter a new password, and confirm the emailed code. Sign in again with the new password.

For development builds with the product-account service disabled, open **Project → Account**. Enter your email and password, then choose **Sign in**. To register, enter your details and choose **Create account**; confirm your address using the email before signing in. Select **Forgot password?** below the password field to request a recovery email; open it, set and confirm your new password on the **Reset password** page at `/reset-password`, and return to sign in. Expired recovery links can be replaced by requesting another email.

Guest access lasts four minutes. After it expires, editing pauses; temporary work remains in the current browser tab. Signed-in users can save a cloud copy from the account panel; guest work is temporary and is not uploaded.

The user icon follows Simulation at the far right. Undo, Redo and Simulation use compact icons with hover labels on wide screens. Green indicates signed in; grey indicates guest access. Your saved profile picture replaces the person icon after loading; a missing or failed image uses the person icon. The status dot remains visible. Select a JPG, PNG, or WebP under 3 MB in Account and choose **Save profile** to upload a replacement.

## PLC/device profile

Open **Project → PLC/device profile** to record a vendor, CPU/device model, platform, firmware version, module counts, and notes. This optional profile is user-entered and saves with the project. It does not select from a supported-device catalog, check compatibility or ratings, or connect hardware. Use **Tags & I/O** to manage logical tag roles and addresses; the generic hardware inventory remains a user-entered bill of materials.

## Edit logic

In the LD, FBD, and SFC outlines, Tab enters the outline once. Use Up, Down, Home, or End to move through it. Enter or Space activates the selected entry. The logic outlines retain keyboard focus during simulation scans. The SFC outline identifies the active step. Activating an instruction moves focus to its editor control.

Select an output coil to choose **Normal**, **Set and retain**, or **Reset and retain** behavior. SET and RESET coils retain their BOOL state across scans and can be combined into multi-step ladder sequences; Reset coils clear only when their rung is energized. The coil properties also select an MCR section **Start** or **End**; the Start rung condition enables following rungs until End. One non-nested section is supported per project. Add a timer with **T** and select TON, TOF, TP, or retentive RTO; RTO keeps elapsed time while disabled and accepts an optional BOOL reset tag. In LD and FBD, a TP timer ignores further rising edges until its active pulse expires. Add **C** for a CTU/CTD counter, set its preset/reset input, or use **R** to add a rung-level RES instruction and select the counter it resets.

In FBD, use **SCALE** to linearly convert an analog input from raw minimum/maximum values to engineering minimum/maximum values. The output is clamped to the engineering range; a zero-width raw range is a validation error. The configured ranges are simulation parameters and are not hardware calibration data.

Choose LD, FBD, ST, or SFC in the editor selector. LD uses NO and NC contacts, one-scan rising/falling-edge contacts (R_TRIG/F_TRIG), parallel paths, output coils, TON/TOF/TP/RTO timers, CTU/CTD counters, and RES reset instructions. Select a contact to change its type. With a mouse or touch, drag a contact onto another contact to insert it before that position, or onto a path to append it; contacts can move between branches and rungs. Shift+Arrow keys move the focused contact left/right in a series or up/down across branches and rungs. Use **＋** to add a series contact, **Y** to add an OR branch, **−Y** to remove the selected branch, **T** to add a timer, **C** to add a counter, and **R** to add RES. Select a counter chip to set its type, preset, optional reset input, and optional numeric count tag; its input counts once per rising edge. The tag panel supports BOOL, INT, REAL, and TIME variables, roles, addresses, and aliases. Numeric simulated inputs and outputs are supported in FBD and ST. Non-BOOL LD contacts are flagged because LD evaluates Boolean logic only. Export I/O schedule CSV from the tag panel; it includes project metadata, company/product attribution, tag types, roles, addresses, aliases, and initial values. Choose Print I/O schedule to open a branded print sheet; use the browser print dialog to save it as PDF. **Hardware inventory / BOM** stores equipment details you enter with the project and exports a branded CSV or print sheet; descriptions are required, while category, manufacturer, part number, and notes are optional. Enter only verified details; the app does not select or validate equipment or ratings.

Structured Text identifiers ignore letter case: `motor` and `Motor` refer to the same declared tag. Tag names must be unique ignoring case; renaming updates complete ST identifiers while preserving comments and quoted text, and tags referenced in ST cannot be deleted until those references are removed. Other editors retain their existing reference rules.

IF/ELSIF/ELSE blocks may also share lines; nested block comments and line comments preserve diagnostic line numbers. A missing semicolon, unfinished comment, or incomplete IF block prevents compilation.

### Named ST programs and cyclic execution

**What you'll see:** **Programs → ST programs** lists named PROGRAM declarations and their source lines. **Project → Project task and preferences** sets simulated time per base scan; optional **Cyclic ST tasks** configure program periods and priorities.

1. In a project copy, choose **Project → Cyclic ST tasks → Use default task**. In **Project → Tags and I/O**, add `CountView` as an INT output and `Complete` as a BOOL output.
2. Choose **Programs → ST programs**, then **Open ST editor**, and enter:

```iecst
PROGRAM CounterStage
VAR
 Cycles : INT;
END_VAR
Cycles := Cycles + 1;
CountView := Cycles;
END_PROGRAM
PROGRAM Indicate
Complete := CountView >= 3;
END_PROGRAM
```

3. Select **Compile**, then **Reset**, then **Step** three times. CountView becomes 1, 2, then 3; Complete becomes true on the third scan.
4. Open **Programs → ST programs** and select **Edit source** beside a definition to focus it. Move whole PROGRAM blocks in ST to change execution order, then compile again.
5. Use **Record**, advance with **Step**, and open **Trace** to inspect **Program locals** in historical state changes. **Restore selected scan** restores those locals along with the rest of the recorded simulation state.

Without custom task assignments, statements outside declarations execute first; named programs then execute once in source order on every scan. Later assignments to the same global output determine its final value for that scan. Programs may call declared scalar functions; they are not themselves callable as functions.

Declare BOOL, INT, REAL or TIME locals inside `VAR ... END_VAR`, using `Name : Type;`. Locals persist across scans, are separate between programs and shadow equally named global tags within their program. Changing a program's local declarations reinitializes that program's locals; renaming or removing a program drops its old state after the next scan.

**Reset**, opening another project, and browser reload start execution state again; normal project saving stores source, not live local values. Trace snapshots preserve local state for replay and restoration. Keep global tag names distinct from program/function names and from qualified private names such as `CounterStage.Cycles`.

This subset supports at most 32 named ST programs with 128 local declarations each, including function-block instances. Program headers must be on their own line and end with `END_PROGRAM`; initializers, program input/output parameter blocks, event/interrupt tasks and LD/FBD/SFC program POUs are not implemented. It is not complete IEC configuration or vendor interchange support.

### Scheduling named ST programs

**What you'll see:** **Project → Cyclic ST tasks** edits periods, priorities, enabled state and program execution order. The settings apply while the ST editor is selected; other editor modes keep their existing scan behavior.

1. Use the CounterStage/Indicate example above. In **Project → Project task and preferences**, set **Task cycle (ms)** to 100 and select **Done**.
2. Open **Project → Cyclic ST tasks**. Change the default row to name `Counter`, period 100, priority 0, and programs `CounterStage`.
3. Select **Add task**. Enter name `Indicator`, period 200, priority 1, and programs `Indicate`; leave both tasks **Enabled**.
4. Select **Save tasks**, then **Reset**, then **Step** four times. CountView reaches 4; Complete stays false at step 3 and becomes true at step 4 because Indicate runs every 200 simulated milliseconds.
5. Use **Record** and **Trace** to inspect **Task timing** and restore a recorded scan. Select **Use default task** in the task editor to return all named programs to once-per-base-scan execution; locals remain until Reset.

Tasks release at their period boundaries after time zero; the base scan holds one sampled input image for releases within that interval. Releases run in chronological order; simultaneous releases use lower priority numbers first, then task-row order. Each task runs its comma-separated program list in that order; statements outside PROGRAM blocks still run once per base scan.

Every declared program must belong to exactly one task, including programs assigned to disabled tasks. Disabling stops that task's updates and holds its outputs; other running code may still write those outputs. A configuration change restarts task timing while preserving program locals; Reset clears the clock, outputs and locals.

Limits are 16 tasks, periods of 1–60000 whole milliseconds, priorities 0–31 and 1024 releases/program activations per base scan. Invalid assignments or an excessive release count produce a diagnostic and preserve previous outputs, local state and task clock; reduce the base cycle or increase periods before retrying. This is deterministic, non-preemptive simulation scheduling, not real-time hardware or interrupt execution.

Changes stay in the editor draft until **Save tasks**; closing the window discards that draft. Saved assignments travel with project JSON; malformed task data are rejected on import, while unresolved program names remain editable and appear in Diagnostics. Changing task configuration or the base cycle invalidates an older trace.

### Reusable ST scalar functions

**What you'll see:** The existing ST editor accepts function declarations and calls in the same source. Functions have positional inputs passed by value, private local variables initialized on every call, and a BOOL, INT, REAL, or TIME result.

1. In a project copy, choose **Project → Cyclic ST tasks → Use default task**. In **Project → Tags and I/O**, add `Raw` as a REAL input and `Result` as a REAL output.
2. Choose **Programs → Functions**, then **Open ST editor**, and enter this source:

```iecst
FUNCTION Clamp01 : REAL
VAR_INPUT
 X : REAL;
END_VAR
IF X < 0 THEN Clamp01 := 0;
ELSIF X > 1 THEN Clamp01 := 1;
ELSE Clamp01 := X;
END_IF;
END_FUNCTION
Result := Clamp01(Raw);
```

3. Select **Compile**, then **Reset**. In I/O, set Raw to -2, 0.4, then 3 and select **Step** after each change; Result becomes 0, 0.4, then 1.
4. Save normally; declarations remain part of the project's ST source and JSON export.

**Programs → Functions** lists declared signatures, local-variable counts and source lines, with compile errors in an expandable section. Select **Edit source** beside a function to focus its declaration in ST; declarations remain editable in the existing editor. The panel lists source definitions even when another part of the program has errors. Command search includes Functions and all other registered menu actions.

Put each `FUNCTION Name : Type` header on its own line and close it with `END_FUNCTION`. Declare inputs in `VAR_INPUT ... END_VAR` and locals in `VAR ... END_VAR`, using `Name : Type;`; assign the result to the function's own name. Calls and declarations ignore letter case; function names must differ from global tag names.

Functions can call other declared functions, including ones below them, but cannot access global tags directly. Inputs are read-only copies and locals/results start at false or zero on each call; there is no retained instance state. Global tag renaming skips function definitions, so equally named private variables remain unchanged.

Limits are 32 functions, 16 inputs and 128 locals per function, a call depth of 32 and 10,000 calls per scan. Recursive calls, unknown functions, wrong argument counts and duplicate names are rejected; runtime faults preserve the affected output and appear in Diagnostics. Named arguments to scalar functions, initializers, arrays, VAR_IN_OUT and complete POU/task organization remain unsupported. Stateful blocks use separate instance calls described below.

### Stateful ST function blocks

**What you'll see:** **Programs → Function blocks** lists block types, their inputs and outputs, and source lines. **ST programs** lists the instances declared in each program. Unlike scalar functions, each instance keeps its own input, output and local values between calls.

1. In a project copy, choose **Project → Cyclic ST tasks → Use default task**. In **Project → Tags and I/O**, add BOOL inputs `Start` and `Stop` and a BOOL output `Motor`.
2. Choose **Programs → Function blocks**, then **Open ST editor**, and enter:

```iecst
FUNCTION_BLOCK MemoryLatch
VAR_INPUT
 Set : BOOL;
 Clear : BOOL;
END_VAR
VAR_OUTPUT
 Q : BOOL;
END_VAR
IF Clear THEN Q := FALSE;
ELSIF Set THEN Q := TRUE;
END_IF;
END_FUNCTION_BLOCK
PROGRAM Control
VAR
 Memory : MemoryLatch;
END_VAR
Memory(Set := Start, Clear := Stop);
Motor := Memory.Q;
END_PROGRAM
```

3. Select **Compile**, then **Reset**. In I/O, turn Start on and select **Step**; Motor turns on.
4. Turn Start off and step; Motor stays on. Turn Stop on and step; Motor turns off even if Start is on.
5. Select **Record**, run a few steps, and open **Trace**. Inspect the instance under **Program locals**, or choose **Restore selected scan** to resume from recorded instance state.

Define each block with `FUNCTION_BLOCK Name` on its own line and close it with `END_FUNCTION_BLOCK`. Declare BOOL, INT, REAL or TIME fields in `VAR_INPUT`, `VAR_OUTPUT` and private `VAR` sections. Inside a PROGRAM's `VAR` section, declare an instance with `Instance : BlockType;` and call it as a statement with named inputs.

Use `Instance.Input := value;` to set an input before a call, or supply it as `Instance(Input := value);`. Omitted inputs retain their previous values; `Instance();` uses those values. Inputs are read-only inside the block, outputs are read-only outside, and private locals cannot be accessed by the caller.

Each successful call commits the instance's state and publishes its outputs for later statements. A failed call preserves its previous state and reports the source error; exceeding the shared 10,000-call or 32-depth limit preserves the entire scan's previous outputs and state. Skipping a call holds its state, and a block on a cyclic task runs only when its program runs.

The subset allows 32 block types and 64 instances, with up to 16 inputs, 16 outputs and 128 total scalar fields per type. Reset or a declaration-layout change reinitializes the affected program state; project files store source, while trace snapshots store runtime state. Nested instances, `VAR_IN_OUT`, output arrows, initializers, arrays, built-in ST timer blocks and cross-language instances are not implemented.

FBD blocks execute in dependency order. Add Boolean blocks (AND/OR accept up to eight inputs; NAND/NOR/XOR/XNOR have two), TON/TOF/TP/RTO, CTU/CTD, R_TRIG/F_TRIG, arithmetic (ADD, SUB, MUL, DIV), or comparisons (GT, LT, EQ); enter comma-separated tag names for inputs and an output tag. Arithmetic and comparison inputs must use numeric tags. Counter and RTO blocks accept a second reset input. ST supports semicolon-terminated assignments across lines or on the same line, BOOL logic, numeric literals, `+`, `-`, `*`, `/`, comparisons, and parentheses; numeric assignments use the declared INT, REAL, or TIME tag type. Division by zero appears as a runtime diagnostic. The supported local subset does not implement multiple LD/FBD/SFC programs, nested block instances, arrays, or the full IEC language. SFC steps list active output tags. Transitions use an input tag with NO or NC behavior. Choose **Initial step** above the chart to set its starting step. The dot marks your selection. Reset starts the next run from that step.

## Simulate

Open the **I/O** panel to change simulated digital switches and numeric analog inputs, then view digital lamps and numeric outputs. Numeric inputs are available to FBD arithmetic and comparison blocks. Open **Watch** to monitor live digital values or force a simulated input on/off for this session. **Faults** inject session-only stuck-high/stuck-low faults on digital inputs and outputs, or numeric offsets on analog inputs and outputs. **Scenario** runs up to 1,000 validated JSON scan frames with optional expected-output checks in the local simulator. Trace recording stores active faults and replays them with the scan history. Tap the ○ control on an LD rung to set a breakpoint; Run pauses before that rung, then the next Run or Step passes it once. **Run** scans repeatedly, **Pause** holds the current state, **Step** performs one scan, and **Reset** clears timers, output state, and forced inputs. **Events** shows recent session scans, scan duration, breakpoints, forced values, and ST compile errors. **Record** captures scan inputs and full runtime snapshots in memory; **Replay** resets the simulator and repeats the input sequence against the same program; **Trace** compares adjacent historical states, restores a selected scan for inspection or continuation, and exports JSON. Mark historical scans as breakpoints to pause replay at those positions; markers shift with the bounded history window. History is limited to the latest 5,000 scans and remains in memory for this session. Editing the program invalidates replay for that trace. On the Ladder canvas, hold Space and drag (or use the middle mouse button) to pan; on touch, drag a blank canvas area. Each project saves its pan and zoom position. Use the clickable minimap to jump to a network; open Logic outline for keyboard/screen-reader network, contact, and output navigation. Arrow keys move through outline items. Green contacts and outputs indicate energized logic. Timer presets and task cycle settings are measured in simulated milliseconds.

The Example browser contains 1,000 examples across six categories. Each example provides a description, **How to test** steps, localized notes, tags, I/O mapping, expected behavior, fault notes, and executable test cases. The Bot can search for examples by scenario and offer a **Load** action. The Counters and sequencers category exercises CTU pulses, held inputs, preset/reset behavior, and a two-phase SET/RESET sequence with repeatable multi-scan scenarios. **Export test report CSV** saves the pass/fail results for all example scenarios with expected and actual values and fault explanations. Loading an example replaces the open project; export or duplicate first if you want to preserve it under a separate name.

## HMI screen

For the thermal process model, choose a heater input and an optional cooler input. Set heater and cooler rates; passive temperature loss moves the value toward ambient when both inputs are off. If both are on, the configured rates combine. These controls are educational model parameters, not validated operating ranges.

Set the PID output minimum and maximum in **Processes**. The controller holds the integral while disabled and limits further integral accumulation at an output bound. Changing the error in the opposite direction releases the output from that bound. With a run tag off, the simulated controller writes zero.

An analog input fault adds its offset once per scan. The I/O field keeps the entered value, and Watch shows the effective value used by the simulation. Removing the fault restores the entered value. Recipe capture and review use the entered numeric values.

The screen and canvas controls share one compact row. Hover or keyboard-focus an icon to read its name; screen management, Snap, widgets, Processes, alarms, recipes, history, and trend export remain available.

Choose **HMI** beside the logic tab. Click **Switch**, **Lamp**, **Value**, or **Trend** in the left contextual toolbox, or drag a button onto the canvas, to add a tag-bound widget to the active screen. Keyboard focus stays on a widget’s title or switch after activation. Select a widget title to edit its label and tag in the right **Properties** inspector. Move or delete the selected widget there, or drag it by its title. HMI widget states and screen-reader labels follow the selected interface language. **Processes** adds tank, conveyor, motor inertia, thermal, pump-curve, and PID educational models; each model writes a numeric value to its output tag after each scan. The live 2D process mimic binds each drawn element to that tag and shows its current value. Select BOOL run inputs for enabled models and a numeric process-variable tag for PID. Tank supports an optional digital drain input. Numeric values work in basic FBD and ST arithmetic/comparison expressions and HMI displays; LD and SFC still evaluate Boolean logic only. ST supports semicolon-terminated assignments across lines or on the same line, BOOL operators, numeric literals, arithmetic, and numeric comparisons; it does not yet support multiple LD/FBD/SFC programs, nested block instances, arrays, or the full IEC language. Create or manage BOOL alarms or numeric high/low threshold alarms from the toolbar; alarm thresholds require numeric tags, finite numeric limits, and supported high/low comparisons; invalid readings do not trigger matches. For numeric alarms, Hysteresis is a non-negative clearing margin (default 0). A high alarm at 75 with hysteresis 5 raises at 75 and clears at 70; a low alarm at 10 with hysteresis 2 clears at 12. Values inside that band retain the active state, preventing repeated events near the threshold. This does not filter invalid sensor readings or provide a safety function. Active alarms support acknowledgement, shelving, suppression, event history, and JSON export. In **Recipes**, enter **Recipe name** and select **Save current inputs as recipe** to save BOOL and numeric inputs; saving the same name creates a new version. The screen, alarms, recipes, and process models save with the project. The Tags & I/O panel can print a generic wiring-reference worksheet from configured I/O addresses; it leaves field terminals and wire numbers for the verified hardware design. Trend values stay in session memory up to the selected limit and **Export trend CSV** downloads branded timestamps and values. The buffer resets on reload; it is not durable historian storage. The process view remains a schematic educational simulation with no validated engineering ranges, 3D geometry, or physical hardware.

Open **Operations** to see session-only simulated runtime for Boolean outputs. Enter a load in kW for each output and a tariff per kWh to estimate average power, energy, and cost; cost uses the same currency unit as the tariff, and these values are assumptions, not meter readings. Optional duty-cycle and start-count thresholds flag outputs for review. A simulated start is an off-to-on change observed during a live scan. Runtime resets when you switch projects or reload; export the branded CSV to keep the current estimate, including idle Boolean outputs with zero runtime.

## Languages and offline use

The language button cycles English, German, Yoruba, and Nigerian Pidgin. Project names and tags remain project data when the interface language changes. In Project properties, set a separate project language; generated I/O, wiring, BOM, scenario, trend, and operations reports use that language while the controls remain in the selected interface language. Open **Settings** to enable or disable local autosave, set simulation speed and trend retention (60, 300, or 1,000 samples), increase contrast, or switch to a simple sans-serif font. Open **Localization audit** in Settings to review or download the translation coverage counts. With autosave disabled, use Save to write changes to local storage. Serve the app over localhost or HTTPS to install it and enable offline shell caching. Browser storage is local to that browser profile.

## Adigun BOT

Open **Adigun BOT** from the floating button or **Tools**. The Bot window stays below the top menus. The offline helper can explain curated electrical and PLC lessons and create limited drafts for FBD gates, TON delayed lamps, or LD start/stop circuits. It shows a plan and assumptions before import or save; guests may import but cannot download or cloud-save. Optional speech input depends on browser support. Hosted answers are optional and require a signed-in account; read [Help → Hosted AI privacy](HELP.md#hosted-ai-privacy) before sending a request. The Bot does not build schematic wiring, edit arbitrary existing projects, or approve safety designs; see [BOT.md](BOT.md) for supported prompts and limits.

## External resources

Choose **Help → External resources** to review the supplied source repository or add a URL with English, German, Yoruba, and Nigerian Pidgin descriptions. New URLs start unapproved; approval applies to that exact HTTPS URL. The registry and its access log are stored in this browser only and do not create organization-wide admin controls. **Check link** uses an HTTPS HEAD request when the remote site allows it; network or CORS blocks are reported as unverified. Opening a resource requires confirmation, and **Download access audit** exports the local open history.

## Modbus TCP simulator

Choose **Tools → Modbus TCP simulator** to try Modbus TCP frames against a local simulated memory map. The simulator supports reading coils/discrete inputs/holding/input registers (functions 1–4), writing one coil or register (5–6), and writing multiple coils or registers (15–16). It validates MBAP framing, address ranges, quantities, and values, returns protocol exceptions, and records up to 50 request/response pairs in the session traffic monitor. **Reset memory** restores the sample values. It creates no network connection and cannot control a physical device.

## Safety

AdigunSPs — a product of HEPHZIBAH BEHULAH — is an educational simulator. It is not a certified safety system and does not connect to a physical PLC. Do not use it instead of a certified safety PLC, hardwired safety circuit, or formal functional-safety validation.

In the **Scenario** runner, run your scan sequence, then export the result as a branded CSV or print it to PDF. The report records inputs, expected and actual outputs, and pass/fail status. In the HMI designer, **Snap** aligns dragged widgets to grid cells; turn it off to preserve their within-cell position.

In **Hardware inventory / BOM**, link each user-entered item to a project PLC tag and enter its panel position as verified by your own design. **Print panel layout reference** includes the mapped tag address and position. It is a reference report only, not a panel design or electrical schematic.

Open the project menu to see local projects sorted by most recently opened. The last-opened time is stored with each project and opening one does not add a recovery snapshot.

The HMI toolbar's **SCREEN** selector switches among project-saved screens. Use **＋ Screen** to add a screen, edit **NAME** to rename it, or **Delete screen** to remove it. A project always keeps at least one screen, and each screen retains its own widgets

Cloud saving: open **Account**, enter **Cloud project name**, then click **Save to Cloud**. The name is entered in the Account panel; no browser popup is required. Each save creates a separate cloud copy; earlier copies remain available.

Cloud project rows show the saved copy name and update time. A version is shown only when version metadata is available.

Opening a different project, importing a project, or reopening a cloud copy stops the prior simulation and clears its forced inputs, timer/output state, recording/replay, trace breakpoints, and undo history. The loaded project starts from its own initial inputs. **Reset** within the same project keeps recorded trace frames available for inspection.

In **Add simulated alarm**, numeric tags default to the high-threshold trigger. Select the low-threshold trigger if needed and enter a numeric threshold; empty thresholds are rejected. BOOL tags use the true/false trigger.

Recipe application: select **Review inputs** to compare current and saved values, then **Apply inputs** to commit or **Back to recipes** to cancel. The project retains the latest 200 application records with time, signed-in user ID when available, and before/after values. This browser-local history is editable project data, not a trusted approval/signature service; independent reviewer approval remains unimplemented. Removed or mistyped input tags are rejected before application.

### Independent cloud recipe review

1. Sign in, open **Recipes**, and select **Submit for review** beside a saved recipe. This sends its name, version, input values, and project name to account storage as a fixed snapshot.
2. Open **Cloud recipe reviews** to see the latest 100 visible submissions. Owners see their own submissions; administrators can review all.
3. An administrator other than the submitter chooses **Approve** or **Reject**, reviews the submitted inputs, optionally enters a comment, and selects **Confirm decision**. One final decision is allowed; resubmit a changed recipe as a new snapshot.
4. For an approved snapshot, select **Import approved copy**. Matching input tags and types are required. The imported copy does not change running inputs; use **Review inputs** and **Apply inputs** separately.

Server rules prevent self-approval, anonymous submissions, changes to submitted values, and edits to decisions by application users. Reviewer roles must be provisioned by a trusted administrator through server-controlled account metadata. A local imported copy remains editable and is not an approval of later changes. This workflow is optional and does not certify machinery, engineering suitability, legal signatures, or local recipes. Account deletion by a trusted administrator can remove associated records. Real independent-reviewer browser testing remains pending.

The shared company portal at https://admin.hephzibahbehulah.com/ hosts a separate **Admin account → AdigunSPs admin** panel. After the existing Cloudflare Access check, sign in using the designated AdigunSPs administrator account. This panel uses only the AdigunSPs backend and a memory-only product session. Closing it signs out only that product session. VoltPro account controls and its separate backend are unchanged.

In **Alarm history**, choose **Event history limit**: 100, 500 (default), or 2000 events. This setting saves with the project and applies to configured, raised, cleared, acknowledged, shelved, suppressed, and removed events. Reducing the limit keeps the newest events; export JSON first if you need older records. Close the dialog, then use **Undo** to restore a retention change and its prior local events. This is local event-count retention, not a tamper-proof historian or a server retention policy.

If hosted AI cannot return an answer, your project remains unchanged. A request may already have reached the service; an unavailable-answer message does not prove that nothing was sent. Keep consent off to use only the offline helper.

On narrow phones the header uses two rows: company/product identity above, project menu and account/language/settings/search/help controls below. All five controls remain available without horizontal scrolling.

On phones, scroll the editor tabs and its control row sideways to reach extra controls; the page itself stays within the screen.

Choose **Panel layout** to open the Project and I/O panel or the Inspector and diagnostics panel. Focus moves into the drawer. Tap **×** or press **Escape** to close it and return focus to **Panel layout**. Moving past the first or last control with Shift+Tab or Tab also closes the drawer.

At viewport widths of 1051 px and above, **Window → Panel layout** also lets you enter a width in pixels for either side panel. Clear the field to return that panel to automatic sizing. The browser remembers your widths separately from the project.

Hosted questions show **Waiting for a reply...** and temporarily disable other sends. Choose **Cancel request**, or close the Bot, to stop waiting; requests time out after 45 seconds, including session lookup and response reading. Cancellation or timeout does not undo a request already processed; the project remains unchanged, and a reply from a different project/account is discarded.

### Mixed-language project files

Project JSON can define a `programUnits` array with named LD, FBD, ST and SFC units. Each unit declares its project output tags and provides `rungs`, `blocks`, `source` or `chart` for its language. Optional `tasks` assign unit names in execution order. Without assignments, units run in file order.

The simulator runs these units when the project is opened. Units share the current tag image and retain their own execution state. Each saved unit can be copied into its language editor. Per-unit graphical monitoring remains pending.

Open **Programs > Mixed-language programs** to edit and apply the JSON configuration in the app. Applying resets simulation state. Use empty arrays to return to single-editor execution.

**Add current editor as a unit** copies the current logic into the draft. Review its name, output tags and task assignment before applying.

Select a saved unit and choose **Load unit into editor** to replace the working body for that language. Undo can restore the previous working body. After editing, reopen the dialog, select the same unit, choose **Copy editor changes to selected unit**, then **Apply configuration**. Running uses the saved units until you apply the draft.

**Latest scan snapshot** shows shared outputs and retained state by unit when the dialog opens. Reopen the dialog to refresh the snapshot.

Mixed ST units share project inputs and outputs. Other scalar tags use their project initial values on the first scan, then retain separate values in each ST unit until reset.

For mixed projects, **Project > Cyclic ST tasks** also accepts the saved LD, FBD, ST and SFC unit names. Task assignments apply to saved units rather than unsaved working bodies.

Mixed-project trace history includes retained unit state and the task clock. Replay divergence reports include expected and actual mixed state.

Tag renames update saved unit references. Remove references from saved units before deleting a tag.

Diagnostics identifies saved units with invalid logic by name. Applying a configuration or scanning a mixed project checks these errors before execution.

PLCopen XML preserves the name and period of one cyclic task assigned to its single program. TIME values accept IEC literals such as T#1s250ms and TIME#1.25s. Timer presets and task periods must resolve to whole milliseconds. Use project JSON to export multiple program units and task assignments. PLCopen XML supports one ladder, Structured Text, supported FBD, or sequential SFC program body with scalar tag declarations. A Structured Text body must use the supported statement subset and exclude embedded programs, functions, and function blocks. The FBD subset supports NOT, two-input XOR, and AND/OR with two to eight inputs. Gates use declared BOOL tags and direct connections. NAND, NOR, and XNOR use negated output pins in the XML. GT, LT, and EQ compare two declared inputs of the same INT or REAL type and return a BOOL. ADD, SUB, and MUL require two inputs and a result of the same INT or REAL type. FBD TON, TOF, and TP use a declared local instance, a directly connected BOOL IN, a whole-millisecond TIME preset, and Q wiring. FBD CTU supports a directly connected count input, optional reset, a positive INT preset, BOOL Q, and INT CV. CV uses the standard INT range. Assign a count value tag to show a separate CV port on the canvas. Drag it to a numeric input, or press Enter on the CV port and the target input. Fixed FBD presets may be inline or wired from an XML literal input variable. SFC XML supports one reachable sequence with a single initial step, optional return to that step, direct BOOL transition conditions, and nonstored N actions on declared BOOL outputs. Parallel branches, timed or stored actions, and separate action or transition bodies require a different representation. When XML omits an output variable for a direct FBD wire, import assigns a local tag with its inferred type.

A scenario frame with a compiler or runtime error reports FAIL even if the previously held outputs match the expected values.

PLCopen scalar initializers are validated during import and export. BOOL accepts TRUE/FALSE or 1/0, INT accepts decimal and IEC radix literals, and REAL accepts finite decimal or scientific notation.

## USB connection

Open **I/O & Tags → Hardware inventory / BOM**, then select **Connect USB** in a browser with Web Serial support. Choose the port for a device running compatible firmware. **USB port open** confirms the browser opened the port.

Select **Sync device** to send SYNC. A device acknowledgement starts a one-second heartbeat. **Stop all outputs** sends a stop request and closes the connection after the reply or timeout. An acknowledgement confirms receipt of the stop command. Physical shutdown must be verified separately. Use the independent hardwired emergency stop when immediate shutdown is required.

## Electrical engineering workspace — docked tools and properties

Select **Electrical schematic** in the **Project Explorer** or **Components / Schematic** above the editor to open the schematic workspace. Select **HMI screens** in the **Project Explorer** or **HMI** above the editor to open the HMI workspace; **Program Main** returns to the logic editor. The left **Component tools** panel becomes active and contains the **existing functional component picker, Place component, Connect wire, Rotate, Duplicate, Delete**. Select a model and use **Place component** to add it; select **Connect wire** and then two terminal markers to connect them. **Validate** and **Simulate** remain in the canvas action row. The **Simulated I/O / faults** disclosure links to the existing manual input-state section and contains the existing fault-injection command. Its **Library & workflows** section links back to the generic component picker, retains the **519-entry manufacturer references** (information only), and exposes the existing **Faults** command; the fault action returns to the simulation toolbar in other editors. The previously duplicate electrical properties panel is now docked inside the existing right **Properties** inspector; it still includes component fields, I/O mapping, manual simulated inputs, wire connections, validation and status. Use **Panel layout** to open or close side panels. In the inspector, press Enter or Space on **Properties** or **Issues** to switch panels. **Issues** announces changes in error and warning counts. **Watch** opens the watch-table dialog. On narrow screens the toolbox/inspector are available through the existing panel drawers. Menu-based I/O, simulation and other controls remain available. This is an interface rearrangement; it changes neither the PLC engine nor electrical simulation and is not a physical wiring design.

Applying electrical properties keeps focus on the edited field or **Apply properties** button. The schematic keeps its scroll position when you return from another workspace view. **Fit view** resets that position.

### Status strip

The bottom bar shows the editor-ready marker, simulated PLC state, scan time, cycle count and task cycle. **Local autosave active** reflects the autosave setting; when autosave is disabled, it reads **Autosave off**. In Electrical schematic, the status strip also shows **Grid: 20 px** and **Educational simulation · no hardware connected**. Offline readiness stays in the top bar. This is a simulation boundary, not a hardware connection.

### Wide-screen command relocation

On screens at least 1200 pixels wide, the **existing** Save, Undo, Redo and Run simulation buttons move from the long command toolbar into unused header space, and the remaining ribbon is hidden to give the editor more vertical room. Its file, edit, view, simulation, trace, and other actions remain available from the application menus and Ctrl/⌘+K command search. In an open command menu, Tab or Shift+Tab closes the menu and continues through the workspace controls. Simulation sound is under **Online → Toggle simulation sound**. The existing command-search button moves to the application-menu row and appears as **Search all commands**; selecting it opens the existing searchable command palette. On screens at least 1501 pixels wide, use **Project → Account**, **Settings → Change language / Project task and preferences**, and **Help** for the account, language, preferences, and help controls previously shown as header icons. At narrower sizes the direct controls remain available. No original functions are removed.

### Contextual editor tools

The left project panel now shows the existing actions for the active editor: Add contact/Rung for LD, Add block for FBD, Compile for ST, Add step/Transition for SFC, and Switch/Lamp/Value/Trend for HMI. The original button elements and actions are reused. HMI screen selection, naming, alarms, processes, and history tools remain in the HMI editor row. In the wide Electrical view, the redundant Example library tree row is hidden to keep the component workflows visible; **File → Example browser** remains available.

The Components canvas places its circuit title and **Select**, **Connect terminals**, **Validate**, and **Simulate** actions immediately above the drawing. Use the left toolbox for model search, placement, move, rotation, duplication, and manufacturer references. Delete a selected component in the right **Properties** inspector. Validation and simulation stay in the canvas action row; the left toolbox contains component-editing commands.

Generated example schematics use separated component positions so terminal controls remain visible. Drag a component by its header; the canvas captures the pointer during movement. You can also select its header and use arrow keys, with Shift moving five grid steps. The selected component is raised above neighboring symbols so it can be repositioned if a saved diagram overlaps. Dragging, arrow-key movement, and rotation preserve a clear gap between symbols; an overlapping move stays at its last clear position. If a saved project already contains overlaps, drag, arrow-key movement and rotation can keep or reduce those existing collisions until components are clear; they cannot worsen them or introduce new ones.

The schematic's visible legend identifies terminal markers, connected signals, and the left toolbox location for editing wires. It does not validate real-world wiring. The inspector identifies the selected reference and catalog category above the editable component fields.

To draw a routed wire, choose **Connect wire**, select its starting terminal, and click the canvas wherever you want a bend; select a destination terminal to finish. Select the wire in the inspector to reveal its route points: drag a point to move it or focus it and press Delete to remove it. With a wire in progress, **Pause wire** saves the free end; choose **Connect wire** again and select that free end to continue. Paused wires persist in the project and are excluded from electrical simulation until connected.

The placeable Siemens SITOP PSU100C (6EP1332-5BA00) and ifm PN2070 are source-linked schematic references with individually connectable, manufacturer-documented terminal identities. Their symbols and pin maps do not imply simulated device behavior: the PSU's AC/DC conversion and current limiting, and the PN2070's pressure, analogue and IO-Link behavior are not modeled. Their manufacturer source and limitations appear in the selected-component inspector.

The Siemens SIRIUS 3RT2017-1WB41 contactor reference provides separate terminals for its three main poles, 13/14 auxiliary NO contact, and A1+/A2− coil. Its official data sheet is linked in the inspector. Device-specific coil, power switching and ratings are not simulated or implied by the editable symbol.

The source-backed Siemens SIRIUS 3RV2011-1JA10 breaker has three individually wired poles (1/L1–2/T1, 3/L2–4/T2, 5/L3–6/T3). Select it and check **Open all three poles** to disconnect all phases. Protection trips and performance are not simulated; see the linked Siemens data sheet.
The Phoenix Contact PT 2,5-PE (3209536) has two manufacturer-specified conductor connections, modeled as ideal continuity. Its source is linked in the inspector. Physical grounding through the DIN rail, ground potential, conductor ratings, and fault protection are not simulated.

The Siemens SIRIUS ACT 3SU1400-1AA10-1BA0 is a source-backed normally-open contact module with individually connectable, manufacturer-marked terminals 3/4. Its data sheet is linked in the inspector; use its manual simulation input to open or close the contact path. The pushbutton actuator assembly and electrical ratings are not modeled.

The Phoenix Contact PT 2,5 feed-through terminal (3209510) has two individually connectable conductor ports. Its official data sheet lists 800 V nominal voltage and 24 A nominal current; physical installation and current-carrying performance are not modeled. Its schematic model treats terminals 1–2 as an ideal pass-through; resistance, heating, and rating enforcement are not simulated.

The Siemens SIRIUS ACT 3SU1152-6AA00-1AA0 is a complete amber 24 V AC/DC indicator with individually connectable X1 and X2 terminals. Its official data sheet is linked in the inspector. The educational simulator shows an ideal on/off state from DC topology only; it does not model AC operation, LED polarity, current, brightness, photometry or protection.

The WEG W22XB-C family model shows the manufacturer-documented six-lead U1/V1/W1 and U2/V2/W2 motor terminal board. Wire L1/L2/L3 to U1/V1/W1. For star, join U2/V2/W2 at one junction. For delta, use one junction per phase: L1 with U1 and W2, L2 with V1 and U2, and L3 with W1 and V2. The simulator reports on/off only when the wiring forms a valid topology. This family reference has no order-specific ratings and does not model current, torque/speed, protection, physical grounding or hazardous-area compliance; verify the actual motor nameplate and installation manual before real use.

The source-backed WEG W22 IE2 motor exposes U1/V1/W1 and U2/V2/W2. Wire L1/L2/L3 to U1/V1/W1. For star, connect U2/V2/W2 to separate ports on one junction. For delta, use one junction per phase: L1 with U1 and W2, L2 with V1 and U2, and L3 with W1 and V2. Connect PE to the housing terminal. The simulator reports on/off only when the winding wiring forms a valid topology; it does not calculate AC waveforms, current, torque/speed, efficiency, protection or grounding performance. Use the linked WEG product data and installation manual to verify the motor nameplate connections.

The right inspector's **Issues** tab lists current validation findings for the active workspace. In Components it uses the electrical diagram validator; other editors use project validation. **Properties** returns to the selected component or instruction. **Watch** retains the existing simulated-value and force controls. Selected electrical components also expose their existing rotate, duplicate, and delete actions in the inspector. Terminal connections and validation diagnostics are grouped in expandable sections; opening a section is preserved while the inspector refreshes.

The Siemens SIMATIC S7-1200 G2 CPU 1212C DC/DC/DC (6ES7212-1AG50-0XB0) is available as a source-backed schematic reference with 24 individually connectable X80, X10, and X11 terminal pins. Hover or focus each pin to read its connector pin and signal assignment from the Siemens system manual. This reference is not connected to Program Main I/O and does not simulate PLC or I/O behavior; the existing generic PLC simulation remains available separately.

To replace a selected schematic component, choose the new model in the left **Component Tools** palette and select **Replace model** in the component inspector. Compatible terminal identities keep their cable endpoints and routed bends. If any connected terminal is not present on the new model, the editor refuses the replacement and asks you to disconnect or rewire those terminals first; use Undo to reverse a successful replacement.

### Canvas panels

Use **Canvas panels** at the lower left of the Studio to hide or restore the header, menus, toolbar, editor controls, side panels, and status displays. **Hide all** clears the canvas and keeps the Canvas panels control available. **Restore all** brings the controls back. On small screens, the Project explorer and Properties can be opened as drawers from the same menu.

## Landing scan study and brand navigation

The landing preview runs the native Start normally-open / Stop normally-closed motor rung in an isolated project. Toggle an input and press **Step scan** to evaluate one100ms simulated scan. **Run preview** repeatedly evaluates the same native model; Pause stops that local study. Motor is ON only when Start is true and Stop is false. This preview does not edit your saved Studio project or operate hardware.

Use the top-right **Open Studio →** entry for the real PLC workspace. Existing `#studio`, logic/electrical/example deep links, Back to Overview and browser history remain available. Five individually named brands stay beside the official logo on mobile. Official company/contact/social links remain keyboard reachable in the landing footer and the Studio's internally scrolling footer. The Studio body stays fixed; native panels/drawers retain their own scrolling.


## Fixed educational landing

The introductory landing keeps company navigation and contact links visible while its educational content scrolls inside the central panel. The Start input, Stop input and Step scan controls still drive the native PLC scan study; the Studio and examples links retain their existing routes. On small screens the contact links wrap into a reachable grid. The native Studio and saved projects are unchanged.



## Landing language and theme

The learning landing has English, Deutsch, Yorùbá and Nigerian Pidgin controls and Auto, Light and Dark appearance. These use the same persistent language and theme preferences as Studio. Changing them does not change your PLC program, wiring or saved project. Studio retains its language button and theme selector in Settings. The landing guide opens separately and closes with Close or Escape; its longer technical reference remains English. Contact expands the official company links inside the footer. Studio account and command search keep their actual native behavior and access rules.

The fixed phone landing keeps scan controls and their explanation above expanded contacts. FBD outline navigation reveals the selected native block through its scrolling ancestors without changing stored positions.

Shared native dialogs sanitize their existing templates before display; imported XML text remains authored data. Dialog controls, project models and local storage retain their existing behavior.


## Cinematic entry review

Open `?cinema=1` to review the optional cinematic entrance. The centre arrow opens this application’s own Studio. The bottom controls open the genuine native PLC scan lesson, product film, language/theme/scene preferences, motion pause and media credits. Scenes, fonts, captions and the film are bundled locally. Brand icons open product-local information, without leaving or resetting your Studio project. Escape or the visible close button closes each panel. Motion respects reduced-motion/data-saving preferences; sound never starts automatically. The normal entry and every Studio workspace remain available.


### Native motor-control lesson

The on-demand learning view uses this product’s actual PLC `scan` engine and a separate fresh project. Choose **Hold-to-run** to test `Motor = Start AND NOT Stop`, or **Seal-in latch** to test `(Start OR previous Motor) AND NOT Stop`. Start is `I0.0`, Stop is `I0.1`, Motor is `Q0.0`; input 1 means pressed, and Stop uses a logical NC contact. Changing an input does not run a scan. Predict ON/OFF, then use **Step scan** to observe the real output; the result also shows the last scan’s sampled inputs.

For the latch: Start 1 / Stop 0 → ON; release Start → remains ON; press Stop → OFF; release Stop while Start remains 0 → stays OFF. Start 1 / Stop 1 → OFF. Reset creates a fresh lesson without changing the Studio document. The original hold-to-run study and continuous preview remain available. Translated task steps, expected results, prediction feedback and model scope are included for English, German, Yoruba and Nigerian Pidgin. This is Boolean learning with 100 ms simulated per scan, not physical hardware control, a voltage/current calculation or a certified emergency-stop circuit. Existing Studio authorization remains enforced.

## Explicit saving and account recovery

Use Save and enter a project name, then choose browser storage, your private cloud, or a native computer file. A supported **Save on this device…** operation opens the system Save As picker. The **Download a file** fallback explains how to enable your browser's folder prompt. Closing or cancelling never selects another destination. Save as a separate copy changes native identity explicitly. Opening an external file with an ID already stored in your browser creates a separate workspace copy and clears cloud associations, preserving the existing project.

Signing in does not silently adopt the previous canvas. Projects offers the verified account's own recovery draft and an explicit pending guest import, if one is bound to that account. Signing out clears private working views and preserves that account's recovery separately. Old unassigned data stays quarantined; it is not deleted or offered to another user. Browser application isolation is not encryption against operating-system or browser-profile inspection.

### Guest transfer consent
Before a local sign-in attempt, optionally select the guest-draft offer. After verification, confirm the import separately. Other-tab sign-ins, dismissal, failed attempts and logout cancel the offer. Unconfirmed bytes remain quarantined, never automatically assigned. Export the guest project before signing in if needed; only file export is available to guests.


### Verified session lifecycle

The Studio verifies the signed-in account and this product's server session before opening private work. Switching tabs or restoring a suspended page locks private views while that same session is checked again. Old callbacks cannot restore a previous session. If verification fails, your own recovery draft stays preserved; signing in as someone else does not display or import it.

**Sign out** immediately clears the visible workspace and private lists. The app stops its supported SDK refresh, removes the matching persisted SDK session even when the network logout fails, and requests revocation of only the captured product session. A newer account opened in another tab is retained. Browser and native-file saves remain separate from cloud saves; explicit file opening is permitted. Browser storage must be available for a durable private-session denial.

Existing SDK sessions are retained only after the provider verifies them. Logout retires matching browser SDK credentials before a near-expiry session can try to refresh; another account's newer login is retained. Browser policy that prevents removal is reported, not presented as confirmed erasure. On returning from another tab, the same verified owner and server session may resume the locked native draft and its dirty state; simulation stays stopped. A different login never receives that draft. Pending profile names/photos remain only in the current document's verified-owner draft and are uploaded only by **Save profile**. Ordinary browser autosave/history preserves recovery; it does not mark new edits as explicitly saved to cloud or a native file.


### Compact account panel

Account opens a centred panel over the native Studio. Its product heading and
compact email/password form replace the old in-panel corporate banner; corporate
identity remains in the workspace header. Sign in, Create account, Forgot password,
Show password, guest export and existing verified-account project actions keep their
existing behaviour. Close or the dialog's close icon dismisses the panel; account
authority and project access still depend on the verified session. The panel follows
the selected theme and the four existing interface languages.
