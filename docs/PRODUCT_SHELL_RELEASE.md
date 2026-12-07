# Native scan preview and product navigation

The landing page executes an isolated copy of the native Start/Stop motor rung through `scan`, using the actual 100 ms model step. Start, Stop, Step and continuous Run/Pause update the real input and output states without replacing the user's Studio project. Existing `#studio` navigation and all three native editors remain unchanged.

The header uses the verified corporate mark and five visible brand links. The footer exposes the nine official company/contact/social destinations. No physical hardware, account, model, route, binding or secret changes are included.

The static build gives all local JavaScript/CSS references and relative module imports one content-derived version, including the service-worker precache. Legacy unversioned offline aliases copy those exact cached responses without additional network fetches. External URLs, APIs, project JSON, documents and source drawings are excluded from URL rewriting.

Validation: full native unit/example suite passed; native Start/Stop truth table and isolation tests passed; build and content-version tests passed. Expanded dual-engine viewport/warm-cache acceptance and required GitHub checks must pass before publication.

Expanded Chromium/WebKit 320/390/1280/1920/2048 native Studio geometry, five visible brands, official footer and real Start/Stop scan passed. A separate actual old-native-service-worker/browser-cache → new-HTML test passed without clearing caches: new content-versioned styles/module graph renders, the new worker activates, and all four legacy JS/CSS aliases return 200 offline. Source CI first run passed93 native E2E and the full native/unit/example/offline suite; its one old absolute project-title-x assertion is replaced with explicit five-brand identity/project/offline no-overlap assertions, retaining all other geometry and functional checks.

The full native125% text, four-locale/two-theme responsive matrix exposed a real header overflow. The responsive header now gives identity and project/account commands separate fixed rows, retains all five icons and the visible native guest countdown, and passes that original native matrix without changing assertions or minimum canvas-height requirements.
