
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function ReadingListPage() {
  const { readingList, dispatch } = useReadingList();

  const handleRemove = (bookId) => {
    dispatch({
      type: 'REMOVE_BOOK',
      payload: bookId,
    });
  };

  const handleClear = () => {
    dispatch({ type: 'CLEAR_LIST' });
  };

  return (
    <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '30px 20px' }}>
      <h1>My Reading List</h1>

      {readingList.length === 0 ? (
        <p>Your reading list is empty. Explore the catalogue and add some books!</p>
      ) : (
        <>
          <p>You have {readingList.length} book(s) in your reading list.</p>

          <button onClick={handleClear}>
            Clear Reading List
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

                <button onClick={() => handleRemove(book.id)}>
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
