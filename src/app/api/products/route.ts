import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const categoryId = searchParams.get("categoryId") || "";
    const isNew = searchParams.get("isNew") === "true";
    const isPublic = searchParams.get("public") === "true";
    
    // Pagination parameters
    const limit = parseInt(searchParams.get("limit") || "50", 10);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const skip = (page - 1) * limit;

    const whereClause: any = {};

    if (isPublic) {
      whereClause.isArchived = false;
    }

    if (search) {
      whereClause.name = { contains: search };
    }

    if (categoryId && categoryId !== "all") {
      whereClause.categoryId = categoryId;
    }

    if (isNew) {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      whereClause.createdAt = { gte: sevenDaysAgo };
    }

    const products = await prisma.product.findMany({
      where: whereClause,
      take: Math.min(limit, 100), // Hard limit to 100 max to prevent abuse
      skip: skip,
      select: {
        id: true,
        name: true,
        price: true,
        promoPrice: true,
        cashbackAmount: true,
        imageUrl: true,
        isArchived: true,
        stock: true,
        createdAt: true,
        category: {
          select: { name: true }
        }
      },
      orderBy: {
        name: 'asc'
      }
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error("Failed to fetch products:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

import { productSchema } from "@/lib/validations";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 401 });
    }

    const body = await req.json();
    
    // Zod validation
    const result = productSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: "Validation failed", details: result.error.errors }, { status: 400 });
    }

    const { name, description, price, promoPrice, cashbackAmount, stock, categoryId, imageUrl, isArchived } = result.data;

    const product = await prisma.product.create({
      data: {
        name,
        description: description || "",
        price: price,
        promoPrice: promoPrice || null,
        cashbackAmount: cashbackAmount || null,
        stock: stock || 0,
        categoryId,
        imageUrl: imageUrl || "",
        isArchived: isArchived || false,
      }
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
