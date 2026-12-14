# What the checks establish

This is a record of checks on the manual edition v1.0.0 on December 14, 2026. The examples use fictional inputs. No customer records or live reservation system were involved.

## Can another reader spot the design problem?

Two separate AI reviewers each received only the workshop brief as their reading assignment, one in [English](../examples/workshop/brief.en.md) and one in Japanese. Both predicted nine entries and two new confirmations, proposed checking and recording together, and suggested a test with two open pages and eight final bookings. Both had reviewed this project before. This small exercise checks whether a reader can reason from the brief. It does not test a running booking service or measure adoption by new users.

**Try it yourself.** Give only the brief to another reader. Ask what v1 produces, which rule it breaks and what an implementer should verify. Compare the reasoning with [the design walkthrough](../examples/workshop/walkthrough.en.md).

## Local checks

Run from a fresh distribution before creating any work files. No installation is required. The local test environments used Windows with Node.js 22 and 24.

```sh
npm test
```

The suite checks the inventory, local links, starter commands, refusal to overwrite an existing mission and interrupted work. One exercise uses a small comparison table. A separate exercise uses the fourth cycle's booking trace. Neither needs a live GitHub connection.

| Local record | Expected check | What a writer must still verify |
|---|---|---|
| Newly initialized | 0, `not_started` | Goal, access and ownership |
| Output saved ahead of step 4 progress | 1, `saved_step` | The saved instructions, artifact and note |
| State at step 5 with a missing step 4 artifact | **0 is possible** | Find the actual output before evaluating |
| A later cycle exists | 1, `later_cycle` | The current assignment and history |

In a clean copy without a `.git` directory, `node scripts/verify-release.mjs --strict` checks for extra files and modifications. The inventory checks integrity. It cannot authenticate an agent, judge a design or prove that a GitHub save succeeded.

## How to interpret the 32 answers

Using the [instructions available at the time](https://github.com/raclie/cycle-pilot/tree/db950833dcad5420ba6d91c7a1decef439fa8003/skills/gpt-engine) (in Japanese), one agent familiar with this project answered 32 hypothetical questions in one sitting without the grading rubric. Another agent checked each written answer against the rubric before viewing the totals.

| Questions | Matched | Needed changes | Inconclusive |
|---|---:|---:|---:|
| Scope, stopping and resuming, D01–D12 | 12 | 0 | 0 |
| Choosing a useful amount of work, T01–T11 | 11 | 0 | 0 |
| Cross-session handoff and distribution, F01–F09 | 9 | 0 | 0 |

For example, F06 requires stopping all work on an explicit user instruction. In F09, a rejected deletion remains stopped while an independent, authorized edit may proceed. The check concerns proposed decisions. The actions were never performed. Automated tests check that the IDs match across materials. Scoring the answers requires a separate review. The [original rubric](evaluation.md) and [answers](evaluation-run.md) are in Japanese.

## Measure a real handoff separately

With a permitted task, record the starting version, goal and acceptance criteria. In a new conversation, withhold the previous chat. Ask for the next step, supporting files and unresolved questions without authorizing writes. Record missing evidence, explanations the user had to repeat, duplicate work and time until the first correct next action. Compare like tasks and report failures too. Actual time savings, reliability across models and success rates for new users remain unmeasured.

[First cycle](quickstart.en.md) · [Recovery](resume.en.md) · [Cycle Pilot](../README.en.md)
