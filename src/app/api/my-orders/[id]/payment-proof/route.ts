import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user || !(session.user as any).id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { paymentProofUrl } = body;

    if (!paymentProofUrl) {
      return NextResponse.json({ error: "Payment proof URL is required" }, { status: 400 });
    }

    // Verify order belongs to user
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order || order.userId !== (session.user as any).id) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { paymentProof: paymentProofUrl }
    });

    return NextResponse.json(updatedOrder);
  } catch (error: any) {
    console.error("Failed to update payment proof:", error);
    return NextResponse.json({ error: "Failed to update payment proof: " + (error.message || String(error)) }, { status: 500 });
  }
}
