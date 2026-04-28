# Models INI Conventions

## Section Name Format

```
[MODEL_NAME]-[MODEL_SIZE]-[MODEL_TAGS]-[RUNTIME_PARAMETERS]-[DEVICE]-[QUANT]
```

## Field Order

1. **MODEL_NAME** - Base model name (e.g., `gemma-4`, `Qwen3.5`)
2. **MODEL_SIZE** - Model size, always begins with total parameters, can specify effective or activated. (e.g., `30B`, `8B-E4B` or `35B-A3B`)
3. **MODEL_TAGS** - Runtime variants like uncensored versions or particular finetunes (e.g., `heretic`, `heretic-deckard`)
4. **PARAMETERS** - Model-specific runtime parameters (e.g., `MMP` for multimodal projector, or 'nothink' for disable thinking)
5. **DEVICE** - Target device (always second to last, e.g., `GTX`, `CPU`)
6. **QUANT** - Quantization format (always last, must be included, e.g., `UD-Q8_K_XL`, `i1-Q6_K`)

## Global Defaults

Default settings applied to all models (can be overridden per-model):

```ini
[*]
n-gpu-layers = 999
jinja = true
load-on-startup = false
```

Do not pollute the global settings as it can easily lead to a model being called with incorrect parameters if you don't remember what's being inherited.
