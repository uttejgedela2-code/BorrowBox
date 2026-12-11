import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Items from './pages/Items';
import ItemDetail from './pages/ItemDetail';
import AddItem from './pages/AddItem';
import EditItem from './pages/EditItem';
import MyItems from './pages/MyItems';
import Requests from './pages/Requests';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

const protectedPage = (element) => <ProtectedRoute>{element}</ProtectedRoute>;

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/dashboard" element={protectedPage(<Dashboard />)} />
          <Route path="/items" element={protectedPage(<Items />)} />
          <Route path="/items/new" element={protectedPage(<AddItem />)} />
          <Route path="/items/:id" element={protectedPage(<ItemDetail />)} />
          <Route path="/items/:id/edit" element={protectedPage(<EditItem />)} />
          <Route path="/my-items" element={protectedPage(<MyItems />)} />
          <Route path="/requests" element={protectedPage(<Requests />)} />
          <Route path="/profile" element={protectedPage(<Profile />)} />
          <Route path="/users/:id" element={protectedPage(<Profile />)} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
