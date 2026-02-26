// src/store.js
import { configureStore, combineReducers } from '@reduxjs/toolkit';
import authReducer from './store/authSlice';
import adminReducer from './store/adminSlice';
import storage from 'redux-persist/lib/storage';
import { persistStore, persistReducer } from 'redux-persist';

// Persist config
const persistConfig = {
  key: 'root',
  storage,
  // blacklist: []
};

// Combine reducers
const rootReducer = combineReducers({
  auth: authReducer,
  admin: adminReducer,
});

// Create persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configure store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // Needed for redux-persist
    }),
});

export const persistor = persistStore(store);
