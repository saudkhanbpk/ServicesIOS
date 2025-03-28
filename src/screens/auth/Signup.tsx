import React, { useState } from 'react';
import { View,Alert, KeyboardAvoidingView, Platform, ScrollView, Image, StyleSheet} from 'react-native';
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

const Signup: React.FC = () => {
  const navigation = useNavigation();
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const dispatch = useDispatch();
    const handleSignup = async () => {
      if (!email || !password || !username || !phone) {
        Alert.alert('Error', 'Please fill all fields.');
        return;
      }

      try {
        const existingMethods = await auth().fetchSignInMethodsForEmail(email);

        if (existingMethods.length > 0) {
          throw new Error('This email is already registered.');
        }
        // Create user with email & password
        const userCredential = await auth().createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;

        // Send email verification
        await user.sendEmailVerification();

        // Store user data in Firestore
        const userData = {
          uid: user.uid,
          username,
          email,
          phone,
          role: 'user',
          createdAt: new Date().toISOString(),
        };

        await firestore().collection('user').doc(user.uid).set(userData);

        // Update Redux state
        dispatch(setUser(userData));

        Alert.alert('Success', 'Account created successfully! Please check your email to verify your account.');
        navigation.navigate('Login');  } catch (error: unknown) {
        console.error('Signup Error:', error);

        let errorMessage = 'Registration failed. Please try again.';

        // Type assertion
        if (error instanceof Error) {
          const firebaseError = error as { code?: string };

          if (firebaseError.code === 'auth/email-already-in-use') {
            errorMessage = 'This email is already registered.';
          } else if (firebaseError.code === 'auth/invalid-email') {
            errorMessage = 'Invalid email format.';
          } else if (firebaseError.code === 'auth/weak-password') {
            errorMessage = 'Password should be at least 6 characters.';
          } else if (firebaseError.code === 'auth/network-request-failed') {
            errorMessage = 'Network error. Check your internet connection.';
          } else if (firebaseError.code === 'auth/too-many-requests') {
            errorMessage = 'Too many attempts. Try again later.';
          }

        Alert.alert("Error", errorMessage);
      }
    }
    };
    return (
         <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.upperContainer}>
          <View style={styles.Box}>
            <Image
              source={require('../../assets/images/image.png')}
              style={styles.image}
              resizeMode="contain"
            />
          </View>
        </View>
        <View style={styles.lowerContainer}>
          <CustomTextInput
            label="Username"
            placeholder="Username"
            keyboardType="default"
            value={username}
            onChangeText={(text) => setUsername(text)}
          />
          <CustomTextInput
            label="Email"
            placeholder="Email"
            keyboardType="email-address"
            value={email}
            onChangeText={(text) => setEmail(text)}
          />
          <CustomTextInput
            label="Mobile Number"
            placeholder="Mobile Number"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={(text) => setPhone(text)}
          />
          <CustomTextInput
            label="Password"
            placeholder="Password"
            keyboardType="default"
            secureTextEntry={true}
            value={password}
            onChangeText={(text) => setPassword(text)}
          />
          <CustomButton
            title="Signup"
            onPress={handleSignup}
            style={{ width: wp(80), height: hp(6), backgroundColor: '#283891', marginTop: hp(2) }}
             />

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
    );
};
const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#fff',
    },
    scrollContainer: {
      flexGrow: 1,
      paddingBottom: hp('2%'),
    },
    upperContainer: {
      height: hp('38%'),
      backgroundColor: '#F2F4FF',
      justifyContent: 'center',
      alignItems: 'center',
      borderBottomLeftRadius: wp('8%'),
      borderBottomRightRadius: wp('8%'),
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
      width: wp('40%'),
      height: wp('35%'),
    },
    lowerContainer: {
      flex: 1,
      paddingHorizontal: wp('5%'),
      justifyContent: 'center',
      alignItems: 'center',
    },
    SignupBtn: {
      backgroundColor: '#283891',
      width: wp('90%'),
      marginVertical: hp('2%'),
    },
  });


export default Signup;
