import { requireSession } from "@/lib/auth";
import { changePassword } from "@/lib/actions";
import { Field, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  missing: "Please fill in all password fields.",
  short: "The new password must be at least 8 characters long.",
  match: "The new password and confirmation do not match.",
  same: "The new password must be different from the current password.",
  current: "The current password is incorrect.",
};

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [{ saved, error }, session] = await Promise.all([
    searchParams,
    requireSession(),
  ]);

  return (
    <>
      <PageHeader
        title="Account"
        description="Manage the credentials used to sign in to the CMS."
      />

      {saved ? (
        <div className="cms-banner cms-banner-success">
          Your password has been updated.
        </div>
      ) : null}
      {error ? (
        <div className="cms-banner cms-banner-error">
          {ERRORS[error] ?? "Could not update the password."}
        </div>
      ) : null}

      <div className="cms-card">
        <h2>Signed in as</h2>
        <p className="cms-card-desc">
          <strong>{session.name}</strong> · {session.email}
        </p>
      </div>

      <form action={changePassword}>
        <div className="cms-card">
          <h2>Change password</h2>
          <p className="cms-card-desc">
            Choose a strong password of at least 8 characters. You will stay
            signed in on this device after changing it.
          </p>
          <div className="cms-grid">
            <Field label="Current password" full>
              <input
                type="password"
                name="currentPassword"
                autoComplete="current-password"
                required
              />
            </Field>
            <Field label="New password">
              <input
                type="password"
                name="newPassword"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </Field>
            <Field label="Confirm new password">
              <input
                type="password"
                name="confirmPassword"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </Field>
          </div>
        </div>

        <div className="cms-form-actions">
          <button className="cms-btn cms-btn-primary" type="submit">
            Update password
          </button>
        </div>
      </form>
    </>
  );
}
