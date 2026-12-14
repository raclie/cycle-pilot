# Run a first cycle in English

Use the pottery studio's request to write testable requirements, then check whether a new conversation can pick them up. You can also [try the design review](../examples/workshop/brief.en.md) without setup.

## 1. Prepare a private workspace

Use a **new private GitHub repository** and a local copy of it. Copy the contents of the [distribution ZIP](https://github.com/raclie/cycle-pilot/archive/refs/heads/main.zip), including hidden files. Keep `README.md` and `scripts/` at the root. If copying a clone, leave out its `.git` directory. Tools may load `AGENTS.md` on opening the folder. Never overwrite an existing project's instructions.

Use Node.js 22 or later and npm. For the writing steps, choose an agent that can read the Japanese operating rules, work in English and read and write the designated private repository. Limit access to what it needs. Use one writing session per repository. A separate reader can review without writing. Check costs and data handling first. Use only the fictional data below.

## 2. Initialize the example

Run once from the root, in this order. If you already ran the commands in the English README, skip to step 3.

```sh
npm test
node scripts/init-example.mjs --target workspaces/Example/missions/FirstMission
node scripts/check-resume.mjs --target workspaces/Example/missions/FirstMission
```

The tests expect an unmodified distribution. The initializer refuses an existing target. The last command reads local state and should return `not_started`, `awaiting_definition: true` and `next_step: 1`. No agent has started.

## 3. Set the assignment

Open `workspaces/Example/missions/FirstMission/`. The six generated files contain Japanese prompts and machine-readable fields. You can use the following map without translating them. Keep the field names, statuses and paths intact. To work entirely from English starter text, copy the [four English starter documents](starter.en.md) before filling in the mission below.

| File | What it means and what to do |
|---|---|
| `CONTEXT.md` | Workspace, mission and paths. Verify they match `ACTIVE_CONTEXT.md` at the root |
| `MISSION.md` | Purpose, acceptance criteria and permissions. Replace the fresh starter file with the block below |
| `STATE.md` | Position, stage and handoff. Leave the initial state alone. Its closing note asks for verified outputs, open questions and a restart condition |
| `BACKLOG.md` | The initial queue is empty. Add work only after defining the goal |
| `SKILLS.md` | Use the cycle skill for the eight steps and the session skill for workspace setup or transfer |
| `SESSION_OWNER.json` | Initially unassigned. Never invent an identity or treat the file as a lock |

**Only for this newly initialized example**, use this complete `MISSION.md`. Preserve the execution stage and scope revision shown here.

```text
# Pottery studio bookings

## Execution Stage
preconstruction

## Scope Revision
1

## Purpose
Prepare a booking rule and test cases for an implementer. The studio has eight wheels
for Saturday morning, one per student. Phone and email requests go into the ledger
later. The studio worries about overbooking. One class, one person per submission.

## Acceptance criteria
Confirmations must match the ledger and never exceed eight. Assume all Web bookings use one
ledger. Flag how any continuing phone or email bookings would be recorded as an open question.
Include two customers trying for the last place, their actions, ledger counts and screen messages.
Preserve decision reasons, what remains unverified and the implementer's first check.

## Permissions
Use the studio note and documents from this mission only. Save design work, step records and
progress inside this mission. Use English for new records and responses.
No cancellations, payments, waitlists, implementation, outside research, real bookings,
external messages, publication or scheduling.
```

Save these files in the private repository and read them back on GitHub. The local tools do not upload files. Editing the mission alone does not advance the state.

## 4. Request just one cycle

In an agent connected to that repository, paste the following request. Within scope, the agent may save without asking about every file. Your tool may still ask for permission.

```text
Use English for new prose, including work records, handoffs and replies.
Read AGENTS.md, ACTIVE_CONTEXT.md, skills/gpt-engine/SKILL.md, the rules it requires,
and the six files in workspaces/Example/missions/FirstMission. Use docs/operations.en.md
as a guide. I designate this session as the writer for this cycle only.
If the destination, access, assignment and single-writer status are confirmed,
start the first cycle by recording mission_status: active and cycle_status: in_progress
in STATE.md. Verify the saved state and complete just this cycle through step 8.
Extract the requirements and explain how to check them. Leave seat holds undecided.
Save outputs to GitHub and read them back before updating and re-reading state at each step.
Report the saved paths, unresolved question, cycle status and remaining project goals.
Stop after this cycle. Do not implement or publish anything.
```

## 5. Test the handoff

Open the mission on GitHub. Look for requirements and a note in `cycles/0001/04-output/` and an evaluation in `cycles/0001/05-evaluation.md`. The record should show eight seats, one person per submission, and agreement between confirmations and the ledger. Whether to hold a seat is still undecided.

After the cycle, `STATE.md` should show `last_completed_step: 8`, `next_step: 1` and `cycle_status: completed`. The overall project still needs a design. Once the first writer has stopped, ask a separate conversation without giving it the original chat.

```text
Read only. Do not write files or start another cycle. Read the latest goal, state and
actual output on GitHub for workspaces/Example/missions/FirstMission.
In English, identify the agreed requirements, the open decision and a sensible next task.
Name the files that support each answer.
```

A claim that the policy is settled or a real service has passed tests needs checking. If work stopped mid-cycle, see [how to resume](resume.en.md).

## 6. Continue when ready

After verifying ownership, pending changes and permissions, explicitly assign a writer for the next cycle. Ask for a comparison of holding a seat on page load versus allocating it on submission. Request the choice, rationale and message for the customer. Run only that cycle. The [five-cycle walkthrough](../examples/workshop/walkthrough.en.md) shows one possible path.

[Operating guide](operations.en.md) · [Verification](verification.en.md) · [Cycle Pilot](../README.en.md)
