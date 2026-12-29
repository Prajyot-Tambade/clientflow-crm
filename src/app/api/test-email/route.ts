
import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";

export async function GET() {
  try {
    const result = await sendEmail({
      to: "test@example.com",
      subject: "ClientFlow Email Test",
      html: `
        <h1>Email service working!</h1>
        <p>Mailpit successfully received this email.</p>
      `,
      text: "Mailpit successfully received this email.",
    });

    return NextResponse.json({
      success: true,
      message: "Email sent successfully",
      result,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { success: false, message: "Email sending failed" },
      { status: 500 }
    );
  }
}
