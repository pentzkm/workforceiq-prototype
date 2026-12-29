# CareShift Atlas — proof of concept

Employer-neutral healthcare workforce intelligence and interoperability prototype. All facilities, rates, staffing activity, professional records, API outputs and estimates are fictional. No real employer data, health records, credentials, or production connections are included.

## Run locally

Requires Node.js 18+ (no third-party packages).

```sh
npm start
```

Open http://localhost:3000. The local server provides mock JSON endpoints. Alternatively, open `docs/index.html` directly in your browser to use the offline interface and client-side mock APIs. No network services are contacted in offline mode.

```sh
npm test
```

## Product modules

- **Overview:** synthetic demand and risk dashboard, market benchmarks and actions.
- **Shift optimizer:** adjust internal coverage, external offer and lead time; review mock forecast and external spend.
- **Interoperability:** simulate system connectivity, approvals and synchronization.
- **API studio:** edit sandbox JSON requests and inspect responses from four illustrative endpoints.
- **Subscriptions:** model separate facility and partner ARR with adjustable fees and adoption.

## Files

- `docs/index.html` — views, controls and page structure.
- `docs/styles.css` — responsive interface design.
- `docs/model.js` — shared deterministic demo data, forecasting and revenue logic.
- `docs/app.js` — browser interactions.
- `server.js` — built-in Node HTTP server and local mock endpoints; binds to loopback.
- `test/model.test.js` — automated unit and HTTP tests.

## Example local API

```sh
curl -X POST http://localhost:3000/api/v1/shift-fill-forecast \
  -H 'Content-Type: application/json' \
  -d '{"role":"icu","hourlyRate":65,"leadHours":72,"shifts":20,"internal":6}'
```

Other POST endpoints: `/api/v1/market-benchmark`, `/api/v1/workforce-availability`, and `/api/v1/credential-status` (only fictional `demo_001`).

## Sharing and further development

The repository owner has approved public sharing of this fictional proof of concept. Keep any real or proprietary data out of the repository. The source contains no proprietary integrations or identifiable employer references. No open-source license is assigned; verify intellectual-property ownership and permissions before distributing, commercializing or introducing employer-related information. GitHub repository access does not automatically host an app. For demonstrations, collaborators can clone/download and run locally. The static demo is prepared for GitHub Pages using main and the /docs folder. Hosting on Pages runs the same browser-local synthetic API functions; the Node server is not hosted by GitHub Pages.

## Limits and next steps

This is an early demo, not a production staffing or clinical decision support system. Forecasts are deterministic synthetic calculations, not validated models. Actual interoperability needs authorization, source system contracts, identity/credential validation, data governance and security, healthcare and worker-classification review, operational validation, and human oversight. Labor benchmarking also needs appropriate competition-law review. The revenue simulator is gross illustrative ARR, not a validated forecast and excludes cannibalization and costs. No user data or approvals persist beyond the session; no real systems are contacted. Add authentication, permission boundaries, audit logging, calibrated forecasts, privacy protections and proper integration infrastructure before any real-world use.
