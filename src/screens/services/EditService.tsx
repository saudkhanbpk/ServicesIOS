import React, { useState } from 'react';
import {
  View,
  TextInput,
  Alert,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  SafeAreaView,
  Platform,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { useDispatch } from 'react-redux';
import { updateService } from '../../store/slices/servicesSlice';
import CustomButton from '../../components/CustomButton';
import { launchImageLibrary } from 'react-native-image-picker';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Video from 'react-native-video';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

// Define Service Type
interface Service {
  id: string;
  name: string;
  description: string;
  category: string;
  location: string;
  startingPrice: number;
  availableTime: string;
  images: string[];
}

// Define Route Params Type
type EditServiceScreenProps = NativeStackScreenProps<
  { EditService: { myservice: Service } },
  'EditService'
>;

const EditService: React.FC<EditServiceScreenProps> = ({ route, navigation }) => {
  const { myservice } = route.params;
  const [updatedService, setUpdatedService] = useState<Service>(myservice);
  const dispatch = useDispatch();

  const handleUpdate = async () => {
    const { id, ...updatedData } = updatedService;

    try {
      await firestore().collection('services').doc(id).update(updatedData);
      dispatch(updateService(updatedService));

      Alert.alert('Success', 'Service updated successfully');
      navigation.goBack();
    } catch (error) {
      console.error('Error updating service:', error);
      Alert.alert('Error', 'Failed to update the service');
    }
  };

  const handleMediaSelection = () => {
    launchImageLibrary({ mediaType: 'mixed', quality: 1 }, (response) => {
      if (response.didCancel) return;

      if (response.assets) {
        const newMedia = response.assets[0].uri;
        if (newMedia) {
          setUpdatedService((prev) => ({
            ...prev,
            images: [...prev.images, newMedia],
          }));
        }
      }
    });
  };

  const removeMedia = (index: number) => {
    setUpdatedService((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const renderInput = (label: string, key: keyof Service, keyboardType: 'default' | 'numeric' = 'default') => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        placeholder={`Enter ${label}`}
        keyboardType={keyboardType}
        value={updatedService[key]?.toString()}
        onChangeText={(text) =>
          setUpdatedService({
            ...updatedService,
            [key]: keyboardType === 'numeric' ? (parseFloat(text) || 0) : text,
          })
        }
      />
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}> 
    <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
    >
        <ScrollView 
            style={styles.scrollContainer} 
            contentContainerStyle={{ flexGrow: 1, paddingBottom: hp('5%') }}
            keyboardShouldPersistTaps="handled"
        >
            <View style={styles.container}>
                <Text style={styles.title}>Edit Service</Text>

                {/* Media List */}
                <FlatList
                    horizontal
                    scrollEnabled={false} // Prevent scrolling conflicts
                    data={updatedService.images}
                    keyExtractor={(_, index) => index.toString()}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item, index }) => (
                        <View style={styles.mediaContainer}>
                            {item.includes('.mp4') ? (
                                <Video source={{ uri: item }} style={styles.video} resizeMode="cover" useNativeControls />
                            ) : (
                                <Image source={{ uri: item }} style={styles.image} />
                            )}
                            <TouchableOpacity onPress={() => removeMedia(index)} style={styles.removeButton}>
                                <Text style={styles.removeText}>X</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                />

                {/* Add Media Button */}
                <TouchableOpacity onPress={handleMediaSelection} style={styles.iconButton}>
                    <MaterialCommunityIcons name="image-plus" size={wp('7%')} color="#283891" />
                </TouchableOpacity>

                {/* Input Fields */}
                {renderInput('Business Name', 'name')}
                {renderInput('Description', 'description')}
                {renderInput('Category', 'category')}
                {renderInput('Location', 'location')}
                {renderInput('Starting Price', 'startingPrice', 'numeric')}
                {renderInput('Available Time', 'availableTime')}

                {/* Update Button */}
                <CustomButton 
                    title="Update" 
                    onPress={handleUpdate} 
                    style={{ backgroundColor: '#283891', marginTop: hp('2%') }} 
                />
            </View>
        </ScrollView>
    </KeyboardAvoidingView>
</SafeAreaView>
  );
};

// Styles
const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
    backgroundColor: '#f9f9f9',
  },
  container: {
    padding: wp('4%'),
    flex: 1,
    backgroundColor: '#f9f9f9',
  },
  title: {
    fontSize: wp('6%'),
    fontWeight: 'bold',
    marginBottom: hp('2%'),
    color: '#333',
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: hp('1.5%'),
  },
  label: {
    fontSize: wp('4%'),
    fontWeight: '500',
    color: '#555',
    marginBottom: hp('0.5%'),
  },
  input: {
    height: hp('6%'),
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: wp('2%'),
    paddingHorizontal: wp('3%'),
    fontSize: wp('4%'),
    backgroundColor: '#fff',
    color: '#000',
  },
  mediaContainer: {
    position: 'relative',
    marginRight: wp('2.5%'),
  },
  image: {
    width: wp('25%'),
    height: hp('12%'),
    borderRadius: wp('2%'),
  },
  video: {
    width: wp('25%'),
    height: hp('12%'),
    borderRadius: wp('2%'),
  },
  removeButton: {
    position: 'absolute',
    top: hp('0.5%'),
    right: wp('1.5%'),
    backgroundColor: 'red',
    borderRadius: wp('4%'),
    padding: wp('1.5%'),
  },
  removeText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: wp('4%'),
  },
  iconButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: wp('2%'),
  },
});

export default EditService;