import React, { useEffect, useState } from 'react';
import AuthNavigator from './AuthNavigator';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store/Store';
import { setUser } from '../store/slices/userSlice';
// import Splash from '../screens/Splash';
import BottomTabNavigator from './BottomTab';
const Stack = createNativeStackNavigator();


function AppNavigator() {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.users.user);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkUserAuth = async () => {
      try {
        // Load user from AsyncStorage for faster loading
        const storedUser = await AsyncStorage.getItem('user');
        if (storedUser) {
          dispatch(setUser(JSON.parse(storedUser)));
        }

        // Listen for Firebase Auth changes
        const unsubscribe = auth().onAuthStateChanged(async (authUser) => {
          if (authUser) {
            try {
              const userDoc = await firestore().collection('user').doc(authUser.uid).get();
              if (userDoc.exists) {
                const userData = userDoc.data();
                const fullUserData = { uid: authUser.uid, email: authUser.email, ...userData };

                // Save user to Redux
                dispatch(setUser(fullUserData));

                // Save to AsyncStorage for faster next time login
                await AsyncStorage.setItem('user', JSON.stringify(fullUserData));
              }
            } catch (error) {
              console.error('Error fetching user data:', error);
            }
          }
          setIsLoading(false);
        });

        return () => unsubscribe();
      } catch (error) {
        console.error('Failed to load user data:', error);
        setIsLoading(false);
      }
    };

    checkUserAuth();
  }, [dispatch]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#283891" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <Stack.Screen name="Maintab" component={BottomTabNavigator} />
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default AppNavigator;