import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
    StyleSheet, 
    View, 
    Text, 
    TouchableOpacity, 
    Alert, 
    ActivityIndicator, 
    FlatList, 
    SafeAreaView,
    RefreshControl,
    Platform
} from 'react-native';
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
    const [refreshing, setRefreshing] = useState(false);
    
    const dispatch = useDispatch<AppDispatch>();
    // const { allServices, isLoading, error } = useSelector((state: RootState) => state.services);
    const { allServices, isLoading, error } = useSelector(
        (state: RootState) => state.services,
    );
    console.log("allservice:",allServices);
    const [focusedIndex, setFocusedIndex] = useState(null);
    
    // Improved viewability config
    const viewabilityConfig = { 
        viewAreaCoveragePercentThreshold: 60,
        minimumViewTime: 300
    };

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
    // Extended categories for more options
    const categories = useMemo(() => [
        'Home', 
        'Education', 
        'Fashion',
        'Beauty', 
        'Technology',
        'Innovation', 
        'Wellness',
        'Others'
    ], []);
    
    const prevServicesRef = useRef(allServices);

    // Handle refresh
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        dispatch(fetchServices())
            .finally(() => {
                setRefreshing(false);
            });
    }, [dispatch]);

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
        (service: any) => {
            navigation.navigate('ServiceDetail', { serviceId: service?.id });
        },
        [navigation]
    );
    const filteredServices = useMemo(() => {
        return allServices.filter(service =>
            service.category === selectedCategory &&
            (searchText ? service.description.toLowerCase().includes(searchText.toLowerCase()) : true)
        );
    }, [allServices, selectedCategory, searchText]);
    
    if (isLoading && !refreshing) return (
        <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#283891" />
        </View>
    );
    
    if (error) return (
        <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Error: {error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
                <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
        </View>
    );
    
    return (
        <SafeAreaView style={styles.safeArea}>
            <Navbar
                title="Services"
                searchBar={
                    <SearchBar
                        value={searchText}
                        onChangeText={setSearchText}
                        placeholder="Search services..."
                    />
                }
                categories={
                    <View style={styles.categoryWrapper}>
                        <FlatList
                            data={categories}
                            horizontal
                            keyExtractor={(item) => item}
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.categoriesContainer}
                            renderItem={({ item: category }) => (
                                <TouchableOpacity
                                    style={[
                                        styles.categoryButton,
                                        selectedCategory === category && styles.selectedCategoryButton,
                                    ]}
                                    onPress={() => setSelectedCategory(category)}
                                >
                                    <Text style={[
                                        styles.categoryText,
                                        selectedCategory === category && styles.selectedCategoryText
                                    ]}>
                                        {category}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                }
            />
            
            <View style={styles.servicesListContainer}>
                {filteredServices.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No services found in this category</Text>
                        <Text style={styles.emptySubText}>Try selecting a different category or check back later</Text>
                    </View>
                ) : (
                    <FlatList
                        data={filteredServices}
                        keyExtractor={(item, index) => (item.id ? item.id.toString() : index.toString())}
                        initialNumToRender={8}
                        maxToRenderPerBatch={4}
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
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={onRefresh}
                                colors={['#283891']}
                                tintColor={'#283891'}
                            />
                        }
                        contentContainerStyle={styles.servicesContainer}
                        viewabilityConfigCallbackPairs={viewabilityConfigCallbackPairs}
                    />
                )}
            </View>

            <View style={styles.buttonContainer}>
                <CustomButton
                    title={userRole === 'serviceProvider' ? 'My Services' : 'Become a Service Provider'}
                    onPress={handleserviceProvider}
                    style={styles.providerButton}
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#fff',
    },
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: wp(5),
    },
    errorText: {
        fontSize: wp(4),
        color: '#ff3b30',
        textAlign: 'center',
        marginBottom: hp(2),
    },
    retryButton: {
        padding: wp(3),
        backgroundColor: '#283891',
        borderRadius: wp(2),
    },
    retryText: {
        color: '#fff',
        fontWeight: '600',
    },
    categoryWrapper: {
        marginBottom: 0,
    },
    categoriesContainer: {
        paddingHorizontal: wp(2.5), 
        marginTop: hp(1),
        paddingBottom: hp(1),
    },
    categoryButton: {
        paddingVertical: hp(0.8),
        paddingHorizontal: wp(3),
        borderRadius: wp(5),
        backgroundColor: '#f5f5f5',
        marginHorizontal: wp(1),
        marginVertical: hp(0.5),
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    selectedCategoryButton: {
        backgroundColor: '#283891',
    },
    categoryText: {
        color: '#555',
        fontSize: wp(3.5),
        fontWeight: '500',
    },
    selectedCategoryText: {
        color: '#fff',
        fontWeight: '600',
    },
    servicesListContainer: {
        flex: 1,
        marginTop: Platform.OS === 'ios' ? hp(1) : 0,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: wp(6),
    },
    emptyText: {
        fontSize: wp(4.5),
        fontWeight: 'bold',
        color: '#555',
        marginBottom: hp(1),
    },
    emptySubText: {
        fontSize: wp(3.8),
        color: '#888',
        textAlign: 'center',
    },
    servicesContainer: {
        paddingHorizontal: wp(2.5),
        paddingBottom: hp(Platform.OS === 'ios' ? 12 : 10),
    },
    buttonContainer: {
        position: 'absolute',
        bottom: Platform.OS === 'ios' ? hp(4) : hp(2),
        left: 0,
        right: 0,
        alignItems: 'center',
    },
    providerButton: { 
        width: wp(80), 
        height: hp(6), 
        backgroundColor: '#283891',
        borderRadius: wp(10),
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 2 },
        elevation: 4,
    }
});

export default Services;