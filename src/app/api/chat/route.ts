import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;

    // Find active chat session for this user
    let chatSession = await prisma.chatSession.findUnique({
      where: { userId },
      include: {
        messages: {
          orderBy: { createdAt: "asc" }
        }
      }
    });

    if (!chatSession) {
      return NextResponse.json({ messages: [], sessionId: null });
    }

    // Mark admin messages as read
    await prisma.chatMessage.updateMany({
      where: {
        sessionId: chatSession.id,
        sender: "admin",
        isRead: false
      },
      data: { isRead: true }
    });

    return NextResponse.json({
      messages: chatSession.messages,
      sessionId: chatSession.id
    });
  } catch (error) {
    console.error("GET Chat Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const body = await req.json();
    const { content } = body;

    if (!content || typeof content !== 'string') {
      return NextResponse.json({ error: "Invalid content" }, { status: 400 });
    }

    let chatSession = await prisma.chatSession.findUnique({
      where: { userId }
    });

    if (!chatSession) {
      chatSession = await prisma.chatSession.create({
        data: {
          userId,
          status: "active"
        }
      });
    }

    const message = await prisma.chatMessage.create({
      data: {
        sessionId: chatSession.id,
        sender: "user",
        content
      }
    });

    await prisma.chatSession.update({
      where: { id: chatSession.id },
      data: { updatedAt: new Date() }
    });

    return NextResponse.json(message);
  } catch (error) {
    console.error("POST Chat Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
