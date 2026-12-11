import { useState } from 'react';
import { useParams } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useFetch from '../hooks/useFetch';
import * as reviewService from '../services/reviewService';
import * as authService from '../services/authService';
import { getErrorMessage } from '../services/api';
import { Stars } from '../components/Stars';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import EmptyState from '../components/EmptyState';
import { formatDate } from '../utils/format';

// /profile shows your own profile, /users/:id shows a neighbour's profile
export default function Profile() {
  const { id } = useParams();
  const { user, updateUser } = useAuth();
  const userId = id || user._id;
  const isMe = userId === user._id;

  const { data, loading, error } = useFetch(() => reviewService.getUserReviews(userId), [userId]);
  const [name, setName] = useState(user.name);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);
  const [profileName, setProfileName] = useState(null);

  if (loading) return <Loader label="Loading profile..." />;
  if (error) return <div className="container section"><Alert>{error}</Alert></div>;

  const { reviews, reputation } = data;
  const displayName = isMe ? profileName || user.name : data.user.name;

  const handleSave = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) return setMessage({ type: 'error', text: 'Name must be at least 2 characters' });
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const updated = await authService.updateMe({ name: name.trim() });
      updateUser(updated);
      setProfileName(updated.name);
      setMessage({ type: 'success', text: 'Profile updated.' });
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container section narrow">
      <div className="card panel profile-head">
        <div className="avatar" aria-hidden="true">{displayName.charAt(0).toUpperCase()}</div>
        <div>
          <h1>{displayName}</h1>
          <p className="muted small">Member since {formatDate(data.user.createdAt)}</p>
          {reputation.count > 0 ? (
            <p><Stars value={reputation.average} /> {reputation.average} from {reputation.count} review{reputation.count > 1 ? 's' : ''}</p>
          ) : (
            <p className="muted">No reviews yet</p>
          )}
        </div>
      </div>

      {isMe && (
        <form className="form card panel" onSubmit={handleSave} noValidate>
          <h2>Your details</h2>
          <Alert type={message.type || 'info'}>{message.text}</Alert>
          <div className="field">
            <label htmlFor="profile-name">Name</label>
            <input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="profile-email">Email</label>
            <input id="profile-email" value={user.email} disabled />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
        </form>
      )}

      <h2 className="reviews-title">Reviews</h2>
      {reviews.length === 0 ? (
        <EmptyState icon="⭐" title="No reviews yet" text="Reviews appear after a borrowed item has been returned." />
      ) : (
        <ul className="review-list">
          {reviews.map((r) => (
            <li key={r._id} className="card panel">
              <div className="review-head">
                <Stars value={r.rating} />
                <span className="muted small">{formatDate(r.createdAt)}</span>
              </div>
              {r.comment && <p>{r.comment}</p>}
              <p className="muted small">
                {r.reviewer?.name}{r.item ? `, about ${r.item.name}` : ''}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
