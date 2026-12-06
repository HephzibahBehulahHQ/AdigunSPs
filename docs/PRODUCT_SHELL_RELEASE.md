# Native scan preview and product navigation

The landing page executes an isolated copy of the native Start/Stop motor rung through `scan`, using the actual 100 ms model step. Start, Stop, Step and continuous Run/Pause update the real input and output states without replacing the user's Studio project. Existing `#studio` navigation and all three native editors remain unchanged.

The header uses the verified corporate mark and five visible brand links. The footer exposes the nine official company/contact/social destinations. No physical hardware, account, model, route, binding or secret changes are included.

The static build gives all local JavaScript/CSS references and relative module imports one content-derived version, including the service-worker precache. Legacy unversioned offline aliases copy those exact cached responses without additional network fetches. External URLs, APIs, project JSON, documents and source drawings are excluded from URL rewriting.

Validation: full native unit/example suite passed; native Start/Stop truth table and isolation tests passed; build and content-version tests passed. Expanded dual-engine viewport/warm-cache acceptance and required GitHub checks must pass before publication.
