import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import crypto from "crypto";
import nodemailer from "nodemailer";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email wajib diisi" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      // Return success anyway to prevent email enumeration attacks
      return NextResponse.json({ success: true, message: "Jika email terdaftar, link reset telah dikirim." });
    }

    if (!user.password) {
      return NextResponse.json({ 
        error: "Akun ini didaftarkan menggunakan Google. Silakan login dengan Google." 
      }, { status: 400 });
    }

    // Generate token
    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 3600000); // 1 hour

    // Save token to DB
    await prisma.passwordResetToken.create({
      data: {
        email,
        token,
        expires,
      }
    });

    const resetLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/reset-password?token=${token}`;

    // ALWAYS console.log the link so the dev can test it without SMTP
    console.log("=========================================");
    console.log(`[FORGOT PASSWORD] Reset link for ${email}:`);
    console.log(resetLink);
    console.log("=========================================");

    // If SMTP is configured, send email
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: false, // true for 465, false for other ports
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: `"Afrils Store" <${process.env.SMTP_USER}>`,
        to: email,
        subject: "Reset Password - Afrils Store",
        html: `
          <div style="font-family: Arial, sans-serif; max-w: 600px; margin: 0 auto;">
            <h2>Halo, ${user.name}!</h2>
            <p>Kami menerima permintaan untuk mereset password akun Afrils Store Anda.</p>
            <p>Silakan klik tombol di bawah ini untuk membuat password baru:</p>
            <a href="${resetLink}" style="display: inline-block; padding: 12px 24px; background-color: #4f46e5; color: white; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 16px 0;">Reset Password</a>
            <p>Jika Anda tidak meminta reset password, abaikan email ini.</p>
            <p>Link ini akan kedaluwarsa dalam 1 jam.</p>
          </div>
        `
      });
    }

    return NextResponse.json({ success: true, message: "Jika email terdaftar, link reset telah dikirim." });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan sistem" }, { status: 500 });
  }
}
