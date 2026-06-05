import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const body = await req.json();
    const { status, trackingNumber } = body;
    const { id } = await params;

    if (!status) {
      return NextResponse.json({ error: "Status is required" }, { status: 400 });
    }

    const dataToUpdate: any = { status };
    if (trackingNumber !== undefined) {
      dataToUpdate.trackingNumber = trackingNumber;
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: dataToUpdate
    });

    // Create a notification for the admin if status is postponed or cancelled
    if (status === "postponed" || status === "cancelled") {
      const actionText = status === "postponed" ? "ditunda pengirimannya (Pembeli minta antar besok)" : "DIBATALKAN oleh pembeli";
      const type = status === "postponed" ? "info" : "alert";
      
      await prisma.notification.create({
        data: {
          title: `Pesanan COD ${status === "postponed" ? "Ditunda" : "Dibatalkan"}`,
          message: `Pesanan #${id.split('-')[0]} ${actionText}.`,
          type: type,
          linkUrl: "/dashboard/orders"
        }
      });
    }

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error("Failed to update order:", error);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
