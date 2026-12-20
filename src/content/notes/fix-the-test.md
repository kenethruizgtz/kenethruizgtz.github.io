---
title: 53 of 58 eval failures were fixed outside the prompt
description: I counted what the first runs of eight test suites actually caught. Most of it was in my tests, my tools and my own code.
date: 2026-12-20
---

I keep a log of what each test suite caught before it went green. Across the eight agents there were 58 failing cases on the first run. Rewording the agent's instructions fixed 5 of them. The other 53 were fixed somewhere else: my test data, my customer simulator, my tool schemas, my policy code or my fact checker.

| Agent | First run | What was actually wrong |
|---|---|---|
| [Retention](/work/retention-agent/) | 23/30 | 5 from the **customer simulator** ending the chat too early, 1 gap in the policy, 1 wrong expected outcome |
| [AP invoices](/work/ap-digital-worker/) | 21/30 | **My PDF generator** cut off a block in one layout. The model flagged it, correctly |
| [Collections](/work/collections-agent/) | 15/20 | **My test invoices** had the wrong legal note. The model flagged that too |
| [Check calls](/work/check-call-agent/) | 19/20 | **My test case** expected no escalation where the rule requires one |
| [Rental](/work/rental-assistant/) | 24/25 | **My tool schema** required a field that no rule uses |
| [Claims](/work/claims-agent/) | 44/50 | A real prompt problem (it kept asking for more detail), plus one badly written case |
| [Returns](/work/returns-agent/) | 4/20 | **My tool design**: identity as a parameter, items as free text, then a bug in my policy |
| [Outbound](/work/outbound-program/) | 2/15 on run 2 | **The program's own ask** ("15 minutes") tripped my fact check |

## What I do differently now

**I read every failure before I change anything.** A score invites you to push it up. If I'd "fixed" the invoice agent so it stopped flagging that cut-off block, I'd have taught the system to approve invoices it couldn't read.

**I ask whether the agent was wrong or the test was.** In the collections agent the answer turned into a design change. Tax observations now have their own field, which is shown but doesn't block anything. Reading doubts still send the invoice to review. The model had noticed something real and my schema had nowhere to put it.

**I treat the simulator as code that needs testing.** Simulated customers give you lots of variety, and they're bad at ending a conversation properly. Mine accepted an offer and said goodbye in the same message, before the agent could act. Five "failures" disappeared once the agent got one last turn.

**I keep the first run visible.** Every project on this site shows its first score next to its last. A suite that starts at 100 % probably wasn't hard enough, or nobody read the results.
