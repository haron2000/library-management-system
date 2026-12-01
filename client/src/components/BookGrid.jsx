import BookSkeleton from "./BookSkeleton";
import { useEffect, useState } from "react";
import api from "../services/api";
import BookCard from "./BookCard";

function BookGrid({ search, selectedGenre, sortBy, sortOrder }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  // Reset to page 1 when search or genre changes
  useEffect(() => {
    setPage(1);
  }, [search, selectedGenre, page, sortBy, sortOrder]);

  // Fetch books
  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError("");

    api
      .get("/books", {
        params: {
          search,
          genreId: selectedGenre,
          page,
          limit: 10,
          sortBy,
          sortOrder,
        },
      })
      .then((response) => {
        if (cancelled) return;

        setBooks(response.data.data);
        setPagination(response.data.pagination);
      })
      .catch((error) => {
        if (cancelled) return;

        console.error("Error fetching books:", error);
        setError("Failed to load books. Please try again.");
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [search, selectedGenre, page, sortBy, sortOrder]);

  if (loading) {
    return (
      <div className="book-grid">
        {Array.from({ length: 6 }).map((_, index) => (
          <BookSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (books.length === 0) {
    return <p>No books found.</p>;
  }

  return (
    <div>
      <div className="book-grid">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>

      {pagination && (
        <div style={{ marginTop: "25px", textAlign: "center" }}>
          <button onClick={() => setPage(page - 1)} disabled={page === 1}>
            Previous
          </button>

          <span style={{ margin: "0 15px" }}>
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <button
            onClick={() => setPage(page + 1)}
            disabled={page === pagination.totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default BookGrid;
