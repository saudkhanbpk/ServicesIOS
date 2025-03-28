import React, { useState } from 'react';
import { View, Alert, ScrollView, Image, Text, TouchableOpacity, SafeAreaView, StyleSheet } from 'react-native';
// import { auth, firestore } from '../../../firebaseHelper';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { useNavigation } from '@react-navigation/native';
import CustomTextInput from '../../components/CustomInput';
import CustomButton from '../../components/CustomButton';
import { useDispatch } from 'react-redux';
import { setUser } from '../../store/slices/userSlice';
import {
    widthPercentageToDP as wp,
    heightPercentageToDP as hp,
  } from 'react-native-responsive-screen';
const Login: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const handleLogin = async () => {
      try {
        const existingMethods = await auth().fetchSignInMethodsForEmail(email);
    
        if (existingMethods.includes('google.com')) {
          throw new Error('This email is linked to Google. Please sign in using Google.');
        }
    
        const userCredential = await auth().signInWithEmailAndPassword(email, password);
        const user = userCredential.user;
        if (!user.emailVerified) {
          await auth().signOut();
          throw new Error('Please verify your email before logging in.');
        }
  
        const uid = user.uid;
        const userDoc = await firestore().collection('user').doc(uid).get();
    
        if (!userDoc.exists) {
          throw new Error('User data not found.');
        }
    
        const userData = userDoc.data();
        dispatch(setUser(userData));
        Alert.alert('Success', 'User logged in successfully!');
        navigation.navigate('Maintab');
      } catch (error: unknown) {
        console.error('Error during login:', error);

        let errorMessage = 'An error occurred during login. Please try again.';

        if (error instanceof Error) {
          const firebaseError = error as { code?: string };

          if (firebaseError.code === 'auth/invalid-email') {
            errorMessage = 'Invalid email format.';
          } else if (firebaseError.code === 'auth/user-not-found') {
            errorMessage = 'No account found with this email.';
          } else if (firebaseError.code === 'auth/wrong-password') {
            errorMessage = 'Incorrect password. Please try again.';
          } else if (firebaseError.code === 'auth/too-many-requests') {
            errorMessage = 'Too many failed login attempts. Try again later.';
          } else if (firebaseError.code === 'auth/network-request-failed') {
            errorMessage = 'Network error. Please check your internet connection.';
          } else if (firebaseError.code === 'auth/account-exists-with-different-credential') {
            errorMessage = 'This email is linked to Google. Please sign in using Google.';
          } else if (error.message === 'Please verify your email before logging in.') {
            errorMessage = error.message;
          }
        }

        Alert.alert('Error', errorMessage);
      }
    };

    return (
        <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.upperContainer}>
            <View style={styles.Box}>
              <Image
                source={require('../../assets/images/image.png')}
                style={styles.image}
              />
            </View>
          </View>

          <View style={styles.lowerContainer}>
            <CustomTextInput
              label="Email"
              placeholder="Email"
              keyboardType="email-address"
              value={email}
              onChangeText={(text) => setEmail(text)}
            />
            <CustomTextInput
              label="Password"
              placeholder="Password"
              keyboardType="default"
              secureTextEntry={true}
              value={password}
              onChangeText={(text) => setPassword(text)}
            />
            <TouchableOpacity>
              <Text style={styles.ForgetpassText}>Forget Password</Text>
            </TouchableOpacity>
            <CustomButton title="Login"
              onPress={handleLogin}
              style={{ width: wp(80), height: hp(6), backgroundColor: '#283891', marginTop: hp(1) }} />
            <Text style={styles.createAccText}>
              Don't have an account?
              <Text onPress={() => navigation.navigate('Signup')} style={styles.signupText}>
                {' '}
                Create Now
              </Text>
            </Text>
          </View>
          <View style={styles.googleContainer}>
            <TouchableOpacity >
              <Image source={require('../../assets/images/google.png')} style={styles.gimage} />
            </TouchableOpacity>

          </View>
        </ScrollView>
      </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#fff',
    },
    scrollContainer: {
      flexGrow: 1,
      justifyContent: 'space-between',
      paddingBottom: hp('1%'),
    },
    upperContainer: {
      height: hp('50%'),
      backgroundColor: '#F2F4FF',
      justifyContent: 'center',
      alignItems: 'center',
      borderBottomLeftRadius: wp('8%'),
      borderBottomRightRadius: wp('8%'),
      overflow: 'hidden',
    },
    Box: {
      width: wp('60%'),
      height: wp('60%'),
      borderRadius: wp('30%'),
      backgroundColor: '#E5EAFF',
      justifyContent: 'center',
      alignItems: 'center',
    },
    image: {
      width: wp('35%'),
      height: hp('15%'),
    },
    lowerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: wp('5%'),
    },
    createAccText: {
      marginTop: hp('1%'),
      color: 'black',
      textAlign: 'center',
      fontSize: wp('4%'),
    },
    ForgetpassText: {
      marginTop: hp('1%'),
      color: '#283891',
      fontWeight: 'bold',
      textAlign: 'right', // Align text to the right
      left:wp('24%'),
      fontSize: wp('3.9%'),
    },
    signupText: {
      color: '#283891',
      fontWeight: 'bold',
    },
    googleContainer: {
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: hp('0%'),
    },
    gimage: {
      width: wp('12%'),
      height: wp('12%'),
      marginBottom: hp('5%'),
    },
  });


export default Login;