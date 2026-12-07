# Local API

The development service listens on loopback. All workspace requests use the browser guest cookie. No custom authentication headers or cloud credentials are required.

| Method | Route | Result |
|---|---|---|
| GET | /health | Plain-text readiness response |
| GET | /api/state | Records, snippet versions, timer, study sessions, reward ledger, prices and inventory |
| POST | /api/state | Run a single mutation and return the resulting workspace state |

POST requires the exact application origin and an application/json body. Supported actions are save, complete, delete, timer, buy and import. Updating a record requires its ID and revision. The server checks ownership for every record or task reference. Errors return an HTTP status and a JSON object containing an error message.
