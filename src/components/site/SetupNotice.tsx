export function SetupNotice() {
  return (
    <main className="setup-notice">
      <h1>LEVELING MEDIA</h1>
      <p>The studio database has not been initialised yet.</p>
      <p>
        Run <code>npm run db:setup</code> to create the development database and
        seed the CMS content, then reload this page.
      </p>
      <a href="/admin/login">Go to the CMS</a>
    </main>
  );
}
