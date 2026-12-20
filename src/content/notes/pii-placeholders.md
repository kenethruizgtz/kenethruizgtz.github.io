---
title: The model never needs the DNI
description: A placeholder vault that keeps personal identifiers out of every LLM call — and an eval that counts leaks.
date: 2026-12-19
---

In the [claims agent](/work/claims-agent/), customers give their DNI, phone number, IBAN and policy number in free text. The agent needs those values to call the insurer's API. The model does not need to *see* them.

## How it works

1. Before every model call, a vault scans the message and replaces identifiers with stable placeholders: `[DNI_1]`, `[POLIZA_1]`, `[IBAN_1]`.
2. The model reasons and calls tools with the placeholders, exactly as if they were real values.
3. Inside each tool, code resolves the placeholders back to the real values and calls the backend.
4. Every outgoing payload is audited. The eval reports `pii_leaks` per conversation — it's **0** across all 50 cases.

The vault lives in memory for the length of the conversation and is then dropped.

## Why bother

- **Data minimisation (GDPR art. 5.1.c).** The model provider never receives identifiers.
- **Logs and traces are safe by default.** Transcripts already contain placeholders, so they can be stored and reviewed without a redaction step.
- **It doesn't hurt quality.** The model doesn't need the digits of a DNI to know the customer gave one.

## The detail that matters most

The backend doesn't reveal whether a policy exists when the DNI doesn't match. Without that, the agent would become an oracle for enumerating other people's policies — no matter how carefully the model behaves.
