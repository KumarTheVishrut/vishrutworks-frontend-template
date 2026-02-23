'use client';

import { useAuth } from '@clerk/nextjs';
import { useEffect } from 'react';

export default function ClerkTokenHandler() {
  const { getToken } = useAuth();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.__clerkGetToken = getToken;
    }
  }, [getToken]);

  return null;
}
