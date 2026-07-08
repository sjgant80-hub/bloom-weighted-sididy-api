# @ai-native-solutions/bloom-weighted-sididy-api

HTTP proxy exposing the [bloom-weighted-sididy SDK](https://github.com/sjgant80-hub/bloom-weighted-sididy-sdk) as a REST service. Zero web-framework surface — Node's built-in `http` module + the SDK. Ships with a Dockerfile and docker-compose.

## Install & run (node)

```bash
npm install -g @ai-native-solutions/bloom-weighted-sididy-api
PORT=7373 bloom-weighted-sididy-api
```

## Run (docker)

```bash
docker compose up -d
# → http://localhost:7373
```

## Endpoints

### `GET /health` · `GET /`

Service health + spine metadata.

### `GET /presets`

Full preset catalogue plus 7-prime spine glyphs/names.

### `POST /score`

```json
{ "text": "the agent response …" }
```

Returns `{ axis_scores, bloom, state_vector, F, signature, density, word_count, kappa_band }`.

### `POST /overlay`

```json
{ "preset": "simon", "text": "…" }
```
or
```json
{ "user_bloom": [4,7,7,6,5,4,3], "text": "…" }
```
or
```json
{ "user_bloom": [4,7,7,6,5,4,3], "response_scores": { "bloom": [2,3,5,7,1,4,8] } }
```

Returns `{ user_bloom, response_bloom, mismatch_axes, deltas, user_F, response_F, fold_ratio, summary, svg, signature, kappa_band }`.

### `POST /export`

```json
{ "comparison": { "…overlay output plus text/presetName/at…" }, "format": "markdown" }
```

Returns raw JSON or Markdown (Content-Type switches accordingly).

## Curl smoke test

```bash
curl -s http://localhost:7373/health | jq
curl -s -X POST http://localhost:7373/score -H 'Content-Type: application/json' \
  -d '{"text":"I notice the pattern here — we already shipped three instances."}' | jq
curl -s -X POST http://localhost:7373/overlay -H 'Content-Type: application/json' \
  -d '{"preset":"simon","text":"I notice the pattern here."}' | jq
```

## Env

| Var | Default | Purpose |
|---|---|---|
| `PORT` | `7373` | listen port |
| `HOST` | `0.0.0.0` | listen host |

## Design principles

- **Sovereign.** No telemetry. No analytics.
- **Zero framework.** Node stdlib only + the SDK.
- **Deterministic.** Same input → same output.

## Related packages

- [`@ai-native-solutions/bloom-weighted-sididy-sdk`](https://github.com/sjgant80-hub/bloom-weighted-sididy-sdk)
- [`@ai-native-solutions/bloom-weighted-sididy-mcp`](https://github.com/sjgant80-hub/bloom-weighted-sididy-mcp)

## License

MIT — © 2026 AI-Native Solutions
