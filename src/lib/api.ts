import { report } from "./sequence/validate";
import { z } from "zod";
import { createClient } from "./supabase/server";
import { ApiError } from "./llm/free-router";
import { GeneratedBundleSchema, type Bundle } from "./schemas/blueprint";
import { quality } from "./compilers/quality";
export type Context = {
  db: Awaited<ReturnType<typeof createClient>>;
  userId: string;
  req: Request;
};
export const id = z.string().uuid();
export function query(req: Request) {
  return id.parse(new URL(req.url).searchParams.get("projectId"));
}
export async function body<T extends z.ZodType>(
  req: Request,
  schema: T,
): Promise<z.output<T>> {
  if (
    req.headers.get("content-type")?.split(";")[0].trim() !== "application/json"
  )
    throw new ApiError(415, "JSON_REQUIRED");
  const stream = req.body?.getReader();
  if (!stream) throw new ApiError(400, "MISSING_BODY");
  const decoder = new TextDecoder();
  let raw = "",
    size = 0;
  while (true) {
    const { done, value } = await stream.read();
    if (done) break;
    size += value.length;
    if (size > 180000) {
      await stream.cancel();
      throw new ApiError(413, "BODY_TOO_LARGE");
    }
    raw += decoder.decode(value, { stream: true });
  }
  try {
    return schema.parse(JSON.parse(raw + decoder.decode()));
  } catch (e) {
    if (e instanceof SyntaxError) throw new ApiError(400, "INVALID_JSON");
    throw e;
  }
}
export function route(handler: (ctx: Context) => Promise<unknown>) {
  return async (req: Request) => {
    const headers = { "Cache-Control": "private, no-store" };
    try {
      if (req.headers.get("sec-fetch-site") === "cross-site")
        throw new ApiError(403, "CROSS_SITE");
      const db = await createClient();
      const {
        data: { user },
        error,
      } = await db.auth.getUser();
      if (error || !user) throw new ApiError(401, "SIGN_IN_REQUIRED");
      const result = await handler({ req, db, userId: user.id });
      return result instanceof Response
        ? result
        : Response.json(result, { headers });
    } catch (e) {
      if (e instanceof z.ZodError)
        return Response.json(
          {
            error: "INVALID_INPUT",
            fields: e.issues.slice(0, 10).map((i) => i.path.join(".")),
          },
          { status: 422, headers },
        );
      const ex =
        e instanceof ApiError ? e : new ApiError(500, "REQUEST_FAILED");
      return Response.json({ error: ex.code }, { status: ex.status, headers });
    }
  };
}
export function checked<T>(r: { data: T; error: unknown }) {
  if (r.error) throw new ApiError(503, "DATABASE_UNAVAILABLE");
  return r.data;
}
export async function reserve({ db }: Context, op: "intake" | "generate") {
  if (!checked(await db.rpc("reserve_ai", { p_operation: op })))
    throw new ApiError(429, "RATE_LIMITED");
}
export async function read({ db, userId }: Context, projectId: string) {
  const row = checked(
    await db
      .from("generated_bundles")
      .select("blueprint,files,kickoff_prompt,version")
      .eq("project_id", projectId)
      .eq("user_id", userId)
      .maybeSingle(),
  );
  if (!row) return null;
  const parsed = GeneratedBundleSchema.safeParse({
    blueprint: row.blueprint,
    files: row.files,
    kickoffPrompt: row.kickoff_prompt,
  });
  if (!parsed.success) throw new ApiError(409, "INVALID_STORED_BUNDLE");
  return { ...parsed.data, version: Number(row.version) };
}
export function present(projectId: string, b: Bundle, version: number) {
  return {
    ...b,
    projectId,
    version,
    quality:
      "format" in b.blueprint
        ? report(b.blueprint, b.files)
        : quality(b.blueprint, b.files),
  };
}
export async function save(
  { db }: Context,
  projectId: string,
  b: Bundle,
  expected: number,
) {
  const version = checked(
    await db.rpc("save_context_bundle", {
      p_project: projectId,
      p_expected: expected,
      p_blueprint: b.blueprint,
      p_files: b.files,
    }),
  );
  if (!version) throw new ApiError(409, "VERSION_CONFLICT");
  return present(projectId, b, version);
}
