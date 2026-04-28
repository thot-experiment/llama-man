# llama-man

llama.cpp server management scripts

A collection of scripts and batch files that make managing and running llama.cpp easier and more convenient.

DISCLAIMER: This repo was written *mostly* by a combination of Qwens and Gemmas running locally, not cloud AIs were used in the creation of this repo. 

I assume you have a llama.cpp installed in `.\engines\default` and models in `.\models`.

## Quick Start

make sure deps are installed
```
npm install
```
run the setup script
```
node llama-man.mjs
```

This single command generates all scripts in one pass.

## Setup

1. Copy `llama-man.example.ini` to `llama-man.ini` and adjust the settings:
    - `[server]` — host and port the server listens on
    - `[engines]` — path to engines folder and default engine subfolder name
    - `[models]` — path to models folder
    - `[opencode]` — provider config for opencode.ai integration

2. Ensure `models.ini` exists with your model definitions (one `[section]` per model). The `[*]` section defines globals inherited by all models.

3. Run `node llama-man.mjs`

## Generated Scripts

### `scripts/start-server.bat` — Centralized router server

A single batch file that launches llama-server in **router mode**, managing multiple models via the `/models/load` and `/models/unload` API endpoints.

```bash
# Lazy start, load model on request
scripts\start-server.bat
# Warm start with a specific model
scripts\start-server.bat "model-name"
```

When warm starting with a model, it automatically generates `tmp\run_models.ini` by injecting `load-on-startup = true` into that model's section, then passes it via `--models-preset`.

**Behavior:**
- Starts a single llama-server instance
- Accepts an optional model name argument to preload
- All model management happens through the HTTP API

### `routed/<model>.bat` — Smart routed launcher

One batch file per model, designed to work with a **long-running server** started from `scripts/start-server.bat`. When you double-click one of these, it:

1. Checks if the server is running via `GET /health`
2. If the server is **not running** — starts it automatically via `direct/start-server.bat` with your model name
3. If the server **is running** — checks `GET /models` for the target model's status
4. If the model is already **loaded** — does nothing
5. If the model is **not loaded** — sends `POST /models/load` to load it (the old model is evicted automatically)

```bash
routed\Qwen3.5-35B-UD-Q6_K_XL.bat
```

**This is the recommended workflow:**
- Start the router once: `scripts\start-server.bat`
- Then double-click any file in `routed/` to switch models

### `direct/<model>.bat` — Direct per-model launcher

One batch file per model in `models.ini`. Each launches a fresh llama-server instance with **all of that model's settings hardcoded** (globals from `[*]` merged with the model's own section, excluding `false` values). This is useful for legacy applications that didn't specify a model, or to override the model used by applications that *do* specify a model.

```bash
direct\gemma-4-8B-E4B-MMP-UD-Q8_K_XL.bat
```

**Behavior:**
- Starts a brand new server process with the model as a direct CLI argument
- Each model gets its own server process
- Settings come from `models.ini` — globals in `[*]` are inherited by every model
- Boolean `false` values are omitted; all other values become `--flag` arguments
- Uses `engines\default\llama-server.exe` by default (configurable via `[engines]`)

### `components/evict-models.mjs` — Manually unload all models

Connects to a running server and unloads every currently loaded model. Useful for freeing VRAM without restarting.

```bash
node components/evict-models.mjs
```

**Behavior:**
- Fetches `GET /models` from `http://localhost:8080`
- Iterates all models with status `loaded`
- Sends `POST /models/unload` for each one
- Prints a summary at the end

## Configuration Reference

### llama-man.ini

```ini
[server]
host = 0.0.0.0     # Server bind address
port = 8080        # Server listen port

[engines]
path = ./engines/  # Path to engine directory
default = default  # Default engine subfolder name

[models]
path = ./models/   # Path to model files

[opencode]
provider-name = llama.cpp            # Provider key name
npm = @ai-sdk/openai-compatible      # NPM package for the provider
provider-label = llama-server (local) # Display label
```

### models.ini
For detailed syntax see [Using Multiple Models](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md#using-multiple-models) in the llama-server docs.

```ini
[*]                              # Global defaults (inherited by all models)
n-gpu-layers = 999
jinja = true
load-on-startup = false

[gemma-4-8B-MMP-UD-Q8_K_XL]    # Model section name becomes the identifier
model = .\models\gemma-4-8B.gguf
mmproj = .\models\mmproj.gguf
temp = 1.0
top-k = 64
```

## Project Structure

```
.
├── llama-man.mjs              # Main entry — generates all scripts
├── llama-man.ini              # Configuration
├── models.ini                 # Model definitions
├── extras/
│   └── opencode.jsonc         # opencode.ai provider config
├── scripts/
│   └── start-server.bat       # Router server launcher
├── direct/
│   └── <model>.bat            # Direct per-model server launchers
├── routed/
│   └── <model>.bat            # Smart model switcher (needs running server)
└── components/
    ├── mk-start-server.mjs    # Router script generator
    ├── mk-direct-bats.mjs     # Direct batch generator
    ├── mk-routed-bats.mjs     # Routed batch generator
    ├── mk-opencode.mjs        # opencode.ai config generator
    ├── routed-launch.mjs      # Routed model launcher (health check + API)
    ├── evict-models.mjs       # Manual model unloader
    └── start-server.bat.jsts  # Router server batch template
```

## Architecture

`llama-man.mjs` is the orchestrator: each run reads both `llama-man.ini` and `models.ini`, then calls the component generators to produce all scripts. The four generation phases run sequentially:

1. **Router server** (`mk-start-server.mjs`) → `scripts/start-server.bat`
2. **Direct batches** (`mk-direct-bats.mjs`) → `direct/*.bat`
3. **Routed batches** (`mk-routed-bats.mjs`) → `routed/*.bat`
4. **opencode config** (`mk-opencode.mjs`) → `extras/opencode.jsonc`

The components are also importable if you want to use them standalone:

```js
import { generateDirectBats, writeDirectBats } from './components/mk-direct-bats.mjs';
import { generateRoutedBats, writeRoutedBats } from './components/mk-routed-bats.mjs';
import { generateServerScript, writeServerScript } from './components/mk-start-server.mjs';
import { generateOpencode, writeOpencode } from './components/mk-opencode.mjs';
import { launchModel } from './components/routed-launch.mjs';
```
