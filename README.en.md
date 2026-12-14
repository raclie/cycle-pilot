# Cycle Pilot

**A framework for AI agents to carry work across sessions.** Save the goal, evidence, drafts and next step in a private GitHub repository. A new agent can inspect the work and continue even when the original conversation is gone.

[日本語](README.md) · [Eight-step example (in Japanese)](examples/manual-cycle.md) · [Test results (in Japanese)](docs/verification.md) · [MIT](LICENSE)

## Try the handoff here

You inherit a comparison of two procedures. Note A says “10 minutes, no extra equipment required.” Note B says “20 minutes.” The assignment requires a table with sources and a short note explaining any uncertainty.

| Procedure | Duration | Extra equipment | Source |
|---|---:|---|---|
| A | 10 min | None required | Note A |
| B | 20 min | Unspecified | Note B |

The table is on GitHub. Its explanatory note is missing. The progress file still says `next_step: 4` (produce the draft). Would you recreate the table, advance to evaluation, or check what remains to be saved?

<details>
<summary>See the handoff decision</summary>

Check who may write, whether the previous writer has stopped and whether any changes are still pending. Read the saved instructions and table. Keep “unspecified” for B. If authorized, save only the missing explanation once you have confirmed its absence. Read both files back from GitHub, then update and re-read `STATE.md`. Step 5 evaluates the result against the original assignment.

If the record already says step 5 but the table is missing, pause the evaluation. The local checker can return exit code 0 in that case. Check the actual files and save history before proceeding.

</details>

## What runs

In the **manual edition v1.0.0**, you start each cycle. The agent analyzes the task, selects one deliverable, records instructions, produces it, evaluates it, reviews the method, looks for recurring problems and reconciles the documentation. A cycle can end with open questions.

The two skills describe [how to run a cycle](skills/gpt-engine/SKILL.md) and [how to give each writing session its own repository](skills/session-repository/SKILL.md). Templates and command-line checks support the handoff. Bring your own agent. The wider design envisions scheduled cycles with periodic human review. Scheduling, implementation and deployment are outside this edition.

## Run a first check

1. Download the [current distribution](https://github.com/raclie/cycle-pilot/archive/refs/heads/main.zip). Copy the contents, including dotfiles, into a new private repository. Omit any `.git` directory. Tools may load `AGENTS.md` automatically. Preserve existing instructions if integrating into another project.
2. Use Node.js 22 or later and npm from the repository root. Run tests **before** creating work files. No dependency installation is needed.
3. Run the following commands in order.

```sh
npm test
node scripts/init-example.mjs --target workspaces/Example/missions/FirstMission
node scripts/check-resume.mjs --target workspaces/Example/missions/FirstMission
```

Expect six files and `mode: not_started`, `awaiting_definition: true`, `next_step: 1`. No agent has run yet. The main instructions and generated templates are in Japanese.

Fill in the purpose, acceptance criteria and permissions in `MISSION.md` using the example above. Restrict work to the supplied notes, the comparison and its records. Save and verify the files on GitHub. Give only the required access to one writing session per repository. Once you request a cycle, the agent may save files within that scope without asking you to confirm each write. Check your provider’s data and pricing policies. Keep secrets, personal data and real business records out of this exercise.

Ask the agent to read `AGENTS.md`, `ACTIVE_CONTEXT.md`, the cycle skill and the mission files, check authority and ownership, and run **one cycle**. Have it report the saved table, unresolved questions and the final state it read back. Do not authorize external actions, publication or deployment. See the [full guide](docs/quickstart.md) for details.

Report suggestions via [Issues](CONTRIBUTING.md) and sensitive findings through [private reporting](SECURITY.md). Documentation and test changes keep the program version and existing tag unchanged.
