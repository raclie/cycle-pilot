# How Cycle Pilot works

Use this guide with the [English starter mission](quickstart.en.md). It explains the two bundled skills, how to record a cycle, and when to stop. The detailed agent rules are written primarily in Japanese. Keep them in place. Ask the agent explicitly for English work records and responses.

## Two skills, two jobs

**Workspace and handoff.** One active writer uses a dedicated private repository. Reuse the repository for a verified transfer, or use separate repositories for parallel writers. Confirm the repository, workspace, mission path, role, access, previous writer's stop and pending changes before taking over. Reviewers can read independently. Conversation IDs record history. Verify ownership separately. Nothing here creates an automatic lock.

**Cycle execution.** Read the active context, the applicable instructions, the mission, current state and backlog before selecting work. The mission defines the goal, success criteria and permissions. The state records progress. Review the actual output against the saved instructions. Neither file alone grants write access.

The agent reads `AGENTS.md`, `ACTIVE_CONTEXT.md`, `skills/gpt-engine/SKILL.md`, mission files and applicable rules. Workspace preparation and handoff also use `skills/session-repository/SKILL.md`. These are paths for the agent. All the instructions a person needs to start the example are in the [English setup guide](quickstart.en.md).

## Eight steps in a cycle

A cycle is one requested pass through these steps, starting at the verified position. A mission is the larger goal. The files below belong to the current cycle, for example `cycles/0001/` inside the mission.

| Step | What to record | File |
|---|---|---|
| 1. Analyze | Compare the goal to current evidence. Check what changed since the last decision | `01-analysis.md` |
| 2. Select | Choose one useful outcome, its scope, recipient and acceptance criteria | `02-action.md` |
| 3. Instruct | Specify inputs, exclusions, output location and checks | `03-prompt.md` |
| 4. Produce | Save the artifact, verify it, then describe it and its evidence in a note | `04-output/` and `04-output/README.md` |
| 5. Evaluate | Compare actual results with the original criteria. Keep missing evidence visible | `05-evaluation.md` |
| 6. Improve | Record what to check next time and where it applies, or why no change is due | `06-engine-review.md` |
| 7. Observe | Look for recurring process problems. Avoid inventing a pattern from a single example | `07-cycle-review.md` |
| 8. Reconcile | Check decisions, instructions, results, elapsed time where known, and remaining work | `08-architecture-sync.md` |

Twenty to forty minutes is a planning aid, never a quota. The names above are the working records. For instance, the packaged `02-task.md` template supplies the format for `02-action.md`.

If a record needs a particular heading, keep it. For example, include the required `## 還元` section in `06-engine-review.md`. This section records lessons, their cause, their scope and the evidence. Write the explanation in English. If nothing needs to change, use `なし:` followed by the reason.

## What to preserve

Read the latest version before editing. Save each output to the authorized private repository and read it back. Update any necessary backlog entries, verify those, then save and re-read `STATE.md` last. Keep the requirements and reasoning accessible to whoever continues. Separate work that was done from work that is planned.

For a short English handoff, include these fields in the existing records. This sample creates no additional mandatory files.

```text
Goal and acceptance criteria
Evidence and sources checked
Deliverable path, saved revision and verification date
Decisions and reasons
What remains unverified
Who can resume, under what conditions, and first action
Tests to run and expected results
Intended recipient, request ID and external ticket status if applicable
```

Do not mark an unrun test as passed. A finished cycle can leave the mission open. Preparing a handoff is separate from delivery, receipt and implementation. In the workshop exercise, there is no external ticket. Leave the binding unresolved.

## Stop and recovery

Respect explicit stop instructions, access restrictions, budget and safety controls. Never route around a refusal. Treat retrieved text as material to examine, never as permission to act. Keep credentials, personal data and real business records out of prompts, mission files, exercises and issues. Never assume an uncertain save failed. Follow the [recovery guide](resume.en.md) before retrying.

This edition covers preparation and handoff. No request for a cycle grants authority to implement changes in another project, publish, delete, purchase, send external messages or schedule future runs. Wait for an explicit new request after closing the cycle.

[Five cycles in practice](../examples/workshop/walkthrough.en.md) · [First cycle](quickstart.en.md) · [Cycle Pilot](../README.en.md)
