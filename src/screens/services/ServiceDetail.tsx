import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, ActivityIndicator, Linking, Alert, TouchableOpacity, Modal } from 'react-native';
import Swiper from 'react-native-swiper';
import firestore from '@react-native-firebase/firestore';
// import { NativeStackScreenProps } from '@react-navigation/native-stack';
// import { RootStackParamList } from '../../routes/route.types';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import CustomButton from '../../components/CustomButton';
import Video from 'react-native-video';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, store } from '../../store/Store';
import { cacheUser } from '../../store/slices/usersCacheSlice'
import { User } from '../../types/user';
// type ServicesDetailProps = NativeStackScreenProps<RootStackParamList, 'ServicesDetail'>;

const ServiceDetail: React.FC = ({ route }: any) => {
    const { serviceId } = route.params;
    const dispatch = useDispatch();
    const allServices = useSelector((state: RootState) => state?.services?.allServices);
    const service = useMemo(() => allServices?.find((s) => s.id === serviceId), [allServices, serviceId]);
    const { images, videos, description, startingPrice, location, availableTime, createdBy } = service;
    const media = useMemo(() => [...(images ?? []), ...(videos ?? [])], [images, videos]);
    const cachedUsers = useSelector((state: RootState) => state?.cachedUsers);
    const creator = useMemo(() => cachedUsers[createdBy] || null, [cachedUsers, createdBy]);
    const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);
    useEffect(() => {
        // console.log("Redux users state (Before Fetch):", cachedUsers);

        if (createdBy && !cachedUsers?.[createdBy]) {  // ✅ Ensure user is checked properly
            // console.log(`Fetching user with ID: ${createdBy}`);

            firestore()
                .collection('user')
                .doc(createdBy)
                .get()
                .then(userDoc => {
                    if (userDoc.exists) {
                        const userData = userDoc.data() as User;
                        const userWithId = { ...userData, uid: createdBy };

                        dispatch(cacheUser(userWithId)); // ✅ Store in Redux for future use

                        // console.log("Redux updated:", userWithId);
                    } else {
                        console.error("User not found in Firestore");
                    }
                })
                .catch(error => console.error("Error fetching user:", error));
        } else {
            console.log("User already exists in Redux, no need to fetch.");
        }
    }, [cachedUsers, createdBy, dispatch]);  // ✅ No `creator` dependency


    if (!creator) return <ActivityIndicator size="large" color="blue" />;
    if (!service) {
        return <Text>Service not found</Text>;
    }
    const handleCallNow = () => {
        if (creator?.phone) {
            Linking.openURL(`tel:${creator.phone}`);
        } else {
            Alert.alert('Error', 'Phone number not available');
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollViewContent}>
                {/* Image Swiper */}
                <View style={styles.imageContainer}>
                    <Swiper
                        style={styles.swiper}
                        showsButtons={false}
                        autoplay
                        autoplayTimeout={4}
                        dotColor="#ccc"
                        activeDotColor="#000"
                    >
                        {media.map((source: string, index: number) => (
                            <View key={index} style={styles.slide}>
                                {source.includes(".mp4") ? (
                                    <Video
                                        source={{ uri: source }}
                                        style={styles.video}
                                        controls
                                        resizeMode="contain"
                                        paused={false}
                                    />
                                ) : (
                                    <TouchableOpacity onPress={() => setFullScreenImage(source)}>
                                        <Image
                                            source={{ uri: source }}
                                            style={styles.image}
                                            resizeMode="cover"
                                        />
                                    </TouchableOpacity>
                                )}
                            </View>
                        ))}
                    </Swiper>

                </View>



                {/* Service Details */}
                <View style={styles.detailsContainer}>
                    <View style={styles.row}>
                        <Image source={require('../../assets/images/detail/Business.png')} style={styles.icon} />
                        <Text style={styles.title}>{creator?.business || 'Unknown Business'}</Text>
                    </View>

                    <View style={styles.row}>
                        <Image source={require('../../assets/images/detail/name.png')} style={styles.icon} />
                        <Text style={styles.info}>{creator?.username || 'Unknown User'}</Text>
                    </View>

                    <View style={styles.row}>
                        <Image source={require('../../assets/images/detail/Experience.png')} style={styles.icon} />
                        <Text style={styles.description}>{creator?.experience || 'Not Provided'} years</Text>
                    </View>

                    <View style={styles.row}>
                        <Image source={require('../../assets/images/detail/Details.png')} style={styles.icon} />
                        <Text style={styles.description}>{description}</Text>
                    </View>

                    <View style={styles.row}>
                        <Image source={require('../../assets/images/detail/pricing.png')} style={styles.icon} />
                        <Text style={styles.description}>
                            Pricing starts from <Text style={styles.price}>${startingPrice}</Text>
                        </Text>
                    </View>

                    <View style={styles.row}>
                        <Image source={require('../../assets/images/detail/Location.png')} style={styles.icon} />
                        <Text style={styles.description}>{location}</Text>
                    </View>

                    <View style={styles.row}>
                        <Image source={require('../../assets/images/detail/available.png')} style={styles.icon} />
                        <Text style={styles.description}>
                            Available from <Text style={styles.available}>{availableTime}</Text>
                        </Text>
                    </View>
                </View>
            </ScrollView>
            {/* Bottom Navigation */}
            <View style={styles.bottomTabContainer}>
                <CustomButton title="Call Now" onPress={handleCallNow}
                    style={{ width: wp(80), height: hp(6), backgroundColor: '#283891', marginTop: hp(2) }} />
            </View>
            <Modal visible={!!fullScreenImage} transparent={true}>
                <TouchableOpacity style={styles.modalContainer} onPress={() => setFullScreenImage(null)}>
                <Image
                    source={fullScreenImage ? { uri: fullScreenImage } : require('../../assets/images/tutor1.png')}
                    style={styles.fullScreenImage}
                    resizeMode="cover"
                />
                </TouchableOpacity>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F5FD',
    },
    scrollViewContent: {
        paddingBottom: hp(10),
    },
    loader: {
        marginTop: hp(2),
    },
    imageContainer: {
        height: hp(30),
    },
    swiper: {
        height: hp(30),
    },
    slide: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    video: {
        width: '100%',
        height: 250,  // Adjust as needed
        borderRadius: 10,
    },
    image: {
        width: wp(100),
        height: hp(30),
        resizeMode: 'cover',
        borderRadius: wp(2),
    },
    modalContainer: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.9)",
        justifyContent: "center",
        alignItems: "center",
    },
    fullScreenImage: {
        width: "100%",
        height: "80%",
    },


    detailsContainer: {
        padding: wp(4),
        backgroundColor: '#FFF',
        marginTop: hp(2),
        width: '92%',
        alignSelf: 'center',
        borderRadius: wp(3),
        elevation: 1,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 5,
    },
    title: {
        fontSize: wp(4.5),
        fontWeight: 'bold',
        color: '#000',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: hp(1.5),
    },
    info: {
        fontSize: wp(4),
        fontWeight: '500',
        color: '#777',
    },
    icon: {
        width: wp(5),
        height: wp(5),
        marginRight: wp(4),
    },
    description: {
        fontSize: wp(4),
        color: '#777',
        lineHeight: wp(5),
        flex: 1,
    },
    price: {
        fontSize: wp(4.5),
        fontWeight: 'bold',
        color: '#283891',
    },
    available: {
        fontSize: wp(4.5),
        fontWeight: 'bold',
        color: '#30C863',
    },
    callButton: {
        backgroundColor: '#283891',
        width: '90%',
        height: hp(6),
        marginVertical: hp(4),
        alignSelf: 'center',
    },
    bottomTabContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#F3F5FD',
        paddingVertical: hp(2),
    },
});

export default ServiceDetail;