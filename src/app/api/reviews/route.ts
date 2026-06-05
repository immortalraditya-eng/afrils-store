import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";

export async function POST(req: Request) {
  try {
    const session = await getServerSession();
    if (!session || !session.user || !(session.user as any).id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const body = await req.json();
    const { productId, rating, comment } = body;

    if (!productId || !rating) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // Check if user actually bought this product
    const hasBought = await prisma.orderItem.findFirst({
      where: {
        productId: productId,
        order: {
          userId: userId,
          status: "completed"
        }
      }
    });

    if (!hasBought) {
      return NextResponse.json({ error: "You must buy and complete the order before reviewing." }, { status: 403 });
    }

    // Check if review already exists
    const existingReview = await prisma.review.findFirst({
      where: { userId, productId }
    });

    if (existingReview) {
      return NextResponse.json({ error: "You already reviewed this product." }, { status: 400 });
    }

    const review = await prisma.review.create({
      data: {
        userId,
        productId,
        rating: Number(rating),
        comment
      }
    });

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error("Failed to create review:", error);
    return NextResponse.json({ error: "Failed to create review" }, { status: 500 });
  }
}
