# Cycle Pilot

**A framework for AI agents to carry work across sessions.**

What happens to yesterday’s design decisions when you start a new conversation? Cycle Pilot keeps the goal, the reasoning, the work itself and the open questions in a private GitHub repository. A new agent can read that record and decide what to tackle next.

[Follow five cycles](examples/workshop/walkthrough.en.md) · [Start a project](docs/quickstart.en.md) · [Resume a session](docs/resume.en.md) · [Evidence](docs/verification.en.md) · [日本語](README.md)

**Manual edition v1.0.0** · You start one cycle at a time. Bring your own agent. This edition covers research, design, drafting, review and handoff. It includes no scheduling service, implementation or deployment.

## How can an eight-seat class end up with nine bookings?

A studio has eight pottery wheels. Seven people have booked. Two customers see the last seat on their phones. One books it. The button on the other phone still works.

![Design v1 accepts both bookings and reaches nine. Design v2 checks and records together on submission, keeping the total at eight.](docs/figures/resume.en.svg)

In this fictional project the goal is a specification an implementer can test. The goal spans five cycles, each with eight steps.

| Cycle | Question | What the next agent receives |
|---|---|---|
| 1 | What must the studio prevent? | A limit of eight and a rule linking confirmations to ledger entries |
| 2 | Does opening the page hold a seat? | A decision against holds and its rationale |
| 3 | How does booking work? | A draft screen and acceptance rule. The conversation ends here |
| 4 | What if two people see the same seat? | A new agent’s walkthrough showing how booking nine slips through |
| 5 | How can the studio keep its promise? | A revised rule and four tests for the implementer |

The outdated screen from cycle 4 becomes a test case in cycle 5. Someone reading the tests later can see why it matters. [Try the review with only the first three cycles](examples/workshop/brief.en.md).

## Eight steps in a cycle

- **Steps 1–3. Analyze, select, instruct.** Compare the goal with the evidence. Choose one useful result and define how to check it.
- **Steps 4–5. Produce, evaluate.** Save the work and test it against those criteria. A review can succeed while the design still fails.
- **Steps 6–8. Improve, observe, reconcile.** Keep useful checks, investigate recurring problems, and bring the records up to date. Stop after the requested cycle.

The framework combines two skills, templates, progress records and local tools. See [the eight steps and writing rules](docs/operations.en.md) or [three more assignments](examples/requests.en.md).

## Try the local check

Download the [current ZIP](https://github.com/raclie/cycle-pilot/archive/refs/heads/main.zip) and copy its contents, including dotfiles, to a fresh private repository. Exclude any original `.git` directory. Tools can load `AGENTS.md` automatically. Preserve any existing project instructions. Run these commands at the root with Node.js 22 or later and npm, before adding work files. No dependency installation is needed.

```sh
npm test
node scripts/init-example.mjs --target workspaces/Example/missions/FirstMission
node scripts/check-resume.mjs --target workspaces/Example/missions/FirstMission
```

Expect six files, `mode: not_started`, `awaiting_definition: true` and `next_step: 1`. No agent has run. The initializer produces Japanese placeholders. Use the [English starter files](docs/starter.en.md) and [English setup guide](docs/quickstart.en.md) for the mission, the first request and a read-only handoff. The bundled agent rules are primarily in Japanese. Use an agent that can read them and request English output.

Keep one active writer per repository. Give only the required access. Once authorized, an agent may save progress without asking about every file. Tool permissions still apply. Check your provider's data handling and fees. Keep credentials, personal data and real business records out of mission files, exercises and issues.

## Feedback and licensing

[Report a problem or suggest a change](https://github.com/raclie/cycle-pilot/issues/new/choose). This is a generated distribution. Pull requests cannot be merged. Only submit material you have the right to share under the [MIT License](LICENSE). Report sensitive findings [privately](https://github.com/raclie/cycle-pilot/security/advisories/new). Never include credentials in an issue.

Program fixes change the patch number, feature improvements change the minor number, and design philosophy changes implemented in the program or incompatible changes raise the major number. Documentation and tests can change on [main](https://github.com/raclie/cycle-pilot/tree/main) without moving a version tag.
