// import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
interface Service {
  id: string;
  availableTime: string;
  callOnly: boolean;
  category: string;
  createdAt: string;
  createdBy: string;
  description: string;
  images: string[];
  videos: string[];
  location: string;
  startingPrice: number;
}

interface ServiceState {
  allServices: Service[];      
  userServices: Service[];
  // services: Service[];
  isLoading: boolean;
  error: string | null;
}

const initialState: ServiceState = {
  allServices: [],  
  userServices: [],
  // services: [],
  isLoading: false,
  error: null,
};

export const fetchServices = createAsyncThunk<Service[], void>(
  'services/fetchServices',
  async (_, { rejectWithValue }) => {
    try {
      console.log("Fetching services from Firestore...");

      const snapshot = await firestore().collection('services').get();

      console.log("Raw Firestore Snapshot:", snapshot);
      console.log("Number of documents:", snapshot.size);

      if (snapshot.empty) {
        console.warn("No services found in Firestore!");
        return []; // Return an empty array if no data exists
      }

      const services = snapshot.docs.map(doc => {
        const data = doc.data();
        console.log(`Service ID: ${doc.id}`, data); // Log each service data

        return {
          id: doc.id,
          availableTime: data.availableTime || '',
          callOnly: data.callOnly || false,
          category: data.category || '',
          createdAt: data.createdAt || new Date().toISOString(),
          createdBy: data.createdBy || '',
          description: data.description || '',
          images: Array.isArray(data.images) ? data.images : [],
          videos: Array.isArray(data.videos) ? data.videos : [],
          location: data.location || '',
          startingPrice: data.startingPrice || 0,
        };
      }) as Service[];

      console.log("Services fetched from Firestore:", services);
      return services;
    } catch (error) {
      console.error("Error fetching services:", error);
      return rejectWithValue(`Failed to fetch services: ${error}`);
    }
  }
);

// Subscribe to real-time updates for services created by the logged-in user
export const subscribeToUserServices = createAsyncThunk<Service[], void>(
  'services/subscribeToUserServices',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const userId = auth().currentUser?.uid;
      if (!userId) return rejectWithValue('User not authenticated.');

      return new Promise<Service[]>((resolve, reject) => {
        const unsubscribe = firestore()
          .collection('services')
          .where('createdBy', '==', userId)
          .onSnapshot(
            snapshot => {
              const services = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                images: Array.isArray(doc.data().images) ? doc.data().images : [],
                videos: Array.isArray(doc.data().videos) ? doc.data().videos : [],
              })) as Service[];

              // dispatch(setAllServices(services));
              dispatch(setUserServices(services));
              resolve(services);
            },
            error => {
              reject(rejectWithValue(`Failed to subscribe to services: ${error}`));
            }
          );

        return () => unsubscribe();
      });
    } catch (error) {
      return rejectWithValue(`Error subscribing to services: ${error}`);
    }
  }
);

const serviceSlice = createSlice({
  name: 'services',
  initialState,
  reducers: {
    setAllServices(state, action: PayloadAction<Service[]>) {  
      state.allServices = action.payload;  // Set all services  
    },  
    setUserServices(state, action: PayloadAction<Service[]>) {  
      state.userServices = action.payload;  // Set user services  
    },  
    // setServices(state, action: PayloadAction<Service[]>) {
    //   state.services = action.payload;
    // },
    addService(state, action: PayloadAction<Service>) {
      state.allServices.push(action.payload);
    },
    updateService(state, action: PayloadAction<Service>) {
      state.allServices = state.allServices.map((s) =>
        s.id === action.payload.id ? { ...s, ...action.payload } : s
      );
    },
    removeService(state, action: PayloadAction<string>) {
      state.allServices = state.allServices.filter(service => service.id !== action.payload);
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
    clearServices(state) {
      state.allServices = [];
    },
  },
  extraReducers: (builder) => {
    builder
    .addCase(fetchServices.pending, (state) => {
      console.log("Fetching services... (pending)");
      state.isLoading = true;
      state.error = null;
    })
    .addCase(fetchServices.fulfilled, (state, action) => {
      console.log("Fetching services successful!", action.payload);
      
      if (action.payload.length === 0) {
        console.warn("Warning: Fetched services array is empty!");
      }

      state.isLoading = false;
      state.allServices = [...action.payload]; // Ensure React detects state change
    })
    .addCase(fetchServices.rejected, (state, action) => {
      console.error("Error fetching services:", action.payload);
      state.isLoading = false;
      state.error = action.payload as string;
    })
      .addCase(subscribeToUserServices.pending, state => {
        state.isLoading = true;
      })
      .addCase(subscribeToUserServices.fulfilled, (state, action) => {
        state.isLoading = false;
        state.userServices  = action.payload;
      })
      .addCase(subscribeToUserServices.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setAllServices, setUserServices, addService,updateService,removeService, setLoading, setError, clearServices } = serviceSlice.actions;

export default serviceSlice.reducer;
