export type Intent = "appointment" | "sales" | "support" | "unknown";

export interface ReceptionRequest {
  message: string;
  confidence: number;
  customerName?: string;
  requestedDate?: string;
  budgetUsd?: number;
  timelineDays?: number;
}

export type ReceptionOutcome =
  | {
      action: "propose_appointment";
      intent: "appointment";
      requestedDate: string | null;
      requiresHuman: false;
      reason: string;
    }
  | {
      action: "capture_sales_lead";
      intent: "sales";
      qualification: "high" | "standard";
      requiresHuman: false;
      reason: string;
    }
  | {
      action: "escalate_to_human";
      intent: Intent;
      requiresHuman: true;
      reason: string;
    };
