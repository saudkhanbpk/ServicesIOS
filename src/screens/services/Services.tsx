import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import Navbar from '../../components/Navbar';
import SearchBar from '../../components/SearchBar';
import CustomButton from '../../components/CustomButton';
import ServiceCard from '../../components/ServiceCard';

const dummyServices = [
    {
        id: '1',
        images: ['https://randomuser.me/api/portraits/men/8.jpg'],
        videos: [],
        name: 'Home Cleaning',
        startingPrice: '$50',
        description: 'Professional home cleaning services available.',
        location: 'Lahore, Pakistan',
        availableTime: '9 AM - 5 PM',
    },
    {
        id: '2',
        images: ['https://randomuser.me/api/portraits/men/4.jpg'],
        videos: [],
        name: 'Math Tutoring',
        startingPrice: '$30',
        description: 'Expert tutoring for all levels of math.',
        location: 'Online',
        availableTime: 'Flexible',
    },
];
const Services = () => {
    const navigation = useNavigation();
    const [searchText, setSearchText] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Home');
    const categories = useMemo(() => ['Home', 'Education', 'Beauty', 'Innovation', 'Others'], []);
    const handleserviceProvider = () => {   
        console.log('Become a Service Provider');
    }
    const handleserviceDetail = () => {
        console.log('Service Detail');
        navigation.navigate('ServiceDetail');
    }
    return (
        <View style={styles.container}>
             <Navbar title='ServicesApp' />
             <SearchBar
                placeholder="Search services..."
                onChangeText={setSearchText}
                value={searchText}
            />
             <View style={{ marginTop: hp(5) }}>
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
            </View>
            <FlatList
                data={dummyServices} // Replace Firestore data with dummy data
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <ServiceCard
                        images={item.images}
                        videos={item.videos}
                        name={item.name}
                        price={item.startingPrice}
                        description={item.description}
                        location={item.location}
                        availableTime={item.availableTime}
                        onPress={handleserviceDetail}
                    />
                )}
                contentContainerStyle={styles.servicesContainer}
                showsVerticalScrollIndicator={false}
            />
            <CustomButton
                title= 'Become a Service Provider'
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