
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function BookCard({ book }) {
  const { readingList, dispatch } = useReadingList();

  const isAdded = readingList.some(
    (item) => item.id === book.id
  );

  const isAvailable = book.availableCopies > 0;

  const handleAddToReadingList = () => {
    if (isAdded) return;

    dispatch({
      type: 'ADD_BOOK',
      payload: book,
    });
  };

  return (
    <article className="book-card">
      <div className="book-cover">
        <div className="book-cover-decoration">
          <span>📖</span>
          <small>CAMPUS LIBRARY</small>
        </div>

        <div className="book-cover-title">
          {book.title}
        </div>

        <div className="book-cover-author">
          {book.author}
        </div>
      </div>

      <div className="book-card-content">
        <span className="book-genre">
          {book.genre?.name || 'Uncategorized'}
        </span>

        <h3>{book.title}</h3>

        <p className="book-author">
          by {book.author}
        </p>

        <div className="book-availability">
          <span className={`availability-dot ${isAvailable ? 'available' : 'unavailable'}`} />
          <span>
            {isAvailable
              ? `${book.availableCopies} copies available`
              : 'Currently unavailable'}
          </span>
        </div>

        <div className="book-card-actions">
          <Link
            to={`/books/${book.id}`}
            className="book-details-button"
          >
            View Details
          </Link>

          <button
            onClick={handleAddToReadingList}
            disabled={isAdded}
            className={`reading-list-button ${isAdded ? 'added' : ''}`}
          >
            {isAdded ? '✓ Added' : '+ Reading List'}
          </button>
        </div>
      </div>
    </article>
  );
}

export default BookCard;
