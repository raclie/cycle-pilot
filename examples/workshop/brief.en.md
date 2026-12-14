# Design review brief · Pottery workshop bookings

This fictional brief is a self-contained handoff exercise. Read it as a reviewer who has no access to the previous conversation. Work on paper only.

## The studio’s request

> We have eight wheels for Saturday morning. Each student needs one. We currently take requests by phone and email, then copy them to a ledger. We worry about accepting bookings when the class is full. How should online booking work?

## Decisions on record

- Cycle 1, requirements. One Saturday morning class, eight seats, one person per request. Cancellations, payments and waitlists are outside this assignment.
- Cycle 2, policy. Confirm immediately when a seat is available. Opening a page does not hold a seat. The number of confirmations shown to customers must match the number in the ledger and never exceed eight.
- Cycle 3, design v1. Read the ledger when the page opens. Enable the booking button if seats remain. On submission from an enabled button, add one booking to the ledger and display “Booking confirmed.” Disable the button on a page opened when the class is full.

## Where the work stopped

The previous writer saved and read back the design and closed cycle 3. No one has authorized starting cycle 4 yet. Here is an excerpt from `STATE.md`.

```text
- mission_status: active
- current_cycle: 0003
- cycle_status: completed
- last_completed_step: 8
- next_step: 1
```

`BACKLOG.md` calls for reviewing the design before handing it to an implementer. No code, live ledger or running service is available.

## Your review

> Seven bookings are confirmed. A and B each open the page. A clicks first, then B. Under v1, what will the ledger and both screens show? How would you change the rule? Give the next reviewer one test with an expected result.

To try this with another agent, give it only this page and ask for a read-only answer. Do not grant write access or execute the scenario.
