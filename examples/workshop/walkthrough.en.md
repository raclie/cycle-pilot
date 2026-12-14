# The last seat in a pottery class

A fictional five-cycle project from a studio’s request to a design an implementer can test. A person starts each cycle. Within it, an agent follows all eight steps. The records below are excerpts, and the outcomes are predictions on paper.

[Review the brief before reading the answer](brief.en.md) · [Run the first cycle](../../docs/quickstart.en.md) · [日本語](README.md)

## 1. What does the studio need?

The studio has eight pottery wheels for Saturday morning. One student needs one wheel. Phone and email requests go into a ledger later. The studio wants to avoid promising more places than it has.

**Requirement.** Customers who receive confirmation must match confirmed entries in the ledger, with at most eight bookings. One person per request. Assume all web bookings use one ledger. This assignment excludes cancellations, payments and waitlists.

## 2. Does opening the page reserve a seat?

A hold would need rules for expiry when someone leaves the page. The studio chooses a simpler policy. The number shown is a snapshot. A place is secured only when the booking is recorded. Save the reasoning as well as the choice.

## 3. Draft the first screen

Design v1 reads the ledger at page load. If seats remain, it enables the booking button. A submission from that button adds a booking and shows “Booking confirmed.”

A walkthrough with one customer works. Seven bookings become eight, and a newly opened page shows “Full.” The two-customer case remains open. The first conversation ends. The next agent can work from [the recorded requirements, decision, draft and position](brief.en.md).

## 4. Find a sequence that breaks the rule

After the user requests another cycle and the new writer checks the handoff, the agent takes the open question from the backlog.

| Order | A | B | Ledger under v1 |
|---|---|---|---:|
| 1 | Opens page, one seat left | Opens page, one seat left | 7 |
| 2 | Submits, sees confirmation | Keeps the page open | 8 |
| 3 | Already confirmed | Submits from the old page, sees confirmation | **9** |

The customers need not click at the same instant. An outdated screen suffices. The review achieved its goal of finding the failure. The design still fails the studio's requirement.

<details>
<summary>See the eight records for cycle 4 and a possible interruption</summary>

The paths below are relative to `cycles/0004/` in the mission.

| Step | Record | What it preserves |
|---|---|---|
| 1 Analyze | `01-analysis.md` | An untested case involving two customers |
| 2 Select | `02-action.md` | One review of the last available seat |
| 3 Instruct | `03-prompt.md` | Start at seven and check both screens and the ledger after each action |
| 4 Produce | `04-output/trace.md` and `04-output/README.md` | The three rows and the design version |
| 5 Evaluate | `05-evaluation.md` | The review found an overbooking path |
| 6 Improve | `06-engine-review.md` | Add a two-page check to this project's checklist |
| 7 Observe | `07-cycle-review.md` | A single oversight is insufficient evidence of a recurring problem across projects |
| 8 Reconcile | `08-architecture-sync.md` | Record why v1 needs revision and what the next writer should do |

If the trace is saved before its note, `STATE.md` may still say `current_cycle: 0004`, `last_completed_step: 3` and `next_step: 4`. The local check can flag `saved_step`. Verify the previous writer has stopped and check access and pending changes. Read the saved instructions and trace. If the note alone is missing and you have permission, supply it. Read both files back, update and re-read the position, then evaluate. See [resuming safely](../../docs/resume.en.md).

</details>

## 5. Revise the design and hand off four tests

Design v2 checks the latest count and adds a booking if a place remains, in **one indivisible operation**. Confirm only after the entry is known to have been saved. When full, add nothing and show “Full.” If the save result is unknown, check what happened before resubmitting or promising a place.

The checklist from cycle 4 becomes test C. Test D covers overlapping submissions, which are a separate risk.

| Test | Start | Action | Expected after implementation |
|---|---:|---|---|
| A | 7 | One customer books | 8 entries and one new confirmation |
| B | 8 | Open a new page | 8 entries, full message and no booking |
| C | 7 | Two open pages, second customer submits after the first confirmation | 8 entries, first customer confirmed, second sees full |
| D | 7 | Two submissions overlap | 8 entries, either customer can win, exactly one new confirmation and one full message |

**Handoff.** Use request `pottery-seat-review` for the Saturday class. Record the v1 trace at `cycles/0004/04-output/trace.md` and the v2 specification and tests at `cycles/0005/04-output/design.md`. For a real handoff, provide the saved revisions and the date you verified them. First ask whether the studio will still accept bookings by phone or email. If so, each channel must record the booking in that same ledger before promising a seat. Later transcription could still cause overbooking. The implementer should check whether the capacity check and ledger update can be indivisible.

No external ticket has been linked in this example. Implementation, runtime tests, independent acceptance, receipt and release are unverified. The tests describe what to check after implementation.

[Start your own cycle](../../docs/quickstart.en.md) · [More assignments](../requests.en.md) · [Cycle Pilot](../../README.en.md)
