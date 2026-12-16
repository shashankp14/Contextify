export const ideas = [
  "A focus timer for students with study streaks and breaks.",
  "A shared recipe book with a weekly meal planner.",
  "A simple expense tracker with monthly budgets.",
];
export const questions = [
  {
    title: "Who will use the app?",
    options: ["Just me", "Students", "Small teams", "General public"],
    fallback: "General public",
  },
  {
    title: "Where should it run?",
    options: ["Web", "Mobile", "Web and mobile"],
    fallback: "Web",
  },
  {
    title: "Where should data live?",
    options: ["On this device", "Cloud sync", "No saved data"],
    fallback: "On this device",
  },
  {
    title: "What should it feel like?",
    options: [
      "Clean and minimal",
      "Bold and playful",
      "Calm and focused",
      "Dense and practical",
    ],
    fallback: "Clean and minimal",
  },
];
export function resolveAnswers(answers: string[]) {
  return questions.map((q, i) =>
    q.options.includes(answers[i]) ? answers[i] : q.fallback,
  );
}
export type Plan = { features: string; stack: string; assumptions: string };
export function draftPlan(idea: string, answers: string[]): Plan {
  const [audience, platform, storage] = resolveAnswers(answers);
  const mobile = platform !== "Web";
  const features = /timer|pomodoro/i.test(idea)
    ? [
        "Start, pause and reset a focus session",
        "Switch between focus and break periods",
        "Show a count of completed sessions",
      ]
    : /recipe|meal/i.test(idea)
      ? [
          "Browse recipes by ingredient",
          "View portions and cooking steps",
          "Arrange meals on a weekly calendar",
        ]
      : /expense|budget/i.test(idea)
        ? [
            "Record an amount and category",
            "Set a monthly spending limit",
            "Compare spending against the budget",
          ]
        : /habit|routine/i.test(idea)
          ? [
              "Create a habit with a target frequency",
              "Mark today’s habits complete",
              "Review progress by week",
            ]
          : /task|todo|to-do/i.test(idea)
            ? [
                "Create and edit tasks",
                "Set due dates and priorities",
                "Filter by completion status",
              ]
            : [
                "Guide the user through the main action described in the brief",
                "Show a useful result and a way to revise it",
                "Handle empty inputs and recover from errors",
              ];
  const stack = [
    mobile
      ? "Expo, React Native and TypeScript" +
        (platform === "Web and mobile" ? " with React Native Web" : "")
      : "Next.js App Router, TypeScript and Tailwind CSS",
    storage === "Cloud sync"
      ? "Supabase Auth and Postgres"
      : storage === "No saved data"
        ? "In-memory state only"
        : mobile
          ? "AsyncStorage"
          : "IndexedDB",
  ];
  return {
    features: features.join("\n"),
    stack: stack.join("\n"),
    assumptions: [
      audience === "Just me"
        ? "One personal workspace is enough."
        : "Design the first release for " + audience.toLowerCase() + ".",
      storage === "Cloud sync"
        ? "Require sign-in to sync across devices."
        : storage === "No saved data"
          ? "Starting a new session clears all data."
          : "Keep data on one device without requiring an account.",
      "Defer payments and advanced settings.",
    ].join("\n"),
  };
}
