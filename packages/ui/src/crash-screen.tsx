'use client';

import { Component, type ReactNode } from 'react';
import { Button } from './button';

export interface CrashCopy {
  title: string;
  body: string;
  reload: string;
}

interface CrashScreenProps {
  copy: CrashCopy;
  children: ReactNode;
}

/**
 * What a page shows when something in it throws, a part of the extension that could not be loaded included.
 * Without it React takes the whole page down and leaves a blank one.
 */
export class CrashScreen extends Component<CrashScreenProps, { crashed: boolean }> {
  override state = { crashed: false };

  static getDerivedStateFromError() {
    return { crashed: true };
  }

  override render() {
    const { copy, children } = this.props;
    if (!this.state.crashed) return children;
    return (
      <div
        role="alert"
        className="flex min-h-screen flex-col items-center justify-center gap-3 bg-ground p-6 text-center"
      >
        <h1 className="text-lg font-semibold text-ink">{copy.title}</h1>
        <p className="max-w-sm text-sm text-ink-muted">{copy.body}</p>
        <Button onClick={() => window.location.reload()}>{copy.reload}</Button>
      </div>
    );
  }
}
