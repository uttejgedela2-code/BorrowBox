import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { formatDate, formatRange } from '../utils/format';

// mode 'received' = requests for my items (I can approve/reject/confirm return)
// mode 'sent'     = requests I made (I can cancel pending ones)
export default function RequestsTable({ requests, mode, busyId, onAction, onReview }) {
  const received = mode === 'received';

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Item</th>
            <th>{received ? 'Borrower' : 'Owner'}</th>
            <th>Dates</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((r) => {
            const person = received ? r.borrower : r.owner;
            const busy = busyId === r._id;
            return (
              <tr key={r._id}>
                <td data-label="Item">
                  <Link to={`/items/${r.item?._id}`} className="table-link">{r.item?.name || 'Deleted item'}</Link>
                  {r.message && <p className="table-note">"{r.message}"</p>}
                </td>
                <td data-label={received ? 'Borrower' : 'Owner'}>
                  <Link to={`/users/${person?._id}`} className="table-link">{person?.name}</Link>
                </td>
                <td data-label="Dates">
                  {formatRange(r.startDate, r.endDate)}
                  {r.returnedAt && <p className="table-note">Returned {formatDate(r.returnedAt)}</p>}
                </td>
                <td data-label="Status"><StatusBadge status={r.status} /></td>
                <td data-label="Actions">
                  <div className="row-actions">
                    {received && r.status === 'pending' && (
                      <>
                        <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => onAction('approve', r)}>Approve</button>
                        <button className="btn btn-outline-danger btn-sm" disabled={busy} onClick={() => onAction('reject', r)}>Reject</button>
                      </>
                    )}
                    {received && r.status === 'approved' && (
                      <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => onAction('return', r)}>Confirm return</button>
                    )}
                    {!received && r.status === 'pending' && (
                      <button className="btn btn-outline-danger btn-sm" disabled={busy} onClick={() => onAction('cancel', r)}>Cancel request</button>
                    )}
                    {r.status === 'returned' && !r.hasReviewed && (
                      <button className="btn btn-ghost btn-sm" onClick={() => onReview(r)}>Leave a review</button>
                    )}
                    {r.status === 'returned' && r.hasReviewed && <span className="muted small">Reviewed</span>}
                    {r.status === 'approved' && !received && <span className="muted small">With you until {formatDate(r.endDate)}</span>}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
