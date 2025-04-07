import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  View,
  useWindowDimensions
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPosts } from '../../store/slices/postSlice';
import PostCard from '../../components/PostCard';
import { RootState } from '../../store/Store';
import auth from '@react-native-firebase/auth';
import CustomButton from '../../components/CustomButton';
import { useNavigation } from '@react-navigation/native';
import Navbar from '../../components/Navbar';
import SearchBar from '../../components/SearchBar';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const Posts = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { width: screenWidth } = useWindowDimensions();
  const posts = useSelector((state: RootState) => state.posts.posts);
  console.log("post from allpost: ", posts)
  const loading = useSelector((state: RootState) => state.posts.isLoading);
  const user = auth().currentUser;
  const userId = user ? user.uid : null;
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredPosts, setFilteredPosts] = useState(posts);
  const [visiblePostId, setVisiblePostId] = useState<string | null>(null);
  const viewabilityConfig = {
    itemVisiblePercentThreshold: 70, // Trigger when 70% of the post is visible
  };

  const onViewableItemsChanged = ({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setVisiblePostId(viewableItems[0].item.id);
    }
  };

  const viewabilityConfigCallback = useRef(onViewableItemsChanged);

  useEffect(() => {
    dispatch(fetchPosts());
  }, [dispatch]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredPosts(posts);
    } else {
      const filtered = posts.filter(post =>
        post.text.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredPosts(filtered);
    }
  }, [searchQuery, posts]);

  // const handleSearch = (text: string) => {
  //   setSearchText(text);

  //   if (text.trim().length > 0) {
  //     const filtered = posts.filter(post =>
  //       post..toLowerCase().includes(text.toLowerCase())
  //     );
  //     setFilteredPosts(filtered);
  //   } else {
  //     setFilteredPosts(posts);
  //   }
  // };
  // const handleCreatePost = () => {
  //   navigation.navigate('CreatePost');
  // };

  return (
    <SafeAreaView style={styles.safeArea}>

      {/* Navbar */}
      {/* <Navbar title="All Posts" /> */}
      
      <TouchableOpacity
      style={styles.fab}
      onPress={() => navigation.navigate('CreatePost')}
    >
      <MaterialCommunityIcons name="plus" size={28} color="#fff" />
    </TouchableOpacity>

      <SearchBar
        placeholder="Search Posts..."
        onChangeText={setSearchQuery}
        value={searchQuery}
      />
      {/* </View> */}

      {/* Posts List */}
      <View style={{ marginTop: 80 }}>
        <FlatList
          data={filteredPosts}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <PostCard post={item} userId={userId} isVisible={item.id === visiblePostId} />}
          refreshing={false}
          onRefresh={() => dispatch(fetchPosts())}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          onViewableItemsChanged={viewabilityConfigCallback.current}
          viewabilityConfig={viewabilityConfig}
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={5}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FA', // Light background
  },
  fab: {
    position: 'absolute',
    top: 10, // adjust based on where your SearchBar starts
    right: 16,
    zIndex: 10,
    backgroundColor: '#273AA1',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6, // for Android shadow
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 }, // for iOS shadow
  },
  searchContainer: {
    // paddingHorizontal: 15,
    // marginBottom: -48,
  },
  listContainer: {
    paddingBottom: hp(3),
  },
});

export default Posts;
