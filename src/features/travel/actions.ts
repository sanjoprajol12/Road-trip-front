import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { apiSend } from '../../lib/api/client';
import { useRiderSession } from '../account/session';

export function useTravelActions() {
  const client = useQueryClient();
  const session = useRiderSession().data;
  const [busy, pending] = useState(false);
  const [error, fail] = useState<unknown>();
  async function send(
    method: 'POST' | 'PATCH' | 'DELETE' | 'PUT',
    path: string,
    body?: unknown,
    after?: (id: string) => void,
  ) {
    pending(true);
    fail(undefined);
    try {
      const result = await apiSend<{ data: { id: string } }>(method, path, body, session?.csrfToken);
      await Promise.all(['travel', 'inbox'].map((key) => client.invalidateQueries({ queryKey: [key] })));
      after?.(result.data.id);
    } catch (e) {
      fail(e);
    } finally {
      pending(false);
    }
  }
  return { send, busy, error, rider: session?.rider };
}
