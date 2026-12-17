import { d } from '../../../i18n/demo.en';

const tone = {
  verified: 'text-success',
  implemented: 'text-info',
  preview: 'text-warning',
  planned: 'text-muted',
  blocked: 'text-danger',
} as const;

export function StatusTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] border-collapse text-left">
        <caption className="mb-2 text-left text-xl font-semibold">{d.status.tableCaption}</caption>
        <thead className="bg-surface-sunken text-sm">
          <tr>
            <th scope="col" className="px-3 py-2">
              {d.status.feature}
            </th>
            <th scope="col" className="px-3 py-2">
              {d.status.state}
            </th>
            <th scope="col" className="px-3 py-2">
              {d.status.evidence}
            </th>
          </tr>
        </thead>
        <tbody>
          {d.status.rows.map((r) => (
            <tr key={r.feature} className="border-b border-line align-top">
              <th scope="row" className="px-3 py-3 font-semibold">
                {r.feature}
              </th>
              <td className={`px-3 py-3 font-semibold ${tone[r.state]}`}>{d.status.states[r.state]}</td>
              <td className="px-3 py-3 text-muted">{r.evidence}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
