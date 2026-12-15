import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { login } from "@/lib/actions";
import { Field } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getSession();
  if (session) redirect("/admin");

  const { error } = await searchParams;

  return (
    <div className="cms-login">
      <div className="cms-login-card">
        <div className="cms-brand cms-brand-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="cms-login-logo master-logo"
            src="/assets/leveling-media-master-logo-transparent.png"
            alt=""
          />
          <span>
            LEVELING <b>MEDIA</b>
          </span>
          <small>CONTENT SYSTEM</small>
        </div>
        <h1>Studio sign in</h1>
        <p className="cms-login-copy">Authorised studio staff only.</p>

        {error ? (
          <div className="cms-banner cms-banner-error">
            {error === "missing"
              ? "Enter your email address and password."
              : "Those credentials were not recognised."}
          </div>
        ) : null}

        <form action={login} className="cms-form">
          <Field label="Email address">
            <input
              type="email"
              name="email"
              autoComplete="username"
              required
              autoFocus
            />
          </Field>
          <Field label="Password">
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
            />
          </Field>
          <button className="cms-btn cms-btn-primary cms-btn-block" type="submit">
            Sign in
          </button>
        </form>

        <a className="cms-login-back" href="/">
          {"\u2190"} Back to website
        </a>
      </div>
    </div>
  );
}
