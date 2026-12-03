
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';
import api from '../services/api';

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
    setMessage('');
    setError('');
  };

  const handleClear = () => {
    dispatch({ type: 'CLEAR_LIST' });
    setMessage('');
    setError('');
  };

  const handleBorrowRequest = async () => {
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const bookIds = readingList.map((book) => book.id);

      const response = await api.post('/borrow-requests', { bookIds });

      setMessage(
        response.data.message ||
        'Your borrowing requests have been submitted successfully!'
      );

      dispatch({ type: 'CLEAR_LIST' });

    } catch (err) {
      const errorMessage = err.response?.data?.message ||
        'Failed to submit borrowing requests. Please try again.';

      setError(
        Array.isArray(errorMessage)
          ? errorMessage.join(', ')
          : errorMessage
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="reading-list-page">

      <section className="reading-list-header">
        <div>
          <span className="section-eyebrow">YOUR PERSONAL COLLECTION</span>
          <h1>My Reading List</h1>
          <p>
            Keep track of books you are interested in and submit
            borrowing requests when you are ready.
          </p>
        </div>

        <div className="reading-list-header-icon">📚</div>
      </section>

      {message && (
        <div className="reading-alert success-alert">
          <span>✓</span>
          <p>{message}</p>
        </div>
      )}

      {error && (
        <div className="reading-alert error-alert">
          <span>!</span>
          <p>{error}</p>
        </div>
      )}

      {readingList.length === 0 ? (
        <section className="reading-empty-state">
          <div>📖</div>
          <h2>Your reading list is empty</h2>
          <p>
            You haven't saved any books yet. Explore the library
            catalogue and add books that interest you.
          </p>
          <Link to="/" className="reading-primary-button">
            Explore Books →
          </Link>
        </section>
      ) : (
        <>
          <section className="reading-summary">
            <div>
              <span>BOOKS SAVED</span>
              <strong>{readingList.length}</strong>
            </div>

            <p>
              Review your selections before submitting your
              borrowing request.
            </p>
          </section>

          <div className="reading-list-toolbar">
            <h2>Your Selected Books</h2>

            <div>
              <button
                className="reading-clear-button"
                onClick={handleClear}
                disabled={loading}
              >
                Clear List
              </button>

              <button
                className="reading-borrow-button"
                onClick={handleBorrowRequest}
                disabled={loading || readingList.length === 0}
              >
                {loading ? 'Submitting...' : 'Request to Borrow →'}
              </button>
            </div>
          </div>

          <div className="reading-books-grid">
            {readingList.map((book) => (
              <article className="reading-book-card" key={book.id}>
                <div className="reading-book-cover">
                  <span>📖</span>
                  <strong>{book.title}</strong>
                  <small>CAMPUS LIBRARY</small>
                </div>

                <div className="reading-book-info">
                  <span className="book-genre">
                    {book.genre?.name || 'Uncategorized'}
                  </span>

                  <h3>{book.title}</h3>
                  <p>by {book.author}</p>

                  <div className="reading-book-actions">
                    <Link to={`/books/${book.id}`}>
                      View Details
                    </Link>

                    <button
                      onClick={() => handleRemove(book.id)}
                      disabled={loading}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <div className="reading-list-footer">
        <Link to="/">← Return to Library Catalogue</Link>
      </div>

    </main>
  );
}

export default ReadingListPage;
