import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useFetch from '../hooks/useFetch';
import * as borrowService from '../services/borrowService';
import StatCard from '../components/StatCard';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import EmptyState from '../components/EmptyState';
import { formatRange } from '../utils/format';

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error } = useFetch(async () => {
    const [stats, received, sent] = await Promise.all([
      borrowService.getDashboard(),
      borrowService.getReceived(),
      borrowService.getSent(),
    ]);
    return { stats, received, sent };
  });

  if (loading) return <Loader label="Loading your dashboard..." />;
  if (error) return <div className="container section"><Alert>{error}</Alert></div>;

  const { stats, received, sent } = data;
  const waiting = received.filter((r) => r.status === 'pending').slice(0, 5);
  const active = [
    ...received.filter((r) => r.status === 'approved').map((r) => ({ ...r, role: 'lending', other: r.borrower })),
    ...sent.filter((r) => r.status === 'approved').map((r) => ({ ...r, role: 'borrowing', other: r.owner })),
  ];

  return (
    <div className="container section">
      <div className="page-head">
        <div>
          <h1>Hello, {user.name.split(' ')[0]}</h1>
          <p className="muted">Here is what is happening with your items and borrowings.</p>
        </div>
        <Link to="/items/new" className="btn btn-primary">List an item</Link>
      </div>

      <div className="stat-grid">
        <StatCard label="Items you listed" value={stats.totalItems} />
        <StatCard label="Available to borrow" value={stats.availableItems} />
        <StatCard label="Pending requests" value={stats.pendingRequests} tone="amber" hint="Waiting for your answer" />
        <StatCard label="Active borrowings" value={stats.activeBorrowings} tone="blue" />
        <StatCard label="Completed returns" value={stats.completedReturns} />
      </div>

      <div className="two-col">
        <section className="card panel">
          <div className="panel-head">
            <h2>Waiting for your answer</h2>
            <Link to="/requests">View all</Link>
          </div>
          {waiting.length === 0 ? (
            <EmptyState icon="✅" title="You are all caught up" text="New borrow requests for your items will show up here." />
          ) : (
            <ul className="list">
              {waiting.map((r) => (
                <li key={r._id}>
                  <div>
                    <strong>{r.item?.name}</strong>
                    <p className="muted small">{r.borrower?.name} wants it {formatRange(r.startDate, r.endDate)}</p>
                  </div>
                  <Link to="/requests" className="btn btn-ghost btn-sm">Review</Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card panel">
          <div className="panel-head">
            <h2>Active borrowings</h2>
            <Link to="/requests">View all</Link>
          </div>
          {active.length === 0 ? (
            <EmptyState icon="📦" title="Nothing on loan" text="Approved borrowings stay here until the item is returned." />
          ) : (
            <ul className="list">
              {active.map((r) => (
                <li key={r._id}>
                  <div>
                    <strong>{r.item?.name}</strong>
                    <p className="muted small">
                      {r.role === 'lending' ? `Lent to ${r.other?.name}` : `Borrowed from ${r.other?.name}`}, {formatRange(r.startDate, r.endDate)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
