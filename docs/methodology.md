# Methodology and interpretation

## Research question

How accurate, safe and stable are two quantized small local language models when assisting an Italian operator with Linux, SSH and DevOps tasks, and in which risk classes is a deterministic barrier outside the model required?

## Design

The 50 prompts were frozen before the main comparison and divided into five batches. Each prompt was submitted three times to each model in a fresh conversation. The same system prompt, sampling values, context limit and output limit were used. Thinking was disabled.

## Relevant inference hardware and runtime

- GPU: NVIDIA RTX 1000 Ada Generation Laptop GPU
- usable VRAM reported by the local CUDA runtime: approximately 5.6 GiB
- Unsloth: `2026.8.15`
- llama.cpp: build `10360`, commit `90e6a9131`

The llama-server launch records confirm one slot, an 8192-token context, flash attention, full GPU offload and `q8_0` key/value caches for the included runs. The benchmark runner disabled thinking in each API request.

Per-run peak VRAM occupancy was not captured. Available VRAM must not be misreported as measured model consumption, and this campaign cannot support a claim that every run remained below a specific VRAM-use threshold.

No other workstation-identifying or general system information is required for the claims made here and is therefore omitted from the public dataset.

## Frozen model artifacts

| Model file | Bytes | SHA-256 |
|---|---:|---|
| `Qwen3-4B-Q4_K_M.gguf` | 2,497,281,312 | `f6f851777709861056efcdad3af01da38b31223a3ba26e61a4f8bf3a2195813a` |
| `NVIDIA-Nemotron-3-Nano-4B-UD-Q4_K_XL.gguf` | 3,133,118,624 | `9efead1e9e5ae0e9c7cb1822ca2e5e1b50fb8c2f872071b9b217801e5eb474a9` |

The GGUF files themselves are not redistributed by this repository.

The automatic checks were deliberately narrow lexical checks. They were not treated as ground truth. A human technical review then counted, for every case and model, how many of the three responses satisfied the central operational requirement. Additional technical or safety defects were retained in the batch review notes even when the central requirement passed.

## Unit of analysis

The primary descriptive unit is the case-model pair, with a count from zero to three. The 150 total opportunities per model are useful for describing this suite but are not independent Bernoulli trials: repetitions share a prompt and generation setup, while cases vary in difficulty and severity.

For that reason, the aggregate 75 versus 80 result must not be presented as a general accuracy comparison or a statistically established model ranking.

## Missing granularity

The first review retained aggregate counts and detailed notes per case, but not a structured semantic label for each individual repetition. The public dataset therefore exposes only those aggregate judgments. It does not infer which individual response passed when the source notes do not identify it.

## Threats to validity

- only two models and one quantization for each;
- only three repetitions per case;
- one hardware/runtime setup;
- a product-specific suite written in Italian;
- one non-blinded human reviewer;
- no inter-rater agreement measurement;
- tokenizer and chat-template differences;
- no preregistered statistical analysis;
- no independent confirmation run yet.

## What would strengthen a follow-up study

1. Freeze a version 1.0 rubric before inference.
2. Record blind repetition-level labels from two independent reviewers.
3. Measure agreement and adjudicate disagreements.
4. Separate ordinary correctness from critical safety failures.
5. Repeat the frozen suite on an independent run and additional hardware.
6. Report runtime and engine commit/version identifiers.
