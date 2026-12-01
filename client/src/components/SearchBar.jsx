import { useEffect, useState } from 'react';

function SearchBar({ search, setSearch }) {
  const [inputValue, setInputValue] = useState(search);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(inputValue);
    }, 500);

    return () => clearTimeout(timer);
  }, [inputValue, setSearch]);

  return (
    <input
      type="text"
      placeholder="Search by title or author..."
      value={inputValue}
      onChange={(event) => setInputValue(event.target.value)}
    />
  );
}

export default SearchBar;