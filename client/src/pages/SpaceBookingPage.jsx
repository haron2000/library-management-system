
import { useEffect, useState } from 'react';
import api from '../services/api';

function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [formData, setFormData] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchSpaces = async () => {
      try {
        const response = await api.get('/bookings/spaces');
        setSpaces(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load study spaces.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSpaces();
  }, []);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setMessage('');

    if (formData.endTime <= formData.startTime) {
      setError('End time must be later than start time.');
      return;
    }

    setSubmitting(true);

    try {
      await api.post('/bookings', {
        ...formData,
        spaceId: Number(formData.spaceId),
      });

      setMessage('Your study space booking was submitted successfully.');
      setFormData({
        spaceId: '',
        date: '',
        startTime: '',
        endTime: '',
      });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to submit booking.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <main><p>Loading study spaces...</p></main>;
  }

  return (
    <main className="booking-page">
      <h1>Book a Study Space</h1>
      <p>Reserve a suitable space for your individual or group study.</p>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      {spaces.length === 0 ? (
        <p>No study spaces are currently available.</p>
      ) : (
        <form className="booking-form" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="spaceId">Study Space</label>
            <select
              id="spaceId"
              name="spaceId"
              value={formData.spaceId}
              onChange={handleChange}
              required
            >
              <option value="">Select a study space</option>
              {spaces.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name} — {space.capacity} seats
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="date">Booking Date</label>
            <input
              id="date"
              type="date"
              name="date"
              min={new Date().toISOString().split('T')[0]}
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="startTime">Start Time</label>
            <input
              id="startTime"
              type="time"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="endTime">End Time</label>
            <input
              id="endTime"
              type="time"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Request Booking'}
          </button>
        </form>
      )}
    </main>
  );
}

export default SpaceBookingPage;
