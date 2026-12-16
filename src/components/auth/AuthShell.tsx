"use client";
import { useRef } from "react";
import { useInView } from "motion/react";
import { FileText, Map, Check, ArrowUpRight, PenLine } from "lucide-react";
import { AccountForm } from "./AccountForm";

function DraftScene() {
  return (
    <div className="draft-scene" aria-hidden="true">
      <div className="file-back" />
      {["Notes", "Layout", "Reading list"].map((name, i) => (
        <div key={name} className={"draft-paper draft-" + i}>
          <span>
            <FileText size={16} /> {name}
          </span>
          <i />
          <i />
          <i />
        </div>
      ))}
      <div className="file-front">
        <span>
          <Check size={15} />
          Saved draft
        </span>
        <ArrowUpRight size={22} />
      </div>
    </div>
  );
}

function BriefScene() {
  return (
    <div className="brief-scene" aria-hidden="true">
      <div className="trail-card">
        <Map size={21} strokeWidth={1.6} />
        <span>
          A trail guide for <em>weekend hikes.</em>
        </span>
      </div>
      <svg
        viewBox="0 0 360 78"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        className="branch"
      >
        <path pathLength="1" d="M180 0v78" />
        <path pathLength="1" d="M180 0v18q0 20-20 20H80q-20 0-20 20v20" />
        <path pathLength="1" d="M180 0v18q0 20 20 20h80q20 0 20 20v20" />
      </svg>
      <div className="file-trio">
        {["PRD.md", "DESIGN.md", "TASKS.md"].map((name) => (
          <span key={name}>
            <FileText size={23} strokeWidth={1.5} />
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

export function AuthShell({
  signup = false,
  callbackFailed = false,
}: {
  signup?: boolean;
  callbackFailed?: boolean;
}) {
  const illustration = useRef<HTMLDivElement>(null);
  const visible = useInView(illustration, { amount: 0.58, once: true });
  return (
    <main id="main" className={"account-land " + (signup ? "join" : "return")}>
      <div className="account-scene" aria-hidden="true" />
      <div className="account-layout">
        <section className="account-form">
          <span className="account-label">
            {signup ? (
              <>
                <PenLine size={15} />
                Sign up
              </>
            ) : (
              <>
                <ArrowUpRight size={16} />
                Log in
              </>
            )}
          </span>
          <AccountForm callbackFailed={callbackFailed} signup={signup} />
        </section>
        <div
          className="account-illustration"
          ref={illustration}
          data-visible={visible}
        >
          {signup ? <BriefScene /> : <DraftScene />}
        </div>
      </div>
    </main>
  );
}
