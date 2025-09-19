import './globals.css';
import Link from 'next/link';
import React from 'react';

function ClientNav() {
  // Client components can't be declared inline with hooks in a server file; keep it simple, no hooks.
  return (
    <div className="links row">
      <Link href="/login">Login</Link>
      <Link href="/notes">Notes</Link>
    </div>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <div className="nav">
            <div className="brand">
              <Link href="/">Multitenant Notes</Link>
            </div>
            <ClientNav />
          </div>
          {children}
        </div>
      </body>
    </html>
  );
}
