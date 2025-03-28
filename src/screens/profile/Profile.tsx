import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, Image, StyleSheet, Alert, ScrollView, Dimensions, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store/Store';
import firestore from '@react-native-firebase/firestore';
import { updateUser, clearUser } from '../../store/slices/userSlice';
import { useNavigation } from '@react-navigation/native';
import auth from '@react-native-firebase/auth';
import CustomButton from '../../components/CustomButton';
import { CommonActions } from '@react-navigation/native';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

// const { width, height } = Dimensions.get('window');
const UserProfile: React.FC = () => {
  const user = useSelector((state: RootState) => state.users.user);
  console.log("user:",user);
  const dispatch = useDispatch();
  const navigation = useNavigation();

  // Local state for editable fields
  const [username, setUsername] = useState(user?.username || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [business, setBusiness] = useState(user?.business || '');
  const [address, setAddress] = useState(user?.address || '');
  const [country, setCountry] = useState(user?.country || '');
  const [workType, setWorkType] = useState(user?.workType || '');
  const [experience, setExperience] = useState(user?.experience || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      setPhone(user.phone || '');
      setBusiness(user.business || '');
      setAddress(user.address || '');
      setCountry(user.country || '');
      setWorkType(user.workType || '');
      setExperience(user.experience || '');
    }
    console.log("userID:",user?.uid);
  }, [user]);

  // Function to update user data in Firestore
  const handleUpdate = async () => {
    if (!user?.uid) return Alert.alert('Error', 'User not found');

    setLoading(true);
    try {
      const updatedData = {
        username,
        phone,
        business,
        address,
        country,
        workType,
        experience,
        role: business ? 'serviceProvider' : 'user', // Change role based on business presence
        updatedAt: new Date().toISOString(),
      };

      await firestore().collection('user').doc(user.uid).update(updatedData);
      dispatch(updateUser(updatedData)); // Update Redux state
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    }
    setLoading(false);
  };

  // Logout function
  const handleLogout = async () => {
    try {
      await auth().signOut(); 
      dispatch(clearUser()); 
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        })
      )
    } catch (error) {
      console.error('Logout Error:', error);
      Alert.alert('Error', 'Failed to log out. Please try again.');
    }
  };

  if (!user) return <Text>Loading...</Text>;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={{ flex: 1 }}
    >
      <ScrollView 
        contentContainerStyle={styles.container} 
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Profile Image */}
        {user.profileImage && (
          <Image source={{ uri: user.profileImage }} style={styles.image} />
        )}

        {/* Basic Information */}
        <View style={styles.section}>
          <Text style={styles.label}>Username</Text>
          <TextInput style={styles.input} value={username} onChangeText={setUsername} />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Phone</Text>
          <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        </View>

        {/* Extra Fields for Service Providers */}
        {user.role === 'serviceProvider' && (
          <>
            <View style={styles.section}>
              <Text style={styles.label}>Business Name</Text>
              <TextInput style={styles.input} value={business} onChangeText={setBusiness} />
            </View>

            <View style={styles.section}>
              <Text style={styles.label}>Address</Text>
              <TextInput style={styles.input} value={address} onChangeText={setAddress} />
            </View>

            <View style={styles.section}>
              <Text style={styles.label}>Work Type</Text>
              <TextInput style={styles.input} value={workType} onChangeText={setWorkType} />
            </View>

            <View style={styles.section}>
              <Text style={styles.label}>Experience</Text>
              <TextInput style={styles.input} value={experience} onChangeText={setExperience} />
            </View>

            <View style={styles.section}>
              <Text style={styles.label}>Country</Text>
              <TextInput style={styles.input} value={country} onChangeText={setCountry} />
            </View>
          </>
        )}

        {/* Update & Logout Buttons */}
        <CustomButton 
          title={loading ? 'Updating...' : 'Update Profile'} 
          onPress={handleUpdate} 
          style={styles.updateButton} 
        />
        <CustomButton 
          title="Logout" 
          onPress={handleLogout} 
          style={styles.logoutButton} 
        />
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    container: {
        padding: wp('5%'),
        alignItems: 'center',
        backgroundColor: '#fff',
      },
      image: {
        width: wp('30%'),
        height: wp('30%'),
        borderRadius: wp('15%'),
        marginBottom: hp('2%'),
      },
      section: {
        width: '100%',
        marginBottom: hp('2%'),
      },
      label: {
        fontSize: wp('4%'),
        fontWeight: '600',
        marginBottom: hp('0.5%'),
        color: '#333',
      },
      input: {
        width: '100%',
        height: hp('6%'),
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        paddingHorizontal: wp('3%'),
        fontSize: wp('4%'),
        backgroundColor: '#f9f9f9',
      },
      updateButton: {
        width: '100%',
        height: hp('6%'),
        backgroundColor: '#283891',
        marginTop: hp('2%'),
      },
      logoutButton: {
        width: '100%',
        height: hp('6%'),
        backgroundColor: '#ff4d4d',
        marginTop: hp('2%'),
      },
});
export default UserProfile;