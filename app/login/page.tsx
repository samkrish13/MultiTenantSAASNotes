'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@acme.test');
  const [password, setPassword] = useState('password');
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data?.error || 'Login failed');
      return;
    }
    const data = await res.json();
    localStorage.setItem('token', data.token);
    localStorage.setItem('tenantSlug', data.tenant.slug);
    router.push('/notes');
  }

  return (
    <main className="stack">
      <h1>Login</h1>
      <div className="card">
        <form onSubmit={onSubmit} className="stack">
          {error && <div className="banner" style={{ borderColor: 'var(--danger)' }}>
            <span>Authentication failed</span>
            <span className="muted">{error}</span>
          </div>}
          <div className="col">
            <label>Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@acme.test" />
          </div>
          <div className="col">
            <label>Password</label>
            <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" type="password" />
          </div>
          <div className="spaced">
            <div className="muted">Try: admin@acme.test / password</div>
            <button type="submit" className="btn">Sign in</button>
          </div>
        </form>
      </div>
    </main>
  );
}
