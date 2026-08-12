import React from 'react';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { MigrationStatusBadge } from '../../components/ui/MigrationStatusBadge.jsx';
import { UtilityEmptyState } from '../../components/ui/UtilityEmptyState.jsx';

export function PlaceholderPage({ title, note, eyebrow = 'Module Migration' }) {
  return (
    <section className="utility-page utility-placeholder-page">
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={note}
        action={<MigrationStatusBadge />}
      />
      <div className="utility-workspace">
        <div className="panel utility-info-panel">
          <UtilityEmptyState
            title={`${title} not yet migrated`}
            message="This route is intentionally isolated and ready for module-by-module migration from V1."
            detail={note}
          />
        </div>
      </div>
    </section>
  );
}
