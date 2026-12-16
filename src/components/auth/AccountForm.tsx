"use client";
import { useState, type FormEvent } from "react";
import { Button } from "../ui/button";
import Link from "next/link";
import { Input, ErrorText } from "../ui";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { Icon } from "../graphics/Icon";
import { empty, validate, type Field } from "@/lib/validation";
import { createClient } from "@/lib/supabase/client";
import { config } from "@/lib/supabase/config";

const labels = {
  name: "Name",
  email: "Email",
  password: "Password",
  confirm: "Confirm password",
};
export function AccountForm({
  signup,
  callbackFailed,
}: {
  signup: boolean;
  callbackFailed: boolean;
}) {
  const [message, setMessage] = useState(
    !config
      ? "Sign-in is unavailable until Supabase is configured."
      : callbackFailed
        ? "This sign-in link is invalid or expired. Please try again in the same browser."
        : "",
  );
  const [values, set] = useState(empty);
  const [touched, touch] = useState<Partial<Record<Field, boolean>>>({});
  const [visible, show] = useState<Partial<Record<Field, boolean>>>({});
  const [state, status] = useState<"ready" | "loading" | "google" | "confirm">(
    "ready",
  );
  const busy = state === "loading" || state === "google";
  async function google() {
    if (busy || !config) return;
    status("google");
    setMessage("");
    try {
      const { error } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin + "/auth/callback/" },
      });
      if (error) throw error;
    } catch {
      setMessage("Could not start Google sign-in. Please try again.");
      status("ready");
    }
  }
  const errors = validate(values, signup);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || !config) return;
    touch({ name: true, email: true, password: true, confirm: true });
    const invalid = Object.keys(errors)[0];
    if (invalid) {
      document.getElementById(invalid)?.focus();
      return;
    }
    status("loading");
    setMessage("");
    try {
      const auth = createClient().auth;
      const credentials = {
        email: values.email.trim(),
        password: values.password,
      };
      const { data, error } = signup
        ? await auth.signUp({
            ...credentials,
            options: {
              data: { name: values.name.trim() },
              emailRedirectTo: window.location.origin + "/auth/callback/",
            },
          })
        : await auth.signInWithPassword(credentials);
      if (error) {
        setMessage(
          error.status === 429
            ? "Too many attempts. Please wait and try again."
            : error.code === "email_not_confirmed"
              ? "Check your inbox and confirm your email before signing in."
              : error.code === "invalid_credentials"
                ? "Incorrect email or password."
                : error.code === "weak_password"
                  ? "Choose a stronger password."
                  : "Could not complete the request. Check your details and try again.",
        );
        status("ready");
        return;
      }
      if (signup && !data.session) {
        set(empty);
        status("confirm");
        return;
      }
      if (!data.session) throw new Error("No session");
      window.location.replace("/dashboard/");
    } catch {
      setMessage("Unable to connect. Check your connection and try again.");
      status("ready");
    }
  }
  if (state === "confirm")
    return (
      <div role="status">
        <h1>
          Check your <em>inbox.</em>
        </h1>
        <p className="my-5">
          Open the confirmation link in this browser to finish signing up. If
          you already have an account, log in instead.
        </p>
        <Link className="textlink" href="/login/">
          Back to login
        </Link>
      </div>
    );
  const fields: Field[] = signup
    ? ["name", "email", "password", "confirm"]
    : ["email", "password"];
  return (
    <>
      <h1 className="studio-title">
        {signup ? (
          <>
            Start <em>fresh.</em>
          </>
        ) : (
          <>
            Welcome <em>back.</em>
          </>
        )}
      </h1>
      <p className="mt-3 mb-6 text-[.95rem]">
        {signup
          ? "Keep your ideas and finished packs in one workspace."
          : "Sign in to continue to your workspace."}
      </p>
      <form
        onSubmit={submit}
        noValidate
        autoComplete="on"
        className="grid gap-4"
        aria-busy={busy}
      >
        {fields.map((id) => {
          const secret = id === "password" || id === "confirm";
          return (
            <Input
              key={id}
              id={id}
              label={labels[id]}
              placeholder={
                {
                  name: "Your name",
                  email: "you@example.com",
                  password: signup ? "At least 8 characters" : "Your password",
                  confirm: "Repeat your password",
                }[id]
              }
              disabled={busy}
              required
              type={
                secret
                  ? visible[id]
                    ? "text"
                    : "password"
                  : id === "email"
                    ? "email"
                    : "text"
              }
              autoComplete={
                secret ? (signup ? "new-password" : "current-password") : id
              }
              value={values[id]}
              onChange={(e) => set({ ...values, [id]: e.target.value })}
              onBlur={() => touch({ ...touched, [id]: true })}
              error={touched[id] ? errors[id] : undefined}
              action={
                secret ? (
                  <button
                    type="button"
                    disabled={busy}
                    className="absolute top-1/2 right-2 -translate-y-1/2 p-2.5"
                    onClick={() => show({ ...visible, [id]: !visible[id] })}
                    aria-label={
                      (visible[id] ? "Hide " : "Show ") +
                      labels[id].toLowerCase()
                    }
                  >
                    <Icon name={visible[id] ? "hidden" : "eye"} />
                  </button>
                ) : undefined
              }
            />
          );
        })}
        {message && <ErrorText>{message}</ErrorText>}
        <Button
          type="submit"
          className="btn h-auto w-full"
          disabled={busy || !config}
        >
          {state === "loading"
            ? signup
              ? "Creating account…"
              : "Logging in…"
            : signup
              ? "Create account"
              : "Log in"}
          {state === "loading" ? (
            <LoaderCircle className="animate-spin" size={18} aria-hidden />
          ) : (
            <ArrowRight size={18} aria-hidden />
          )}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-12 rounded-xl border-line bg-white text-ink"
          onClick={google}
          disabled={busy || !config}
        >
          {state === "google" ? "Opening Google…" : "Continue with Google"}
        </Button>
      </form>
      <p className="account-switch text-center text-sm">
        {signup ? "Already have an account?" : "New to Contextify?"}{" "}
        <Link className="textlink" href={signup ? "/login/" : "/signup/"}>
          {signup ? "Log in" : "Sign up"}
        </Link>
      </p>
    </>
  );
}
