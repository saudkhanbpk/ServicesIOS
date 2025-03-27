import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, ActivityIndicator, Linking, Alert, TouchableOpacity, Modal } from 'react-native';
import Swiper from 'react-native-swiper';
import Video from 'react-native-video';
import CustomButton from '../../components/CustomButton';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

const dummyService = {
    id: '1',
    images: ['https://randomuser.me/api/portraits/men/2.jpg', 'https://randomuser.me/api/portraits/men/3.jpg'],
    videos: ['https://www.w3schools.com/html/mov_bbb.mp4'],
    description: 'This is a sample service description.',
    startingPrice: 50,
    location: 'New York, USA',
    availableTime: '9 AM - 5 PM',
    createdBy: 'user123',
};

const dummyCreator = {
    username: 'John Doe',
    phone: '1234567890',
    business: 'John’s Services',
    experience: 5,
};

const ServiceDetail = () => {
    const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);
    const media = useMemo(() => [...dummyService.images, ...dummyService.videos], []);

    const handleCallNow = () => {
        if (dummyCreator.phone) {
            Linking.openURL(`tel:${dummyCreator.phone}`);
        } else {
            Alert.alert('Error', 'Phone number not available');
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollViewContent}>
                <View style={styles.imageContainer}>
                    <Swiper style={styles.swiper} autoplay autoplayTimeout={4} dotColor="#ccc" activeDotColor="#000">
                        {media.map((source, index) => (
                            <View key={index} style={styles.slide}>
                                {source.includes(".mp4") ? (
                                    <Video source={{ uri: source }} style={styles.video} controls resizeMode="contain" paused={false} />
                                ) : (
                                    <TouchableOpacity onPress={() => setFullScreenImage(source)}>
                                       <Image source={{ uri: source }} style={styles.image} resizeMode="cover" />

                                    </TouchableOpacity>
                                )}
                            </View>
                        ))}
                    </Swiper>
                </View>
                <View style={styles.detailsContainer}>
                    <Text style={styles.title}>{dummyCreator.business}</Text>
                    <Text style={styles.info}>Provided by: {dummyCreator.username}</Text>
                    <Text style={styles.info}>Experience: {dummyCreator.experience} years</Text>
                    <Text style={styles.description}>{dummyService.description}</Text>
                    <Text style={styles.price}>Starting Price: ${dummyService.startingPrice}</Text>
                    <Text style={styles.description}>Location: {dummyService.location}</Text>
                    <Text style={styles.available}>Available: {dummyService.availableTime}</Text>
                </View>
            </ScrollView>
            <View style={styles.bottomTabContainer}>
                <CustomButton title="Call Now" onPress={handleCallNow} style={{ width: wp(80), height: hp(6), backgroundColor: '#283891', marginTop: hp(2) }} />
            </View>
            <Modal visible={!!fullScreenImage} transparent>
                <TouchableOpacity style={styles.modalContainer} onPress={() => setFullScreenImage(null)}>
                <Image source={{ uri: fullScreenImage || undefined }} style={styles.fullScreenImage} resizeMode="cover" />

                </TouchableOpacity>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F3F5FD' },
    scrollViewContent: { paddingBottom: hp(10) },
    imageContainer: { height: hp(30) },
    swiper: { height: hp(30) },
    slide: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    video: { width: '100%', height: 250, borderRadius: 10 },
    image: { width: wp(100), height: hp(30), borderRadius: wp(2) },
    modalContainer: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.9)', justifyContent: 'center', alignItems: 'center' },
    fullScreenImage: { width: '100%', height: '80%' },
    detailsContainer: { padding: wp(4), backgroundColor: '#FFF', marginTop: hp(2), borderRadius: wp(3) },
    title: { fontSize: wp(5), fontWeight: 'bold', color: '#000' },
    info: { fontSize: wp(4), color: '#777' },
    description: { fontSize: wp(4), color: '#777', lineHeight: wp(5) },
    price: { fontSize: wp(4.5), fontWeight: 'bold', color: '#283891' },
    available: { fontSize: wp(4.5), fontWeight: 'bold', color: '#30C863' },
    bottomTabContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFF', padding: 10, alignItems: 'center' },
});

export default ServiceDetail;
