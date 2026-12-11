import { useState } from 'react';
import { CATEGORY_ICONS } from '../utils/constants';

// Shows the item photo, or a category icon when there is no photo (or the URL is broken)
export default function ItemImage({ item, className = '' }) {
  const [failed, setFailed] = useState(false);
  const showImage = item.imageUrl && !failed;

  return (
    <div className={`item-thumb ${className}`}>
      {showImage ? (
        <img src={item.imageUrl} alt={item.name} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <span className="item-thumb-icon" aria-hidden="true">{CATEGORY_ICONS[item.category] || '📦'}</span>
      )}
    </div>
  );
}
