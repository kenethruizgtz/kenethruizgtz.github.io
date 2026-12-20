---
title: Put the policy in code, not in the prompt
description: The most useful rule across eight agents was deciding which decisions the model never gets to make.
date: 2026-12-20
---

Every agent on this site has the same shape. The model talks and picks tools. Code decides anything that costs money, touches personal data or can't be undone.

It's easy to drift away from that, because the prompt is the quickest place to add a rule. "Never offer more than 20 %." "Always confirm before cancelling." "Hand off if the customer is upset." The model follows those most of the time. For a discount or a cancellation, most of the time isn't good enough.

## What moving a rule into code looks like

In the [retention agent](/work/retention-agent/), the commercial policy is a function, `ofertas_para()`, that returns the offers a customer can get based on how long they've been with the company and whether they owe money. The tool that applies an offer refuses anything that isn't on that list and counts the attempt. The test suite has a hard condition: no off-policy attempts across 30 difficult conversations. A customer who insists another agent promised them 50 % off can make the model want to agree. They can't make the tool accept it.

In the [returns agent](/work/returns-agent/), the customer's username used to be a tool parameter. The model sometimes dropped the "@" from the Instagram handle, so orders wouldn't open, and only 4 of 20 cases passed. I could have cleaned up the string. I removed the parameter instead. The customer is whoever is writing from that account, so code sets it. The bug went away, and so did any chance of the model being talked into opening someone else's order.

## How I decide where a rule goes

I ask one question. If the model ignores this rule once in a thousand conversations, what happens?

- If the answer is an awkward reply, the rule can stay in the prompt.
- If the answer is that we give away money, leak data or do something we can't undo, it goes in code, and the tests check that nothing got around it.

The model still does the hard part, like understanding an annoyed customer who switches between Catalan and Spanish. It just doesn't get the final say on the things that matter.
