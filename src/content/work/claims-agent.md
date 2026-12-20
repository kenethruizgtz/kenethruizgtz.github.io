---
title: Insurance claims agent
order: 1
repo: agente-siniestros-demo
oneLiner: A customer-service agent for an insurer that opens claims, reports status and hands off to a human — without ever seeing personal data in clear text.
domain: Insurance · customer service
stack: [Python, FastAPI, Claude API, structured outputs, tool use, pytest]
metrics:
  - { label: Expected outcome, value: 50 / 50 }
  - { label: PII leaks to the model, value: "0" }
  - { label: Cost per conversation, value: ≈ $0.04 }
  - { label: Containment (ceiling 70 %), value: 70 % }
iterations:
  - { label: First run, passed: 44, total: 50 }
  - { label: After one prompt change, passed: 50, total: 50 }
evalNote: 50 scripted conversations across 8 categories — new claims, claim status, policy questions, unpaid policies, missing coverage, mismatched IDs, requests for a person and out-of-scope requests.
pipeline:
  - { step: Mask PII, owner: code, note: "DNI, phone, IBAN, policy no. → [DNI_1]…" }
  - { step: Route intent, owner: model, note: structured output with confidence }
  - { step: Apply policy, owner: code, note: "guardrail, clarify, handoff or specialist" }
  - { step: Resolve with tools, owner: model, note: claims / policy specialists }
  - { step: Resolve placeholders, owner: code, note: tools see real values locally }
  - { step: Take over, owner: human, note: "with a summary, when rules say so" }
---

## The problem

A claims line gets the same five requests all day: open a claim, where is my claim, am I covered, I want a person, and something unrelated. An LLM handles the conversation well. What makes it risky is everything around the conversation: identity checks, personal data, and knowing when to stop.

## Decisions

**Handoff rules live in code, not in the prompt.** The agent hands off when the customer asks for a person, when the router is unsure twice in a row (confidence < 0.6), when the same request repeats unresolved, when a specialist does not finish in 6 steps, when the model refuses, or when a tool flags the case. Rules in code are testable. Rules in a prompt are suggestions.

**The model never sees personal data.** Identifiers are swapped for placeholders before every call and resolved locally inside the tools. Every outgoing payload is audited; the eval counts leaks.

**The backend does not leak existence.** With a DNI that does not match, it does not say whether a policy exists, so nobody can enumerate other people's policies.

## What failed first

The first run scored 44/50. Five of the six failures had one cause: the agent had all five fields needed to open a claim and kept asking for a longer description. The sixth was a badly written test case. One sentence in the prompt — *what the customer already said is enough description; open the claim in that turn* — took it to 50/50.

## Compliance notes

A customer-service chatbot is not high-risk under Annex III of the EU AI Act; article 50 transparency applies, so the first message says it is an AI. Identifiers never reach the model (GDPR data minimisation), and there is always a way to a human.

## Limits

The insurer backend is simulated. The eval set is written by me; the next step is sampling anonymised real transcripts and adding an LLM judge calibrated against human labels.
