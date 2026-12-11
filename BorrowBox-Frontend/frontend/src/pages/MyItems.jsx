import { useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useFetch from '../hooks/useFetch';
import * as itemService from '../services/itemService';
import { getErrorMessage } from '../services/api';
import ItemCard from '../components/ItemCard';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import EmptyState from '../components/EmptyState';

export default function MyItems() {
  const { user } = useAuth();
  const { data: items, loading, error, reload } = useFetch(() => itemService.getMyItems());
  const [actionError, setActionError] = useState('');

  const toggleAvailability = async (item) => {
    setActionError('');
    try {
      const next = item.availabilityStatus === 'available' ? 'unavailable' : 'available';
      await itemService.updateItem(item._id, { availabilityStatus: next });
      reload();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}"? Its past requests will be removed too.`)) return;
    setActionError('');
    try {
      await itemService.deleteItem(item._id);
      reload();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  return (
    <div className="container section">
      <div className="page-head">
        <div>
          <h1>My items</h1>
          <p className="muted">Manage what you share with your neighbours.</p>
        </div>
        <Link to="/items/new" className="btn btn-primary">List an item</Link>
      </div>

      <Alert>{error || actionError}</Alert>
      {loading && <Loader label="Loading your items..." />}
      {!loading && !error && items.length === 0 && (
        <EmptyState icon="🧰" title="You have not listed anything yet" text="List your first item so neighbours can request it.">
          <Link to="/items/new" className="btn btn-primary">List an item</Link>
        </EmptyState>
      )}
      {!loading && items && items.length > 0 && (
        <div className="item-grid">
          {items.map((item) => (
            <div key={item._id} className="my-item">
              <ItemCard item={item} currentUserId={user._id} />
              <div className="row-actions">
                <Link to={`/items/${item._id}/edit`} className="btn btn-outline btn-sm">Edit</Link>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => toggleAvailability(item)}>
                  {item.availabilityStatus === 'available' ? 'Mark unavailable' : 'Mark available'}
                </button>
                <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(item)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
