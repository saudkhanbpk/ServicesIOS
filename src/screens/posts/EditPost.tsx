import React, { useState } from 'react';  
import {  
  View,  
  Text,  
  TextInput,  
  Image,  
  TouchableOpacity,  
  ActivityIndicator,  
  Alert,  
  ScrollView,  
  StyleSheet,  
} from 'react-native';  
import { launchImageLibrary } from 'react-native-image-picker';  
import { useDispatch } from 'react-redux';  
import { editPost } from '../../store/slices/postSlice';  
import { RootState, AppDispatch } from '../../store/Store';  
import { NativeStackScreenProps } from '@react-navigation/native-stack';  
import firestore from '@react-native-firebase/firestore';  
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';  
import Video from 'react-native-video';  
import CustomButton from '../../components/CustomButton';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

// Define Navigation Stack Params  
type RootStackParamList = {  
  EditPost: { post: { id: string; text: string; images: string[]; videos: string[] } };  
};  

// Define Props Type  
type Props = NativeStackScreenProps<RootStackParamList, 'EditPost'>;  

const EditPost: React.FC<Props> = ({ route, navigation }) => {  
  const dispatch = useDispatch<AppDispatch>();  

  const { id, text: initialText, images: initialImages, videos: initialVideos } = route.params.post;  

  const [text, setText] = useState<string>(initialText);  
  const [images, setImages] = useState<string[]>(initialImages || []);  
  const [videos, setVideos] = useState<string[]>(initialVideos || []);  
  const [loading, setLoading] = useState<boolean>(false);  

  // Open gallery to select images or videos  
  const pickMedia = async () => {  
    try {  
      const result = await launchImageLibrary({  
        mediaType: 'mixed', // Allow both images and videos  
        quality: 1,  
        selectionLimit: 1,  
      });  

      if (result.assets && result.assets.length > 0) {  
        const media = result.assets[0];  
        const mediaUri = media.uri;  
        const mediaType = media.type?.startsWith('image') ? 'image' : 'video'; // Determine media type  

        if (mediaUri) uploadToCloudinary(mediaUri, mediaType);  
      }  
    } catch (error) {  
      console.error('Media Picker Error:', error);  
    }  
  };  

  // Upload media to Cloudinary  
  const uploadToCloudinary = async (uri: string, type: 'image' | 'video') => {  
    setLoading(true);  
    const data = new FormData();  

    data.append('file', {  
      uri,  
      type: type === 'image' ? 'image/jpeg' : 'video/mp4',  
      name: 'upload',  
    } as any);  
    data.append('upload_preset', 'services_pic');  

    try {  
      const res = await fetch(  
        type === 'image'  
          ? 'https://api.cloudinary.com/v1_1/dvlurxvei/image/upload'  
          : 'https://api.cloudinary.com/v1_1/dvlurxvei/video/upload',  
        {  
          method: 'POST',  
          body: data,  
        }  
      );  

      const response = await res.json();  
      if (response.secure_url) {  
        if (type === 'image') {  
          setImages((prevImages) => [...prevImages, response.secure_url]);  
        } else {  
          setVideos((prevVideos) => [...prevVideos, response.secure_url]);  
        }  
      }  
    } catch (error) {  
      Alert.alert('Upload Failed', 'Error uploading media');  
    } finally {  
      setLoading(false);  
    }  
  };  

  // Remove selected image  
  const removeImage = (index: number) => {  
    setImages(images.filter((_, i) => i !== index));  
  };  

  // Remove selected video  
  const removeVideo = (index: number) => {  
    setVideos(videos.filter((_, i) => i !== index));  
  };  

  // Handle updating the post  
  const handleUpdatePost = async () => {  
    if (!text.trim()) {  
      Alert.alert('Validation', 'Post text cannot be empty');  
      return;  
    }  

    try {  
      await dispatch(editPost({ id, text, images, videos }));  
      Alert.alert('Success', 'Post updated successfully');  
      navigation.goBack();  
    } catch (error) {  
      Alert.alert('Error', 'Failed to update post');  
    }  
  };  

  return (  
    <ScrollView contentContainerStyle={styles.container}>  
      <Text style={styles.title}>Edit Post</Text>  

      <TextInput  
        value={text}  
        onChangeText={setText}  
        placeholder="Edit your post..."  
        style={styles.textInput}  
        multiline  
      />  

      <View style={styles.buttonContainer}>  
        <TouchableOpacity onPress={pickMedia} style={styles.iconButton}>  
          <MaterialCommunityIcons name="image-plus" size={wp('7%')} color="#283891" />  
        </TouchableOpacity>  
      </View>  

      {loading && <ActivityIndicator size="large" color="blue" style={styles.loader} />}  

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.mediaScroll}>  
        {images.map((img, index) => (  
          <View key={`image-${index}`} style={styles.mediaContainer}>  
            <Image source={{ uri: img }} style={styles.media} />  
            <TouchableOpacity onPress={() => removeImage(index)} style={styles.deleteIcon}>  
              <MaterialCommunityIcons name="close-circle" size={wp('6%')} color="red" />  
            </TouchableOpacity>  
          </View>  
        ))}  
        {videos.map((vid, index) => (  
          <View key={`video-${index}`} style={styles.mediaContainer}>  
            <Video  
              source={{ uri: vid }}  
              style={styles.media}  
              resizeMode="cover"  
              paused  
              controls  
            />  
            <TouchableOpacity onPress={() => removeVideo(index)} style={styles.deleteIcon}>  
              <MaterialCommunityIcons name="close-circle" size={wp('6%')} color="red" />  
            </TouchableOpacity>  
          </View>  
        ))}  
      </ScrollView>  

      {/* <TouchableOpacity onPress={handleUpdatePost} style={styles.updateButton}>  
        <Text style={styles.buttonText}>Update Post</Text>  
      </TouchableOpacity> */}
      <CustomButton title="Update Post" onPress={handleUpdatePost} style={{ backgroundColor: '#283891', marginTop: hp('2%') }} />  
    </ScrollView>  
  );  
};  

export default EditPost;  

// Styles  
const styles = StyleSheet.create({  
  container: {  
    padding: wp('5%'),  
    backgroundColor: '#F5F5F5',  
  },  
  title: {  
    fontSize: wp('5.5%'), 
    fontWeight: 'bold',  
    marginBottom: hp('2%'),  
    color: '#333',  
    textAlign: 'center',  
  },  
  textInput: {  
    borderWidth: 1,  
    borderColor: '#ccc',  
    color: '#000',  
    backgroundColor: '#fff',  
    padding: wp('4%'), 
    borderRadius: wp('2%'), 
    fontSize: wp('4%'), 
    minHeight: hp('12%')  
  },  
  buttonContainer: {  
    flexDirection: 'row',  
    justifyContent: 'center', // Center the button  
    marginTop: hp('2%'), 
  },  
  iconButton: {  
    flexDirection: 'row',  
    alignItems: 'center',  
    justifyContent: 'center',  
    padding: wp('2%') 
  },  
  pickMediaButton: {
    backgroundColor: '#4CAF50',
    padding: hp('1.5%'), // Responsive padding
    borderRadius: wp('2%'), // Responsive border radius
    flex: 0,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: hp('0.3%') },
    shadowOpacity: 0.2,
    shadowRadius: wp('1%'),
    elevation: 3,
  },
  buttonText: {
    color: 'white',
    fontSize: wp('4%'), // Responsive font size
    fontWeight: 'bold',
  },  
  loader: {  
  marginTop: hp('1%')  
  },  
  mediaScroll: {  
  marginTop: hp('2%')  
  },  
  mediaContainer: {  
    position: 'relative',  
    marginRight: wp('4%'), 
    borderRadius: wp('3%'),
    shadowColor: '#000',  
    shadowOffset: { width: 0, height: 2 },  
    shadowOpacity: 0.2,  
    shadowRadius: 3,  
    elevation: 3,  
  },  
  media: {  
    width: wp('28%'), 
    height: wp('28%'), 
    borderRadius: wp('3%')  
  },  
  deleteIcon: {  
    position: 'absolute',  
    top: 0,  
    right: 0,  
    backgroundColor: '#fff',  
    borderRadius: wp('3%'),  
    // padding: 1,  
    elevation: 1,  
  },  
  updateButton: {
    backgroundColor: '#2196F3',
    padding: hp('1.5%'),
    marginTop: hp('2%'), // Responsive margin
    borderRadius: wp('2%'),
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: hp('0.3%') },
    shadowOpacity: 0.2,
    shadowRadius: wp('1%'),
    elevation: 3,
  },
});  