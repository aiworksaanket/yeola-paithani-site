import { admin } from "@/content/admin";

export function NotConfigured() {
  return (
    <div className="mx-auto max-w-md pt-6">
      <h1 className="text-[26px]">{admin.notConfigured.title}</h1>
      <p className="mt-3 text-muted">{admin.notConfigured.text}</p>
    </div>
  );
}
