/**
 * AutoApply AI — Profile Routes
 * CRUD operations for user profiles
 */

import { Router, Response } from "express";
import { authMiddleware, AuthRequest } from "../middleware/auth";

export const profileRouter = Router();

// In-memory profile store (use Supabase in production)
const profiles = new Map<string, Record<string, unknown>>();

// ─── Get Profile ───
profileRouter.get("/", authMiddleware, (req: AuthRequest, res: Response) => {
  const userId = req.userId!;
  const profile = profiles.get(userId) || {};
  return res.json({ success: true, profile });
});

// ─── Update Profile ───
profileRouter.put("/", authMiddleware, (req: AuthRequest, res: Response) => {
  const userId = req.userId!;
  const existing = profiles.get(userId) || {};
  const updated = { ...existing, ...req.body, updated_at: new Date().toISOString() };

  // Calculate completion percentage
  const requiredFields = [
    "full_name", "dob", "gender", "category", "father_name",
    "phone", "email", "state", "district", "pincode",
    "institution_name", "annual_income",
  ];
  const filled = requiredFields.filter((f) => updated[f]).length;
  updated.completion_percent = Math.round((filled / requiredFields.length) * 100);

  profiles.set(userId, updated);
  return res.json({ success: true, profile: updated });
});

// ─── Get Profile for Agent ───
profileRouter.get("/for-agent", authMiddleware, (req: AuthRequest, res: Response) => {
  const userId = req.userId!;
  const profile = profiles.get(userId) || {};

  // Return flat profile optimized for agent form filling
  return res.json({
    success: true,
    profile: {
      // Remove sensitive partial data, keep full values
      ...profile,
      // Never send full Aadhaar or account numbers
      aadhaar_number: undefined,
      bank_account: undefined,
    },
  });
});
