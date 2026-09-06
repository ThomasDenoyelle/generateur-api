import type { Context } from "hono";

export interface HonoContext extends Context {
  Variables: {
    userId: number;
  };
}
