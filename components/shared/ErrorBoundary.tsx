// components/shared/ErrorBoundary.tsx
'use client';
import React, { Component, ReactNode } from 'react';

interface Props { children: ReactNode; fallback?: ReactNode; }
interface State { hasError: boolean; }

export class ErrorBoundary extends Component<Props, State> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="p-6 text-center text-destructive border rounded-md">
          Something went wrong. Please refresh the page.
        </div>
      );
    }
    return this.props.children;
  }
}
