import React from 'react';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { MigrationOverview } from './components/MigrationOverview.jsx';

export function DashboardPage() {
  return (
    <section className="utility-page dashboard-page">
      <PageHeader
        eyebrow="Workspace Overview"
        title="Dashboard"
        description="V2 clean architecture foundation."
      />
      <div className="utility-workspace">
        <MigrationOverview />
      </div>
    </section>
  );
}
