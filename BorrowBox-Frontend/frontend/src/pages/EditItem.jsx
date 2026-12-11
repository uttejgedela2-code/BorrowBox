import { Link, useNavigate, useParams } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useFetch from '../hooks/useFetch';
import * as itemService from '../services/itemService';
import ItemForm from '../components/ItemForm';
import Loader from '../components/Loader';
import Alert from '../components/Alert';

export default function EditItem() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: item, loading, error } = useFetch(() => itemService.getItem(id), [id]);

  if (loading) return <Loader label="Loading item..." />;
  if (error) return <div className="container section narrow"><Alert>{error}</Alert></div>;
  if (item.owner._id !== user._id) {
    return (
      <div className="container section narrow">
        <Alert>You can only edit your own items.</Alert>
        <Link to={`/items/${id}`}>Back to item</Link>
      </div>
    );
  }

  const handleSubmit = async (values) => {
    await itemService.updateItem(id, values);
    navigate(`/items/${id}`);
  };

  return (
    <div className="container section narrow">
      <h1>Edit item</h1>
      <ItemForm
        initial={{
          name: item.name,
          description: item.description,
          category: item.category,
          imageUrl: item.imageUrl,
          availabilityStatus: item.availabilityStatus,
        }}
        onSubmit={handleSubmit}
        submitLabel="Save changes"
      />
    </div>
  );
}
