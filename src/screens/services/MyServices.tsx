import React, { useEffect } from 'react';
import {
  View, FlatList, Alert, ActivityIndicator, Text, TouchableOpacity, StyleSheet, Image,
  KeyboardAvoidingView,
  Platform} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import {  subscribeToUserServices } from '../../store/slices/servicesSlice';
import { AppDispatch, RootState } from '../../store/Store';
import { useNavigation  } from '@react-navigation/native';
// import { RootStackParamList } from '../../../routes/route.types';
import CustomButton from '../../components/CustomButton';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import Swiper from 'react-native-swiper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { SafeAreaView } from 'react-native';
// RootStackParamList

const MyServices: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { userServices, isLoading, error} = useSelector((state: RootState) => state.services);
  const userId = auth().currentUser?.uid;
  const navigation = useNavigation();
  useEffect(() => {
    dispatch(subscribeToUserServices());
  }, [dispatch]);
  if (isLoading) return <ActivityIndicator size="large" color="#0000ff" />;
  if (error) return <Text>Error: {error}</Text>;
  
  const handleDelete = async (serviceId: string) => {
    Alert.alert('Delete Service', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', onPress: async () => {
          try {
            await firestore().collection('services').doc(serviceId).delete();
            Alert.alert('Deleted', 'Service has been deleted.');
          } catch (error) {
            Alert.alert('Error', 'Could not delete service.');
          }
        }, style: 'destructive'
      }
    ]);
  };

  const handleEdit = (myservice: any) => {
    // console.log("Services: ", myservice);
    navigation.navigate('EditService', { myservice });
    console.log("myservice edit log here:",myservice);
  };

  const handlePostService = () => {
    navigation.navigate('CreateService');
  };
  if (isLoading) {
    return <ActivityIndicator size="large" color="#000" />;
  }


  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={styles.container}>
            <FlatList
                data={userServices}
                keyExtractor={(item) => item.id}
                ListEmptyComponent={<Text style={styles.noDataText}>No services found</Text>}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                    <View style={styles.serviceContainer}>
                        {/* Swiper for Images */}
                        <View style={styles.imageWrapper}>
                            <Swiper autoplay={true} showsPagination={true} style={styles.swiper}>
                                {item.images.map((imageUrl: string, index: number) => (
                                    <Image key={index} source={{ uri: imageUrl }} style={styles.image} />
                                ))}
                            </Swiper>
                            <View style={styles.iconContainer}>
                                <TouchableOpacity onPress={() => handleDelete(item.id)}>
                                    <Icon name="delete" size={wp('6%')} color="#fff" style={styles.icon} />
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => handleEdit(item)}>
                                    <Icon name="pencil" size={wp('6%')} color="#fff" style={styles.icon} />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Service Details */}
                        <View style={styles.detailsContainer}>
                            {/* Category & Price */}
                            <View style={styles.rowContainer}>
                                <Text style={styles.businessName}>{item.category}</Text>
                                <Text style={styles.price}>${item.startingPrice}</Text>
                            </View>

                            {/* Description */}
                            <Text style={styles.description}>{item.description}</Text>

                            {/* Location */}
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Icon name="map-marker" size={wp('5%')} color="#555" />
                                <Text style={styles.details}>{item.location}</Text>
                            </View>
                        </View>
                    </View>
                )}
            />

            {/* Create Service Button */}
            <CustomButton
                title="+ Create New Service"
                onPress={handlePostService}
                style={{ width: wp('80%'), height: hp('6%'), backgroundColor: '#283891', marginTop: hp('2%') }}
            />
        </View>
    </KeyboardAvoidingView>
</SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: wp('3%'),
    backgroundColor: '#fff',
  },
  noDataText: {
    textAlign: 'center',
    marginTop: hp('3%'),
    fontSize: wp('4%'),
    color: 'gray',
  },
  serviceContainer: {
    backgroundColor: '#fff',
    borderRadius: wp('3%'),
    marginBottom: hp('2%'),
    elevation: 3,
  },
  imageWrapper: {
    position: 'relative',
  },
  swiper: {
    height: hp('30%'),
  },
  image: {
    width: '100%',
    height: hp('30%'),
    borderTopLeftRadius: wp('3%'),
    borderTopRightRadius: wp('3%'),
  },
  iconContainer: {
    position: 'absolute',
    top: hp('2%'),
    right: wp('2%'),
    flexDirection: 'row',
  },
  icon: {
    marginLeft: wp('2%'),
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: wp('2%'),
    borderRadius: wp('2%'),
  },
  detailsContainer: {
    padding: wp('4%'),
  },
  details: {
    fontSize: wp('4%'),
    color: '#555',
    // marginVertical: hp('0.5%'),
  },
  description: {
    fontSize: wp('3.8%'),
    color: '#777',
    marginTop: hp('1%'),
  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp('1%'),
  },
  businessName: {
    fontSize: wp('4.5%'),
    fontWeight: 'bold',
    color: '#333',
  },
  price: {
    fontSize: wp('4.5%'),
    fontWeight: 'bold',
    color: '#28a745',
  },

});

export default MyServices;