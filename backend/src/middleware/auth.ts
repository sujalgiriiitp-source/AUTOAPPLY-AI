/**
 * AutoApply AI — JWT Auth Middleware
 */

import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "autoapply-dev-secret-change-in-prod";

export interface AuthRequest extends Request {
  userId?: string;
  phone?: string;
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; phone: string };
    req.userId = decoded.userId;
    req.phone = decoded.phone;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

export function generateToken(userId: string, phone: string): string {
  return jwt.sign({ userId, phone }, JWT_SECRET, { expiresIn: "30d" });
}
