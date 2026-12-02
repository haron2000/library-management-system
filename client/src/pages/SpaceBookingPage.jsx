
import { useState } from 'react';

function SpaceBookingPage() {
  const [formData, setFormData] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  });

  const [message, setMessage] = useState('');

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    setMessage('');

    if (formData.endTime <= formData.startTime) {
      setMessage('End time must be later than start time.');
      return;
    }

    console.log('Booking details:', formData);

    setMessage('Booking request submitted successfully!');
  };

  return (
    <main>
      <h1>Book a Study Space</h1>
      <p>Select a study space and your preferred booking time.</p>

      <form onSubmit={handleSubmit}>
        <div>
          <label>Study Space</label>
          <select
            name="spaceId"
            value={formData.spaceId}
            onChange={handleChange}
            required
          >
            <option value="">Select a study space</option>
            <option value="1">Room A - 4 seats</option>
            <option value="2">Room B - 8 seats</option>
            <option value="3">Study Hall - 20 seats</option>
          </select>
        </div>

        <div>
          <label>Booking Date</label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>Start Time</label>
          <input
            type="time"
            name="startTime"
            value={formData.startTime}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>End Time</label>
          <input
            type="time"
            name="endTime"
            value={formData.endTime}
            onChange={handleChange}
            required
          />
        </div>

        {message && <p>{message}</p>}

        <button type="submit">Request Booking</button>
      </form>
    </main>
  );
}

export default SpaceBookingPage;
