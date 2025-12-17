import { configureStore } from '@reduxjs/toolkit';
import { AppReducer } from '../AppReducer';
import { OTPreAuthLoginReducer } from '../Components/OTPreAuthLogin/OTPreAuthLoginReducer';
import { OTPreAuthorizationReducer } from '../Components/OTPreAuthorization/OTPreAuthorizationReducer';

export const store = configureStore({
  reducer: {
    app: AppReducer,
    otPreAuthLogin: OTPreAuthLoginReducer,
    otPreAuth: OTPreAuthorizationReducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});
