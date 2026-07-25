import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Header from './components/Header';
import Footer from './components/Footer';
import { fetchMe } from './store/authSlice';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import BookPage from './pages/BookPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MyRentalsPage from './pages/MyRentalsPage';
import AccountHomePage from './pages/AccountHomePage';
import AccountProfilePage from './pages/AccountProfilePage';
import SupportPage from './pages/SupportPage';
import AdminLayout from './components/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminUserDetailPage from './pages/admin/AdminUserDetailPage';
import AdminLibrariesPage from './pages/admin/AdminLibrariesPage';
import AdminLibraryDetailPage from './pages/admin/AdminLibraryDetailPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import ManagerLayout from './components/ManagerLayout';
import ManagerDashboardPage from './pages/manager/ManagerDashboardPage';
import ManagerUsersPage from './pages/manager/ManagerUsersPage';
import ManagerUserDetailPage from './pages/manager/ManagerUserDetailPage';
import ManagerBooksPage from './pages/manager/ManagerBooksPage';
import ManagerLibraryCatalogPage from './pages/manager/ManagerLibraryCatalogPage';
import ManagerSettingsPage from './pages/manager/ManagerSettingsPage';
import BookingSuccessPage from './pages/BookingSuccessPage';
import NotFoundPage from './pages/NotFoundPage';

function PrivateRoute({ children, roles }) {
  const { user, loading } = useSelector((s) => s.auth);
  if (loading) return <div className="container"><p>Загрузка...</p></div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
}

function AppShell() {
  const location = useLocation();
  const isAuthModal = ['/login', '/register'].includes(location.pathname);
  const isAdmin = location.pathname.startsWith('/admin');
  const isManager = location.pathname.startsWith('/manager');
  const isAccount =
    location.pathname.startsWith('/account') || location.pathname.startsWith('/my-rentals');
  const isPanel = isAdmin || isManager;
  const isNotFound = ![
    '/',
    '/search',
    '/login',
    '/register',
    '/booking-success',
    '/account',
    '/account/profile',
    '/my-rentals',
    '/support',
    '/admin',
    '/manager',
  ].includes(location.pathname)
    && !location.pathname.startsWith('/books/')
    && !location.pathname.startsWith('/admin/')
    && !location.pathname.startsWith('/manager/');

  return (
    <>
      {!isPanel && !isAccount && !isNotFound && <Header />}
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/books/:id" element={<BookPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/booking-success" element={<BookingSuccessPage />} />
          <Route
            path="/account"
            element={
              <PrivateRoute roles={['client']}>
                <AccountHomePage />
              </PrivateRoute>
            }
          />
          <Route
            path="/account/profile"
            element={
              <PrivateRoute roles={['client']}>
                <AccountProfilePage />
              </PrivateRoute>
            }
          />
          <Route
            path="/my-rentals"
            element={
              <PrivateRoute roles={['client']}>
                <MyRentalsPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/support"
            element={
              <PrivateRoute roles={['client']}>
                <SupportPage mode="client" />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <PrivateRoute roles={['admin']}>
                <AdminLayout />
              </PrivateRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="users/:id" element={<AdminUserDetailPage />} />
            <Route path="libraries" element={<AdminLibrariesPage />} />
            <Route path="libraries/:id" element={<AdminLibraryDetailPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
          <Route
            path="/manager"
            element={
              <PrivateRoute roles={['manager']}>
                <ManagerLayout />
              </PrivateRoute>
            }
          >
            <Route index element={<ManagerDashboardPage />} />
            <Route path="users" element={<ManagerUsersPage />} />
            <Route path="users/:id" element={<ManagerUserDetailPage />} />
            <Route path="books" element={<ManagerBooksPage />} />
            <Route path="books/:id" element={<ManagerLibraryCatalogPage />} />
            <Route path="settings" element={<ManagerSettingsPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      {!isAuthModal && !isPanel && !isAccount && !isNotFound && <Footer />}
    </>
  );
}

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
