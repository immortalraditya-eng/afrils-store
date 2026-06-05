import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const notification = await req.json();

    const {
      order_id,
      transaction_status,
      fraud_status,
    } = notification;

    if (!order_id) {
      return NextResponse.json({ error: "Missing order_id" }, { status: 400 });
    }

    let newStatus = "pending";

    if (transaction_status === "capture" || transaction_status === "settlement") {
      if (fraud_status === "challenge") {
        newStatus = "pending";
      } else {
        newStatus = "paid";
      }
    } else if (transaction_status === "cancel" || transaction_status === "deny" || transaction_status === "expire") {
      newStatus = "cancelled";
    }

    if (newStatus === "paid") {
      // Update order to paid/shipped. Usually "paid", but since our UI shows "shipped" or "completed", let's map it to "shipped" to mean processing delivery.
      await prisma.order.update({
        where: { id: order_id },
        data: { status: "shipped" }
      });
    } else if (newStatus === "cancelled") {
      await prisma.order.update({
        where: { id: order_id },
        data: { status: "cancelled" }
      });
    }

    return NextResponse.json({ success: true, message: "OK" });
  } catch (error) {
    console.error("Midtrans Webhook Error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
