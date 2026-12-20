---
title: Half my failing evals were my fault
description: What first runs across eight agent eval suites actually caught — and why I now read every failure before touching the prompt.
date: 2026-12-18
---

I keep a log of what each eval suite caught on its first run. Across eight agents, a pattern showed up that I didn't expect: a large share of the failures were mine, not the model's.

| Agent | First run | What was actually wrong |
|---|---|---|
| [Retention](/work/retention-agent/) | 23 / 30 | 5 failures from the **customer simulator** ending the chat too early; 1 policy gap; 1 wrong expected outcome |
| [AP invoices](/work/ap-digital-worker/) | 21 / 30 | **My PDF generator** clipped a block in one layout — the model correctly flagged it |
| [Collections](/work/collections-agent/) | 15 / 20 | **My test invoices** had a wrong legal note; the model correctly flagged it |
| [Check calls](/work/check-call-agent/) | 19 / 20 | **My test case** expected no escalation where the rule requires one |
| [Rental](/work/rental-assistant/) | 24 / 25 | **My tool schema** required a field no rule uses |
| [Claims](/work/claims-agent/) | 44 / 50 | A real prompt issue (over-asking) — plus one badly written case |

## What I do differently now

**Read every failure before changing anything.** It's tempting to treat a score as a number to push up. If I had "fixed" the AP agent to stop flagging that clipped block, I'd have trained the system to approve invoices it couldn't read.

**Separate "the agent was wrong" from "the eval was wrong".** In the collections agent this became a design change: tax *observations* (shown, not blocking) are now separate from reading *doubts* (send to review). The model was right; my schema had nowhere to put what it noticed.

**Treat the simulator as code under test.** LLM-simulated customers are great at producing variety and terrible at following conversation-ending rules. My retention simulator said goodbye in the same message it accepted an offer. Five "failures" vanished once the agent got a final turn.

**Keep the iteration visible.** Every project on this site shows its first run next to its final score. A suite that starts at 100 % hasn't been tested hard enough — or hasn't been read.
