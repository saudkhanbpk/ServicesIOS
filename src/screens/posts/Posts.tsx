import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  View,
  useWindowDimensions,
  TouchableOpacity,
  Text,
  RefreshControl,
  Platform,
  ActivityIndicator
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
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const Posts = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { width: screenWidth } = useWindowDimensions();
  const posts = useSelector((state: RootState) => state.posts.posts);
  const loading = useSelector((state: RootState) => state.posts.isLoading);
  const user = auth().currentUser;
  const userId = user ? user.uid : null;
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredPosts, setFilteredPosts] = useState(posts);
  const [visiblePostId, setVisiblePostId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  
  // Improved viewability config for better performance
  const viewabilityConfig = {
    itemVisiblePercentThreshold: 70,
    minimumViewTime: 300
  };

  const onViewableItemsChanged = ({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setVisiblePostId(viewableItems[0].item.id);
    }
  };

  const viewabilityConfigCallback = useRef(onViewableItemsChanged);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    dispatch(fetchPosts())
      .finally(() => {
        setRefreshing(false);
      });
  }, [dispatch]);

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

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Discussions</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => navigation.navigate('CreatePost')}
        >
          <MaterialCommunityIcons name="plus" size={24} color="#fff" />
          <Text style={styles.createButtonText}>Create Post</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <SearchBar
          placeholder="Search discussions..."
          onChangeText={setSearchQuery}
          value={searchQuery}
        />
      </View>

      <View style={styles.postsContainer}>
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#283891" />
          </View>
        ) : filteredPosts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="forum-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No discussions found</Text>
            <Text style={styles.emptySubText}>Start a new discussion or try a different search</Text>
            <TouchableOpacity
              style={styles.startButton}
              onPress={() => navigation.navigate('CreatePost')}
            >
              <Text style={styles.startButtonText}>Start Discussion</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={filteredPosts}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <PostCard 
                post={item} 
                userId={userId} 
                isVisible={item.id === visiblePostId} 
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
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            onViewableItemsChanged={viewabilityConfigCallback.current}
            viewabilityConfig={viewabilityConfig}
            initialNumToRender={8}
            maxToRenderPerBatch={4}
            windowSize={5}
          />
        )}
      </View>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreatePost')}
      >
        <MaterialCommunityIcons name="plus" size={28} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp(4),
    paddingTop: Platform.OS === 'ios' ? hp(1) : hp(2),
    paddingBottom: hp(1),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerTitle: {
    fontSize: wp(5),
    fontWeight: '700',
    color: '#283891',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#283891',
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.6),
    borderRadius: wp(5),
  },
  createButtonText: {
    color: '#fff',
    marginLeft: wp(1),
    fontWeight: '600',
    fontSize: wp(3.5),
  },
  searchContainer: {
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.5),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  postsContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    marginTop: hp(2),
  },
  emptySubText: {
    fontSize: wp(3.8),
    color: '#888',
    textAlign: 'center',
    marginTop: hp(1),
    marginBottom: hp(3),
  },
  startButton: {
    backgroundColor: '#283891',
    paddingHorizontal: wp(6),
    paddingVertical: hp(1.2),
    borderRadius: wp(5),
  },
  startButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: wp(4),
  },
  fab: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? hp(4) : hp(3),
    right: wp(4),
    backgroundColor: '#283891',
    width: wp(14),
    height: wp(14),
    borderRadius: wp(7),
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    zIndex: 100,
  },
  listContainer: {
    paddingHorizontal: wp(4),
    paddingTop: hp(1),
    paddingBottom: hp(Platform.OS === 'ios' ? 6 : 4),
  },
});

export default Posts;
