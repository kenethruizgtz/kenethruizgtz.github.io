---
title: The model never needs the DNI
description: How the claims agent keeps ID numbers, phones and IBANs out of every model call, and how the tests count leaks.
date: 2026-12-20
---

In the [claims agent](/work/claims-agent/), customers type their DNI, phone number, IBAN and policy number straight into the chat. The agent needs those values to call the insurer's API. The model doesn't need to see them.

## How it works

1. Before every model call, a small vault scans the message and swaps each identifier for a placeholder that stays the same for the whole chat: `[DNI_1]`, `[POLIZA_1]`, `[IBAN_1]`.
2. The model reads the placeholders and passes them to tools as if they were the real values.
3. Inside each tool, code swaps the placeholders back and calls the backend.
4. Everything sent to the model is checked. The test suite reports leaks per conversation, and across the 50 cases there were none.

The vault lives in memory for one conversation and is thrown away after.

## Why I bother

- **Data minimisation, GDPR article 5.1(c).** The model provider never receives an identifier.
- **Logs are safe to keep.** Transcripts already contain placeholders, so they can be stored and reviewed without a redaction step.
- **Answers don't get worse.** The model doesn't need the digits of a DNI to know the customer gave one.

## The part people miss

The backend gives the same answer whether a policy doesn't exist or the DNI doesn't match it. Without that, the agent would let anyone check which policies exist for other people, however well the model behaved.
