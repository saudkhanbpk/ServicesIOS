import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  FlatList,
  Alert,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store/Store';
import { addPost } from '../../store/slices/postSlice';
import Video from 'react-native-video';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { InterstitialAd, AdEventType, TestIds } from 'react-native-google-mobile-ads';

const adUnitId = __DEV__ ? TestIds.INTERSTITIAL : 'ca-app-pub-xxxxxxxxxxxxx/yyyyyyyyyyyyyy';
const interstitial = InterstitialAd.createForAdRequest(adUnitId, {
  keywords: ['fashion', 'clothing'],
});

const CreatePost = React.memo(() => {
  const navigation = useNavigation();
  const [postText, setPostText] = useState('');
  const [media, setMedia] = useState<{ uri: string; type: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const user = useSelector((state: RootState) => state.users.user);
  const memoizedUser = useMemo(() => user, [user]);
  const [adLoaded, setAdLoaded] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    console.log("User data from CreatePost:", memoizedUser);
  }, [memoizedUser]);

  const handleTextChange = useCallback((text: string) => {
    setPostText(text);
  }, []);

  const pickMedia = useCallback(() => {
    const maxMediaCount = 4;
    if (media.length >= maxMediaCount) {
      Alert.alert('Limit Reached', `You can upload up to ${maxMediaCount} media items.`);
      return;
    }

    launchImageLibrary(
      {
        mediaType: 'mixed',
        quality: 0.8,
        includeBase64: false,
      },
      (response) => {
        if (response.didCancel || response.errorCode) return;

        if (response.assets) {
          const asset = response.assets[0];
          let uri = asset.uri;
          let type = asset.type;
          if (!type && uri) {
            type = uri.endsWith('.png') ? 'image/png' : 'image/jpeg';
          }

          if (uri && type) {
            setMedia(prev => [...prev, { uri, type }]);
          } else {
            Alert.alert('Error', 'Invalid file selected');
          }
        }
      }
    );
  }, [media.length]);

  const removeMedia = useCallback((index: number) => {
    setMedia(media.filter((_, i) => i !== index));
  }, [media]);

  const uploadToCloudinary = useCallback(async (file: { uri: string; type: string }) => {
    const formData = new FormData();
    const fileName = `${Date.now()}.${file.type.split('/')[1] || 'jpg'}`;

    formData.append('file', {
      uri: Platform.OS === 'android' ? file.uri : file.uri.replace('file://', ''),
      type: file.type,
      name: fileName,
    });
    formData.append('upload_preset', 'services_pic');

    try {
      const response = await axios.post(
        file.type.startsWith('image/')
          ? 'https://api.cloudinary.com/v1_1/dvlurxvei/image/upload'
          : 'https://api.cloudinary.com/v1_1/dvlurxvei/video/upload',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      return response.data.secure_url;
    } catch (error) {
      console.error('Cloudinary upload error:', error);
      return null;
    }
  }, []);

  useEffect(() => {
    const unsubscribeLoaded = interstitial.addAdEventListener(AdEventType.LOADED, () => {
      setAdLoaded(true);
    });

    const unsubscribeClosed = interstitial.addAdEventListener(AdEventType.CLOSED, () => {
      interstitial.load();
    });

    interstitial.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeClosed();
    };
  }, []);

  const handlePost = useCallback(async () => {
    if (!postText.trim() && media.length === 0) {
      Alert.alert('Error', 'Please enter text or select media.');
      return;
    }

    setLoading(true);

    const mediaUrls = await Promise.all(
      media.map(async (file) => await uploadToCloudinary(file))
    );

    try {
      const postData = {
        text: postText.trim(),
        images: mediaUrls.filter((url, index) => media[index].type.startsWith('image/')),
        videos: mediaUrls.filter((url, index) => media[index].type.startsWith('video/')),
        userId: auth().currentUser?.uid || 'unknown',
        userName: user?.username || 'Anonymous',
        userPic: user?.profileImage || 'https://source.unsplash.com/random/100x100?face',
      };

      await dispatch(addPost(postData));
      Alert.alert('Success', 'Post created successfully!', [
        {
          text: 'OK',
          onPress: () => {
            if (adLoaded) {
              interstitial.show();
            } else {
              console.log('Ad not loaded yet');
            }
          }
        }
      ]);
      navigation.navigate('AllPosts');
      setPostText('');
      setMedia([]);
    } catch (error) {
      console.error('Error creating post:', error);
      Alert.alert('Error', 'Failed to create post.');
    } finally {
      setLoading(false);
    }
  }, [postText, media, uploadToCloudinary, user, adLoaded]);

  const renderMediaItem = useCallback(({ item, index }: { item: { uri: string; type: string }, index: number }) => (
    <View style={styles.mediaContainer} key={index}>
      {item.type.startsWith('image/') ? (
        <Image
          source={{ uri: item.uri }}
          style={styles.media}
          resizeMode="cover"
        />
      ) : (
        <Video
          source={{ uri: item.uri }}
          style={styles.media}
          resizeMode="cover"
          paused
          controls
          repeat
        />
      )}
      <TouchableOpacity style={styles.removeIcon} onPress={() => removeMedia(index)}>
        <Icon name="close-circle" size={wp('6%')} color="red" />
      </TouchableOpacity>
    </View>
  ), [removeMedia]);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.navigate('AllPosts')}>
          <Icon name="close" size={wp('7%')} color="black" />
        </TouchableOpacity>
        <Text style={styles.title}>Create Post</Text>
        <TouchableOpacity onPress={handlePost} style={styles.postButton} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.postButtonText}>Post</Text>}
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Write something..."
        placeholderTextColor="#888"
        value={postText}
        onChangeText={handleTextChange}
        multiline
        numberOfLines={4}
        blurOnSubmit
      />

      <TouchableOpacity style={styles.iconButton} onPress={pickMedia}>
        <Icon name="image-plus" size={wp('10%')} color="#273AA1" />
      </TouchableOpacity>

      <FlatList
        data={media}
        horizontal
        keyExtractor={(item, index) => index.toString()}
        renderItem={renderMediaItem}
        removeClippedSubviews={true}
        initialNumToRender={2}
        maxToRenderPerBatch={2}
        windowSize={5}
        ItemSeparatorComponent={() => <View style={{ width: 10 }} />}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: wp('4%'),
    backgroundColor: '#fff',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp('2%'),
  },
  title: {
    fontSize: wp('5%'),
    fontWeight: 'bold',
    color: '#000',
  },
  postButton: {
    backgroundColor: '#273AA1',
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('1.2%'),
    borderRadius: wp('2%'),
  },
  postButtonText: {
    color: '#fff',
    fontSize: wp('4.2%'),
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: wp('2.5%'),
    padding: wp('3%'),
    fontSize: wp('4%'),
    minHeight: hp('5%'),
    color: '#000',
  },
  iconButton: {
    marginTop: hp('2%'),
    alignItems: 'center',
  },
  mediaContainer: {
    position: 'relative',
    margin: wp('1%'),
    width: wp('25%'),
    height: wp('25%'),
    borderRadius: wp('2%'),
    overflow: 'hidden',
  },
  media: {
    flex: 1,
  },
  removeIcon: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: 'white',
    borderRadius: wp('3%'),
    width: wp('5%'),
    height: wp('5%'),
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default CreatePost;