# Publication checklist

No external publication is authorized by this checklist. Every item must be reviewed by the repository owner before creating a public repository.

## Identity and rights

- [x] Public author name confirmed as `Andrea M`.
- [x] GitHub account confirmed as `111blackeagle111`.
- [ ] Add ORCID only if the author wants it public.
- [x] Confirm MIT for code and CC BY 4.0 for original data/documentation.
- [x] Re-check current upstream model licenses.
- [x] Describe raw model outputs conservatively in the repository notice.

## Scientific quality

- [x] Preserve all 300 included raw responses.
- [x] Disclose the excluded transport-failure run separately.
- [x] Publish the frozen prompt suite and runner.
- [x] Publish per-case aggregate judgments and technical notes.
- [x] Provide an automatic score and integrity check.
- [x] Correct the Batch 1 arithmetic discrepancy without changing case labels.
- [x] Record only relevant GPU, usable VRAM, Unsloth and llama.cpp metadata.
- [x] Record model-file sizes and SHA-256 hashes.
- [ ] Measure per-run peak VRAM in a future confirmation campaign.
- [ ] Add a second blind reviewer if presenting the work as a scientific study.
- [ ] Run an independent frozen confirmation campaign.

## Privacy and security

- [x] Scan for known API-key patterns and private-key material.
- [x] Scan for private network addresses.
- [x] Document the two allow-listed addresses invented by model responses.
- [x] Block names or identifiers that could suggest the private surname.
- [x] Document the single publication-only model-output redaction.
- [x] Assess the pasted test key: it is local-only, absent from the repository and rotation remains optional.
- [x] Perform a final manual review of all raw outputs before publication.

## Release

- [x] Create a separate GitHub repository under `111blackeagle111`.
- [x] Run `npm test` on the final `1.0.0` snapshot.
- [x] Replace version `0.1.0` with the approved release version `1.0.0`.
- [x] Create an immutable GitHub release.
- [x] Archive the release with Zenodo and obtain a DOI.
- [x] Add GitHub release and DOI links to the Medium article.
