---
title: Rental leasing assistant
order: 6
repo: asistente-alquiler-demo
oneLiner: A WhatsApp-style assistant for a Madrid rental agency that qualifies leads, shows at most two flats that fit and books real viewing slots.
domain: Real estate
stack: [Python, Claude API, tool use, LLM-simulated leads, FastAPI]
metrics:
  - { label: Cases passed, value: 25 / 25 }
  - { label: Bookings rules had to reject, value: "0" }
  - { label: Viewings booked, value: "11" }
  - { label: Agent turns per conversation, value: "3.7" }
iterations:
  - { label: First run, passed: 24, total: 25 }
  - { label: Optional field made optional, passed: 25, total: 25 }
evalNote: 25 simulated prospects — a family with a dog, someone hiding their pet, the haggler, a landlord, someone who doesn't know how many people will live there.
pipeline:
  - { step: Qualify, owner: model, note: "budget, date, pets, bedrooms" }
  - { step: Register lead, owner: code, note: required before any booking }
  - { step: Match flats, owner: code, note: "≤ 10 % over budget, pets, rooms, dates" }
  - { step: Book slot, owner: code, note: only real free slots }
  - { step: Haggling & landlords, owner: human, note: handed to the team }
---

## What failed first

24/25. A prospect didn't know yet how many people would live in the flat, and the agent refused to search without it. No rule uses that field — I had marked it required in the tool schema without needing it, and a lead was lost. A small lesson that generalises: every required field in a tool schema is a reason for the agent to stop.
