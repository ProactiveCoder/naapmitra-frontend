import { redirect } from "next/navigation";
import { getSession } from "@/lib/server/auth";

// The backend enforces admin rights on every call; this just keeps normal users out of the screens.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (session.state === "ok" && session.user.role !== "admin") redirect("/dashboard");
  return <>{children}</>;
}
