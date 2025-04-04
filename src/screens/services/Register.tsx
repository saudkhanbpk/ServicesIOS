import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Alert, ScrollView, KeyboardAvoidingView, SafeAreaView } from 'react-native';
// import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
// import { RootStackParamList } from '../../../routes/route.types';
import CustomTextInput from '../../components/CustomInput';
import CustomButton from '../../components/CustomButton';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { updateUser } from '../../store/slices/userSlice';
import {
    widthPercentageToDP as wp,
    heightPercentageToDP as hp,
  } from 'react-native-responsive-screen';
// type RegisterProps = NativeStackScreenProps<RootStackParamList, 'Register'>;
const Registor: React.FC = ({ navigation }:any) => {
    const [profileImage, setProfileImage] = useState<string | null>(null);
    const [business, setBusiness] = useState('');
    const [address, setAddress] = useState('');
    const [workType, setWorkType] = useState('');
    const [experience, setExperience] = useState('');
    const [country, setCountry] = useState('');
    const dispatch = useDispatch();
    const handleImagePicker = () => {
        Alert.alert(
            "Select Image",
            "Choose an option",
            [
                {
                    text: "Camera",
                    onPress: () => launchCamera({ mediaType: "photo", quality: 1 }, async (response) => {
                        if (response.assets && response.assets.length > 0) {
                            const uri = response.assets[0].uri;
                            if (uri) {
                                const uploadedUrl = await uploadProfileImageToCloudinary(uri);
                                setProfileImage(uploadedUrl);
                            }
                        }
                    }),
                },
                {
                    text: "Gallery",
                    onPress: () => launchImageLibrary({ mediaType: "photo", quality: 1 }, async (response) => {
                        if (response.assets && response.assets.length > 0) {
                            const uri = response.assets[0].uri;
                            if (uri) {
                                const uploadedUrl = await uploadProfileImageToCloudinary(uri);
                                setProfileImage(uploadedUrl);
                            }
                        }
                    }),
                },
                {
                    text: "Cancel",
                    style: "cancel",
                },
            ]
        );
    };

    const uploadProfileImageToCloudinary = async (imageUri: string) => {
        try {
            const formData = new FormData();
            formData.append("file", {
                uri: imageUri,
                type: "image/jpeg",
                name: imageUri.split("/").pop() || `profile_${Date.now()}.jpg`,
            });
            formData.append("upload_preset", 'services_pic');

            const response = await axios.post(
                `https://api.cloudinary.com/v1_1/dvlurxvei/image/upload`,
                formData,
                { headers: { 'Content-Type': 'multipart/form-data' } }
            );

            return response.data.secure_url; // Return Cloudinary URL
        } catch (error) {
            console.error("Cloudinary Upload Error:", error);
            Alert.alert("Upload Error", "An error occurred while uploading the image.");
            return null;
        }
    };
    const handleSave = async () => {
        if (!business || !address || !workType || !experience || !country) {
            Alert.alert('Error', 'Please fill in all fields before saving.');
            return;
        }
        try {
            const uid = auth().currentUser?.uid; // Get the current user's UID  

            if (!uid) {
                Alert.alert('Error', 'User is not logged in');
                return;
            }
            const updatedUserData = {
                business,
                address,
                workType,
                experience,
                country,
                profileImage,
                role: 'serviceProvider',
                updatedAt: new Date().toISOString(),
            };
            // Update Firestore with the new details  
            await firestore().collection('user').doc(uid).update(updatedUserData);
            dispatch(updateUser(updatedUserData));
            Alert.alert('Success', 'Details updated successfully!');
            navigation.navigate('CreateService'); // Navigate to next step  
        } catch (error) {
            console.error('Error saving details:', error);
            Alert.alert('Error', 'Could not save details. Please try again later.');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                <View style={styles.upperContainer}>
                    <TouchableOpacity style={styles.profileImageContainer} onPress={handleImagePicker}>
                        {profileImage ? (
                            <Image source={{ uri: profileImage }} style={styles.profileImage} />
                        ) : (
                            <Text style={styles.placeholderText}>No Photo</Text> 
                        )}
                    </TouchableOpacity>

                </View>
                <View style={styles.lowerContainer}>
                    <CustomTextInput
                        label="Business Name"
                        placeholder="Enter Business name here"
                        value={business}
                        onChangeText={(text) => setBusiness(text)}
                    />
                    <CustomTextInput
                        label="Address"
                        placeholder="Address"
                        value={address}
                        onChangeText={(text) => setAddress(text)}
                    />
                    <CustomTextInput
                        label="Work Type"
                        placeholder="Work Type"
                        value={workType}
                        onChangeText={(text) => setWorkType(text)}
                    />
                    <CustomTextInput
                        label="Year of Experience"
                        placeholder="Enter your Experience"
                        value={experience}
                        onChangeText={(text) => setExperience(text)}
                    />
                    <CustomTextInput
                        label="Experience Country"
                        placeholder="Enter Your Country"
                        value={country}
                        onChangeText={(text) => setCountry(text)}
                    />
                    <CustomButton
                        title="Save"
                        onPress={handleSave}
                        style={{ width: wp(80), height: hp(6), backgroundColor: '#283891', marginTop: hp(2) }}
                    />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: wp(5),
        backgroundColor: '#f5f5f5',
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'space-between',
        paddingBottom: hp(5),
    },
    upperContainer: {
        height: hp(14),
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomLeftRadius: wp(8),
        borderBottomRightRadius: wp(8),
        overflow: 'hidden',
    },
    lowerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileImageContainer: {
        alignItems: 'center',
        marginTop: hp(2),
    },
    profileImage: {
        width: wp(25),
        height: wp(25),
        borderRadius: wp(12.5),
    },
    profileImageText: {
        marginTop: hp(1),
        fontSize: wp(4),
        color: '#888',
    },
    input: {
        height: hp(5),
        borderColor: '#ccc',
        borderWidth: 1,
        borderRadius: wp(2),
        marginBottom: hp(2),
        paddingHorizontal: wp(3),
    },
    placeholderText: {
        fontSize: wp(4),
        color: "#999",
        textAlign: "center",
        padding: wp(2),
    },
});

export default Registor;