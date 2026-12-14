import assert from "node:assert/strict";
import test from "node:test";

import { Receptionist } from "../src/receptionist.js";

const receptionist = new Receptionist();

test("proposes an appointment without writing to an external calendar", () => {
  const result = receptionist.handle({
    message: "Please schedule an appointment",
    confidence: 0.93,
    requestedDate: "2027-01-15T15:00:00Z",
  });

  assert.equal(result.action, "propose_appointment");
  assert.equal(result.requiresHuman, false);
  if (result.action === "propose_appointment") {
    assert.equal(result.requestedDate, "2027-01-15T15:00:00Z");
  }
});

test("escalates a low-confidence request", () => {
  const result = receptionist.handle({ message: "Can you book something?", confidence: 0.42 });
  assert.equal(result.action, "escalate_to_human");
  assert.match(result.reason, /confidence/i);
});

test("escalates sensitive content regardless of confidence", () => {
  const result = receptionist.handle({ message: "This is a medical emergency", confidence: 0.99 });
  assert.equal(result.action, "escalate_to_human");
  assert.match(result.reason, /sensitive/i);
});

test("qualifies a time-bound sales lead", () => {
  const result = receptionist.handle({
    message: "We need pricing and want to buy",
    confidence: 0.9,
    budgetUsd: 25_000,
    timelineDays: 30,
  });

  assert.equal(result.action, "capture_sales_lead");
  if (result.action === "capture_sales_lead") assert.equal(result.qualification, "high");
});

test("escalates support and unknown intents", () => {
  assert.equal(
    receptionist.handle({ message: "I need support", confidence: 0.9 }).action,
    "escalate_to_human",
  );
  assert.equal(
    receptionist.handle({ message: "Tell me about your office", confidence: 0.9 }).action,
    "escalate_to_human",
  );
});

test("rejects invalid input", () => {
  assert.throws(() => receptionist.handle({ message: " ", confidence: 0.9 }), /message is required/);
  assert.throws(() => receptionist.handle({ message: "book", confidence: 1.2 }), /between 0 and 1/);
  assert.throws(() => receptionist.handle({ message: "book", confidence: Number.NaN }), /between 0 and 1/);
  assert.throws(
    () => receptionist.handle({ message: "book", confidence: 0.9, requestedDate: "not-a-date" }),
    /valid date/,
  );
  assert.throws(
    () => receptionist.handle({ message: "pricing", confidence: 0.9, budgetUsd: -1 }),
    /budgetUsd/,
  );
  assert.throws(() => new Receptionist(-0.1), /between 0 and 1/);
});
