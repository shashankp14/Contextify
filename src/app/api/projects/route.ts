import { route, body, checked, id } from "@/lib/api";
import { ApiError } from "@/lib/llm/free-router";
import { ConfirmedProjectSpecSchema } from "@/lib/schemas/intake";
export const POST = route(async ({ db, userId, req }) => {
  const s = await body(req, ConfirmedProjectSpecSchema);
  const project = checked(
    await db
      .from("projects")
      .insert({
        user_id: userId,
        app_name: s.appName,
        raw_idea: s.rawIdea,
        summary: s.summary,
        mvp_features: s.mvpFeatures,
        non_goals: s.nonGoals,
        intake_questions: s.questions,
        selected_answers: s.selectedAnswers,
        status: "spec_confirmed",
      })
      .select("id,status")
      .single(),
  );
  return { projectId: project!.id, status: project!.status };
});
export const GET = route(async ({ db, userId, req }) => {
  const key = new URL(req.url).searchParams.get("projectId");
  if (key !== null) {
    const row = checked(
      await db
        .from("projects")
        .select("*")
        .eq("id", id.parse(key))
        .eq("user_id", userId)
        .maybeSingle(),
    );
    if (!row) throw new ApiError(404, "NOT_FOUND");
    return row;
  }
  return checked(
    await db
      .from("projects")
      .select("id,app_name,summary,status,updated_at")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .limit(100),
  );
});
