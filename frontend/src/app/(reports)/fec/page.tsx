'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { FECReport } from '@/components/reports/FECReport';

export default function FECPage() {
  return (
    <DashboardLayout>
      <FECReport />
    </DashboardLayout>
  );
}
