import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { db } from "@/lib/db";
import { organization } from "better-auth/plugins";
import { sendEmail } from "./email";

// If your Prisma file is located elsewhere, you can change the path

export const auth = betterAuth({
  database: prismaAdapter(db, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,

    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Reset your ClientFlow password",
        html: `
          <h2>Password Reset</h2>
          <p>You requested a password reset for your ClientFlow account.</p>
          <p>
            <a href="${url}">Reset Password</a>
          </p>
          <p>If you did not request this, ignore this email.</p>
        `,
        text: `Reset your ClientFlow password using this link: ${url}`,
      });
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,

    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Verify your ClientFlow email",
        html: `
          <h2>Welcome to ClientFlow!</h2>
          <p>Please verify your email address to activate your account.</p>
          <p>
            <a href="${url}">Verify Email Address</a>
          </p>
          <p>This link will expire. If you did not create this account, ignore this email.</p>
        `,
        text: `Verify your ClientFlow email using this link: ${url}`,
      });
    },
  },
  plugins: [organization({ requireEmailVerificationOnInvitation: true })],
});
