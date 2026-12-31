import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Shell } from "@/components/shell";
import { getSession } from "@/lib/server/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  if (session.state === "anonymous") redirect("/login");
  if (session.state === "needs-refresh") {
    // Access token expired: refresh once, then come back to this exact page
    const here = (await headers()).get("x-pathname") ?? "/dashboard";
    redirect(`/api/auth/session?next=${encodeURIComponent(here)}`);
  }
  if (session.state === "error") {
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <div>
          <h1 className="text-xl font-bold">Can’t reach the Naapmitra server</h1>
          <p className="mt-2 text-sm text-ink-soft">Check that the backend is running, then reload this page.</p>
        </div>
      </div>
    );
  }
  if (session.user.must_change_password) redirect("/change-password");
  return <Shell user={session.user}>{children}</Shell>;
}
