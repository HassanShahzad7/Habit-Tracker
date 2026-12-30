import { LoginForm } from "@/components/auth/login-form";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-foreground mb-2">Welcome back</h1>
      <p className="text-sm text-muted-foreground mb-6">
        Sign in to continue your habit journey.
      </p>
      <LoginForm />
    </div>
  );
}
