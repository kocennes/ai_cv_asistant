import { SignUp } from "@clerk/nextjs";
import Link from "next/link";

export default function SignUpPage() {
  const hasClerkPublishableKey = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10">
      {hasClerkPublishableKey ? (
        <SignUp />
      ) : (
        <section className="max-w-md rounded-md border border-[var(--border)] bg-[var(--surface)] p-6">
          <h1 className="text-xl font-semibold">Clerk ayari bekleniyor</h1>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            Kayit ekranini kullanmak icin `.env` icinde Clerk public ve secret key degerlerini tanimla.
          </p>
          <Link className="mt-5 inline-flex text-sm font-semibold text-[var(--primary)]" href="/dashboard">
            Dashboard sayfasina don
          </Link>
        </section>
      )}
    </main>
  );
}
