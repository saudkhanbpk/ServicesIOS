import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Image, TouchableOpacity, ScrollView, Alert, Platform, StatusBar, SafeAreaView } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { useNavigation } from '@react-navigation/native';
import Dropdown from '../../components/DropDown';
import axios from 'axios';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
// import { AuthStackParamList, RootStackParamList } from '../../../routes/route.types';
import { useDispatch } from 'react-redux';
import { addService } from '../../store/slices/servicesSlice';
import CustomButton from '../../components/CustomButton';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
const categories = [
    { label: 'Home', value: 'Home' },
    { label: 'Beauty', value: 'Beauty' },
    { label: 'Education', value: 'Education' },
    { label: 'Innovation', value: 'Innovation' },
    { label: 'Others', value: 'Others' },
];

const CreateService: React.FC = () => {
    // const [images, setImages] = useState<string[]>([]);
    const [images, setImages] = useState<{ uri: string; type: string; fileName: string }[]>([]);
    const [videos, setVideos] = useState<{ uri: string; type: string; fileName: string }[]>([]);
    const [category, setCategory] = useState<string | null>(null);
    const [description, setDescription] = useState<string>('');
    const [startingPrice, setStartingPrice] = useState<string>('');
    const [location, setLocation] = useState<string>('');
    const [availableTime, setAvailableTime] = useState<string>(''); // New state for available time  
    const [callOnly, setCallOnly] = useState<boolean>(false);
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const pickImage = () => {
        launchImageLibrary(
            {
                mediaType: 'photo',
                quality: 1,
            },
            (response) => {
                if (response.didCancel) {
                    console.log('User cancelled image picker');
                } else if (response.errorCode) {
                    console.log('ImagePicker Error: ', response.errorMessage);
                } else if (response.assets && response.assets.length > 0) {
                    const asset = response.assets[0];
                    const uri = asset.uri;
                    const type = asset.type;
                    const fileSize = asset.fileSize;

                    if (fileSize && fileSize > 1 * 1024 * 1024) {
                        Alert.alert('Error', 'Image size exceeds the maximum limit of 1MB.');
                        return;
                    }

                    let fileName = asset.fileName;
                    if (!fileName) {
                        const ext = type?.split('/')[1] || 'jpg';
                        fileName = `image_${Date.now()}.${ext.toLowerCase()}`;
                    }

                    if (uri && type && fileName) {
                        setImages([...images, { uri, type, fileName }]);
                    }
                }
            }
        );
    };
    const handleDeleteImage = (index: number) => {
        setImages(images.filter((_, i) => i !== index));
    };

    const pickVideo = () => {
        launchImageLibrary(
            {
                mediaType: 'video',
                includeBase64: false,
                maxHeight: 200,
                maxWidth: 200,
                quality: 1,
                selectionLimit: 1,
            },
            (response) => {
                if (response.didCancel) {
                    console.log('User cancelled video picker');
                } else if (response.errorCode) {
                    console.log('VideoPicker Error: ', response.errorMessage);
                } else if (response.assets && response.assets.length > 0) {
                    const asset = response.assets[0];
                    const uri = asset.uri;
                    const type = asset.type;
                    const fileSize = asset.fileSize;

                    if (fileSize && fileSize > 10 * 1024 * 1024) {
                        Alert.alert('Error', 'Video size exceeds the maximum limit of 10MB.');
                        return;
                    }

                    let fileName = asset.fileName;
                    if (!fileName) {
                        const ext = type?.split('/')[1] || 'mp4';
                        fileName = `video_${Date.now()}.${ext.toLowerCase()}`;
                    }

                    if (uri && type && fileName) {
                        setVideos([{ uri, type, fileName }]);
                    }
                }
            }
        );
    };

    const handleDeleteVideo = (index: number) => {
        setVideos(videos.filter((_, i) => i !== index));
    };
    const handleSubmit = async () => {
        if (!category || !description || !startingPrice || !location || (images.length === 0 && videos.length === 0)) {
            Alert.alert('Error', 'Please fill all fields and add at least one image or video.');
            return;
        }

        try {
            const imageUrls = await Promise.all(
                images.map(async (image) => {
                    const formData = new FormData();
                    formData.append('file', { uri: image.uri, type: image.type, name: image.fileName });
                    formData.append('upload_preset', 'services_pic');

                    return axios
                        .post('https://api.cloudinary.com/v1_1/dvlurxvei/image/upload', formData, {
                            headers: { 'Content-Type': 'multipart/form-data' },
                        })
                        .then((response) => response.data.secure_url);
                })
            );

            const videoUrls = await Promise.all(
                videos.map(async (video) => {
                    const formData = new FormData();
                    formData.append('file', { uri: video.uri, type: video.type, name: video.fileName });
                    formData.append('upload_preset', 'services_pic');

                    return axios
                        .post('https://api.cloudinary.com/v1_1/dvlurxvei/video/upload', formData, {
                            headers: { 'Content-Type': 'multipart/form-data' },
                        })
                        .then((response) => response.data.secure_url);
                })
            );

            const userId = auth().currentUser?.uid;
            const serviceData = {
                category,
                description,
                startingPrice: parseFloat(startingPrice),
                location,
                availableTime,
                callOnly,
                images: imageUrls,
                videos: videoUrls, // Include videos in the serviceData
                createdBy: userId,
                createdAt: new Date().toISOString(),
            };

            await firestore().collection('services').add(serviceData);
            dispatch(addService(serviceData));

            Alert.alert('Success', 'Service posted successfully!', [
                {
                  text: 'OK',
                  onPress: () => {
                    // navigation.navigate('MyServices');
                    navigation.reset({
                        index: 0,
                        routes: [{ name: 'ServiceScreen' }], // Ensure this is the correct screen name
                      });
                    // Reset states
                    setImages([]);
                    setVideos([]);
                    setCategory(null);
                    setDescription('');
                    setStartingPrice('');
                    setLocation('');
                    setAvailableTime('');
                    setCallOnly(false);
                  },
                },
              ]);
        } catch (error) {
            console.error('Error uploading service:', error);
            Alert.alert('Error', 'Could not post service. Please try again.');
        }
    };
    return (
        <SafeAreaView>
        <ScrollView contentContainerStyle={{ padding: wp(5) }} showsVerticalScrollIndicator={false}>
            <Text style={{ fontSize: hp(3), fontWeight: 'bold', color: '#000', textAlign:'center'}}>Create Service</Text>

            {/* Category Dropdown */}
            <Dropdown
                label="Select Category"
                items={categories}
                value={category}
                onChangeValue={(value) => setCategory(value as string | null)}
                placeholder="Select a category"
                containerStyle={{ marginVertical: hp(1) }}
            />

            {/* Image Upload Section */}
            <Text style={{ marginTop: hp(1), color: '#000' }}>Add Images (up to 5)</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
                {images.map((image, index) => (
                    <View key={index} style={{ position: 'relative', margin: wp(1) }}>
                        <Image source={{ uri: image.uri }} style={{ width: wp(15), height: hp(10) }} />
                        <TouchableOpacity
                            onPress={() => handleDeleteImage(index)}
                            style={{ position: 'absolute', top: 0, right: 0, backgroundColor: 'red', borderRadius: 50, padding: wp(1) }}>
                            <Text style={{ color: 'white', fontWeight: 'bold' }}>X</Text>
                        </TouchableOpacity>
                    </View>
                ))}
                {images.length < 5 && (
                    <TouchableOpacity onPress={pickImage} style={{ width: wp(15), height: hp(10), margin: wp(1), backgroundColor: '#ccc', justifyContent: 'center', alignItems: 'center' }}>
                        <Text>Add Image</Text>
                    </TouchableOpacity>
                )}
            </View>

            <Text style={{ marginTop: hp(1), color: '#000' }}>Add Video (up to 1)</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
                {videos.map((video, index) => (
                    <View key={index} style={{ position: 'relative', margin: wp(1) }}>
                        <Image source={{ uri: video.uri }} style={{ width: wp(15), height: hp(10) }} />
                        <TouchableOpacity
                            onPress={() => handleDeleteVideo(index)}
                            style={{ position: 'absolute', top: 0, right: 0, backgroundColor: 'red', borderRadius: 50, padding: wp(1) }}>
                            <Text style={{ color: 'white', fontWeight: 'bold' }}>X</Text>
                        </TouchableOpacity>
                    </View>
                ))}
                {videos.length < 1 && (
                    <TouchableOpacity onPress={pickVideo} style={{ width: wp(15), height: hp(10), margin: wp(1), backgroundColor: '#ccc', justifyContent: 'center', alignItems: 'center' }}>
                        <Text>Add Video</Text>
                    </TouchableOpacity>
                )}
            </View>
            {/* Form Fields */}
            {[
                { label: 'Description', value: description, setter: setDescription, placeholder: 'Enter description' },
                { label: 'Starting Price', value: startingPrice, setter: setStartingPrice, placeholder: 'Enter starting price', keyboardType: 'numeric' },
                { label: 'Location', value: location, setter: setLocation, placeholder: 'Enter location' },
                { label: 'Available Time', value: availableTime, setter: setAvailableTime, placeholder: 'Enter available time (e.g., 9 AM - 6 PM)' },
            ].map((field, index) => (
                <View key={index}>
                    <Text style={{ marginTop: hp(1), color: '#000' }}>{field.label}</Text>
                    <TextInput
                        value={field.value}
                        onChangeText={field.setter}
                        placeholder={field.placeholder}
                        placeholderTextColor={'#000'}
                        // keyboardType={field.keyboardType}
                        style={{
                            borderWidth: 1,
                            borderColor: '#ccc',
                            padding: hp(1),
                            marginVertical: hp(1),
                            color: '#000',
                        }}
                    />
                </View>
            ))}

            {/* Call Only Checkbox */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: hp(1) }}>
                <TouchableOpacity onPress={() => setCallOnly(!callOnly)} style={{ marginRight: wp(2) }}>
                    <View style={{
                        width: wp(5),
                        height: wp(5),
                        borderWidth: 1,
                        borderColor: '#000',
                        justifyContent: 'center',
                        alignItems: 'center',
                        backgroundColor: callOnly ? 'blue' : 'white',
                    }}>
                        {callOnly && <Text style={{ color: 'white' }}>✓</Text>}
                    </View>
                </TouchableOpacity>
                <Text style={{ color: '#000' }}>Call Only</Text>
            </View>

            {/* Submit Button */}
            <CustomButton title="Submit" onPress={handleSubmit} style={{ backgroundColor: '#283891', marginTop: hp(2) }} />
        </ScrollView>
        </SafeAreaView>
    );
};

export default CreateService;