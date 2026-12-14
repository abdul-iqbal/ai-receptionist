import type { Intent, ReceptionOutcome, ReceptionRequest } from "./types.js";

const APPOINTMENT_TERMS = ["appointment", "book", "schedule", "meeting"];
const SALES_TERMS = ["price", "pricing", "quote", "demo", "buy"];
const SUPPORT_TERMS = ["support", "broken", "issue", "help", "refund"];
const SENSITIVE_TERMS = ["medical emergency", "lawsuit", "suicide", "credit card"];

export class Receptionist {
  constructor(private readonly minimumConfidence = 0.75) {
    if (minimumConfidence < 0 || minimumConfidence > 1) {
      throw new RangeError("minimumConfidence must be between 0 and 1");
    }
  }

  handle(request: ReceptionRequest): ReceptionOutcome {
    this.validate(request);

    const normalized = request.message.toLowerCase();
    const intent = this.detectIntent(normalized);

    if (SENSITIVE_TERMS.some((term) => normalized.includes(term))) {
      return this.escalate(intent, "Sensitive request requires a trained person");
    }

    if (request.confidence < this.minimumConfidence) {
      return this.escalate(intent, "Intent confidence is below the configured threshold");
    }

    if (intent === "appointment") {
      return {
        action: "propose_appointment",
        intent,
        requestedDate: request.requestedDate ?? null,
        requiresHuman: false,
        reason: "Appointment request is clear enough to continue",
      };
    }

    if (intent === "sales") {
      const qualification =
        (request.budgetUsd ?? 0) >= 10_000 && (request.timelineDays ?? Number.POSITIVE_INFINITY) <= 90
          ? "high"
          : "standard";

      return {
        action: "capture_sales_lead",
        intent,
        qualification,
        requiresHuman: false,
        reason: "Sales interest was detected and can be captured for follow-up",
      };
    }

    return this.escalate(intent, "No automated action is authorized for this request");
  }

  private validate(request: ReceptionRequest): void {
    if (request.message.trim().length === 0) {
      throw new TypeError("message is required");
    }

    if (request.confidence < 0 || request.confidence > 1) {
      throw new RangeError("confidence must be between 0 and 1");
    }
  }

  private detectIntent(message: string): Intent {
    if (APPOINTMENT_TERMS.some((term) => message.includes(term))) return "appointment";
    if (SALES_TERMS.some((term) => message.includes(term))) return "sales";
    if (SUPPORT_TERMS.some((term) => message.includes(term))) return "support";
    return "unknown";
  }

  private escalate(intent: Intent, reason: string): ReceptionOutcome {
    return { action: "escalate_to_human", intent, requiresHuman: true, reason };
  }
}
