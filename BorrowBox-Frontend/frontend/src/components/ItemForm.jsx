import { useState } from 'react';
import { CATEGORIES } from '../utils/constants';
import { getErrorMessage } from '../services/api';
import Alert from './Alert';

const EMPTY = { name: '', description: '', category: '', imageUrl: '', availabilityStatus: 'available' };

// Used for both "Add item" and "Edit item". onSubmit receives the cleaned form values.
export default function ItemForm({ initial, onSubmit, submitLabel = 'Save item' }) {
  const [values, setValues] = useState({ ...EMPTY, ...initial });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const validate = () => {
    const found = {};
    const name = values.name.trim();
    const description = values.description.trim();
    if (name.length < 2 || name.length > 80) found.name = 'Item name must be 2-80 characters';
    if (description.length < 10) found.description = 'Please describe the item in at least 10 characters';
    if (description.length > 1000) found.description = 'Description must be 1000 characters or fewer';
    if (!CATEGORIES.includes(values.category)) found.category = 'Please choose a category';
    if (values.imageUrl.trim() && !/^https?:\/\/\S+$/.test(values.imageUrl.trim())) {
      found.imageUrl = 'Image URL must start with http:// or https://';
    }
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    setServerError('');
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        name: values.name.trim(),
        description: values.description.trim(),
        category: values.category,
        imageUrl: values.imageUrl.trim(),
        availabilityStatus: values.availabilityStatus,
      });
    } catch (err) {
      setServerError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <form className="form card" onSubmit={handleSubmit} noValidate>
      <Alert>{serverError}</Alert>

      <div className="field">
        <label htmlFor="name">Item name</label>
        <input id="name" name="name" value={values.name} onChange={handleChange} placeholder="e.g. Extension ladder" />
        {errors.name && <p className="field-error">{errors.name}</p>}
      </div>

      <div className="field">
        <label htmlFor="category">Category</label>
        <select id="category" name="category" value={values.category} onChange={handleChange}>
          <option value="">Choose a category</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        {errors.category && <p className="field-error">{errors.category}</p>}
      </div>

      <div className="field">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          rows="5"
          value={values.description}
          onChange={handleChange}
          placeholder="Condition, size, anything a borrower should know"
        />
        {errors.description && <p className="field-error">{errors.description}</p>}
      </div>

      <div className="field">
        <label htmlFor="imageUrl">Image URL (optional)</label>
        <input id="imageUrl" name="imageUrl" value={values.imageUrl} onChange={handleChange} placeholder="https://..." />
        {errors.imageUrl && <p className="field-error">{errors.imageUrl}</p>}
      </div>

      <div className="field">
        <label htmlFor="availabilityStatus">Availability</label>
        <select id="availabilityStatus" name="availabilityStatus" value={values.availabilityStatus} onChange={handleChange}>
          <option value="available">Available to borrow</option>
          <option value="unavailable">Not available right now</option>
        </select>
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}
