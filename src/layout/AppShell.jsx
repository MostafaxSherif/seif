import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider.jsx';

const navGroups = [
  {
    label: 'Overview',
    items: [
      { to: '/procurement-intelligence', label: 'Procurement Intelligence' },
      { to: '/orders', label: 'Orders' },
      { to: '/suppliers', label: 'Suppliers' },
    ],
  },
  {
    label: 'Supplier Performance',
    items: [
      { to: '/supplier-evaluation', label: 'Supplier Evaluation' },
      { to: '/supplier-evaluation/analytics', label: 'Supplier Analytics', end: false },
      { to: '/supplier-corrective-actions', label: 'Supplier Corrective Actions' },
    ],
  },
  {
    label: 'Reference',
    items: [
      { to: '/reference', label: 'Reference Management' },
    ],
  },
  {
    label: 'Documents',
    items: [
      { to: '/document-templates', label: 'Document Templates' },
      { to: '/document-generation', label: 'Generate DOCX' },
    ],
  },
  {
    label: 'Other',
    items: [
      { to: '/reports', label: 'Reports' },
      { to: '/settings', label: 'Settings' },
    ],
  },
];

export function AppShell() {
  const { session, signOut } = useAuth();
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <img src="/assets/Clorox-logo.png" alt="Clorox" />
          <div>
            <strong>Clorox</strong>
            <span>Procurement Portal V2</span>
          </div>
        </div>
        <nav className="sidebar-nav">
          {navGroups.map((group) => (
            <div className="sidebar-group" key={group.label}>
              <div className="sidebar-group-label">{group.label}</div>
              {group.items.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end ?? true}>
                  <span className="nav-link-dot" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="topbar-context">
            <span className="topbar-eyebrow">Operational workspace</span>
            <span className="topbar-title">Clorox Procurement Portal</span>
          </div>
          <div className="topbar-user">
            <span className="topbar-user-email">{session?.user?.email}</span>
            <button className="secondary-button" onClick={signOut}>Sign out</button>
          </div>
        </header>
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}
