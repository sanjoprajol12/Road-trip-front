import { useSaved } from './useSaved';
import { Button } from '../../components/Button';
import { StatusPanel } from '../../components/StatusPanel';
import { travel as s } from '../../i18n/travel';
import { useTravelActions } from './actions';
export function Save({ kind, id }: { kind: 'place' | 'service'; id: string }) {
  const q = useSaved();
  const { rider, busy, error, send } = useTravelActions();
  if (!rider) return null;
  const saved = q.data?.some((v) => v.id === id && v.kind === kind);
  return (
    <>
      {error !== undefined && <StatusPanel kind="error" error={error} />}
      <Button
        variant="secondary"
        disabled={!q.data}
        busy={busy}
        onClick={() => void send(saved ? 'DELETE' : 'PUT', '/me/saved/' + kind + '/' + id)}
      >
        {saved ? s.unsave : s.save}
      </Button>
    </>
  );
}
