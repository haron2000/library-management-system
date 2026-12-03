
import { useEffect, useState } from 'react';
import api from '../services/api';

function getMonday(date) {
  const result = new Date(date);
  const day = result.getDay();

  result.setDate(result.getDate() - (day === 0 ? 6 : day - 1));
  result.setHours(0, 0, 0, 0);

  return result;
}

function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function formatTime(time) {
  return String(time).slice(11, 16);
}

function formatDate(date) {
  return String(date).slice(0, 10);
}

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const [weekStart, setWeekStart] = useState(() =>
    getMonday(new Date())
  );

  const fetchBookings = async () => {
    try {
      setError('');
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

  const weekDays = Array.from({ length: 7 }, (_, index) =>
    addDays(weekStart, index)
  );

  const weekEnd = weekDays[6];

  const changeWeek = (amount) => {
    setWeekStart((current) => addDays(current, amount * 7));
  };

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

  const weekLabel = `${weekStart.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  })} – ${weekEnd.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })}`;

  if (loading) return <main><p>Loading bookings...</p></main>;

  return (
    <main className="admin-bookings-page">
      <div className="admin-page-heading">
        <div>
          <h1>Space Bookings</h1>
          <p>View and manage library study-space reservations.</p>
        </div>
      </div>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      {/* Weekly Calendar */}
      <section className="booking-calendar-section">
        <div className="calendar-heading">
          <div>
            <h2>Weekly Booking Calendar</h2>
            <p>{weekLabel}</p>
          </div>

          <div className="calendar-navigation">
            <button onClick={() => changeWeek(-1)}>
              Previous
            </button>

            <button
              onClick={() => setWeekStart(getMonday(new Date()))}
            >
              This Week
            </button>

            <button onClick={() => changeWeek(1)}>
              Next
            </button>
          </div>
        </div>

        <div className="booking-calendar">
          {weekDays.map((day) => {
            const dateKey = getDateKey(day);

            const dayBookings = bookings.filter(
              (booking) => formatDate(booking.date) === dateKey
            );

            const isToday = dateKey === getDateKey(new Date());

            return (
              <div className="calendar-day" key={dateKey}>
                <div className={`calendar-day-header ${isToday ? 'today' : ''}`}>
                  <span>
                    {day.toLocaleDateString('en-GB', {
                      weekday: 'short',
                    })}
                  </span>

                  <strong>{day.getDate()}</strong>
                </div>

                <div className="calendar-day-bookings">
                  {dayBookings.length === 0 ? (
                    <p className="no-day-bookings">No bookings</p>
                  ) : (
                    dayBookings.map((booking) => (
                      <div
                        key={booking.id}
                        className={`calendar-booking ${booking.status.toLowerCase()}`}
                      >
                        <strong>{booking.space?.name}</strong>

                        <span>
                          {formatTime(booking.startTime)} –{' '}
                          {formatTime(booking.endTime)}
                        </span>

                        <span>{booking.user?.name}</span>

                        <small>{booking.status}</small>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="calendar-legend">
          <span><i className="legend-pending"></i> Pending</span>
          <span><i className="legend-confirmed"></i> Confirmed</span>
          <span><i className="legend-cancelled"></i> Cancelled</span>
        </div>
      </section>

      {/* Booking Management Table */}
      <section className="booking-management-section">
        <h2>All Bookings</h2>

        {bookings.length === 0 ? (
          <p>No bookings found.</p>
        ) : (
          <div className="booking-table-wrapper">
            <table className="booking-table">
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
                    <td>{formatDate(booking.date)}</td>
                    <td>{formatTime(booking.startTime)}</td>
                    <td>{formatTime(booking.endTime)}</td>

                    <td>
                      <span className={`booking-status ${booking.status.toLowerCase()}`}>
                        {booking.status}
                      </span>
                    </td>

                    <td>
                      {booking.status === 'PENDING' ? (
                        <div className="booking-actions">
                          <button
                            className="confirm-button"
                            disabled={updatingId === booking.id}
                            onClick={() =>
                              updateStatus(booking.id, 'CONFIRMED')
                            }
                          >
                            Confirm
                          </button>

                          <button
                            className="cancel-button"
                            disabled={updatingId === booking.id}
                            onClick={() =>
                              updateStatus(booking.id, 'CANCELLED')
                            }
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <span className="no-actions">
                          No actions available
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminBookings;
