# Resume without repeating completed work

If the user has stopped work, respect the stop, including any ban on checking or saving. Once asked to resume, verify the previous writer has stopped, any pending changes are accounted for and the new writer has the required access. Do not infer ownership from a conversation ID.

## Check the local position

Get the latest GitHub records into a clean working copy without overwriting pending changes. Run this from the repository root, using the relative path of the mission you actually want.

```sh
node scripts/check-resume.mjs --target workspaces/Example/missions/FirstMission
```

This command reads local files and prints JSON. It neither fetches GitHub data nor starts an agent.

| Exit | Meaning | What to do |
|---|---|---|
| 0 | No discrepancy detected by this check | Inspect the actual output. `not_started` means initial setup, `in_progress` means work is active, and `completed` closes only the recorded cycle |
| 1 | Inspect the records | `saved_step` means a file exists at or beyond the expected step. `later_cycle` signals a later cycle. For `circuit_open` or `review_state`, review stops and step order |
| 2 | Cannot determine the position | Check the working directory, relative path, links, state encoding and fields |

The current state belongs in a single section within the first 50 lines of `STATE.md`. Give each field its own line and avoid duplicates. Use UTF-8, a four-digit cycle and a state file no larger than 1 MiB. During the fourth cycle, the position might look like this.

```text
- current_cycle: 0004
- cycle_status: in_progress
- last_completed_step: 3
- next_step: 4
```

## Compare the position to the evidence

- **A saved trace with step 4 still pending.** Read the saved instructions, trace and accompanying note on GitHub. If only the note is missing, confirm the reason and supply just that part when authorized. Verify both files before moving to step 5.
- **Step 5 with the trace missing.** The checker can return **0**. It scans forward and does not know every file required by earlier steps. Hold evaluation and check the target, history and unsaved changes. Inspect nested output folders yourself.
- **An uncertain write.** Check the saved version before repeating anything. If only persistence failed and the confirmed draft is available, retry only the save. Keep an unknown result unknown until you can reconcile it.
- **A closed cycle.** Even though `next_step` can be `1`, do not open a new cycle automatically. Check the larger goal and wait for a new request.

For a first review in a new conversation, attach the correct repository and ask the agent to review the evidence.

```text
Read only. Use English. Check the current mission, saved instructions, state,
actual output and open tasks on GitHub. Tell me which step can resume, what
evidence is missing and whose authorization is needed. Do not start or save anything.
```

When the destination, owner, evidence and access are verified, explicitly assign the writer and request the remainder of the current cycle. Keep to the authorized scope.

## Updating an existing project

Save your changes and stop active writers. Obtain a separate fresh copy of the distribution. Run `npm test` there before adding work files. Compare `RELEASE-INVENTORY.json` and review changes. Preserve local project rules, context and workspaces. Never initialize over an existing mission. A version tag may have older documentation than the main branch.

[Operating guide](operations.en.md) · [Test results](verification.en.md) · [Cycle Pilot](../README.en.md)
