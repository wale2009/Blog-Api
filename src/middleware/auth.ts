import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  userId?: string;
}

export function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const header = req.headers["authorization"];
    
    if (!header) {
      return res.status(401).json({ message: "Authorization header missing" });
    }

    const token = header.split(" ")[1];
    
    if (!token) {
      return res.status(401).json({ message: "Token missing" });
    }

    const secret = process.env["JWT_SECRET"];
    
    if (!secret) {
      return res.status(500).json({ message: "JWT_SECRET not configured" });
    }

    const payload = jwt.verify(token, secret) as { userId: string };
    req.userId = payload.userId;
    
    next();
  } catch (error) {
    console.error("Auth error:", error); // ← Helpful for debugging
    return res.status(401).json({ message: "Unauthorized" });
  }
}

export default requireAuth;