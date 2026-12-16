"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  FileText,
  FolderOpen,
  FileArchive,
  MousePointer2,
  Braces,
  Layers,
  NotebookText,
  PenLine,
  ListChecks,
  LoaderCircle,
} from "lucide-react";
import { Navbar } from "./Navbar";
import { makePack, tools, type Tool } from "@/lib/context-pack/files";
import { download } from "@/lib/context-pack/archive";
import { draftPlan, ideas } from "@/lib/mocks/planner";

export interface FlooLandingScrollProps {
  className?: string;
}
const chapters = [
  {
    tab: "Idea",
    title: "Start with a sentence.",
    body: "Describe the website you want to build and who it’s for. A rough idea is enough.",
    icon: PenLine,
  },
  {
    tab: "Questions",
    title: "Fill in the details.",
    body: "Choose a platform, storage and visual direction. Pick “You decide” whenever you want a default.",
    icon: NotebookText,
  },
  {
    tab: "Review",
    title: "Make the plan yours.",
    body: "Check the proposed features, tech stack and non-goals. Edit any part of the plan in Studio before generating your files.",
    icon: ListChecks,
  },
  {
    tab: "Export",
    title: "Export your files.",
    body: "Download five core files, a kickoff prompt and instructions for your coding tool.",
    icon: FileArchive,
  },
];
const stops = [0.4, 0.55, 0.7, 0.85];
const sampleAnswers = ["Students", "Web", "On this device", "Calm and focused"];
const initialPlan = draftPlan(ideas[0], sampleAnswers);
const featureList = initialPlan.features.split("\n");
const reviewItems = [
  "25 minutes of focus, then a short break",
  "A daily goal of four sessions",
  "Keep the streak on this device",
];
const samplePlan = {
  ...initialPlan,
  features: [...featureList, ...reviewItems].join("\n"),
};
const clamp = (x: number) => Math.max(0, Math.min(1, x));
function ease(t: number, a: number, b: number) {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
}

// Adapt the supplied scene's timeline to normal document scrolling. Only
// the chapter boundaries update React state. Frames change CSS variables.
function useStory() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [phase, setPhase] = useState<"intro" | "demo" | "steps">("intro");
  const last = useRef(0);
  const [staticMode, setStaticMode] = useState(false);
  const go = (i: number) => {
    const node = ref.current;
    if (!node) return;
    if (staticMode) {
      last.current = i;
      setActive(i);
      return;
    }
    const stage = node.firstElementChild as HTMLElement;
    const distance = node.offsetHeight - stage.offsetHeight;
    const top = node.getBoundingClientRect().top + scrollY;
    window.scrollTo({
      top: top + distance * (stops[i] + 0.068),
      behavior: "smooth",
    });
  };
  useEffect(() => {
    const outer = ref.current!;
    const stage = outer.firstElementChild as HTMLElement;
    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce), (max-height: 575px)",
    );
    let raf = 0;
    let start = 0,
      distance = 1;
    const render = () => {
      raf = 0;
      if (media.matches) return;
      const s = clamp((window.scrollY - start) / distance);
      const values = {
        out: ease(s, 0.015, 0.115),
        climb: ease(s, 0.018, 0.155),
        sink: ease(s, 0.195, 0.27),
        cursor: ease(s, 0.075, 0.2),
        reply: ease(s, 0.1, 0.17),
        fold: ease(s, 0.22, 0.345),
        arrive: ease(s, 0.276, 0.35),
        drift: ease(s, 0.4, 1),
      };
      for (const [name, value] of Object.entries(values))
        stage.style.setProperty("--" + name, value.toFixed(4));
      const i = stops.reduce((n, p, j) => (s >= p ? j : n), 0);
      stage.style.setProperty(
        "--progress",
        String(clamp((s - stops[i]) / 0.15)),
      );
      if (i !== last.current) {
        last.current = i;
        setActive(i);
      }
      setPhase(s >= 0.317 ? "steps" : s >= 0.11 ? "demo" : "intro");
    };
    function wake() {
      if (!raf) raf = requestAnimationFrame(render);
    }
    function resize() {
      start = outer.getBoundingClientRect().top + scrollY;
      distance = Math.max(1, outer.offsetHeight - stage.offsetHeight);
      setStaticMode(media.matches);
      if (media.matches) {
        stage.removeAttribute("style");
        setPhase("intro");
      }
      wake();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    media.addEventListener("change", resize);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", resize);
    resize();
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      media.removeEventListener("change", resize);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return { ref, go, active, phase, staticMode };
}

function WorkspacePreview() {
  return (
    <div className="demo-board" aria-hidden="true">
      <div className="demo-top">
        <span>
          <span className="project-mark">
            <Layers size={18} />
          </span>
          Focus timer
        </span>
        <span className="demo-pack">
          <FileArchive size={15} />
          contextify.zip
        </span>
      </div>
      <div className="demo-body">
        <div className="demo-tree">
          <span>
            <FolderOpen size={15} /> Project files
          </span>
          {[
            "AGENTS.md",
            "PRD.md",
            "ARCHITECTURE.md",
            "DESIGN.md",
            "TASKS.md",
            "CLAUDE.md",
          ].map((file, i) => (
            <div key={file} className={i === 1 ? "selected" : ""}>
              <FileText size={14} />
              {file}
            </div>
          ))}
        </div>
        <div className="demo-document">
          <div className="demo-filename">
            <LoaderCircle size={15} /> PRD.md
          </div>
          <strong>Product requirements</strong>
          <p>Help students balance study sessions and breaks.</p>
          <div className="demo-reply">
            {featureList.map((s, i) => (
              <span key={s} style={{ "--row": i } as CSSProperties}>
                <Check size={14} />
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="demo-pointer">
        <MousePointer2 fill="currentColor" stroke="white" size={22} />
        <small>Contextify</small>
      </div>
    </div>
  );
}

function ChapterExample({ step, tool }: { step: number; tool: Tool }) {
  const Icon = chapters[step].icon;
  return (
    <div className="example-card" key={step}>
      <header>
        <Icon size={18} />
        {
          [
            "Project idea",
            "Project preferences",
            "Core features",
            "Context pack",
          ][step]
        }
      </header>
      {step === 0 && <p>{ideas[0]}</p>}
      {step === 1 && (
        <dl>
          {["Audience", "Platform", "Storage", "Style"].map((title, i) => (
            <div className="cascade" key={title}>
              <dt>{title}</dt>
              <dd>{sampleAnswers[i]}</dd>
            </div>
          ))}
        </dl>
      )}
      {step === 2 && (
        <ul>
          {reviewItems.map((t) => (
            <li className="cascade" key={t}>
              <Check size={16} />
              {t}
            </li>
          ))}
        </ul>
      )}
      {step === 3 && (
        <>
          <div className="export-files">
            {Object.keys(
              makePack(ideas[0], sampleAnswers, samplePlan, tool),
            ).map((name) => (
              <span className="cascade" key={name} title={name}>
                <FileText size={14} />
                {name.split("/").pop()}
              </span>
            ))}
          </div>
          <div className="tool-route" key={tool}>
            <svg
              aria-hidden="true"
              viewBox="0 0 200 26"
              preserveAspectRatio="none"
            >
              <path
                pathLength="1"
                d="M20 0V5Q20 13 28 13H92Q100 13 100 21V26"
              />
              <path
                pathLength="1"
                d="M180 0V5Q180 13 172 13H108Q100 13 100 21V26"
              />
            </svg>
            <strong>
              <FileArchive />
              {tool}
            </strong>
          </div>
        </>
      )}
    </div>
  );
}

export function FlooLandingScroll({ className = "" }: FlooLandingScrollProps) {
  const { ref, active, phase, go, staticMode } = useStory();
  const [tool, choose] = useState<Tool>(tools[0]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const chapter = chapters[active];
  async function save() {
    setStatus("");
    setBusy(true);
    try {
      await download(makePack(ideas[0], sampleAnswers, samplePlan, tool));
      setStatus("Sample download started.");
    } catch {
      setStatus("Download failed. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      className={"fld " + className}
      ref={ref}
      aria-label="Contextify overview"
    >
      <div className="story-frame">
        <Navbar inScene />
        <div className="scenic-hero">
          <div className="scene-land">
            <div className="sky" />
            <WorkspacePreview />
            <div className="meadow" />
          </div>
          <div className="hero-words" inert={phase !== "intro"}>
            <div className="scene-badge">
              <Braces size={15} />
              Context files for AI coding tools
            </div>
            <h1>
              <span>Your idea.</span>
              <span>
                Your AI’s <em>full context.</em>
              </span>
            </h1>
            <p>Give your coding tool a plan, design notes and a task list.</p>
            <div className="hero-action">
              <Link href="/studio/" className="scene-button">
                Start building
              </Link>
            </div>
          </div>
          <a
            href="#how"
            aria-label="See how it works"
            className="scroll-hint"
            inert={phase !== "intro"}
          >
            <span />
          </a>
          <h2 className="fold-title" aria-hidden={phase !== "steps"}>
            How it{" "}
            <span>
              <em>works</em>
            </span>
          </h2>
        </div>
        <div className="story-bottom" inert={phase !== "steps" && !staticMode}>
          <div className="chapter-text">
            <nav aria-label="Example walkthrough">
              {chapters.map(({ tab }, i) => (
                <button
                  type="button"
                  key={tab}
                  aria-pressed={i === active}
                  onClick={() => go(i)}
                >
                  {tab}
                  <i />
                </button>
              ))}
            </nav>
            <div className="chapter-body" key={active}>
              <h3>{chapter.title}</h3>
              <p>{chapter.body}</p>
              {active === 0 ? (
                <Link href="/studio/" className="scene-button">
                  Write your brief
                </Link>
              ) : active < 3 ? (
                <button
                  type="button"
                  className="scene-button"
                  onClick={() => go(active + 1)}
                >
                  {active === 1 ? "See the plan" : "Explore the files"}
                </button>
              ) : (
                <div className="sample-actions">
                  <select
                    aria-label="Sample coding tool"
                    value={tool}
                    disabled={busy}
                    onChange={(e) => {
                      choose(e.target.value as Tool);
                      setStatus("");
                    }}
                  >
                    {tools.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="scene-button"
                    disabled={busy}
                    onClick={save}
                  >
                    {busy ? "Packing…" : "Download sample"}
                  </button>
                  <small role="status">{status}</small>
                </div>
              )}
            </div>
          </div>
          <div className="rock-scene">
            <div className="rock" />
            <ChapterExample step={active} tool={tool} />
            <div className="rock-front" />
          </div>
        </div>
      </div>
      <div id="how" className="walkthrough-anchor" aria-hidden="true" />
    </section>
  );
}
export default FlooLandingScroll;
