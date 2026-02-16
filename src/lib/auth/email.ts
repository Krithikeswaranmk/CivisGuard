import { createTransport } from "nodemailer";
import crypto from "crypto";

const transporter = createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || "587"),
    secure: process.env.SMTP_PORT === "465",
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
    },
});

export async function sendVerificationEmail(email: string, token: string): Promise<{ success: boolean; error?: string }> {
    const verificationUrl = `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/auth/verify-email?token=${token}`;

    const mailOptions = {
        from: process.env.EMAIL_FROM || "CivisGuard <security@civisguard.com>",
        to: email,
        subject: "Verify Your CivisGuard Account",
        html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #0a0b0f; margin: 0; padding: 40px 20px;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #181a20; border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 24px; overflow: hidden;">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #38bdf8 0%, #0ea5e9 100%); padding: 40px 30px; text-align: center;">
            <h1 style="color: #ffffff; font-size: 28px; font-weight: bold; margin: 0;">Verify Your Account</h1>
        </div>
        
        <!-- Body -->
        <div style="padding: 40px 30px; color: #a1a1aa;">
            <p style="font-size: 16px; line-height: 1.6; margin: 0 0 20px;">Hi there,</p>
            
            <p style="font-size: 16px; line-height: 1.6; margin: 0 0 30px;">
                Thank you for creating a CivisGuard account. To complete your registration and start analyzing your digital footprint, please verify your email address.
            </p>
            
            <!-- CTA Button -->
            <div style="text-align: center; margin: 40px 0;">
                <a href="${verificationUrl}" style="display: inline-block; background-color: #38bdf8; color: #ffffff; padding: 16px 40px; border-radius: 12px; text-decoration: none; font-weight: bold; font-size: 16px;">
                    Verify Email Address
                </a>
            </div>
            
            <p style="font-size: 14px; line-height: 1.6; margin: 30px 0 20px; color: #71717a;">
                Or copy and paste this link into your browser:
            </p>
            <p style="font-size: 12px; word-break: break-all; background-color: rgba(255, 255, 255, 0.03); padding: 12px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.05);">
                ${verificationUrl}
            </p>
            
            <hr style="border: none; border-top: 1px solid rgba(255, 255, 255, 0.05); margin: 30px 0;">
            
            <p style="font-size: 12px; color: #52525b; line-height: 1.5; margin: 0;">
                This verification link will expire in 24 hours. If you didn't create a CivisGuard account, you can safely ignore this email.
            </p>
        </div>
        
        <!-- Footer -->
        <div style="background-color: rgba(255, 255, 255, 0.02); padding: 20px 30px; text-align: center; border-top: 1px solid rgba(255, 255, 255, 0.05);">
            <p style="font-size: 12px; color: #52525b; margin: 0;">
                © ${new Date().getFullYear()} CivisGuard. Privacy-First Intelligence Platform.
            </p>
        </div>
    </div>
</body>
</html>
        `,
        text: `
Hi there,

Thank you for creating a CivisGuard account. To complete your registration, please verify your email address by clicking the link below:

${verificationUrl}

This link will expire in 24 hours.

If you didn't create a CivisGuard account, you can safely ignore this email.

© ${new Date().getFullYear()} CivisGuard
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`[Email] Verification email sent to: ${email}`);
        return { success: true };
    } catch (error: any) {
        console.error("[Email] Failed to send verification email:", error);

        return { success: false, error: error.message || "Failed to send email" };
    }
}

export function generateVerificationToken(): string {
    return crypto.randomBytes(32).toString("hex");
}

export async function sendPasswordResetEmail(email: string, token: string): Promise<{ success: boolean; error?: string }> {
    const resetUrl = `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/auth/reset-password?token=${token}`;

    const mailOptions = {
        from: process.env.EMAIL_FROM || "CivisGuard <security@civisguard.com>",
        to: email,
        subject: "Reset Your CivisGuard Password",
        html: `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #0a0b0f; margin: 0; padding: 40px 20px;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #181a20; border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 24px; overflow: hidden;">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 40px 30px; text-align: center;">
            <h1 style="color: #ffffff; font-size: 28px; font-weight: bold; margin: 0;">Reset Your Password</h1>
        </div>
        
        <!-- Body -->
        <div style="padding: 40px 30px; color: #a1a1aa;">
            <p style="font-size: 16px; line-height: 1.6; margin: 0 0 20px;">Hi there,</p>
            
            <p style="font-size: 16px; line-height: 1.6; margin: 0 0 30px;">
                We received a request to reset the password for your CivisGuard account. If you didn't make this request, you can safely ignore this email.
            </p>
            
            <!-- CTA Button -->
            <div style="text-align: center; margin: 40px 0;">
                <a href="${resetUrl}" style="display: inline-block; background-color: #ef4444; color: #ffffff; padding: 16px 40px; border-radius: 12px; text-decoration: none; font-weight: bold; font-size: 16px;">
                    Reset Password
                </a>
            </div>
            
            <p style="font-size: 14px; line-height: 1.6; margin: 30px 0 20px; color: #71717a;">
                Or copy and paste this link into your browser:
            </p>
            <p style="font-size: 12px; word-break: break-all; background-color: rgba(255, 255, 255, 0.03); padding: 12px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.05);">
                ${resetUrl}
            </p>
            
            <hr style="border: none; border-top: 1px solid rgba(255, 255, 255, 0.05); margin: 30px 0;">
            
            <p style="font-size: 12px; color: #52525b; line-height: 1.5; margin: 0;">
                This link will expire in 15 minutes.
            </p>
        </div>
        
        <!-- Footer -->
        <div style="background-color: rgba(255, 255, 255, 0.02); padding: 20px 30px; text-align: center; border-top: 1px solid rgba(255, 255, 255, 0.05);">
            <p style="font-size: 12px; color: #52525b; margin: 0;">
                © ${new Date().getFullYear()} CivisGuard. Privacy-First Intelligence Platform.
            </p>
        </div>
    </div>
</body>
</html>
        `,
        text: `
Hi there,

We received a request to reset the password for your CivisGuard account.

Click the link below to reset your password:
${resetUrl}

This link will expire in 15 minutes.

If you didn't request a password reset, you can safely ignore this email.

© ${new Date().getFullYear()} CivisGuard
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`[Email] Password reset email sent to: ${email}`);
        return { success: true };
    } catch (error: any) {
        console.error("[Email] Failed to send password reset email:", error);
        return { success: false, error: error.message || "Failed to send email" };
    }
}
