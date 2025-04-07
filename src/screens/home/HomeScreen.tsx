import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
    StyleSheet, 
    View, 
    Text, 
    TouchableOpacity, 
    Alert, 
    ActivityIndicator, 
    FlatList,
    Platform,
    SafeAreaView,
    RefreshControl
} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import Navbar from '../../components/Navbar';
import SearchBar from '../../components/SearchBar';
import ServiceCard from '../../components/ServiceCard';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';
import { fetchServices, clearServices } from '../../store/slices/servicesSlice';
import { RootState, AppDispatch } from '../../store/Store';
import CustomButton from '../../components/CustomButton';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import {
    widthPercentageToDP as wp,
    heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import HomeServiceCard from '../../components/home/HomeServiceCard';
import CategoryChip from '../../components/CategoryChip';
import PostCard from '../../components/PostCard';
import { fetchPosts } from '../../store/slices/postSlice';

const HomeScreen: React.FC = ({ route, navigation }: any) => {
    const [searchText, setSearchText] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Home');
    const [userRole, setUserRole] = useState<'user' | 'serviceProvider' | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const dispatch = useDispatch<AppDispatch>();
    const { allServices, isLoading, error } = useSelector((state: RootState) => state.services);
    const { posts, isLoading: postsLoading } = useSelector((state: RootState) => state.posts);
    const [filteredPosts, setFilteredPosts] = useState(posts);
    const [focusedIndex, setFocusedIndex] = useState(null);
    
    // Improved viewability configuration for better performance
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

    const user = useSelector((state: RootState) => state.users.user, shallowEqual);
    // Added Fashion and Technology categories
    const categories = useMemo(() => ['Home', 'Education', 'Fashion', 'Beauty', 'Technology', 'Innovation', 'Others'], []);
    const prevServicesRef = useRef(allServices);

    // Handle refresh
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        Promise.all([
            dispatch(fetchServices()),
            dispatch(fetchPosts())
        ]).finally(() => {
            setRefreshing(false);
        });
    }, [dispatch]);

    useEffect(() => {
        dispatch(fetchServices());
        dispatch(fetchPosts());
        return () => { dispatch(clearServices()); };
    }, [dispatch]);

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

    useEffect(() => {
        setFilteredPosts(posts);
    }, [posts]);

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

    // Format price safely
    const formatPrice = (price: any) => {
        return typeof price === 'number' || typeof price === 'string' ? 
            price.toLocaleString() : 'N/A';
    };

    return (
        <SafeAreaView style={styles.safeArea}>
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

            <FlatList
                ListHeaderComponent={
                    <>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Popular Services</Text>
                            <TouchableOpacity onPress={() => navigation.navigate('Services')}>
                                <Text style={styles.seeMoreText}>See More</Text>
                            </TouchableOpacity>
                        </View>
                        
                        {/* Popular Services Grid */}
                        <FlatList
                            data={filteredServices.slice(0, 4)}
                            keyExtractor={(item, index) => (item.id ? item.id.toString() : index.toString())}
                            numColumns={2}
                            scrollEnabled={false}
                            renderItem={({ item, index }) => (
                                <View style={styles.cardWrapper}>
                                    <HomeServiceCard
                                        images={item.images}
                                        videos={item.videos}
                                        name={user?.business || 'Unknown'}
                                        price={formatPrice(item.startingPrice)}
                                        description={item.description}
                                        location={item.location}
                                        availableTime={item.availableTime}
                                        onPress={() => navigateToServiceDetail(item)}
                                        isFocused={index === focusedIndex}
                                    />
                                </View>
                            )}
                            contentContainerStyle={styles.servicesGrid}
                        />
                        
                        {/* Recent Discussions Header */}
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Recent Discussions</Text>
                            <TouchableOpacity onPress={() => navigation.navigate('Discussion')}>
                                <Text style={styles.seeMoreText}>See All</Text>
                            </TouchableOpacity>
                        </View>
                    </>
                }
                data={filteredPosts.slice(0, 3)}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                    <PostCard post={item} userId={user?.uid} />
                )}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#283891']}
                        tintColor={'#283891'}
                    />
                }
                contentContainerStyle={styles.mainListContainer}
                showsVerticalScrollIndicator={false}
            />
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
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: wp(4),
        marginTop: hp(2),
        marginBottom: hp(1),
    },
    sectionTitle: {
        fontSize: wp(4.5),
        fontWeight: 'bold',
        color: '#222',
    },
    seeMoreText: {
        fontSize: wp(3.7),
        color: '#283891',
        fontWeight: '600',
    },
    servicesGrid: {
        paddingHorizontal: wp(2),
    },
    cardWrapper: {
        width: '50%',
        padding: wp(1),
    },
    mainListContainer: {
        paddingBottom: hp(10),
    },
})

export default HomeScreen;
