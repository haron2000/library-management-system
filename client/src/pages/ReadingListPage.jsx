
import { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function ReadingListPage() {
  const { readingList, dispatch } = useReadingList();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleRemove = (bookId) => {
    dispatch({
      type: 'REMOVE_BOOK',
      payload: bookId,
    });
  };

  const handleClear = () => {
    dispatch({ type: 'CLEAR_LIST' });
  };

  const handleBorrowRequest = async () => {
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const token = localStorage.getItem('access_token');

      if (!token) {
        throw new Error('Please log in to request books.');
      }

      const bookIds = readingList.map((book) => book.id);

      const response = await axios.post(
        'http://localhost:3000/borrow-requests',
        { bookIds },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage(response.data.message || 'Borrowing requests submitted successfully!');

      dispatch({ type: 'CLEAR_LIST' });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Failed to submit borrowing requests.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '30px 20px' }}>
      <h1>My Reading List</h1>

      {message && <p style={{ color: 'green' }}>{message}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {readingList.length === 0 ? (
        <p>Your reading list is empty. Explore the catalogue and add some books!</p>
      ) : (
        <>
          <p>You have {readingList.length} book(s) in your reading list.</p>

          <button onClick={handleClear} disabled={loading}>
            Clear Reading List
          </button>

          <button
            onClick={handleBorrowRequest}
            disabled={loading}
            style={{ marginLeft: '10px' }}
          >
            {loading ? 'Submitting...' : 'Request to Borrow'}
          </button>

          <div className="book-grid">
            {readingList.map((book) => (
              <div className="book-card" key={book.id}>
                <h3>{book.title}</h3>
                <p>Author: {book.author}</p>
                <p>Genre: {book.genre?.name || 'Uncategorized'}</p>

                <Link to={`/books/${book.id}`}>
                  View Details
                </Link>

                <br />

                <button
                  onClick={() => handleRemove(book.id)}
                  disabled={loading}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}

export default ReadingListPage;
