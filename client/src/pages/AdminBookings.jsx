
import { useEffect, useState } from 'react';
import api from '../services/api';

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchBookings = async () => {
    try {
      const response = await api.get('/bookings/admin/bookings');
      setBookings(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load bookings.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    setError('');
    setMessage('');

    try {
      await api.patch(`/bookings/admin/bookings/${id}`, { status });

      setMessage(`Booking successfully ${status.toLowerCase()}.`);
      await fetchBookings();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to update booking.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <p>Loading bookings...</p>;

  return (
    <main>
      <h1>Space Bookings</h1>
      <p>View and manage library space reservations.</p>

      {message && <p style={{ color: 'green' }}>{message}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {bookings.length === 0 ? (
        <p>No bookings found.</p>
      ) : (
        <table border="1" cellPadding="10">
          <thead>
            <tr>
              <th>Patron</th>
              <th>Space</th>
              <th>Date</th>
              <th>Start Time</th>
              <th>End Time</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>{booking.user?.name}</td>
                <td>{booking.space?.name}</td>
                <td>{String(booking.date).slice(0, 10)}</td>
                <td>{String(booking.startTime).slice(11, 16)}</td>
                <td>{String(booking.endTime).slice(11, 16)}</td>
                <td>{booking.status}</td>

                <td>
                  {booking.status === 'PENDING' ? (
                    <>
                      <button
                        disabled={updatingId === booking.id}
                        onClick={() =>
                          updateStatus(booking.id, 'CONFIRMED')
                        }
                      >
                        Confirm
                      </button>

                      <button
                        disabled={updatingId === booking.id}
                        onClick={() =>
                          updateStatus(booking.id, 'CANCELLED')
                        }
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <span>No actions available</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

export default AdminBookings;
