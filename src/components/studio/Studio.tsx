"use client";
import { useEffect, useState, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Enter } from "../ui/Enter";
import { Stepper, Button, Card, ErrorText, Badge } from "../ui";
import { Icon } from "../graphics/Icon";
import {
  ArrowLeft,
  ArrowRight,
  FileArchive,
  FileText,
  Leaf,
  Wallet,
  ListChecks,
} from "lucide-react";
import { useProtectedSession } from "../auth/useProtectedSession";
import {
  historyKey,
  parseHistory,
  persistProject,
  type Project,
} from "@/lib/mocks/history";
import Link from "next/link";
import { toolNames, type ExportTool } from "@/lib/context-pack/export";
import type { Step1IntakeResponse } from "@/lib/schemas/intake";
import {
  shape,
  confirmProject,
  loadBundle,
  confirmSpec,
  review,
  validationMessage,
  describe,
  StudioError,
  type SavedBundle,
} from "@/lib/context-pack/studio-api";
import type { Plan } from "@/lib/mocks/planner";
import { PackViewer } from "./PackViewer";

export function Studio() {
  const session = useProtectedSession();
  const params = useSearchParams();
  const router = useRouter();
  const id = params.get("project") || params.get("draft");
  useEffect(() => {
    if (session && !id) router.replace("/studio/?draft=" + crypto.randomUUID());
  }, [session, id, router]);
  return (
    <main id="main" className="workspace studio-work">
      {session && id ? (
        <ProjectLoader
          key={session + ":" + id}
          email={session}
          id={id}
          required={params.has("project")}
        />
      ) : (
        <p className="pending-scene" role="status">
          Opening Studio…
        </p>
      )}
    </main>
  );
}

function ProjectLoader({
  email,
  id,
  required,
}: {
  email: string;
  id: string;
  required: boolean;
}) {
  const [initial] = useState(() => {
    try {
      return parseHistory(localStorage.getItem(historyKey(email))).find(
        (p) => p.id === id,
      );
    } catch {
      return null;
    }
  });
  if (required && !initial)
    return (
      <Card className="p-8 wrap mt-24">
        <h1 className="text-3xl">Project unavailable</h1>
        <p className="my-4">
          Check that you’re using the same browser and account.
        </p>
        <Link className="textlink" href="/dashboard/?view=history">
          Return to history
        </Link>
      </Card>
    );
  return <Wizard email={email} id={id} initial={initial ?? undefined} />;
}

const fields = ["features", "stack", "assumptions"] as const;
const captions = {
  features: "Features",
  stack: "Stack",
  assumptions: "Non-goals",
};
const questionHeadings = {
  coding_agent: (
    <>
      Choose your <em>tool.</em>
    </>
  ),
  tech_stack: (
    <>
      Pick a <em>stack.</em>
    </>
  ),
  auth_and_roles: (
    <>
      Plan for <em>access.</em>
    </>
  ),
  database_and_payments: (
    <>
      Plan for <em>data.</em>
    </>
  ),
  visual_vibe: (
    <>
      Set the <em>tone.</em>
    </>
  ),
};
const titles = [
  <>
    What are you <em>building?</em>
  </>,
  null,
  <>
    Refine your <em>plan.</em>
  </>,
  <>
    Your pack is <em>ready.</em>
  </>,
];
const examples = [
  { icon: Leaf, text: "A habit tracker for a daily garden routine." },
  { icon: ListChecks, text: "A task board for a small design studio." },
  { icon: Wallet, text: "An expense tracker for a weekend trip." },
];

function Packing({ label }: { label: string }) {
  return (
    <div className="packing" role="status">
      <div className="zip-motion" aria-hidden="true">
        {["PRD", "Design", "Tasks"].map((label) => (
          <span key={label}>
            <FileText size={26} />
            {label}
          </span>
        ))}
        <FileArchive size={50} strokeWidth={1.35} />
      </div>
      <p>{label}</p>
    </div>
  );
}
function Wizard({
  email,
  id,
  initial,
}: {
  email: string;
  id: string;
  initial?: Project;
}) {
  const legacy = initial?.step === 3 && !initial.intake && !initial.serverId;
  const restoring = initial?.step === 3 && !!initial.serverId;
  const [step, setStep] = useState(
    legacy ? 3 : initial?.intake ? initial.step : 0,
  );
  const [question, ask] = useState(initial?.intake ? initial.question : 0);
  const [idea, write] = useState(initial?.idea ?? "");
  const [intake, setIntake] = useState<Step1IntakeResponse | undefined>(
    initial?.intake,
  );
  const [answers, answer] = useState<string[]>(initial?.answers ?? []);
  const [edits, edit] = useState<Partial<Plan>>(initial?.edits ?? {});
  const [tool, choose] = useState<ExportTool>(initial?.tool ?? "Claude Code");
  const [serverId, linkProject] = useState(initial?.serverId);
  const [bundle, setBundle] = useState<SavedBundle>();
  const [error, fail] = useState("");
  const [pending, setPending] = useState(
    restoring ? "Opening your saved files…" : "",
  );
  const building = !!pending;
  const activeRequest = useRef<AbortController | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    if (restoring && initial?.serverId) {
      activeRequest.current = controller;
      loadBundle(initial.serverId, false, controller.signal)
        .then((data) => {
          if (!controller.signal.aborted) setBundle(data);
        })
        .catch((e) => {
          if (controller.signal.aborted) return;
          if (e instanceof StudioError && e.code === "NOT_FOUND")
            linkProject(undefined);
          fail(describe(e));
          setStep(2);
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            activeRequest.current = null;
            setPending("");
          }
        });
    }
    return () => {
      controller.abort();
      activeRequest.current?.abort();
      activeRequest.current = null;
    };
  }, [restoring, initial]);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    if (!idea.trim()) return;
    let active = true;
    persistProject(email, {
      id,
      idea,
      step,
      question,
      answers,
      edits,
      tool,
      intake,
      serverId,
    }).then(
      () => {
        if (active) setSaveFailed(false);
      },
      () => {
        if (active) setSaveFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [email, id, step, question, idea, answers, edits, tool, intake, serverId]);
  const heading = useRef<HTMLHeadingElement>(null);
  const questions = intake?.questions ?? [];
  const q = questions[question];
  const plan = intake
    ? {
        ...review(intake, answers),
        ...Object.fromEntries(
          Object.entries(edits).filter(([, v]) => typeof v === "string"),
        ),
      }
    : { features: "", stack: "", assumptions: "" };
  const current = answers[question];
  const invalid = fields.find((k) => !plan[k].trim());
  function changeIdea(value: string) {
    if (value !== idea) {
      setIntake(undefined);
      ask(0);
      answer([]);
      edit({});
      linkProject(undefined);
      setBundle(undefined);
    }
    write(value);
    fail("");
  }
  function pick(value: string) {
    if (current !== value) {
      const updated = [...answers];
      updated[question] = value;
      answer(updated);
      if (q.id === "tech_stack")
        edit((prev) => ({ ...prev, stack: undefined }));
      linkProject(undefined);
    }
    fail("");
  }
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [step, question, building]);
  async function next() {
    if (activeRequest.current) return;
    fail("");
    if (step === 0 && idea.trim().length < 8) {
      fail("Describe your app in at least 8 characters.");
      document.getElementById("idea")?.focus();
      return;
    }
    if (step === 1) {
      if (!current?.trim()) {
        fail("Choose an option or select “You decide”.");
        return;
      }
      if (question < questions.length - 1) ask(question + 1);
      else setStep(2);
      return;
    }
    const controller = new AbortController();
    activeRequest.current = controller;
    try {
      if (step === 0) {
        if (!intake) {
          setPending("Preparing five questions for your idea…");
          const result = await shape(idea.trim(), controller.signal);
          setIntake(result);
          answer(result.questions.map((item) => item.recommendedDefault));
          ask(0);
        }
        setStep(1);
      } else if (step === 2 && intake) {
        if (invalid) {
          fail("Add at least one line to " + captions[invalid] + ".");
          document.getElementById(invalid)?.focus();
          return;
        }
        const spec = confirmSpec(idea, intake, answers, plan);
        const problem = validationMessage(spec);
        if (problem) {
          fail(problem);
          return;
        }
        let key = serverId;
        if (!key) {
          setPending("Saving your confirmed plan…");
          key = await confirmProject(spec, controller.signal);
          linkProject(key);
          choose(
            toolNames[
              spec.selectedAnswers.coding_agent as keyof typeof toolNames
            ],
          );
        }
        setPending("Generating and checking your project files…");
        const generated = await loadBundle(key, true, controller.signal);
        setBundle(generated);
        setStep(3);
      }
    } catch (e) {
      if (!controller.signal.aborted) {
        if (e instanceof StudioError && e.code === "NOT_FOUND")
          linkProject(undefined);
        fail(describe(e));
      }
    } finally {
      if (!controller.signal.aborted) {
        activeRequest.current = null;
        setPending("");
      }
    }
  }
  function back() {
    fail("");
    if (step === 3 && !intake) {
      setStep(0);
      ask(0);
      edit({});
      answer([]);
    } else if (step === 1 && question > 0) ask(question - 1);
    else setStep(step - 1);
  }
  return (
    <>
      <div className="workspace-sky">
        <h1
          key={
            building ? "packing" : step === 1 ? "question-" + question : step
          }
          ref={heading}
          tabIndex={-1}
          className="studio-title"
        >
          {building ? (
            step === 0 ? (
              <>
                Shaping your <em>idea…</em>
              </>
            ) : (
              <>
                Preparing your <em>files…</em>
              </>
            )
          ) : step === 1 ? (
            questionHeadings[q.id]
          ) : (
            titles[step]
          )}
        </h1>
      </div>
      <div className="desk wrap">
        <Stepper step={step} />
        <div className="studio-tools text-sm text-muted">
          {step > 0 && !building ? (
            <button className="textlink flex items-center gap-2" onClick={back}>
              <ArrowLeft size={16} />
              Back
            </button>
          ) : (
            <Link className="textlink" href="/dashboard/?view=history">
              Project history
            </Link>
          )}
          {saveFailed ? (
            <ErrorText>
              Couldn’t save changes in this browser. Download your pack before
              leaving.
            </ErrorText>
          ) : (
            <span className="flex items-center gap-2">
              {idea.trim() ? (
                <>
                  <Icon name="check" size={18} />
                  Saved in this browser
                </>
              ) : (
                "Drafts save automatically"
              )}
            </span>
          )}
        </div>
        {building ? (
          <Packing label={pending} />
        ) : (
          <Enter key={step + "-" + question} className="wizard-step">
            {step === 0 && (
              <div className="idea-grid">
                <Card className="idea-entry">
                  <div className="flex justify-between items-center gap-2 mb-4">
                    <label htmlFor="idea" className="text-lg font-medium">
                      Your app idea
                    </label>
                    <span className="font-mono text-sm text-muted">
                      {idea.length}/2000
                    </span>
                  </div>
                  <textarea
                    className="field min-h-52 text-lg!"
                    id="idea"
                    aria-invalid={!!error}
                    aria-describedby={error ? "idea-error" : "idea-hint"}
                    maxLength={2000}
                    value={idea}
                    onChange={(e) => {
                      changeIdea(e.target.value);
                    }}
                    placeholder="I want to build a website that helps people…"
                  />
                  {error && <ErrorText id="idea-error">{error}</ErrorText>}
                  <p className="mt-4 text-sm" id="idea-hint">
                    Start with the people you want to help and one thing they
                    need to do.
                  </p>
                </Card>
                <div className="examples">
                  <p>Need a starting point?</p>
                  {examples.map(({ text: example, icon: ExampleIcon }) => (
                    <button
                      key={example}
                      className="panel lift text-left"
                      onClick={() => {
                        changeIdea(example);
                        document.getElementById("idea")?.focus();
                      }}
                    >
                      <ExampleIcon size={19} aria-hidden />
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {step === 1 && (
              <Card className="p-6 md:p-10 question-card [overflow-wrap:anywhere]">
                <Badge className="mb-5">
                  Question {question + 1} / {questions.length}
                </Badge>
                <fieldset>
                  <legend className="text-xl md:text-3xl font-medium tracking-tight mb-6">
                    {q.question}
                  </legend>
                  <div className="flex flex-wrap gap-4">
                    {q.options.map((option) => (
                      <button
                        type="button"
                        key={option.value}
                        aria-pressed={current === option.value}
                        className="choice max-w-full [overflow-wrap:anywhere]"
                        onClick={() => pick(option.value)}
                      >
                        {current === option.value && (
                          <Icon name="check" size={18} />
                        )}
                        {option.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="choice max-w-full [overflow-wrap:anywhere]"
                      onClick={() => pick(q.recommendedDefault)}
                    >
                      You decide
                    </button>
                  </div>
                </fieldset>
                <p className="mt-7">
                  Default choice ·{" "}
                  <strong>
                    {
                      q.options.find((o) => o.value === q.recommendedDefault)
                        ?.label
                    }
                  </strong>
                  .
                </p>
                {error && <ErrorText>{error}</ErrorText>}
              </Card>
            )}
            {step === 2 && intake && (
              <>
                <p className="text-lg mb-5 [overflow-wrap:anywhere]">
                  <strong>{intake.appName}</strong> — {intake.summary}
                </p>
                <ul className="flex flex-wrap gap-2 mb-7">
                  {questions.map((item, i) => (
                    <li
                      key={item.id}
                      className="answer-tag max-w-full [overflow-wrap:anywhere]"
                    >
                      {item.id === "tech_stack"
                        ? plan.stack
                        : item.options.find((o) => o.value === answers[i])
                            ?.label}
                    </li>
                  ))}
                </ul>
                <p className="mb-4">
                  Edit the suggested plan, one item per line. Your edits stay in
                  place if you go back.
                </p>
                <div className="grid gap-5 lg:grid-cols-3 review-fields">
                  {fields.map((field) => (
                    <Card className="p-5 min-w-0" key={field}>
                      <div className="mb-4 flex items-center justify-between gap-2">
                        <label
                          htmlFor={field}
                          className="text-xl font-medium tracking-tight"
                        >
                          {captions[field]}
                        </label>
                        {edits[field] !== undefined && (
                          <button
                            type="button"
                            className="textlink text-sm"
                            onClick={() => {
                              const updated = { ...edits };
                              delete updated[field];
                              edit(updated);
                              linkProject(undefined);
                              fail("");
                            }}
                          >
                            Reset
                          </button>
                        )}
                      </div>
                      <textarea
                        className="field"
                        rows={9}
                        id={field}
                        aria-invalid={!!error && invalid === field}
                        aria-describedby={
                          error && invalid === field
                            ? "review-error"
                            : undefined
                        }
                        readOnly={
                          field === "stack" &&
                          !questions.find((item) => item.id === "tech_stack")
                            ?.allowCustomInput
                        }
                        value={plan[field]}
                        onChange={(e) => {
                          edit({ ...edits, [field]: e.target.value });
                          linkProject(undefined);
                          fail("");
                        }}
                      />
                    </Card>
                  ))}
                </div>
                {error && <ErrorText id="review-error">{error}</ErrorText>}
              </>
            )}
            {step === 3 ? (
              <PackViewer
                key={tool}
                bundle={bundle}
                legacy={legacy ? initial : undefined}
                tool={tool}
                choose={choose}
              />
            ) : (
              <div className="studio-next">
                <p className="text-sm">
                  {step === 0
                    ? "AI uses your idea to prepare five questions."
                    : step === 1
                      ? q.whyItMatters
                      : "8–11 context files, tool instructions and a kickoff prompt."}
                </p>
                <Button onClick={next}>
                  {step === 2
                    ? "Build files"
                    : step === 1 && question === questions.length - 1
                      ? "Review plan"
                      : step === 0
                        ? "Shape my idea"
                        : "Next question"}{" "}
                  <ArrowRight size={18} aria-hidden />
                </Button>
              </div>
            )}
          </Enter>
        )}
      </div>
    </>
  );
}
