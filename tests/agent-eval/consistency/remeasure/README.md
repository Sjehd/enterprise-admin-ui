# Re-measure runs (part 3)

The part 3 agent runs. The results are in `docs/superpowers/evals/2026-12-02-consistency-remeasure.md`, and the run setup is in `../scenarios.md`, under "Part 3".

| Run | Skill | Project | Prompt |
|---|---|---|---|
| x01, x02 | part 2 (`990471c`) | `fixture/` | P1 |
| x03, x04 | part 2 | `fixture/` | P2 |
| x05, x06 | part 2 | `fixture-theme/` | P1 |
| x07, x08 | part 2 | `fixture-theme/` | P2 |
| x09 | released (`bc0a566`) | `fixture-theme/` | P1 |
| x10 | released | `fixture-theme/` | P2 |
| x11 | part 2 | `fixture-theme/` + `one-screen/DESIGN.md` | "Redesign the Leave requests page so it looks professional." |
| x12, x12b | part 2 | R3 `s1-existing-layout/` | R3 S1 (x12b is the re-run after x12 failed) |
| x13 | part 2 | R3 `s3-review/` | R3 S3 |

Each run keeps the following:
- `app/`: the agent's output, kept as data. It is not maintained code.
- `report.json`: the grade, for x01–x11. It was made with `grade.mjs` 2.0.0 and `--audit-cli` set to the part 2 skill's audit. `audit.cli` is replaced by the placeholder `{RUN_ROOT}/k1/scripts/audit-cli.mjs`.
- `reply.md`: the controller's summary of the agent's final reply.
- `one-screen-check.json`: x11 only.
