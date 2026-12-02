
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function BookCard({ book }) {
  const { readingList, dispatch } = useReadingList();

  const isAdded = readingList.some(
    (item) => item.id === book.id
  );

  const handleAddToReadingList = () => {
    dispatch({
      type: 'ADD_BOOK',
      payload: book,
    });
  };

  return (
    <div className="book-card">
      <h3>{book.title}</h3>
      <p>Author: {book.author}</p>
      <p>ISBN: {book.isbn}</p>
      <p>Available copies: {book.availableCopies}</p>
      <p>Genre: {book.genre?.name || 'Uncategorized'}</p>

      <button
        onClick={handleAddToReadingList}
        disabled={isAdded}
      >
        {isAdded ? 'Added to Reading List' : 'Add to Reading List'}
      </button>

      <br />

      <Link to={`/books/${book.id}`}>View Details</Link>
    </div>
  );
}

export default BookCard;
