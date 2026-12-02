
import {
  createContext,
  useContext,
  useEffect,
  useReducer,
} from 'react';

// 1. Create the context
const ReadingListContext = createContext();

// 2. Define the reducer
function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      // Prevent adding the same book twice
      if (state.some((book) => book.id === action.payload.id)) {
        return state;
      }

      return [...state, action.payload];

    case 'REMOVE_BOOK':
      return state.filter((book) => book.id !== action.payload);

    case 'CLEAR_LIST':
      return [];

    default:
      return state;
  }
}

// 3. Create the provider
export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    [],
    () => {
      try {
        const savedList = localStorage.getItem('readingList');
        return savedList ? JSON.parse(savedList) : [];
      } catch {
        return [];
      }
    },
  );

  // 4. Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('readingList', JSON.stringify(readingList));
  }, [readingList]);

  return (
    <ReadingListContext.Provider value={{ readingList, dispatch }}>
      {children}
    </ReadingListContext.Provider>
  );
}

// 5. Custom hook for accessing the context
export function useReadingList() {
  const context = useContext(ReadingListContext);

  if (!context) {
    throw new Error(
      'useReadingList must be used within ReadingListProvider',
    );
  }

  return context;
}
