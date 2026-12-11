import { useState } from 'react';
import * as reviewService from '../services/reviewService';
import { getErrorMessage } from '../services/api';
import { StarInput } from './Stars';
import Alert from './Alert';

// mode 'sent'     -> the logged-in user was the borrower and reviews the owner
// mode 'received' -> the logged-in user was the owner and reviews the borrower
export default function ReviewModal({ request, mode, onClose, onDone }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const personName = mode === 'sent' ? request.owner?.name : request.borrower?.name;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating < 1) {
      setError('Please choose a star rating');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await reviewService.createReview({ borrowRequestId: request._id, rating, comment: comment.trim() });
      onDone();
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal card" role="dialog" aria-modal="true" aria-labelledby="review-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="review-title">Review {personName}</h2>
        <p className="muted">How was borrowing "{request.item?.name}"?</p>
        <form className="form" onSubmit={handleSubmit}>
          <Alert>{error}</Alert>
          <StarInput value={rating} onChange={setRating} />
          <div className="field">
            <label htmlFor="review-comment">Comment (optional)</label>
            <textarea id="review-comment" rows="4" maxLength="500" value={comment} onChange={(e) => setComment(e.target.value)} />
          </div>
          <div className="row-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
