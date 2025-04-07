import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert, ActivityIndicator, FlatList } from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import Navbar from '../../components/Navbar';
import SearchBar from '../../components/SearchBar';
import ServiceCard from '../../components/ServiceCard';
// import { NativeStackScreenProps } from '@react-navigation/native-stack';
// import { RootStackParamList } from '../../routes/route.types';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';
import { fetchServices, clearServices } from '../../store/slices/servicesSlice';
import { RootState, AppDispatch } from '../../store/Store';
import CustomButton from '../../components/CustomButton';
import {
    widthPercentageToDP as wp,
    heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

// type ServicesProps = NativeStackScreenProps<RootStackParamList, 'Services'>;

const Services: React.FC = ({ route, navigation }:any) => {
    
    const [searchText, setSearchText] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Home');
    const [userRole, setUserRole] = useState<'user' | 'serviceProvider' | null>(null);
    // const [loading, setLoading] = useState(true);
    const dispatch = useDispatch<AppDispatch>();
    // const { allServices, isLoading, error } = useSelector((state: RootState) => state.services);
    const { allServices, isLoading, error } = useSelector(
        (state: RootState) => state.services,
        
    );
    console.log("allservice:",allServices);
    const [focusedIndex, setFocusedIndex] = useState(null);
    const viewabilityConfig = { viewAreaCoveragePercentThreshold: 50 };

    const viewabilityConfigCallbackPairs = useRef([
        {
            viewabilityConfig,
            onViewableItemsChanged: ({ viewableItems }: any) => {
                if (viewableItems.length > 0) {
                    setFocusedIndex(viewableItems[0].index);
                }
            },
        },
    ]).current;


    // console.log('services:', services);
    const user = useSelector((state: RootState) => state.users.user, shallowEqual);
    const categories = useMemo(() => ['Home', 'Education', 'Beauty', 'Innovation', 'Others'], []);
    const prevServicesRef = useRef(allServices);

    useEffect(() => {
        dispatch(fetchServices());
        return () => { dispatch(clearServices()); };
    }, [dispatch]);

    // Prevent unnecessary console logs by checking if services have changed
    useEffect(() => {
        if (prevServicesRef.current !== allServices) {
            prevServicesRef.current = allServices;
        }
    }, [allServices]);
    useEffect(() => {
        const fetchUserRole = async () => {
            try {
                const uid = auth().currentUser?.uid;
                if (!uid) return setUserRole('user');

                const userDoc = await firestore().collection('user').doc(uid).get();
                setUserRole(userDoc.exists ? userDoc.data()?.role ?? 'user' : 'user');
            } catch (error) {
                console.error('Error fetching user role:', error);
                Alert.alert('Error', 'Could not fetch user role.');
            }
        };

        fetchUserRole();
    }, []);


    const handleserviceProvider = useCallback(() => {
        navigation.navigate(userRole === 'serviceProvider' ? 'MyServices' : 'Register');
    }, [userRole, navigation]);
    const navigateToServiceDetail = useCallback(
        (allServices: any) => {
            navigation.navigate('ServiceDetail', { serviceId: allServices?.id });
        },
        [navigation]
    );
    const filteredServices = useMemo(() => {
        return allServices.filter(service =>
            service.category === selectedCategory &&
            (searchText ? service.description.toLowerCase().includes(searchText.toLowerCase()) : true)
        );
    }, [allServices, selectedCategory, searchText]);
    if (isLoading) return <ActivityIndicator size="large" color="#0000ff" />;
    if (error) return <Text>Error: {error}</Text>;
    return (
        <View style={styles.container}>
            {/* <Navbar title='Services' /> */}
            <Navbar
                title="Discuss & Discover"
                searchBar={
                    <SearchBar
                        value={searchText}
                        onChangeText={setSearchText}
                        placeholder="Search services or categories"
                    />
                }
                categories={
                    <View style={styles.categoryWrapper}>
                        <FlatList
                            data={categories}
                            horizontal
                            keyExtractor={(item) => item}
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{ paddingHorizontal: wp(2.5), marginTop: hp(1) }}
                            renderItem={({ item: category }) => (
                                <TouchableOpacity
                                    style={[
                                        styles.categoryButton,
                                        selectedCategory === category && styles.selectedCategoryButton,
                                    ]}
                                    onPress={() => setSelectedCategory(category)}
                                >
                                    <Text style={styles.categoryText}>{category}</Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                }
            />
            {/* <SearchBar
                placeholder="Search services..."
                onChangeText={setSearchText}
                value={searchText}
            /> */}
            {/* <View style={{ marginTop: hp(8) }}>
                <View style={styles.categoryContainer}>
                    {categories.map((category) => (
                        <TouchableOpacity
                            key={category}
                            style={[
                                styles.categoryButton,
                                selectedCategory === category && styles.selectedCategoryButton,
                            ]}
                            onPress={() => setSelectedCategory(category)}
                        >
                            <Text style={styles.categoryText}>{category}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View> */}
            <FlatList
                data={filteredServices}
                keyExtractor={(item, index) => (item.id ? item.id.toString() : index.toString())}
                initialNumToRender={10}
                maxToRenderPerBatch={5}
                windowSize={5}
                removeClippedSubviews={true}
                showsVerticalScrollIndicator={false}
                renderItem={({ item, index }) => (
                    <ServiceCard
                        images={item.images}
                        videos={item.videos}
                        name={user?.business || 'Unknown'}
                        price={item.startingPrice}
                        description={item.description}
                        location={item.location}
                        availableTime={item.availableTime}
                        onPress={() => navigateToServiceDetail(item)}
                        isFocused={index === focusedIndex}
                    />
                )}
                contentContainerStyle={styles.servicesContainer}
                showsVerticalScrollIndicator={false}
                viewabilityConfigCallbackPairs={viewabilityConfigCallbackPairs}
            />

            <CustomButton
                title={userRole === 'serviceProvider' ? 'My Services' : 'Become a Service Provider'}
                onPress={handleserviceProvider}
                style={{ width: wp(80), height: hp(6), backgroundColor: '#283891', marginBottom: hp(1) }}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    scrollContainer: {
        flexGrow: 1,
        paddingVertical: hp(1.5),
    },
    categoryWrapper: {
        marginTop: hp(2.5),
    },
    categoryContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        flexWrap: 'wrap',
        paddingHorizontal: wp(2.5),
    },
    categoryButton: {
        paddingVertical: hp(1.2),
        paddingHorizontal: wp(2),
        borderRadius: wp(2),
        backgroundColor: '#FFF',
        marginVertical: hp(0.8),
    },
    selectedCategoryButton: {
        backgroundColor: '#ccc',
    },
    categoryText: {
        color: '#000',
        fontSize: wp(3.7),
    },
    servicesContainer: {
        paddingBottom: hp(4),
    },
    LoginBtn: {
        backgroundColor: '#283891',
        height: hp(6.5),
        alignSelf: 'center',
        marginVertical: hp(2),
    },
});

export default Services;