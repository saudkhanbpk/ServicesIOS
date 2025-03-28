import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User } from '../../types/user';

interface UsersCacheState {
  [uid: string]: User; // Store users by their UID
}

const initialState: UsersCacheState = {};

const usersCacheSlice = createSlice({
  name: 'cachedUsers',
  initialState,
  reducers: {
    cacheUser: (state, action: PayloadAction<User>) => {
      state[action.payload.uid] = action.payload; 
    }
  }
});

export const { cacheUser } = usersCacheSlice.actions;
export default usersCacheSlice.reducer;
