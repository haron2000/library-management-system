import { useEffect, useState } from 'react';
import api from '../services/api';

import SearchBar from '../components/SearchBar';
import GenreFilter from '../components/GenreFilter';
import BookGrid from '../components/BookGrid';

function HomePage() {
  // Search and filter states
  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [genres, setGenres] = useState([]);

  // Sorting states
  const [sortBy, setSortBy] = useState('title');
  const [sortOrder, setSortOrder] = useState('asc');

  // Fetch genres
  useEffect(() => {
    api.get('/genres')
      .then((response) => {
        setGenres(response.data);
      })
      .catch((error) => {
        console.error('Error fetching genres:', error);
      });
  }, []);

  return (
    <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '30px 20px' }}>
      <h1>Library Management System</h1>
      <p>Discover and explore our collection of books.</p>

      {/* Search */}
      <SearchBar
        search={search}
        setSearch={setSearch}
      />

      {/* Genre filter */}
      <GenreFilter
        genres={genres}
        selectedGenre={selectedGenre}
        setSelectedGenre={setSelectedGenre}
      />

      {/* Sorting controls */}
      <div>
        <label>Sort by: </label>

        <select
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value)}
        >
          <option value="title">Title</option>
          <option value="author">Author</option>
        </select>

        <select
          value={sortOrder}
          onChange={(event) => setSortOrder(event.target.value)}
        >
          <option value="asc">Ascending (A-Z)</option>
          <option value="desc">Descending (Z-A)</option>
        </select>
      </div>

      {/* Book catalogue */}
      <BookGrid
        search={search}
        selectedGenre={selectedGenre}
        sortBy={sortBy}
        sortOrder={sortOrder}
      />
    </main>
  );
}

export default HomePage;