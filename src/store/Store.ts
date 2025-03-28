import { configureStore } from "@reduxjs/toolkit";
import servicesReducer from "./slices/servicesSlice";
import usersReducer from "./slices/userSlice";
import postReducer from "./slices/postSlice"
import usersCacheReducer from './slices/usersCacheSlice'; 
export const store = configureStore({
  reducer: {
    services: servicesReducer,
    users: usersReducer,
    posts: postReducer,
    cachedUsers: usersCacheReducer,
  },
});

// TypeScript types for Redux hooks
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
