export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-foreground mb-2">Welcome back</h1>
      <p className="text-sm text-muted-foreground mb-6">Sign in to continue your habit journey.</p>
      {/* LoginForm component will be implemented by the Auth agent */}
      <div className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
        Login form — coming soon
      </div>
    </div>
  );
}
