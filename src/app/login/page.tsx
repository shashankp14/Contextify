import { AuthShell } from "@/components/auth/AuthShell";
export const metadata = { title: "Log in" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <AuthShell callbackFailed={(await searchParams).error === "callback"} />
  );
}
