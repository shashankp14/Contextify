import { readFileSync } from "node:fs";
const catalog = JSON.parse(
  readFileSync(new URL("../src/lib/sequence/catalog.json", import.meta.url)),
);
export const profile = {
  actor: "student",
  job: "plan study sessions",
  shape: "web_app",
  buyer_vs_user: "same",
  criticality: "prototype",
  revenue_model: "none",
  tenancy: "single",
  data_sensitivity: "public",
  has_api: true,
  has_ui: true,
  deployment_quote: "",
};
export function documentFor(req) {
  const n = req.target_file.slice(0, -3),
    { h, sections } = catalog[n];
  const content = sections
    .filter(
      (s) =>
        !(s === "API contracts" && !req.features.has_api) &&
        !(
          ["Tenancy", "Tenant isolation"].includes(s) &&
          req.classification.tenancy !== "multi"
        ),
    )
    .map(
      (s) =>
        "## " +
        s +
        "\n\n" +
        ({
          "Functional requirements":
            "FR-01 | " +
            req.mvpFeatures.join(", ") +
            " | P0 | Given a student When saved Then a session exists | D1 D2 D3 D4 D5",
          "Decision register": "D1 D2 D3 D4 D5",
          "Architectural invariants": "INV-01 Only owners edit their sessions.",
          "Invariants to test": "INV-01 FR-01",
          "API contracts": "GET /sessions",
          "Environment variables": "DATABASE_URL",
        }[s] ?? "Fixture text."),
    )
    .join("\n\n");
  return {
    status: "ok",
    markdown: "# " + h + " — " + req.product_name + "\n\n" + content,
    error: "",
  };
}
