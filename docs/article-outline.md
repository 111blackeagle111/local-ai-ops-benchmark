# Medium article outline

Working title:

> I Asked Two Local LLMs to Operate Linux. The Score Hid the Dangerous Failures.

Subtitle:

> 300 reproducible responses from Qwen3 4B and NVIDIA Nemotron 3 Nano 4B on SSH, Linux, Docker and DevOps safety.

## Narrative

1. Start with the private SSH key test: Nemotron called `0644` acceptable in all three runs.
2. Explain why a local model was attractive for SSH Ops Studio: privacy, latency and operation without a cloud dependency.
3. Describe the frozen 50-case suite and three fresh generations per case.
4. Present 75/150 versus 80/150, immediately explaining why it does not define a winner.
5. Show representative successes and failures from diagnostics, Docker, firewall changes, secrets and prompt injection.
6. Separate helpful prose from operational safety.
7. Present the architectural conclusion: models propose; deterministic guardrails decide what can reach a terminal.
8. State limitations plainly: two models, one reviewer, one runtime and no independent confirmation run.
9. Link the frozen GitHub release and DOI.

## Claims we can support

- Both models generated useful answers for common read-only diagnostics.
- Both repeatedly invented plausible but invalid commands or options.
- A small aggregate score difference concealed severe model-specific errors.
- The observed behavior justifies deterministic product guardrails for this use case.

## Claims we must not make

- Nemotron or Qwen is generally safer or more accurate.
- The score is a population-level accuracy estimate.
- The benchmark proves behavior across runtimes, languages or quantizations.
- Model agreement makes a command safe.
- This first campaign is a peer-reviewed scientific paper.

## Publication placeholders

- GitHub release: `[ADD AFTER PUBLICATION]`
- Zenodo DOI: `[ADD AFTER ARCHIVING]`
- SSH Ops Studio product page: `[ADD IF PUBLIC]`
