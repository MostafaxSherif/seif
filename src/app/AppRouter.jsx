import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider.jsx';
import { LoginPage } from '../auth/LoginPage.jsx';
import { AppShell } from '../layout/AppShell.jsx';
import { DashboardPage } from '../modules/dashboard/DashboardPage.jsx';
import { OrdersPage } from '../modules/orders/OrdersPage.jsx';
import { ReferenceManagementPage } from '../modules/reference/ReferenceManagementPage.jsx';
import { DocumentTemplatesPage } from '../modules/documents/templates/DocumentTemplatesPage.jsx';
import { DocumentGenerationPage } from '../modules/documents/generation/index.js';
import { SuppliersPage } from '../modules/suppliers/SuppliersPage.jsx';
import { SupplierEvaluationPage } from '../modules/supplier-evaluation/SupplierEvaluationPage.jsx';
import { SupplierAnalyticsPage } from '../modules/supplier-evaluation/SupplierAnalyticsPage.jsx';
import { SupplierCorrectiveActionsPage } from '../modules/supplier-corrective-actions/SupplierCorrectiveActionsPage.jsx';
import { ProcurementIntelligencePage } from '../modules/procurement-intelligence/ProcurementIntelligencePage.jsx';
import { ReportsPage } from '../modules/reports/ReportsPage.jsx';
import { SettingsPage } from '../modules/settings/SettingsPage.jsx';
import { PlaceholderPage } from '../shared/components/PlaceholderPage.jsx';

function ProtectedApp() {
  const { session, loading } = useAuth();
  if (loading) return <div className="center-screen">Loading session…</div>;
  if (!session) return <Navigate to="/login" replace />;
  return <AppShell />;
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedApp />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/suppliers" element={<SuppliersPage />} />
        <Route path="/supplier-evaluation" element={<SupplierEvaluationPage />} />
        <Route path="/supplier-evaluation/:supplierName" element={<SupplierEvaluationPage />} />
        <Route path="/supplier-performance/:supplierName" element={<SupplierEvaluationPage />} />
        <Route path="/supplier-evaluation/analytics" element={<SupplierAnalyticsPage />} />
        <Route path="/supplier-corrective-actions" element={<SupplierCorrectiveActionsPage />} />
        <Route path="/supplier-corrective-actions/new" element={<SupplierCorrectiveActionsPage />} />
        <Route path="/supplier-corrective-actions/:actionId" element={<SupplierCorrectiveActionsPage />} />
        <Route path="/supplier-corrective-actions/:actionId/edit" element={<SupplierCorrectiveActionsPage />} />
        <Route path="/procurement-intelligence" element={<ProcurementIntelligencePage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/contracts" element={<PlaceholderPage eyebrow="Commercial Documents" title="Contracts / Purchase Orders" note="V1 module mapped; migration pending." />} />
        <Route path="/document-templates" element={<DocumentTemplatesPage />} />
        <Route path="/document-generation" element={<DocumentGenerationPage />} />
        <Route path="/reference" element={<ReferenceManagementPage />} />
        <Route path="/master-data" element={<PlaceholderPage eyebrow="Reference Data" title="Master Data" note="V1 module mapped; migration pending." />} />
        <Route path="/analytics" element={<PlaceholderPage eyebrow="Procurement Analytics" title="Procurement Analytics" note="V1 module mapped; migration pending." />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
