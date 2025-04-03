import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { useDispatch } from 'react-redux';
import { setUser } from '../store/slices/userSlice';
import AuthNavigator from './AuthNavigator';
import BottomTabNavigator from './BottomTab';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(true);
  const [userExists, setUserExists] = useState(false); // Track if user is logged in

  useEffect(() => {
    const checkUserAuth = async () => {
      try {
        // Load user from AsyncStorage for faster app start
        const storedUser = await AsyncStorage.getItem('user');
        if (storedUser) {
          dispatch(setUser(JSON.parse(storedUser)));
          setUserExists(true);
        }

        // Check Firebase authentication
        const unsubscribe = auth().onAuthStateChanged(async (authUser) => {
          if (authUser) {
            try {
              const userDoc = await firestore().collection('user').doc(authUser.uid).get();
              if (userDoc.exists) {
                const userData = userDoc.data();
                const fullUserData = { uid: authUser.uid, email: authUser.email, ...userData };

                // Save user to Redux & AsyncStorage
                dispatch(setUser(fullUserData));
                await AsyncStorage.setItem('user', JSON.stringify(fullUserData));
                setUserExists(true);
              }
            } catch (error) {
              console.error('Error fetching user data:', error);
            }
          } else {
            // If no user is found, clear AsyncStorage and Redux
            await AsyncStorage.removeItem('user');
            dispatch(setUser(null));
            setUserExists(false);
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
        <Stack.Screen name="Auth" component={AuthNavigator} />
        <Stack.Screen name="Maintab" component={BottomTabNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default AppNavigator;
