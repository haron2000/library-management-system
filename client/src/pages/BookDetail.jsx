import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';

function BookDetail() {
  const { id } = useParams();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/books/${id}`)
      .then((response) => {
        setBook(response.data);
      })
      .catch((error) => {
        console.error('Error fetching book:', error);
        setError('Failed to load book details.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return <p>Loading book details...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!book) {
    return <p>Book not found.</p>;
  }

  return (
    <div>
      <Link to="/">← Back to Catalogue</Link>

      <h1>{book.title}</h1>

      <p><strong>Author:</strong> {book.author}</p>

      <p><strong>ISBN:</strong> {book.isbn}</p>

      <p><strong>Genre:</strong> {book.genre?.name || 'Uncategorized'}</p>

      <p><strong>Total Copies:</strong> {book.totalCopies}</p>

      <p><strong>Available Copies:</strong> {book.availableCopies}</p>
    </div>
  );
}

export default BookDetail;