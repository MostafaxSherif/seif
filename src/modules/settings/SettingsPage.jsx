import React from 'react';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { MigrationStatusBadge } from '../../components/ui/MigrationStatusBadge.jsx';
import { SettingsMigrationShell } from './components/SettingsMigrationShell.jsx';

export function SettingsPage() {
  return (
    <section className="utility-page settings-page">
      <PageHeader
        eyebrow="Portal Configuration"
        title="Settings"
        description="V1 module mapped; migration pending."
        action={<MigrationStatusBadge />}
      />
      <div className="utility-workspace">
        <SettingsMigrationShell />
      </div>
    </section>
  );
}
