import { z } from "zod";
import {
  route,
  checked,
  body,
  query,
  read,
  save,
  present,
  reserve,
  id,
} from "@/lib/api";
import { fromRow } from "@/lib/schemas/intake";
import {
  content,
  filePath,
  GeneratedBundleSchema,
} from "@/lib/schemas/blueprint";
import { ApiError, Router } from "@/lib/llm/free-router";
import { generate } from "@/lib/llm/generate";
export const maxDuration = 600;
const version = z.number().int().positive();
export const GET = route(async (ctx) => {
  const key = query(ctx.req);
  const row = await read(ctx, key);
  if (!row) throw new ApiError(404, "NOT_FOUND");
  return present(key, row, row.version);
});
export const POST = route(async (ctx) => {
  const { projectId, regenerate, expectedVersion } = await body(
    ctx.req,
    z.strictObject({
      projectId: id,
      regenerate: z.boolean().default(false),
      expectedVersion: version.optional(),
    }),
  );
  const project = checked(
    await ctx.db
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .eq("user_id", ctx.userId)
      .maybeSingle(),
  );
  if (!project) throw new ApiError(404, "NOT_FOUND");
  if (project.status === "draft") throw new ApiError(409, "CONFIRM_SPEC_FIRST");
  const existing = await read(ctx, projectId);
  if (existing && !regenerate)
    return present(projectId, existing, existing.version);
  if (regenerate && (!existing || expectedVersion !== existing.version))
    throw new ApiError(409, "VERSION_CONFLICT");
  const spec = fromRow(project);
  const router = new Router(process.env, fetch, ctx.req.signal);
  await reserve(ctx, "generate");
  const bundle = await generate(router, spec);
  return {
    ...(await save(ctx, projectId, bundle, existing?.version ?? 0)),
    attempts: router.attempts,
  };
});
export const PATCH = route(async (ctx) => {
  const input = await body(
    ctx.req,
    z.strictObject({
      projectId: id,
      expectedVersion: version,
      path: filePath,
      content,
    }),
  );
  const b = await read(ctx, input.projectId);
  if (!b) throw new ApiError(404, "NOT_FOUND");
  if (input.expectedVersion !== b.version)
    throw new ApiError(409, "VERSION_CONFLICT");
  if (!Object.hasOwn(b.files, input.path))
    throw new ApiError(400, "UNKNOWN_FILE");
  if (
    input.path === "AGENTS.md" &&
    input.content.split(/\r\n?|\n/).length >= 120
  )
    throw new ApiError(422, "AGENTS_LINE_LIMIT");
  const files = { ...b.files, [input.path]: input.content };
  const updated = GeneratedBundleSchema.parse({
    blueprint: b.blueprint,
    files,
    kickoffPrompt: files["KICKOFF_PROMPT.txt"],
  });
  return save(ctx, input.projectId, updated, b.version);
});
