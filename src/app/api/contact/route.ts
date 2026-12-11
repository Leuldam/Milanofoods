import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendTelegramNotificationToAdmins } from "@/lib/telegram-notifications";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const INQUIRY_TYPES = [
  "Product information",
  "Order assistance",
  "Business partnership",
  "Distribution inquiry",
  "Other",
];
const MEETING_TYPES = [
  "Product tasting",
  "Wholesale meeting",
  "Partnership meeting",
  "Factory visit",
];

function text(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function getTodayInEthiopia(): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Addis_Ababa" }).format(new Date());
}

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).origin !== request.nextUrl.origin) {
      return NextResponse.json({ error: "Invalid form submission." }, { status: 403 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Enter your inquiry details and try again." }, { status: 400 });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Enter your inquiry details and try again." }, { status: 400 });
    }

    const input = body as Record<string, unknown>;
    if (text(input.companyWebsite, 200)) {
      return NextResponse.json({ error: "Invalid form submission." }, { status: 400 });
    }

    const name = text(input.name, 120);
    const phone = text(input.phone, 60);
    const phoneDigits = phone.replace(/\D/g, "");
    const email = text(input.email, 180);
    const inquiryType = text(input.inquiryType, 80);
    const message = text(input.message, 2000);

    if (name.length < 2) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    }
    if (phoneDigits.length < 7 || phoneDigits.length > 20) {
      return NextResponse.json({ error: "Enter a phone number with 7 to 20 digits." }, { status: 400 });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address or leave it blank." }, { status: 400 });
    }

    if ("meetingType" in input) {
      const meetingType = text(input.meetingType, 80);
      const date = text(input.date, 10);

      if (!MEETING_TYPES.includes(meetingType)) {
        return NextResponse.json({ error: "Choose a meeting type." }, { status: 400 });
      }
      if (!isValidDate(date) || date < getTodayInEthiopia()) {
        return NextResponse.json({ error: "Choose a valid meeting date." }, { status: 400 });
      }

      const meetingMessage = text(input.message, 1000);
      const telegramMessage = [
        "NEW MEETING REQUEST — MILANO FOODS",
        "",
        `Name: ${name}`,
        `Phone: ${phone}`,
        email ? `Email: ${email}` : "",
        `Meeting: ${meetingType}`,
        `Preferred date: ${date}`,
        meetingMessage ? `\nMessage:\n${meetingMessage}` : "",
      ].filter(Boolean).join("\n");

      const inquiry = await prisma.contactInquiry.create({
        data: {
          name,
          phone,
          email: email || null,
          inquiryType: "Meeting request",
          meetingType,
          preferredDate: date,
          message: meetingMessage,
        },
        select: { id: true },
      });
      const sent = await sendTelegramNotificationToAdmins(telegramMessage);
      if (!sent) {
        console.error("Meeting request saved but its Telegram notification failed:", inquiry.id);
      }

      return NextResponse.json({
        message: "Your meeting request was received. Our team will contact you to confirm.",
      });
    }

    if (!INQUIRY_TYPES.includes(inquiryType)) {
      return NextResponse.json({ error: "Choose an inquiry type." }, { status: 400 });
    }
    if (message.length < 5) {
      return NextResponse.json({ error: "Please enter a message of at least 5 characters." }, { status: 400 });
    }

    const telegramMessage = [
      "📨 <b>NEW WEBSITE INQUIRY — MILANO FOODS</b>",
      "",
      `<b>Name:</b> ${escapeHtml(name)}`,
      `<b>Phone:</b> ${escapeHtml(phone)}`,
      email ? `<b>Email:</b> ${escapeHtml(email)}` : "",
      `<b>Inquiry:</b> ${escapeHtml(inquiryType)}`,
      "",
      "<b>Message:</b>",
      escapeHtml(message),
    ].filter(Boolean).join("\n");

    const inquiry = await prisma.contactInquiry.create({
      data: {
        name,
        phone,
        email: email || null,
        inquiryType,
        message,
      },
      select: { id: true },
    });
    const sent = await sendTelegramNotificationToAdmins(telegramMessage);
    if (!sent) {
      console.error("Contact inquiry saved but its Telegram notification failed:", inquiry.id);
    }

    return NextResponse.json({ message: "Your inquiry was received by the Milano team." });
  } catch (error) {
    console.error("Contact inquiry submission failed:", error);
    return NextResponse.json(
      { error: "Unable to send your inquiry. Please try again or contact us by phone or WhatsApp." },
      { status: 500 },
    );
  }
}
