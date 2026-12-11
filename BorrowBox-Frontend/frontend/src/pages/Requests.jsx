import { useState } from 'react';
import useFetch from '../hooks/useFetch';
import * as borrowService from '../services/borrowService';
import { getErrorMessage } from '../services/api';
import RequestsTable from '../components/RequestsTable';
import ReviewModal from '../components/ReviewModal';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import EmptyState from '../components/EmptyState';

const STATUSES = ['pending', 'approved', 'rejected', 'returned', 'cancelled'];

const ACTIONS = {
  approve: { run: borrowService.approveRequest, done: 'Request approved.' },
  reject: { run: borrowService.rejectRequest, done: 'Request rejected.', confirm: 'Reject this request?' },
  return: { run: borrowService.confirmReturn, done: 'Return confirmed.', confirm: 'Confirm that the item has been returned to you?' },
  cancel: { run: borrowService.cancelRequest, done: 'Request cancelled.', confirm: 'Cancel this request?' },
};

export default function Requests() {
  const [tab, setTab] = useState('received');
  const [status, setStatus] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const [reviewing, setReviewing] = useState(null);

  const received = useFetch(() => borrowService.getReceived(status), [status]);
  const sent = useFetch(() => borrowService.getSent(status), [status]);
  const current = tab === 'received' ? received : sent;

  const reloadAll = () => {
    received.reload();
    sent.reload();
  };

  const handleAction = async (action, request) => {
    const config = ACTIONS[action];
    if (config.confirm && !window.confirm(config.confirm)) return;
    setBusyId(request._id);
    setNotice('');
    setActionError('');
    try {
      await config.run(request._id);
      setNotice(config.done);
      reloadAll();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container section">
      <div className="page-head">
        <div>
          <h1>Requests</h1>
          <p className="muted">Approve requests for your items and follow the ones you sent.</p>
        </div>
      </div>

      <div className="toolbar">
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'received'} className={`tab ${tab === 'received' ? 'active' : ''}`} onClick={() => setTab('received')}>
            Received
          </button>
          <button role="tab" aria-selected={tab === 'sent'} className={`tab ${tab === 'sent' ? 'active' : ''}`} onClick={() => setTab('sent')}>
            Sent
          </button>
        </div>
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      <Alert type="success">{notice}</Alert>
      <Alert>{actionError || current.error}</Alert>
      {current.loading && <Loader label="Loading requests..." />}

      {!current.loading && !current.error && current.data.length === 0 && (
        <EmptyState
          icon={tab === 'received' ? '📬' : '📝'}
          title={tab === 'received' ? 'No requests for your items' : 'You have not requested anything'}
          text={
            status
              ? 'Nothing matches this status filter.'
              : tab === 'received'
                ? 'When a neighbour asks to borrow one of your items it will show up here.'
                : 'Browse items and send a request to borrow something.'
          }
        />
      )}

      {!current.loading && current.data && current.data.length > 0 && (
        <RequestsTable
          requests={current.data}
          mode={tab}
          busyId={busyId}
          onAction={handleAction}
          onReview={setReviewing}
        />
      )}

      {reviewing && (
        <ReviewModal
          request={reviewing}
          mode={tab}
          onClose={() => setReviewing(null)}
          onDone={() => {
            setReviewing(null);
            setNotice('Thanks, your review was submitted.');
            reloadAll();
          }}
        />
      )}
    </div>
  );
}
