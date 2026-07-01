/**
 * AutoApply AI — Auth Routes
 * Phone OTP login/register with demo mode
 */

import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { generateToken } from "../middleware/auth";

export const authRouter = Router();

// In-memory OTP store (use Redis in production)
const otpStore = new Map<string, { otp: string; expires: number }>();

// ─── Send OTP ───
authRouter.post("/send-otp", async (req: Request, res: Response) => {
  const { phone } = req.body;

  if (!phone || phone.length !== 10) {
    return res.status(400).json({ error: "Valid 10-digit phone number required" });
  }

  // Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore.set(phone, { otp, expires: Date.now() + 5 * 60 * 1000 }); // 5 min

  // In production: send via MSG91
  // For demo: log OTP to console
  console.log(`📲 OTP for +91${phone}: ${otp}`);

  return res.json({
    success: true,
    message: "OTP sent successfully",
    // Remove in production:
    demo_otp: otp,
  });
});

// ─── Verify OTP ───
authRouter.post("/verify-otp", async (req: Request, res: Response) => {
  const { phone, otp } = req.body;

  if (!phone || !otp) {
    return res.status(400).json({ error: "Phone and OTP required" });
  }

  const stored = otpStore.get(phone);

  // Demo mode: accept any 6-digit OTP
  const isValid = stored
    ? (stored.otp === otp && stored.expires > Date.now())
    : otp.length === 6;

  if (!isValid) {
    return res.status(400).json({ error: "Invalid or expired OTP" });
  }

  // Clear OTP
  otpStore.delete(phone);

  // Create or find user (in production: use Supabase)
  const userId = uuidv4();
  const token = generateToken(userId, phone);

  return res.json({
    success: true,
    token,
    user: {
      id: userId,
      phone,
      isNew: true,
    },
  });
});

// ─── Token Refresh ───
authRouter.post("/refresh", async (req: Request, res: Response) => {
  // In production: verify refresh token and issue new access token
  return res.json({ success: true, message: "Token refresh not implemented in demo" });
});
