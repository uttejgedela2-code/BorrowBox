import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useFetch from '../hooks/useFetch';
import * as itemService from '../services/itemService';
import ItemCard from '../components/ItemCard';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import EmptyState from '../components/EmptyState';
import { CATEGORIES } from '../utils/constants';

export default function Items() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('');

  // Wait until the user stops typing before calling the API
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: items, loading, error } = useFetch(
    () => itemService.getItems({ search: debouncedSearch, category }),
    [debouncedSearch, category]
  );

  const filtering = Boolean(debouncedSearch || category);

  return (
    <div className="container section">
      <div className="page-head">
        <div>
          <h1>Browse items</h1>
          <p className="muted">Everything your neighbours are happy to lend.</p>
        </div>
        <Link to="/items/new" className="btn btn-primary">List an item</Link>
      </div>

      <div className="filters">
        <input
          type="search"
          placeholder="Search by name or description"
          aria-label="Search items"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="chips" role="group" aria-label="Filter by category">
          <button type="button" className={`chip ${category === '' ? 'active' : ''}`} onClick={() => setCategory('')}>All</button>
          {CATEGORIES.map((c) => (
            <button key={c} type="button" className={`chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <Alert>{error}</Alert>
      {loading && <Loader label="Finding items..." />}
      {!loading && !error && items.length === 0 && (
        <EmptyState
          icon="🔍"
          title={filtering ? 'No items match your search' : 'No items listed yet'}
          text={filtering ? 'Try a different word or clear the category filter.' : 'Be the first to share something with your neighbours.'}
        >
          {!filtering && <Link to="/items/new" className="btn btn-primary">List an item</Link>}
        </EmptyState>
      )}
      {!loading && items && items.length > 0 && (
        <div className="item-grid">
          {items.map((item) => (
            <ItemCard key={item._id} item={item} currentUserId={user._id} />
          ))}
        </div>
      )}
    </div>
  );
}
