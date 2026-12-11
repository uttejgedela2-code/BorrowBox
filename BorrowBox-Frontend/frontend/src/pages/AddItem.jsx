import { useNavigate } from 'react-router-dom';
import * as itemService from '../services/itemService';
import ItemForm from '../components/ItemForm';

export default function AddItem() {
  const navigate = useNavigate();

  const handleSubmit = async (values) => {
    const item = await itemService.createItem(values);
    navigate(`/items/${item._id}`);
  };

  return (
    <div className="container section narrow">
      <h1>List an item</h1>
      <p className="muted">Tell your neighbours what you are happy to lend.</p>
      <ItemForm onSubmit={handleSubmit} submitLabel="List item" />
    </div>
  );
}
