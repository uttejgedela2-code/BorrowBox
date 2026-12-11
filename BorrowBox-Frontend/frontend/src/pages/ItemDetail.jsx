import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useFetch from '../hooks/useFetch';
import * as itemService from '../services/itemService';
import * as borrowService from '../services/borrowService';
import { getErrorMessage } from '../services/api';
import ItemImage from '../components/ItemImage';
import StatusBadge from '../components/StatusBadge';
import AvailabilityCalendar from '../components/AvailabilityCalendar';
import { Stars } from '../components/Stars';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import { formatRange, todayInputValue } from '../utils/format';

export default function ItemDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: item, loading, error, reload } = useFetch(() => itemService.getItem(id), [id]);

  const [form, setForm] = useState({ startDate: '', endDate: '', message: '' });
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');

  if (loading) return <Loader label="Loading item..." />;
  if (error) return <div className="container section"><Alert>{error}</Alert><Link to="/items">Back to items</Link></div>;

  const isOwner = item.owner._id === user._id;
  const canRequest = !isOwner && item.availabilityStatus === 'available';

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleRequest = async (e) => {
    e.preventDefault();
    setFormError('');
    setNotice('');
    if (!form.startDate || !form.endDate) return setFormError('Please choose both a start and an end date');
    if (form.startDate < todayInputValue()) return setFormError('Start date cannot be in the past');
    if (form.endDate < form.startDate) return setFormError('End date must be on or after the start date');

    setSubmitting(true);
    try {
      await borrowService.createRequest({ itemId: item._id, ...form, message: form.message.trim() });
      setNotice('Request sent. The owner will approve or reject it soon. You can track it under Requests.');
      setForm({ startDate: '', endDate: '', message: '' });
      reload();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this item? Its past requests will be removed too.')) return;
    try {
      await itemService.deleteItem(item._id);
      navigate('/my-items');
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  return (
    <div className="container section">
      <Link to="/items" className="back-link">Back to items</Link>
      <div className="detail-grid">
        <div>
          <ItemImage item={item} className="item-thumb-large" />
          <div className="detail-head">
            <div>
              <span className="item-category">{item.category}</span>
              <h1>{item.name}</h1>
            </div>
            <StatusBadge status={item.availabilityStatus} />
          </div>
          <p className="detail-desc">{item.description}</p>

          {isOwner && (
            <div className="card panel">
              <p>This is your item.</p>
              <Alert>{actionError}</Alert>
              <div className="row-actions">
                <Link to={`/items/${item._id}/edit`} className="btn btn-outline">Edit item</Link>
                <button type="button" className="btn btn-outline-danger" onClick={handleDelete}>Delete item</button>
              </div>
            </div>
          )}
        </div>

        <aside className="detail-side">
          <div className="card panel">
            <p className="muted small">Shared by</p>
            <p>
              <Link to={`/users/${item.owner._id}`} className="owner-name">{item.owner.name}</Link>
            </p>
            {item.ownerReputation.count > 0 ? (
              <p className="small">
                <Stars value={item.ownerReputation.average} /> {item.ownerReputation.average} ({item.ownerReputation.count} review{item.ownerReputation.count > 1 ? 's' : ''})
              </p>
            ) : (
              <p className="muted small">No reviews yet</p>
            )}
          </div>

          {canRequest && (
            <form className="form card panel" onSubmit={handleRequest} noValidate>
              <h2>Request to borrow</h2>
              <Alert>{formError}</Alert>
              <Alert type="success">{notice}</Alert>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="startDate">From</label>
                  <input id="startDate" name="startDate" type="date" min={todayInputValue()} value={form.startDate} onChange={handleChange} />
                </div>
                <div className="field">
                  <label htmlFor="endDate">Until</label>
                  <input id="endDate" name="endDate" type="date" min={form.startDate || todayInputValue()} value={form.endDate} onChange={handleChange} />
                </div>
              </div>
              <div className="field">
                <label htmlFor="message">Message to the owner (optional)</label>
                <textarea id="message" name="message" rows="3" maxLength="300" value={form.message} onChange={handleChange} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send request'}
              </button>
            </form>
          )}
          {!isOwner && !canRequest && <Alert type="info">The owner has marked this item as not available right now.</Alert>}

          <div className="card panel">
            <h2>Availability</h2>
            <AvailabilityCalendar bookings={item.bookings} />
            {item.bookings.length > 0 && (
              <ul className="booking-list">
                {item.bookings.map((b) => (
                  <li key={b._id}>Booked {formatRange(b.startDate, b.endDate)}</li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
