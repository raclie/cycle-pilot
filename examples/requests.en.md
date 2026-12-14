# Three assignments to adapt

Each cycle requires a separate request. These are fictional examples. Save each deliverable, sources, step records and progress only in the assigned mission. Do not contact anyone, publish or change a live system.

## Research a venue for 30 attendees

> We need a room for 30 people from 10 a.m. to noon. Compare two supplied leaflets. A, page 1, lists 20 seats and hours from 9 a.m. to 5 p.m. B, page 2, lists hours from 10 a.m. to 4 p.m. and gives no capacity. Use only these leaflets and cite the page for each finding.

Both rooms cover the time. A is too small. B's capacity is unknown. Leave the decision open and request a source confirming B's capacity. The comparison is complete even though the room has not been chosen.

## Specify a separate event form

> For a different event, design a required party-size field accepting whole numbers from 1 to 20. Specify messages and boundary tests. Do not change code or connect to a live system.

| Input | Expected result |
|---|---|
| 1, 10, 20 | Accept |
| 0, 21, 1.5, letters | Ask for a whole number from 1 to 20 |
| Empty | Ask for the number of attendees |

Decide how to handle leading zeroes and surrounding spaces before implementation. The table is a proposed test plan. None of the cases has been run on a real form.

## Improve the next weekly report

> Count Monday through Friday only. The previous week had 10 cases. This week has 12 through Thursday. Friday is missing. Draft a report and record a check to reuse. Do not send it.

**First report.** “Up 20%” would compare different periods. Write “10 last week, 12 through Thursday this week. Full-week change pending Friday's count.” Add a check for the dates and completeness of both periods.

**Next report, after a new request.** Friday added 3, bringing the prior week to 15. The new complete week has 18. The checklist confirms both cover five weekdays. The increase is now 3 out of 15, or 20%. The same percentage is supportable this time. Any reduction in real reporting errors remains unmeasured.

[Five-cycle walkthrough](workshop/walkthrough.en.md) · [Start a project](../docs/quickstart.en.md) · [Cycle Pilot](../README.en.md)
