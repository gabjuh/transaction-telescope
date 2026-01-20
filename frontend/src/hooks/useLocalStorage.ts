import { useState, useEffect } from 'react';

function useLocalStorage<T>(localStorageKey: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(localStorageKey);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(localStorageKey, JSON.stringify(storedValue));
    } catch (error) {
      console.error(error);
    }
  }, [localStorageKey, storedValue]);

  return [storedValue, setStoredValue];
}

export default useLocalStorage;
