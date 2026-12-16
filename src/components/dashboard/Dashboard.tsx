"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { useProtectedSession } from "../auth/useProtectedSession";
import {
  historyKey,
  parseHistory,
  findProjects,
  type Project,
} from "@/lib/mocks/history";
import { Card, ErrorText } from "../ui";
import { Enter } from "../ui/Enter";

import { Icon } from "../graphics/Icon";

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener("contextify:history", update);
  window.addEventListener("pageshow", update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener("contextify:history", update);
    window.removeEventListener("pageshow", update);
  };
}
export function Dashboard() {
  const email = useProtectedSession();
  const history = useSearchParams().get("view") === "history";
  return (
    <main id="main" className="workspace">
      {!email ? (
        <p className="pending-scene" role="status">
          Opening your workspace…
        </p>
      ) : (
        <>
          <div className="workspace-sky">
            <h1 key={String(history)}>
              {history ? (
                <>
                  Project <em>history</em>
                </>
              ) : (
                <>
                  Your <em>workspace</em>
                </>
              )}
            </h1>
          </div>
          <div className="desk wrap">
            <div className="project-toolbar">
              <nav className="flex gap-6" aria-label="Projects">
                <Link
                  className="project-tab"
                  aria-current={!history ? "page" : undefined}
                  href="/dashboard/"
                  scroll={false}
                >
                  Recent
                </Link>
                <Link
                  className="project-tab"
                  aria-current={history ? "page" : undefined}
                  href="/dashboard/?view=history"
                  scroll={false}
                >
                  History
                </Link>
              </nav>
              <Link href="/studio/" className="btn">
                <Icon name="plus" size={18} /> New project
              </Link>
            </div>
            <Enter key={email + history} className="project-list">
              <Projects email={email} history={history} />
            </Enter>
            <p className="mt-7 text-sm [overflow-wrap:anywhere]">
              Saved on this device for <strong>{email}</strong>.
            </p>
          </div>
        </>
      )}
    </main>
  );
}
function Projects({ email, history }: { email: string; history: boolean }) {
  const [search, setSearch] = useState("");
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(historyKey(email));
      } catch {
        return "unavailable";
      }
    },
    () => null,
  );
  let list: Project[];
  try {
    list = parseHistory(raw);
  } catch {
    return (
      <Card className="mt-6 p-6">
        <ErrorText>
          Project history could not be read. Check browser storage and reload.
          You can still create and download a pack.
        </ErrorText>
      </Card>
    );
  }
  if (!list.length)
    return (
      <Card className="empty-state">
        <span>
          <Icon name="layers" size={25} />
        </span>
        <div>
          <h2 className="text-2xl!">
            {history ? "No project history yet" : "A blank canvas"}
          </h2>
          <p className="mt-3 max-w-md">
            Describe an idea in Studio and your first draft will appear here.
          </p>
          <Link className="textlink inline-block mt-4" href="/studio/">
            Write a brief
          </Link>
        </div>
      </Card>
    );
  const visible = history ? findProjects(list, search) : list.slice(0, 3);
  return (
    <>
      {history && (
        <div className="mt-7">
          <label
            className="block font-medium mb-2 text-sm"
            htmlFor="history-search"
          >
            Search history
          </label>
          <input
            className="field"
            id="history-search"
            type="search"
            placeholder="Search by idea or coding tool"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}
      <ul className="project-grid">
        {visible.map((p) => (
          <li key={p.id}>
            <Link
              href={"/studio/?project=" + encodeURIComponent(p.id)}
              className="panel project-card"
            >
              <span className="project-icon">
                <Icon name={p.step === 3 ? "file" : "review"} size={21} />
              </span>
              <div className="flex-auto sm:flex-1 min-w-0 w-full">
                <h2 className="line-clamp-2 text-xl! leading-tight! tracking-tight! [overflow-wrap:anywhere]">
                  {p.idea}
                </h2>
                <div className="flex flex-col gap-1 text-sm mt-4 text-muted">
                  <strong>
                    {p.step === 3
                      ? "Ready · " + p.tool
                      : "Draft · " + ["Idea", "Questions", "Review"][p.step]}
                  </strong>
                  <time dateTime={new Date(p.updated).toISOString()}>
                    {new Date(p.updated).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </time>
                </div>
              </div>
              <span className="textlink">
                {p.step === 3 ? "Open pack" : "Resume"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {!visible.length && (
        <p role="status">
          No matching projects. Try another idea or coding tool.
        </p>
      )}
      {!history && list.length > 3 && (
        <Link
          className="textlink inline-block mt-7"
          href="/dashboard/?view=history"
        >
          View all {list.length} projects
        </Link>
      )}
    </>
  );
}
