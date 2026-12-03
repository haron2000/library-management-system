import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import AdminLayout from "./components/AdminLayout";

import HomePage from "./pages/HomePage";
import BookDetail from "./pages/BookDetail";
import ReadingListPage from "./pages/ReadingListPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import SpaceBookingPage from "./pages/SpaceBookingPage";

import ProtectedRoute from "./components/ProtectedRoute";
import { ReadingListProvider } from "./context/ReadingListContext";

import AdminDashboard from "./pages/AdminDashboard";
import AdminBorrowRequests from "./pages/AdminBorrowRequests";
import AdminBookings from "./pages/AdminBookings";
import MyLibraryPage from "./pages/MyLibraryPage";

function App() {
  return (
    <ReadingListProvider>
      <Navbar />

      <Routes>
        {/* Public library pages */}
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Patron pages */}
        <Route
          path="/reading-list"
          element={
            <ProtectedRoute allowedRoles={["PATRON"]}>
              <ReadingListPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/spaces/booking"
          element={
            <ProtectedRoute allowedRoles={["PATRON"]}>
              <SpaceBookingPage />
            </ProtectedRoute>
          }
        />

        {/* Librarian portal */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["LIBRARIAN"]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="borrow-requests" element={<AdminBorrowRequests />} />
          <Route path="bookings" element={<AdminBookings />} />
        </Route>
        <Route
          path="/my-library"
          element={
            <ProtectedRoute allowedRoles={["PATRON"]}>
              <MyLibraryPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </ReadingListProvider>
  );
}

export default App;
