
import { useEffect, useState } from 'react';
import api from '../services/api';

import SearchBar from '../components/SearchBar';
import GenreFilter from '../components/GenreFilter';
import BookGrid from '../components/BookGrid';

function HomePage() {
  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [genres, setGenres] = useState([]);
  const [sortBy, setSortBy] = useState('title');
  const [sortOrder, setSortOrder] = useState('asc');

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
    <main className="home-page">

      {/* Hero section */}
      <section className="library-hero">
        <div className="hero-content">
          <span className="hero-label">YOUR CAMPUS LIBRARY</span>

          <h1>
            Discover Knowledge.
            <br />
            <span>Explore New Possibilities.</span>
          </h1>

          <p>
            Explore our collection of books, discover new ideas,
            and make your learning journey more rewarding.
          </p>

          <a href="#catalog" className="hero-button">
            Explore the Collection <span>→</span>
          </a>

          <div className="hero-note">
            <span>📚</span>
            <span>A space for learning, discovery and growth.</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-book-icon">📚</div>
          <div className="hero-floating-card">
            <span>📖</span>
            <div>
              <strong>Read. Learn. Grow.</strong>
              <small>Your learning journey starts here.</small>
            </div>
          </div>
        </div>
      </section>

      {/* Catalogue section */}
      <section className="catalog-section" id="catalog">

        <div className="catalog-heading">
          <div>
            <span className="section-eyebrow">FIND YOUR NEXT READ</span>
            <h2>Explore Our Collection</h2>
            <p>
              Search for books, browse different genres and discover
              resources for your studies.
            </p>
          </div>
        </div>

        <div className="catalog-search">
          <SearchBar
            search={search}
            setSearch={setSearch}
          />
        </div>

        <div className="catalog-toolbar">
          <div className="genre-filter-wrapper">
            <GenreFilter
              genres={genres}
              selectedGenre={selectedGenre}
              setSelectedGenre={setSelectedGenre}
            />
          </div>

          <div className="catalog-sorting">
            <label htmlFor="sortBy">Sort by</label>

            <select
              id="sortBy"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="title">Title</option>
              <option value="author">Author</option>
            </select>

            <select
              aria-label="Sort order"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
            >
              <option value="asc">A – Z</option>
              <option value="desc">Z – A</option>
            </select>
          </div>
        </div>

        <div className="catalog-results">
          <BookGrid
            search={search}
            selectedGenre={selectedGenre}
            sortBy={sortBy}
            sortOrder={sortOrder}
          />
        </div>
      </section>

      {/* Closing section */}
      <section className="library-bottom-banner">
        <div>
          <h2>Make Your Next Discovery</h2>
          <p>
            Every book opens a door to new knowledge and possibilities.
          </p>
        </div>
        <a href="#catalog">Browse Books ↑</a>
      </section>

    </main>
  );
}

export default HomePage;
