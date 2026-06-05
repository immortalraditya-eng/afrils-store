import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const dynamic = "force-dynamic";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    
    // Delete related records first to prevent foreign key constraint errors
    await prisma.orderItem.deleteMany({
      where: { productId: id }
    });
    
    await prisma.review.deleteMany({
      where: { productId: id }
    });

    await prisma.product.delete({
      where: { id }
    });
    return NextResponse.json({ message: "Product deleted successfully" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { name, description, price, promoPrice, cashbackAmount, stock, categoryId, imageUrl, isArchived } = body;

    const product = await prisma.product.update({
      where: { id },
      data: {
        name,
        description: description || "",
        price: parseFloat(price),
        promoPrice: promoPrice ? parseFloat(promoPrice) : null,
        cashbackAmount: cashbackAmount ? parseFloat(cashbackAmount) : null,
        stock: parseInt(stock),
        categoryId,
        imageUrl,
        isArchived: isArchived === true || isArchived === 'true',
      }
    });

    return NextResponse.json(product);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        sizes: true
      }
    });
    
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error("GET Product Error:", error);
    return NextResponse.json({ error: "Failed to fetch product", details: String(error) }, { status: 500 });
  }
}
