import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { sendOrderEmail } from "@/lib/mailer";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const body = await req.json();
    const { items, customerName, customerEmail, customerPhone, address, shippingMethod, paymentMethod } = body;

    if (!items || items.length === 0 || !customerEmail) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    let finalUserId: string;

    if (session && session.user && (session.user as any).id) {
      finalUserId = (session.user as any).id;
      await prisma.user.update({
        where: { id: finalUserId },
        data: { address: address }
      });
    } else {
      const user = await prisma.user.upsert({
        where: { email: customerEmail },
        update: {
          name: customerName,
          address: address,
        },
        create: {
          email: customerEmail,
          name: customerName,
          address: address,
          password: "", 
          role: "customer"
        }
      });
      finalUserId = user.id;
    }

    let realTotalAmount = 0;
    let totalCashbackEarned = 0;

    // Use Prisma Transaction to ensure atomic stock deduction and order creation
    const order = await prisma.$transaction(async (tx) => {
      const verifiedItems = [];

      for (const item of items) {
        // Find the actual product
        const product = await tx.product.findUnique({
          where: { id: item.productId }
        });

        if (!product) {
          throw new Error(`Produk tidak ditemukan.`);
        }

        const isBundleSize = item.size && item.size.includes("Ayah");

        // If size is provided and it's not a bundle, verify size stock
        if (item.size && !isBundleSize) {
          const productSize = await tx.productSize.findUnique({
            where: {
              productId_size: {
                productId: item.productId,
                size: item.size
              }
            }
          });
          if (!productSize || productSize.stock < item.quantity) {
            throw new Error(`Stok produk "${product.name}" ukuran ${item.size} tidak mencukupi (Tersisa: ${productSize?.stock || 0}).`);
          }
        } else {
          // For bundles or no-size items, verify main product stock
          if (product.stock < item.quantity) {
            throw new Error(`Stok produk "${product.name}" tidak mencukupi (Tersisa: ${product.stock}).`);
          }
        }

        // Calculate secure server-side pricing
        const currentPrice = product.promoPrice ? product.promoPrice : product.price;
        realTotalAmount += currentPrice * item.quantity;
        
        if (product.cashbackAmount) {
          totalCashbackEarned += product.cashbackAmount * item.quantity;
        }
        
        verifiedItems.push({
          productId: item.productId,
          quantity: item.quantity,
          price: currentPrice,
          size: item.size || null
        });

        // Deduct stock safely using Atomic Update to prevent Race Conditions
        let updateResult;
        if (item.size && !isBundleSize) {
          updateResult = await tx.productSize.updateMany({
            where: { 
              productId: item.productId,
              size: item.size,
              stock: { gte: item.quantity } 
            },
            data: { stock: { decrement: item.quantity } }
          });
          
          if (updateResult.count === 0) {
            throw new Error(`Gagal memproses pesanan untuk "${product.name}" ukuran ${item.size}. Stok mungkin telah habis.`);
          }
        } else {
          updateResult = await tx.product.updateMany({
            where: { 
              id: item.productId,
              stock: { gte: item.quantity } 
            },
            data: { stock: { decrement: item.quantity } }
          });
          
          if (updateResult.count === 0) {
            throw new Error(`Gagal memproses pesanan untuk "${product.name}". Stok mungkin telah habis.`);
          }
        }
      }

      // Create the order with the SECURE calculated totalAmount
      return await tx.order.create({
        data: {
          userId: finalUserId,
          totalAmount: realTotalAmount,
          status: "pending",
          paymentMethod: paymentMethod || "bca",
          shippingMethod: shippingMethod || "reguler",
          items: {
            create: verifiedItems
          }
        }
      });
    });

    // Award cashback immediately (For Demo Purposes)
    if (totalCashbackEarned > 0) {
      await prisma.user.update({
        where: { id: finalUserId },
        data: { walletBalance: { increment: totalCashbackEarned } }
      });
    }

    // --- INTEGRASI MIDTRANS CORE API ---
    const serverKey = process.env.MIDTRANS_SERVER_KEY || "";
    let paymentCode = null;
    let paymentQrUrl = null;

    if (serverKey && paymentMethod !== "cod") {
      const midtransClient = require("midtrans-client");
      
      const isProd = !serverKey.startsWith("SB-");
      const coreApi = new midtransClient.CoreApi({
        isProduction: isProd,
        serverKey: serverKey,
        clientKey: process.env.MIDTRANS_CLIENT_KEY || ""
      });

      const parameter: any = {
        payment_type: paymentMethod === "qris" ? "qris" : "bank_transfer",
        transaction_details: {
          order_id: order.id,
          gross_amount: realTotalAmount // Use the SECURE amount here
        },
        customer_details: {
          first_name: customerName,
          email: customerEmail,
          phone: customerPhone
        }
      };

      if (paymentMethod === "bca" || paymentMethod === "mandiri") {
        parameter.bank_transfer = { bank: paymentMethod };
      }

      try {
        const chargeRes = await coreApi.charge(parameter);
        
        if (paymentMethod === "qris" && chargeRes.actions) {
          const qrisAction = chargeRes.actions.find((action: any) => action.name === "generate-qr-code");
          if (qrisAction) paymentQrUrl = qrisAction.url;
        } else if (paymentMethod === "mandiri") {
          paymentCode = chargeRes.biller_code ? `${chargeRes.biller_code}${chargeRes.bill_key}` : chargeRes.bill_key;
        } else if (chargeRes.va_numbers && chargeRes.va_numbers.length > 0) {
          paymentCode = chargeRes.va_numbers[0].va_number;
        } else if (chargeRes.permata_va_number) {
          paymentCode = chargeRes.permata_va_number;
        }

        await prisma.order.update({
          where: { id: order.id },
          data: {
            paymentCode: paymentCode,
            paymentQrUrl: paymentQrUrl
          }
        });
      } catch (midtransError: any) {
        console.error("Midtrans charge error:", midtransError);
        
        // Save error string to paymentCode so we can debug it on the frontend
        const errorMsg = midtransError.message || JSON.stringify(midtransError);
        await prisma.order.update({
          where: { id: order.id },
          data: {
            paymentCode: `ERR: ${errorMsg.substring(0, 150)}`
          }
        });
      }
    }

    // --- SEND EMAIL AUTOMATICALLY ---
    await sendOrderEmail(customerEmail, customerName, order.id, items, realTotalAmount, paymentMethod);

    // Create a Notification for the Admin
    await prisma.notification.create({
      data: {
        title: "Pesanan Baru Masuk! 🎉",
        message: `Pembeli ${customerName} (${customerEmail}) baru saja membuat pesanan senilai Rp ${realTotalAmount.toLocaleString("id-ID")}.`,
        type: "order",
        linkUrl: `/dashboard/orders`, // Let's just point to orders list for now
      }
    });

    return NextResponse.json({ success: true, orderId: order.id }, { status: 201 });
  } catch (error: any) {
    console.error("Checkout error:", error);
    // Return specific error message if it comes from our validation
    return NextResponse.json({ error: error.message || "Failed to process checkout" }, { status: 400 });
  }
}
