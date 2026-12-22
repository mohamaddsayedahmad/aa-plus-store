import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rateLimit";
import { chargeWhish } from "@/lib/whish";
import type { Order } from "@/types";

// Simple server-side idempotency cache (in-memory; Upstash/KV in production)
const processedKeys = new Set<string>();

export async function POST(req: NextRequest) {
  // Rate limit
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown";

  const { allowed, retryAfterMs } = await checkRateLimit(ip);
  if (!allowed) {
    return NextResponse.json(
      { error: "Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(Math.ceil((retryAfterMs ?? 60000) / 1000)) } }
    );
  }

  let body: Order & { idempotencyKey?: string; honeypot?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot check
  if (body.honeypot) {
    // Silently succeed to not tip off bots
    return NextResponse.json({ orderId: body.orderId });
  }

  // Validate required fields
  if (!body.orderId || !body.customer?.name || !body.customer?.phone || !body.delivery?.area) {
    return NextResponse.json({ error: "Missing required order fields." }, { status: 400 });
  }

  // Validate Lebanese phone number
  const phone = body.customer.phone.replace(/\s/g, "");
  const lebanesePhone = /^(\+961|961|0)?[0-9]{8}$/;
  if (!lebanesePhone.test(phone)) {
    return NextResponse.json(
      { error: "Please enter a valid Lebanese phone number (e.g. 03 123 456)." },
      { status: 400 }
    );
  }

  // Server-side idempotency
  const idempKey = body.idempotencyKey ?? body.orderId;
  if (processedKeys.has(idempKey)) {
    return NextResponse.json({ orderId: body.orderId, duplicate: true });
  }

  // Whish payment (if applicable)
  if (body.paymentMethod === "whish" && process.env.WHISH_ENABLED === "true") {
    const result = await chargeWhish({
      amount: body.totalLBP,
      phone: body.customer.phone,
      orderId: body.orderId,
      description: `AA+ Order ${body.orderId}`,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error ?? "Payment failed. Please try again." },
        { status: 402 }
      );
    }
  }

  // Mark as processed before sending to n8n (so duplicate retries don't double-process)
  processedKeys.add(idempKey);
  // Cleanup after 1 hour
  setTimeout(() => processedKeys.delete(idempKey), 60 * 60 * 1000);

  // Fire n8n webhook (non-blocking for UX, but we verify)
  const webhookUrl = process.env.N8N_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const n8nRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(8000),
      });
      if (!n8nRes.ok) {
        console.error(`[Order] n8n webhook returned ${n8nRes.status} for order ${body.orderId}`);
      }
    } catch (err) {
      // Never lose the customer — log but don't fail the order
      console.error(`[Order] n8n webhook failed for order ${body.orderId}:`, err);
    }
  }

  return NextResponse.json({ orderId: body.orderId }, { status: 201 });
}
