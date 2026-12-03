
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';

function BookDetail() {
  const { id } = useParams();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    setBook(null);

    api.get(`/books/${id}`)
      .then((response) => {
        setBook(response.data);
      })
      .catch((error) => {
        console.error('Error fetching book:', error);
        setError('We could not load this book. Please try again.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <main className="book-detail-state">
        <p>Loading book details...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="book-detail-state">
        <h2>Unable to load book</h2>
        <p>{error}</p>
        <Link to="/" className="detail-back-button">
          Back to Catalogue
        </Link>
      </main>
    );
  }

  if (!book) {
    return (
      <main className="book-detail-state">
        <h2>Book not found</h2>
        <p>The requested book may no longer be available.</p>
        <Link to="/" className="detail-back-button">
          Back to Catalogue
        </Link>
      </main>
    );
  }

  const isAvailable = book.availableCopies > 0;

  return (
    <main className="book-detail-page">
      <Link to="/" className="detail-back-link">
        ← Back to Catalogue
      </Link>

      <section className="book-detail-card">
        <div className="detail-cover-column">
          <div className="detail-book-cover">
            <span className="detail-cover-label">CAMPUS LIBRARY</span>
            <span className="detail-cover-icon">📖</span>
            <h2>{book.title}</h2>
            <p>{book.author}</p>
          </div>

          <div className={`detail-availability ${isAvailable ? 'in-stock' : 'out-of-stock'}`}>
            <span className="availability-dot" />
            {isAvailable ? 'Available for borrowing' : 'Currently unavailable'}
          </div>
        </div>

        <div className="detail-information">
          <span className="section-eyebrow">BOOK INFORMATION</span>

          <h1>{book.title}</h1>

          <p className="detail-author">
            Written by <strong>{book.author}</strong>
          </p>

          <div className="detail-description">
            <p>
              Explore this book from our library collection.
              Review its information and check its availability
              before submitting a borrowing request.
            </p>
          </div>

          <div className="detail-metadata">
            <div>
              <span>Genre</span>
              <strong>{book.genre?.name || 'Uncategorized'}</strong>
            </div>

            <div>
              <span>ISBN</span>
              <strong>{book.isbn || 'Not provided'}</strong>
            </div>

            <div>
              <span>Total Copies</span>
              <strong>{book.totalCopies}</strong>
            </div>

            <div>
              <span>Available Copies</span>
              <strong>{book.availableCopies}</strong>
            </div>
          </div>

          <div className="detail-note">
            <span>📚</span>
            <p>
              {isAvailable
                ? 'This book has copies available in the library collection.'
                : 'There are currently no available copies of this book.'}
            </p>
          </div>

          <Link to="/" className="detail-catalogue-button">
            Continue Exploring Books →
          </Link>
        </div>
      </section>
    </main>
  );
}

export default BookDetail;
