import React from 'react';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { MigrationStatusBadge } from '../../components/ui/MigrationStatusBadge.jsx';
import { ReportsMigrationShell } from './components/ReportsMigrationShell.jsx';

export function ReportsPage() {
  return (
    <section className="utility-page reports-page">
      <PageHeader
        eyebrow="Reporting & Exports"
        title="Reports"
        description="V1 module mapped; migration pending."
        action={<MigrationStatusBadge />}
      />
      <div className="utility-workspace">
        <ReportsMigrationShell />
      </div>
    </section>
  );
}
