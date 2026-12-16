import { z } from "zod";
import { tools } from "@/lib/context-pack/files";
import { route, query, read } from "@/lib/api";
import { makeZip } from "@/lib/compilers/zip-bundler";
import { ApiError } from "@/lib/llm/free-router";
export const GET = route(async (ctx) => {
  const b = await read(ctx, query(ctx.req));
  if (!b) throw new ApiError(404, "NOT_FOUND");
  const { version, ...bundle } = b;
  const params = new URL(ctx.req.url).searchParams;
  const tool = params.has("tool")
    ? z.enum([...tools, "All tools"]).parse(params.get("tool"))
    : undefined;
  if (params.has("version") && params.get("version") !== String(version))
    throw new ApiError(409, "VERSION_CONFLICT");
  return new Response(await makeZip(bundle, tool), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition":
        'attachment; filename="' + b.blueprint.slug + '-context.zip"',
      "Cache-Control": "private, no-store",
      "X-Bundle-Version": String(version),
    },
  });
});
