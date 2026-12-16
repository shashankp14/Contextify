"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Logo, Icon } from "../graphics/Icon";
import { ButtonLink } from ".";
import { useSession } from "@/lib/supabase/session";
import { createClient } from "@/lib/supabase/client";

export function Navbar({ inScene = false }: { inScene?: boolean }) {
  const [open, setOpen] = useState(false);
  const session = useSession();
  const path = usePathname();
  const [failed, setFailed] = useState(false);
  if ((path === "/") !== inScene) return null;
  const links = (
    <>
      {session ? (
        <Link href="/dashboard/" className="navlink">
          Dashboard
        </Link>
      ) : (
        <Link href="/#how" className="navlink">
          How it works
        </Link>
      )}
      {!session && (
        <Link className="navlink" href="/#files">
          File preview
        </Link>
      )}
      {!session && (
        <Link className="navlink" href="/#faq">
          FAQ
        </Link>
      )}
      <Link href="/studio/" className="navlink">
        Studio
      </Link>
      {session && (
        <Link href="/dashboard/?view=history" className="navlink">
          History
        </Link>
      )}
    </>
  );
  const account = session ? (
    <button
      className="navlink"
      onClick={async () => {
        try {
          const { error } = await createClient().auth.signOut({
            scope: "local",
          });
          if (error) throw error;
          window.location.replace("/login/");
        } catch {
          setFailed(true);
        }
      }}
    >
      {failed ? "Retry logout" : "Log out"}
    </button>
  ) : (
    <>
      <Link className="navlink" href="/login/">
        Log in
      </Link>
      <ButtonLink small href="/signup/">
        Sign up
      </ButtonLink>
    </>
  );
  return (
    <header
      className="site-header relative z-10"
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          setOpen(false);
          document.getElementById("menu-toggle")?.focus();
        }
      }}
    >
      <nav
        aria-label="Main"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setOpen(false);
        }}
        className="wrap flex items-center justify-between"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setOpen(false);
        }}
      >
        <Link href="/">
          <Logo />
        </Link>
        <div className="hidden md:flex gap-7 lg:gap-9">{links}</div>
        <div className="hidden md:flex gap-5 items-center">{account}</div>
        <button
          type="button"
          id="menu-toggle"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-controls="mobile-links"
          aria-expanded={open}
          className="md:hidden p-2"
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? "close" : "menu"} size={28} />
        </button>
        <div
          id="mobile-links"
          hidden={!open}
          className="md:hidden absolute top-full left-0 w-full px-[6%] py-7 bg-paper border-y border-line"
        >
          {open && (
            <div key={path} className="flex flex-col gap-6 items-start">
              {links}
              {account}
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
