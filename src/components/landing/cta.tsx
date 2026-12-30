import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Cta() {
  return (
    <section className="max-w-5xl mx-auto px-4 py-20">
      <div className="bg-primary text-primary-foreground rounded-3xl p-10 text-center mx-4 md:mx-auto max-w-2xl">
        <h2 className="text-2xl md:text-3xl font-bold mb-3">
          Start your habit journey today.
        </h2>
        <p className="text-primary-foreground/80 mb-8">
          Free forever. No credit card required.
        </p>
        <Link
          href="/register"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary-foreground text-primary font-medium hover:bg-primary-foreground/90 transition-colors"
        >
          Create your account <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
