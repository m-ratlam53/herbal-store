import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import api from '../services/api.js';

const WishlistContext = createContext();

const wishReducer = (state, action) => {
  switch (action.type) {
    case 'SET_IDS':
      return { ids: action.payload };
    case 'TOGGLE': {
      const id = action.payload;
      const has = state.ids.includes(id);
      return {
        ids: has ? state.ids.filter((x) => x !== id) : [...state.ids, id],
      };
    }
    case 'CLEAR':
      return { ids: [] };
    default:
      return state;
  }
};

function getStoredIds() {
  try {
    return JSON.parse(localStorage.getItem('wishlist') || '[]');
  } catch {
    return [];
  }
}

export const WishlistProvider = ({ children }) => {
  const [state, dispatch] = useReducer(wishReducer, { ids: getStoredIds() });

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(state.ids));
  }, [state.ids]);

  useEffect(() => {
    api.get('/api/wishlist')
      .then(({ data }) => {
        dispatch({ type: 'SET_IDS', payload: data.ids.map(String) });
      })
      .catch(() => {
      });
  }, []);

  const has = useCallback((id) => state.ids.includes(String(id)), [state.ids]);

  const toggle = useCallback(async (productId) => {
    const id = String(productId);
    dispatch({ type: 'TOGGLE', payload: id });

    try {
      const { data } = await api.post(`/api/wishlist/${id}`, {});
      dispatch({ type: 'SET_IDS', payload: data.ids.map(String) });
    } catch {
    }
  }, []);

  return (
    <WishlistContext.Provider value={{ ids: state.ids, dispatch, has, toggle }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
