import { z } from "zod";
import { route, body, reserve } from "@/lib/api";
import { Router } from "@/lib/llm/free-router";
import { intake } from "@/lib/llm/intake-generator";
import { idea } from "@/lib/schemas/intake";
export const maxDuration = 240;
export const POST = route(async (ctx) => {
  const { rawIdea } = await body(ctx.req, z.strictObject({ rawIdea: idea }));
  const router = new Router(process.env, fetch, ctx.req.signal);
  await reserve(ctx, "intake");
  return intake(router, rawIdea);
});
