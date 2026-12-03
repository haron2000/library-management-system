import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import BookDetail from "./pages/BookDetail";
import ReadingListPage from "./pages/ReadingListPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProtectedRoute from "./components/ProtectedRoute";
import SpaceBookingPage from "./pages/SpaceBookingPage";
import { ReadingListProvider } from "./context/ReadingListContext";
import AdminDashboard from "./pages/AdminDashboard";
import AdminBorrowRequests from './pages/AdminBorrowRequests';
import AdminBookings from './pages/AdminBookings';

function App() {
  return (
    <ReadingListProvider>
      <div>
        <Navbar />

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />

          <Route
            path="/reading-list"
            element={
              <ProtectedRoute>
                <ReadingListPage />
              </ProtectedRoute>
            }
          />
          <Route 
             path="/spaces/booking" 
             element={
              <ProtectedRoute>
                <SpaceBookingPage />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['LIBRARIAN']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/borrow-requests"
            element={
              <ProtectedRoute allowedRoles={['LIBRARIAN']}>
                <AdminBorrowRequests />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <ProtectedRoute allowedRoles={['LIBRARIAN']}>
                <AdminBookings />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </ReadingListProvider>
  );
}

export default App;
