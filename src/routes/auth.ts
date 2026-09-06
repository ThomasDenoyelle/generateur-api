import { Hono } from "hono";
import { loginUser, registerUser } from "../services/auth.js";

const app = new Hono();

app.post("/api/auth/register", async (c) => {
  try {
    const body = await c.req.json();

    const email: string = body.email;
    const password: string = body.password;

    if (!email || !password) {
      return c.json({ error: "Email and password are required" }, 400);
    }

    const user = await registerUser({ email: email, password: password });

    return c.json(user, 201);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Une erreur est survenue";
    return c.json({ error: message }, 400);
  }
});

app.post("/api/auth/login", async (c) => {
  try {
    const body = await c.req.json();

    const email: string = body.email;
    const password: string = body.password;

    if (!email || !password) {
      return c.json({ error: "Email and password are required" }, 400);
    }

    const user = await loginUser({ email: email, password: password });

    return c.json(user, 200);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Une erreur est survenue";
    return c.json({ error: message }, 401);
  }
});

export default app;
