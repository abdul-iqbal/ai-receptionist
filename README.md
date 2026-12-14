# AI Receptionist Workflow

[![CI](https://github.com/abdul-iqbal/ai-receptionist/actions/workflows/ci.yml/badge.svg)](https://github.com/abdul-iqbal/ai-receptionist/actions/workflows/ci.yml)

A runnable TypeScript vertical slice for the decision layer behind an AI receptionist. It validates inbound requests, detects sensitive topics, routes supported intents, qualifies sales leads, and escalates low-confidence or unsupported conversations to a person.

This repository demonstrates application logic and safety boundaries. It does not claim to provide telephony, speech recognition, calendar, CRM, or production deployment infrastructure.

## What is implemented

- Typed intake for appointment, sales, and support requests
- Deterministic intent routing with an explicit confidence threshold
- Human escalation for sensitive, ambiguous, or unsupported requests
- Lead qualification based on budget and timeline signals
- Structured outcomes suitable for downstream integrations
- Automated tests for the primary paths and guardrails

## Run locally

Requires Node.js 24 or later. CI verifies the supported Node.js 24 and 26 release lines.

```bash
npm install
npm test
npm run build
npm run demo
```

## Control boundary

The workflow produces a recommendation; it does not make external changes. A production adapter would be responsible for writing to a calendar or CRM only after authentication, authorization, idempotency, and audit controls are applied.

## Repository map

```text
src/receptionist.ts  routing and escalation policy
src/types.ts         workflow contracts
src/index.ts         runnable example
tests/               behavior and guardrail tests
```

## Next production steps

- Add provider adapters for telephony, calendar, and CRM systems
- Persist conversations and audit events with tenant isolation
- Add prompt/model evaluations alongside deterministic policy tests
- Add PII redaction, retention controls, observability, and rate limits
- Add authenticated approval flows for high-impact actions

## License and security

The runnable sample code is available under the [MIT License](LICENSE). Please report suspected vulnerabilities using the [security policy](SECURITY.md).
