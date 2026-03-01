import { useSearchParams as useRouterSearchParams } from 'react-router-dom';

export function useSearchParams() {
  const [searchParams, setSearchParams] = useRouterSearchParams();

  const get = (key: string) => {
    const value = searchParams.get(key);
    if (value === null) {
      return "NONE";
    }
    return searchParams.get(key);
  };

  const set = (key: string, value: string) => {
    searchParams.set(key, value);
    setSearchParams(searchParams);
  };

  const remove = (key: string) => {
    searchParams.delete(key);
    setSearchParams(searchParams);
  };

  return { get, set, remove };
}