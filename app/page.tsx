export default function Page() {
  return (
    <main>
      <h1>Multitenant Notes</h1>
      <p className="muted">Login with one of the predefined accounts, then manage notes.</p>
      <ul>
        <li>admin@acme.test / password</li>
        <li>user@acme.test / password</li>
        <li>admin@globex.test / password</li>
        <li>user@globex.test / password</li>
      </ul>
    </main>
  );
}
