import { capitalize } from '../utils/format';

// Works for borrow request statuses (pending, approved, ...) and item statuses (available, unavailable)
export default function StatusBadge({ status, label }) {
  return <span className={`badge badge-${status}`}>{label || capitalize(status)}</span>;
}
