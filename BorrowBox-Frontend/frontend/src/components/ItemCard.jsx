import { Link } from 'react-router-dom';
import ItemImage from './ItemImage';
import StatusBadge from './StatusBadge';

export default function ItemCard({ item, currentUserId }) {
  const isMine = item.owner?._id === currentUserId;

  return (
    <Link to={`/items/${item._id}`} className="item-card">
      <ItemImage item={item} />
      <div className="item-card-body">
        <div className="item-card-top">
          <span className="item-category">{item.category}</span>
          <StatusBadge status={item.availabilityStatus} />
        </div>
        <h3>{item.name}</h3>
        <p className="item-desc">{item.description}</p>
        <p className="item-owner">{isMine ? 'Listed by you' : `Shared by ${item.owner?.name || 'a neighbour'}`}</p>
      </div>
    </Link>
  );
}
