'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ResponsiveWrapperProps {
  children: React.ReactNode;
  className?: string;
}

export function ResponsiveWrapper({ children, className }: ResponsiveWrapperProps) {
  return (
    <div className={cn('w-full px-4 py-4 md:px-6', className)}>
      {children}
    </div>
  );
}
