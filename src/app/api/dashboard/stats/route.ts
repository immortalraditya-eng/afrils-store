import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    // 1. Total Revenue (Completed + Shipped orders only, or all non-pending)
    const orders = await prisma.order.findMany();
    
    let totalRevenue = 0;
    let totalOrders = orders.length;
    let pendingOrders = 0;

    orders.forEach(order => {
      if (order.status === "completed" || order.status === "shipped") {
        totalRevenue += order.totalAmount;
      }
      if (order.status === "pending") {
        pendingOrders += 1;
      }
    });

    // 2. Total Customers
    const totalCustomers = await prisma.user.count({
      where: { role: "customer" }
    });

    // 3. Total Products
    const totalProducts = await prisma.product.count();

    // 4. Recent Orders (Last 5)
    const recentOrders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        user: { select: { name: true, email: true } }
      }
    });

    return NextResponse.json({
      totalRevenue,
      totalOrders,
      pendingOrders,
      totalCustomers,
      totalProducts,
      recentOrders
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
