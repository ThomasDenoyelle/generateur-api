import type { Context, Next } from "hono";
import { verifyToken } from "../services/auth.js";

export const authMiddleware = async (c: Context, next: Next) => {
  try {
    const header = c.req.header("Authorization");
    const token = header?.split(" ")[1];

    if (!token){
        return c.json({ error: "Unauthorized" }, 401);
    }

    const verifyUser = await verifyToken(token);
    
    c.set("userId", verifyUser.id)

    await next();
  } catch (e) {
    return c.json({ error: "Unauthorized" }, 401);
  }
}