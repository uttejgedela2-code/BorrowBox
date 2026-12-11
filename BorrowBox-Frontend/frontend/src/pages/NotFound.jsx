import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';

export default function NotFound() {
  return (
    <div className="container section">
      <EmptyState icon="🧭" title="Page not found" text="The page you are looking for does not exist or has moved.">
        <Link to="/" className="btn btn-primary">Go home</Link>
      </EmptyState>
    </div>
  );
}
