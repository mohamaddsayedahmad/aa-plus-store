/**
 * Whish Money payment integration module.
 * Clean interface; mock mode active when WHISH_ENABLED != "true".
 * Real Whish API calls happen server-side only.
 */

export interface WhishChargeParams {
  amount: number; // in LBP
  phone: string;
  orderId: string;
  description: string;
}

export interface WhishChargeResult {
  success: boolean;
  transactionId?: string;
  error?: string;
}

export async function chargeWhish(params: WhishChargeParams): Promise<WhishChargeResult> {
  const enabled = process.env.WHISH_ENABLED === "true";
  const channel = process.env.WHISH_CHANNEL;
  const secret = process.env.WHISH_SECRET;

  if (!enabled || !channel || !secret) {
    // Mock mode — development / COD-only mode
    console.warn("[Whish] Running in mock mode — no real charge made.");
    return { success: true, transactionId: `mock-${Date.now()}` };
  }

  try {
    // Real Whish Pay API call
    const res = await fetch("https://api.whish.money/charge", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Whish-Channel": channel,
        "X-Whish-Secret": secret,
      },
      body: JSON.stringify({
        amount: params.amount,
        phone: params.phone,
        reference: params.orderId,
        description: params.description,
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      return { success: false, error: data.message ?? "Payment failed. Please try again." };
    }

    return { success: true, transactionId: data.transactionId };
  } catch (err) {
    console.error("[Whish] Charge error:", err);
    return { success: false, error: "Payment service unavailable. Please try Cash on Delivery." };
  }
}
