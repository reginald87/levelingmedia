import { prisma } from "@/lib/prisma";
import { createUser, deleteUser, updateUser } from "@/lib/actions";
import { ErrorBanner, Field, PageHeader, SavedBanner } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const [{ saved, error }, users] = await Promise.all([
    searchParams,
    prisma.user.findMany({ orderBy: { createdAt: "asc" } }),
  ]);

  return (
    <>
      <PageHeader
        title="Users"
        description="Manage who can sign in to the CMS. Only admins can add or remove users."
      />
      <SavedBanner show={Boolean(saved)} />
      <ErrorBanner message={error} />

      <form action={createUser}>
        <div className="cms-card">
          <h2>Add user</h2>
          <p className="cms-card-desc">Create a new CMS user account.</p>
          <div className="cms-grid">
            <Field label="Name"><input name="name" required /></Field>
            <Field label="Email"><input name="email" type="email" required /></Field>
            <Field label="Role">
              <select name="role" defaultValue="ADMIN">
                <option value="ADMIN">Admin</option>
                <option value="EDITOR">Editor</option>
              </select>
            </Field>
            <Field label="Temporary password" hint="At least 8 characters. User can change it after signing in.">
              <input name="password" type="password" minLength={8} required />
            </Field>
          </div>
          <div className="cms-form-actions">
            <button className="cms-btn cms-btn-primary" type="submit">Add user</button>
          </div>
        </div>
      </form>

      <div className="cms-card">
        <h2>Existing users</h2>
        <div className="cms-rows">
          {users.map((user) => (
            <div key={user.id} className="cms-row">
              <form action={updateUser}>
                <input type="hidden" name="id" value={user.id} />
                <div className="cms-row-head">
                  <span className="cms-row-title">{user.email}</span>
                  <span className="cms-hint">Created {user.createdAt.toLocaleDateString("en-GB")}</span>
                </div>
                <div className="cms-row-grid">
                  <Field label="Name"><input name="name" defaultValue={user.name} required /></Field>
                  <Field label="Email"><input name="email" type="email" defaultValue={user.email} required /></Field>
                  <Field label="Role">
                    <select name="role" defaultValue={user.role}>
                      <option value="ADMIN">Admin</option>
                      <option value="EDITOR">Editor</option>
                    </select>
                  </Field>
                  <Field label="New password" hint="Leave blank to keep current password.">
                    <input name="password" type="password" minLength={8} />
                  </Field>
                </div>
                <div className="cms-form-actions">
                  <button className="cms-btn cms-btn-primary" type="submit">Save user</button>
                </div>
              </form>
              <form action={deleteUser} className="cms-inline-danger">
                <input type="hidden" name="id" value={user.id} />
                <button className="cms-btn cms-btn-ghost cms-danger" type="submit">Delete user</button>
              </form>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
