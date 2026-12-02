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
        </Routes>
      </div>
    </ReadingListProvider>
  );
}

export default App;
