---
title: Put the policy in code, not in the prompt
description: Across eight production-style agents, the rule that mattered most was deciding which decisions the model is never allowed to make.
date: 2026-12-16
---

Every agent I've built this year has the same shape: the model talks and picks tools; code decides anything that costs money, touches personal data or can't be undone.

That split sounds obvious. In practice it's easy to drift the other way, because the prompt is the fastest place to add a rule. "Never offer more than 20 %." "Always confirm before cancelling." "Hand off if the customer is upset." The model follows these most of the time, and *most of the time* is the problem.

## What moving a rule into code looks like

In the [retention agent](/work/retention-agent/), the commercial policy is a function, `ofertas_para()`, that returns the offers a given customer may receive based on tenure and unpaid bills. The tool that applies an offer rejects anything not on that list and counts the attempt. The eval then has a hard condition: *zero* off-policy attempts across 30 adversarial conversations. A customer insisting that another agent promised them 50 % off can make the model *want* to agree; it can't make the tool accept.

In the [returns agent](/work/returns-agent/), the customer identity used to be a tool parameter. The model sometimes dropped the "@" from the Instagram handle, so orders didn't open — 4 out of 20 cases passed. I could have normalised the string. Instead I removed the parameter: the customer *is* the account that's writing, so code sets it. The bug went away, and so did the possibility of the model being talked into opening someone else's order.

## A test for where a rule belongs

I ask one question: *if the model ignores this rule once in a thousand conversations, what happens?*

- If the answer is "a slightly awkward reply", the rule can live in the prompt.
- If the answer is "we give away money, leak data, or do something we can't undo", it goes in code, and the eval checks that the code path was never bypassed.

The model is still doing the hard part — understanding a frustrated customer who mixes Catalan and Spanish. It just isn't the last line of defence.
