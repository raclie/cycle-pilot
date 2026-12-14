# English starter files for the workshop

Use these optional translations if you want to read every starter file in English. They are for a **fresh, untouched** `workspaces/Example/missions/FirstMission/` only. Follow [setup steps 1–2](quickstart.en.md) first. Stop if the path, owner or recorded progress differs. Never replace live state, an existing assignment or a handoff.

Keep the generated `SESSION_OWNER.json` unchanged. It starts unassigned. Use the full [English mission](quickstart.en.md#3-set-the-assignment) for `MISSION.md`. The other four files are below. Save them in the same folder. The root `ACTIVE_CONTEXT.md` stays unchanged. Its four values must match the first block.

## CONTEXT.md

```text
# Workshop example

- workspace: Example
- mission: FirstMission
- mission_path: workspaces/Example/missions/FirstMission
- state_path: workspaces/Example/missions/FirstMission/STATE.md

Confirm the repository and writer separately.
```

## STATE.md

```text
# Current State

- schema_version: 2
- architecture_version: 1
- mission_status: awaiting_definition
- runner_status: not_started
- execution_stage: preconstruction
- scope_revision: 1
- stage_status: not_started
- handoff_status: not_started
- downstream_status: pending
- ticket_binding: unresolved
- current_cycle: 0001
- cycle_status: not_started
- last_completed_step: 0
- next_step: 1

## Handoff

- No writer assigned and no verified result yet.
- Define purpose, deliverables, success criteria and permissions in MISSION.md.
- Before starting or resuming, check the writer, destination, assignment and state.
- Record verified output paths, open questions and who must check what before resuming.
```

## SKILLS.md

```text
# Instructions for this assignment

Paths are relative to the repository root.

- Read skills/gpt-engine/SKILL.md to run a cycle.
- Use skills/session-repository/SKILL.md for workspace setup and writer transfer.

List additional instructions here with their locations and conditions of use.
```

## BACKLOG.md

```text
# Backlog

Add an action after agreeing on the goal and acceptance criteria. No actions yet.
```

Continue with [the mission and first request](quickstart.en.md#3-set-the-assignment). The starter texts do not authorize work or change the output of the initialization command.
