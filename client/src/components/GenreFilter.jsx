function GenreFilter({ genres, selectedGenre, setSelectedGenre, }) {
  return (
    <select
      value={selectedGenre}
      onChange={(event) => setSelectedGenre(event.target.value)}
    >
      <option value="">All Genres</option>

      {genres.map((genre) => (
        <option key={genre.id} value={genre.id}>
          {genre.name}
        </option>
      ))}
    </select>
    
  );
  
}

export default GenreFilter;

