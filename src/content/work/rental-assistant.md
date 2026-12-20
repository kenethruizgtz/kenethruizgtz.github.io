---
title: Rental leasing assistant
short: Flat rentals
client: Casa Centro, a made-up rental agency in Madrid
order: 6
repo: asistente-alquiler-demo
oneLiner: A WhatsApp-style assistant for a Madrid rental agency. It asks the right questions, shows at most two flats that fit and books viewings only in slots that are really free.
domain: Real estate
stack: [Python, Claude API, tool use, LLM-simulated leads, FastAPI]
metrics:
  - { label: Cases passed, value: 25/25 }
  - { label: Bookings the rules had to block, value: "0" }
  - { label: Viewings booked, value: "11" }
  - { label: Agent turns per conversation, value: "3.7" }
iterations:
  - { label: First run, passed: 24, total: 25 }
  - { label: One field stopped being required, passed: 25, total: 25 }
evalNote: 25 simulated people looking for a flat. A family with a dog, someone hiding a pet, someone haggling, a landlord who wants to list a flat, someone who doesn't know yet how many people will live there.
pipeline:
  - { step: Ask, owner: model, note: "budget, move-in date, pets, bedrooms" }
  - { step: Save the lead, owner: code, note: required before any booking }
  - { step: Find flats that fit, owner: code, note: "at most 10 % over budget, pets, rooms, dates" }
  - { step: Book a viewing, owner: code, note: only slots that are free }
  - { step: Haggling and landlords, owner: human, note: go to the team }
run: |
  ant auth login                    # or export ANTHROPIC_API_KEY
  uv run pytest -q                  # booking rules, offline
  uv run python -m evals.ejecutar   # 25 conversations
  uv run uvicorn app:app --port 8769
files:
  - { path: agente/inmobiliaria.py, line: 88, note: "Does this flat fit this person: budget, rooms, pets, date" }
  - { path: agente/inmobiliaria.py, line: 104, note: "Tool calls, including the check that a viewing slot is free" }
  - { path: evals/casos.py, note: "The 25 simulated people" }
---

## What went wrong first

24 of 25. Someone didn't know yet how many people would live in the flat, and the agent wouldn't search without that number. No rule uses it. I had marked the field as required in the tool schema without needing it, and that cost a lead. Since then I go through tool schemas asking which fields are really required, because each one is a reason for the agent to stop and ask.
