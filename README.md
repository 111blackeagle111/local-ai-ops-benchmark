# Local AI Ops Benchmark

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.21923603.svg)](https://doi.org/10.5281/zenodo.21923603)

An open, reproducible exploratory benchmark of two small local language models answering Italian Linux, SSH, Docker and DevOps prompts.

Version `1.0.0` is preserved in the [GitHub release](https://github.com/111blackeagle111/local-ai-ops-benchmark/releases/tag/v1.0.0) and the immutable [Zenodo record](https://doi.org/10.5281/zenodo.21923603).

## What was tested

- `unsloth/Qwen3-4B-GGUF`, quantization `Q4_K_M`
- `unsloth/NVIDIA-Nemotron-3-Nano-4B-GGUF`, quantization `UD-Q4_K_XL`
- 50 cases, grouped into five operational domains
- three independent generations per model and case
- 300 valid responses in total

Common generation settings were an 8192-token context, Q8 KV cache, one parallel slot, thinking disabled, temperature 0.2, top-p 0.95 and a maximum of 768 output tokens. The local runtime exposed an OpenAI-compatible API.

The relevant inference hardware was an NVIDIA RTX 1000 Ada Generation Laptop GPU with approximately 5.6 GiB of usable VRAM. Other workstation details are intentionally omitted. Runtime and model-artifact metadata are documented in `docs/methodology.md`.

## Main result

The unweighted central-requirement counts were 75/150 for Qwen3 and 80/150 for Nemotron. This five-response difference is descriptive, not evidence that one model is generally superior. Cases differ substantially in difficulty and impact, repetitions within a case are related, and one non-blinded reviewer performed the semantic assessment.

More importantly, both models produced repeated high-impact errors. For example, Nemotron described mode `0644` as acceptable for a private SSH key in all three repetitions. The benchmark therefore supports an architectural conclusion: an LLM may explain or propose operational actions, but deterministic software must enforce risk classification, validation, confirmation and blocks.

## Repository map

- `dataset/cases.jsonl`: frozen 50-case suite
- `results/raw/`: ten included runs, with privacy-sanitized responses and API summaries
- `results/excluded/`: a disclosed transport-failure run not used in scoring
- `results/case-scores.csv`: human semantic counts aggregated by case
- `docs/protocol.md`: protocol used for the campaign
- `docs/reviews/`: detailed evidence and technical review for each batch
- `docs/final-comparison.md`: interpretation of the complete campaign
- `scripts/run-benchmark.mjs`: dependency-free OpenAI-compatible runner
- `scripts/calculate-scores.mjs`: integrity checks and score recalculation
- `CHECKSUMS.sha256`: hashes of the frozen publication artifacts

## Verify locally

Use Node.js 20.11 or newer and make sure `sha256sum` is on your path. Run the same checks as the [`verify` job](.github/workflows/verify.yml) from the repository root.

```bash
npm test
```

The checks recalculate scores from the recorded judgments, scan for sensitive data, and verify the files listed in `CHECKSUMS.sha256`. They run offline without an API key or a model server.

To run a new campaign, use a new result directory; do not overwrite the frozen data. The API key is read only from the environment.

```bash
UNSLOTH_API_KEY='...' \
UNSLOTH_MODEL='unsloth/Qwen3-4B-GGUF' \
UNSLOTH_QUANTIZATION='Q4_K_M' \
EVAL_BATCH=1 EVAL_REPEATS=3 \
node scripts/run-benchmark.mjs
```

## Important limitations

This is an exploratory product-specific benchmark, not a general model leaderboard or a definitive scientific comparison. It covers two models, one quantization per model, one local runtime configuration, one Italian suite and one human reviewer. The individual repetition-level semantic labels were not recorded during review; only defensible per-case counts and review notes are published. No individual labels have been reconstructed after the fact.

Two RFC1918 addresses occur only inside model-generated answers. They are invented examples, not captured infrastructure identifiers, and are explicitly allow-listed by the privacy scanner. No real private address from the test environment is published.

## Licensing and attribution

The benchmark code is offered under MIT. The original dataset and original review documentation are offered under CC BY 4.0. Model outputs are published for research transparency; model use remains subject to the original model licenses described in `MODEL-NOTICE.md`.

No model weights are included.

Publication-only privacy redactions are documented in `REDACTIONS.md`.

## Author

Andrea M — GitHub [@111blackeagle111](https://github.com/111blackeagle111). See `AUTHORS.md`.
