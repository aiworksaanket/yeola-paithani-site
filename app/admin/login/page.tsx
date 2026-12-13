import { redirect } from "next/navigation";
import { signOut } from "@/app/admin/actions";
import { LoginForm } from "@/components/admin/LoginForm";
import { NotConfigured } from "@/components/admin/NotConfigured";
import { admin } from "@/content/admin";
import { adminState } from "@/lib/admin";

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const state = await adminState();
  if (state.kind === "ok") redirect("/admin");
  if (state.kind === "not-configured") return <NotConfigured />;
  const error = (await searchParams).error === "expired" ? admin.login.linkExpired : undefined;
  return (
    <div className="mx-auto max-w-md pt-6">
      <h1 className="text-[28px]">{admin.login.title}</h1>
      {state.kind === "not-member" ? (
        <div className="mt-6 rounded-[var(--radius-card)] border border-line bg-paper p-5">
          <p>{admin.login.notMember(state.email)}</p>
          <form action={signOut} className="mt-4">
            <button className="btn btn-primary w-full">{admin.login.signOut}</button>
          </form>
        </div>
      ) : (
        <LoginForm initialError={error} />
      )}
    </div>
  );
}
