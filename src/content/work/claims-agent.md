---
title: Insurance claims agent
short: Insurance claims
client: Seguros Atlántico, a made-up Spanish insurer
order: 1
repo: agente-siniestros-demo
oneLiner: Opens claims, tells customers where their claim is and passes them to a person when the rules say so. The model never sees a DNI, phone number or policy number.
domain: Insurance, customer service
stack: [Python, FastAPI, Claude API, structured outputs, tool use, pytest]
metrics:
  - { label: Conversations with the expected outcome, value: 50/50 }
  - { label: Personal data sent to the model, value: "0" }
  - { label: Cost per conversation, value: ≈ $0.04 }
  - { label: Solved without a person, value: 70 % }
iterations:
  - { label: First run, passed: 44, total: 50 }
  - { label: After one sentence added to the prompt, passed: 50, total: 50 }
evalNote: 50 scripted conversations in 8 groups. New claims, claim status, coverage questions, unpaid policies, missing coverage, an ID that doesn't match the policy, people asking for a human, and things an insurer doesn't do.
pipeline:
  - { step: Hide personal data, owner: code, note: "DNI, phone, IBAN and policy number become [DNI_1] and so on" }
  - { step: Work out what they want, owner: model, note: structured output with a confidence score }
  - { step: Pick the path, owner: code, note: "answer, ask again, specialist or a person" }
  - { step: Use the tools, owner: model, note: claims and policy specialists }
  - { step: Put the real data back, owner: code, note: only inside the tools }
  - { step: Take over, owner: human, note: "gets a summary of the chat" }
run: |
  ant auth login                      # or export ANTHROPIC_API_KEY
  uv run uvicorn app:app --port 8765  # chat UI and metrics page
  uv run pytest -q                    # 12 tests, no API calls
  uv run python -m evals.ejecutar     # the 50 conversations
files:
  - { path: agente/pii.py, line: 34, note: "The vault that swaps personal data for placeholders before every model call" }
  - { path: agente/nucleo.py, line: 30, note: "Confidence threshold for the router. Below 0.6 twice and a person takes over" }
  - { path: agente/nucleo.py, line: 294, note: "Handoff to a person, with the summary they receive" }
  - { path: evals/casos.py, note: "The 50 test conversations and what each one should end in" }
---

## The problem

A claims line hears the same five things all day. Open a claim. Where is my claim. Am I covered. Put me through to someone. And something the insurer doesn't handle at all. A language model is good at the conversation part. The risky part is everything around it: checking who you're talking to, keeping personal data out of the model, and knowing when to stop.

## What I decided

**Handoff rules are code.** The agent passes the chat to a person when the customer asks for one, when the router is unsure twice in a row (confidence below 0.6), when the same request comes back unsolved, when a specialist hasn't finished after 6 steps, when the model refuses, or when a tool flags the case. I can test every one of those. I couldn't test them if they were sentences in a prompt.

**The model never sees personal data.** Before each call, DNIs, phones, emails, IBANs and policy numbers are replaced with placeholders like `[POLIZA_1]`. The tools swap them back locally. Every payload that leaves is checked, and the eval counts leaks. There were none in 50 conversations.

**The backend doesn't confirm that a policy exists.** If the DNI doesn't match, the answer is the same as if the policy didn't exist. Otherwise anyone could probe for other people's policies.

## What went wrong first

44 of 50 on the first run. Five of the six failures had the same cause: the agent already had the five fields it needs to open a claim, and it kept asking for a longer description of what happened. The sixth was a test case I wrote badly. I added one sentence to the prompt, roughly "what the customer already told you is enough, open the claim now", and it went to 50/50.

## Compliance

A customer service chatbot isn't high risk under Annex III of the EU AI Act. Article 50 still applies, so the first message says it's an AI. No identifiers reach the model, which is GDPR data minimisation in practice, and a person is always one message away.

## What's missing

The insurer's backend is simulated, and I wrote the test set myself. Next I'd sample real anonymised transcripts and add an LLM judge, checked against labels from people.
