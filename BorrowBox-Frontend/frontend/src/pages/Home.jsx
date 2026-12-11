import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { CATEGORIES, CATEGORY_ICONS } from '../utils/constants';

const STEPS = [
  { title: 'List what you own', text: 'Add the ladder, drill or projector that spends most of the year in a cupboard.' },
  { title: 'Request what you need', text: 'Pick your dates and send a request to the neighbour who owns it.' },
  { title: 'Hand over and hand back', text: 'The owner approves, you borrow, and the owner confirms when it comes back.' },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <h1>Borrow it from a neighbour. Lend what is gathering dust.</h1>
            <p className="hero-text">
              BorrowBox helps people on the same street share ladders, drills, projectors, books and camping gear,
              so nobody has to buy something they will use twice.
            </p>
            <div className="hero-actions">
              {user ? (
                <>
                  <Link to="/items" className="btn btn-primary btn-lg">Browse items</Link>
                  <Link to="/items/new" className="btn btn-outline btn-lg">List an item</Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg">Create a free account</Link>
                  <Link to="/login" className="btn btn-outline btn-lg">Log in</Link>
                </>
              )}
            </div>
          </div>
          <div className="hero-panel card" aria-label="Things neighbours share">
            <p className="hero-panel-title">What your street could share</p>
            <ul className="category-grid">
              {CATEGORIES.map((c) => (
                <li key={c}>
                  <span aria-hidden="true">{CATEGORY_ICONS[c]}</span> {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="container section">
        <h2>How it works</h2>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className="step card">
              <span className="step-number">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
