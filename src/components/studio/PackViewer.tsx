"use client";
import { useState } from "react";
import { Button, Card, ErrorText } from "../ui";
import { Icon } from "../graphics/Icon";
import { makePack, tools } from "@/lib/context-pack/files";
import { download } from "@/lib/context-pack/archive";
import { draftPlan, resolveAnswers } from "@/lib/mocks/planner";
import type { Project } from "@/lib/mocks/history";
import {
  type SavedBundle,
  downloadBundle,
  describe,
} from "@/lib/context-pack/studio-api";
import { exportFiles, type ExportTool } from "@/lib/context-pack/export";

export function PackViewer({
  bundle,
  legacy,
  tool,
  choose,
}: {
  bundle?: SavedBundle;
  legacy?: Project;
  tool: ExportTool;
  choose: (tool: ExportTool) => void;
}) {
  const [index, select] = useState(0);
  const [notice, setNotice] = useState("");
  const [error, fail] = useState("");
  const [busy, setBusy] = useState(false);
  // Only completed packs from the old template-only Studio use the legacy reader.
  const pack = bundle
    ? exportFiles(bundle, tool)
    : legacy && tool !== "All tools"
      ? makePack(
          legacy.idea,
          resolveAnswers(legacy.answers),
          { ...draftPlan(legacy.idea, legacy.answers), ...legacy.edits },
          tool,
        )
      : null;
  if (!pack)
    return (
      <ErrorText>
        No saved files available. Go back to review and try again.
      </ErrorText>
    );
  const files = pack;
  const choices: readonly ExportTool[] =
    bundle?.blueprint.targetAgent === "all_universal"
      ? [...tools, "All tools"]
      : tools;
  const filename = bundle
    ? bundle.blueprint.slug + "-context.zip"
    : "contextify.zip";
  const file = Object.keys(pack)[index];
  function clear() {
    fail("");
    setNotice("");
  }
  async function copy() {
    clear();
    try {
      await navigator.clipboard.writeText(files[file]);
      setNotice("Copied " + file);
    } catch {
      fail(
        "Clipboard access is unavailable. Select the preview text and copy it manually.",
      );
    }
  }
  async function save() {
    clear();
    setBusy(true);
    try {
      if (bundle) await downloadBundle(bundle, tool);
      else await download(files);
      setNotice("ZIP download started.");
    } catch (e) {
      fail(
        bundle
          ? describe(e)
          : "Couldn’t create the ZIP. Try again or copy the files individually.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <fieldset disabled={busy} className="min-w-0">
        <legend className="font-medium text-base mb-3">
          Choose your coding tool
        </legend>
        <div className="flex flex-wrap gap-3">
          {choices.map((t) => (
            <button
              type="button"
              className="choice"
              key={t}
              onClick={() => {
                clear();
                choose(t);
              }}
              aria-pressed={t === tool}
            >
              {t === tool && <Icon name="check" size={18} />}
              {t}
            </button>
          ))}
        </div>
      </fieldset>
      <Card className="pack-view mt-7 grid md:grid-cols-[minmax(13rem,30%)_minmax(0,1fr)] overflow-hidden">
        <div className="border-b border-line md:border-r md:border-b-0 px-3 py-5 min-w-0">
          <p className="font-mono font-medium px-2 mb-3 [overflow-wrap:anywhere]">
            {filename}
          </p>
          <ul aria-label="Files">
            {Object.keys(pack).map((path, i) => {
              const slash = path.lastIndexOf("/");
              return (
                <li key={path}>
                  {slash >= 0 && (
                    <p className="font-mono mt-3 ml-2 text-sm">
                      {path.slice(0, slash + 1)}
                    </p>
                  )}
                  <button
                    onClick={() => {
                      clear();
                      select(i);
                    }}
                    aria-pressed={index === i}
                    className={
                      "flex w-full text-left break-anywhere items-center gap-2 p-2.5 font-mono text-sm font-medium rounded-lg aria-pressed:bg-tint aria-pressed:text-pop hover:bg-tint " +
                      (slash >= 0 ? "pl-5" : "")
                    }
                  >
                    <Icon name="file" size={18} />
                    <span className="[overflow-wrap:anywhere]">
                      {path.slice(slash + 1)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="min-w-0">
          <div className="flex justify-between items-center flex-wrap gap-3 border-b border-line px-5 py-4">
            <h2 className="font-mono text-base! tracking-normal [overflow-wrap:anywhere]">
              {file}
            </h2>
            <button
              onClick={copy}
              className="flex gap-2 items-center font-medium navlink"
            >
              <Icon name="copy" size={18} />
              Copy
            </button>
          </div>
          <pre
            tabIndex={0}
            key={file + tool}
            aria-label="File preview"
            className="whitespace-pre-wrap [overflow-wrap:anywhere] font-mono text-sm leading-relaxed max-h-96 overflow-y-auto p-5 focus-visible:-outline-offset-5"
          >
            <code>{pack[file]}</code>
          </pre>
        </div>
      </Card>
      <div className="flex items-start justify-between flex-wrap gap-6 mt-7">
        <div className="max-w-xl">
          <p>
            Extract these {Object.keys(pack).length} files into your project
            root. Check for existing files before replacing them.
          </p>
          <p
            className="font-medium mt-2 [overflow-wrap:anywhere]"
            role="status"
          >
            {notice && <Icon name="check" className="inline mr-2" />}
            {notice}
          </p>
          {error && <ErrorText>{error}</ErrorText>}
        </div>
        <Button onClick={save} disabled={busy}>
          <Icon name="download" />
          {busy ? "Packing ZIP…" : "Download ZIP"}
        </Button>
      </div>
    </>
  );
}
