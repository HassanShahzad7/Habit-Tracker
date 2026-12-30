export const metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-foreground mb-2">Get started</h1>
      <p className="text-sm text-muted-foreground mb-6">Create your account and start building better habits.</p>
      {/* RegisterForm component will be implemented by the Auth agent */}
      <div className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
        Register form — coming soon
      </div>
    </div>
  );
}
