import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
// import firestore from '@react-native-firebase/firestore';
// import {firestore } from '../../../firebaseHelper';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
interface Post {
  id: string;
  text: string;
  images: string[];
  videos: string[];
  createdBy: string;
  createdAt: Date;
  userName: string;
  profilePic: string;
  likes: string[];
  comments: CommentType[];
  shares: number;
}


interface PostState {
  posts: Post[];
  isLoading: boolean;
  error: string | null;
}
interface CommentType {
  id: string;
  userId: string;
  userName: string;
  profilePic: string;
  text: string;
  createdAt: Date;
}

const initialState: PostState = {
  posts: [],
  isLoading: false,
  error: null,
};

export const fetchPosts = createAsyncThunk<Post[], void>(
  'posts/fetchPosts',
  async (_, { rejectWithValue }) => {
    try {
      const snapshot = await firestore()
        .collection('posts')
        .orderBy('createdAt', 'desc')
        .get();

      const postsData = await Promise.all(
        snapshot.docs.map(async (doc) => {
          const data = doc.data();
          const userId = data.userId || 'unknown';

          // 🔹 Fetch the user's profile image from the `user` collection
          let userProfilePic = 'https://source.unsplash.com/random/100x100?face'; // Default image

          if (userId !== 'unknown') {
            try {
              const userDoc = await firestore().collection('user').doc(userId).get();
              if (userDoc.exists) {
                userProfilePic = userDoc.data()?.profileImage || userProfilePic;
              }
            } catch (userError) {
              console.error("Error fetching user profile image:", userError);
            }
          }
          const commentSnapshot = await firestore()
          .collection("posts")
          .doc(doc.id)
          .collection("comments")
          .get();
        const commentCount = commentSnapshot.size;
          return {
            id: doc.id,
            text: data.text || '',
            images: data.images || [],
            videos: data.videos || [],
            createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
            createdBy: userId,
            userName: data.userName || 'Anonymous',
            profilePic: userProfilePic,  // ✅ Now fetching correct profile image
            likes: data.likes || [],
            commentCount: commentCount,
            shares: data.shares || 0,
          };
        })
      );

      return postsData as Post[];
    } catch (error) {
      console.error("Error fetching posts:", error);
      return rejectWithValue(error);
    }
  }
);



// Async thunk to add a new post
export const addPost = createAsyncThunk<Post, Omit<Post, 'id'>>(
  'posts/addPost',
  async (postData, { rejectWithValue }) => {
    try {
      const newPost = { ...postData, createdAt: new Date().toISOString() };
      const docRef = await firestore().collection('posts').add(newPost);
      return { id: docRef.id, ...newPost };
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

export const editPost = createAsyncThunk<Post, { id: string; text?: string; images?: string[]; videos?: string[] }>(
  'posts/editPost',
  async ({ id, text, images, videos }, { rejectWithValue }) => {
    try {
      const updatedFields: Partial<Post> = {};

      if (text !== undefined) updatedFields.text = text;
      if (images !== undefined) updatedFields.images = images;
      if (videos !== undefined) updatedFields.videos = videos;
      await firestore().collection('posts').doc(id).update(updatedFields);

      return { id, ...updatedFields } as Post;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);


// Async thunk to delete a post
export const deletePost = createAsyncThunk<string, string>(
  'posts/deletePost',
  async (postId, { rejectWithValue }) => {
    try {
      await firestore().collection('posts').doc(postId).delete();
      return postId;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

// Async thunk to like a post
export const toggleLike = createAsyncThunk<Post, { postId: string; userId: string }>(
  'posts/toggleLike',
  async ({ postId, userId }, { rejectWithValue }) => {
    try {
      const postRef = firestore().collection('posts').doc(postId);
      const postDoc = await postRef.get();

      // if (!postDoc.exists) throw new Error("Post not found");
      if (!postDoc.exists) {
        console.log("❌ Post not found!");
        throw new Error("Post not found");
      }

      const postData = postDoc.data();
      console.log("📌 Post data:", postData);
      const likes = postData.likes || [];
      const updatedLikes = likes.includes(userId)
        ? likes.filter(id => id !== userId) // Unlike
        : [...likes, userId]; // Like
      console.log("✅ Updated Likes:", updatedLikes);

      await postRef.update({ likes: updatedLikes });
      console.log("🔥 Firestore Updated Successfully!");
      return { id: postId, likes: updatedLikes } as Post;
    } catch (error) {
      console.log("❌ Error updating like:", error);
      return rejectWithValue(error);
    }
  }
);

// Async thunk to add a comment to a post
export const fetchComments = createAsyncThunk(
  'posts/fetchComments',
  async ({ postId }, { rejectWithValue }) => {
    try {
      console.log('Fetching comments for postId:', postId);

      const commentsSnapshot = await firestore()
        .collection('posts')
        .doc(postId)
        // .doc('ltyWsnWOlnZBOqXCHyhU')
        .collection('comments')
        .orderBy('createdAt', 'desc')
        .get();

      console.log('Firestore snapshot size:', commentsSnapshot.size);

      const comments = commentsSnapshot.docs.map(doc => {
        const data = doc.data();
        console.log('Comment Data:', doc.data());
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.() || new Date(),
        };
      });

      return { postId, comments };
    } catch (error) {
      console.error('Error fetching comments:', error);
      return rejectWithValue(error);
    }
  }
);



export const addComment = createAsyncThunk(
  'posts/addComment',
  async ({ postId, comment }, { rejectWithValue }) => {
    try {
      const newComment = {
        ...comment,
        createdAt: firestore.Timestamp.now(),
      };
      const commentRef = await firestore()
        .collection('posts')
        .doc(postId)
        .collection('comments')
        .add(newComment);

      return { postId, comment: { id: commentRef.id, ...newComment } };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Async thunk to increment share count 
export const incrementShare = createAsyncThunk<Post, string>(
  'posts/incrementShare',
  async (postId, { rejectWithValue }) => {
    try {
      const postRef = firestore().collection('posts').doc(postId);
      const postDoc = await postRef.get();

      if (!postDoc.exists) throw new Error("Post not found");

      const postData = postDoc.data();
      const updatedShares = (postData.shares || 0) + 1;

      await postRef.update({ shares: updatedShares });

      return { id: postId, shares: updatedShares } as Post;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);


const postSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    setPosts(state, action: PayloadAction<Post[]>) {
      state.posts = action.payload;
    },
    updatePost(state, action: PayloadAction<Post>) {
      state.posts = state.posts.map(post => (post.id === action.payload.id ? action.payload : post));
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.posts = action.payload;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(toggleLike.fulfilled, (state, action) => {
        const index = state.posts.findIndex(post => post.id === action.payload.id);
        if (index !== -1) {
          state.posts[index].likes = action.payload.likes; // ✅ Update Redux State
        }
      })
      .addCase(addComment.fulfilled, (state, action) => {
        const { postId, comment } = action.payload;
        const postIndex = state.posts.findIndex(post => post.id === postId);
        if (postIndex !== -1) {
          if (!state.posts[postIndex].comments) state.posts[postIndex].comments = []; 
          state.posts[postIndex].comments.push(comment);
        }
      })

      .addCase(fetchComments.fulfilled, (state, action) => {
        const { postId, comments } = action.payload; // ✅ Extract postId and comments
        const postIndex = state.posts.findIndex(post => post.id === postId);
        if (postIndex !== -1) {
          state.posts[postIndex].comments = comments || []; 
          console.log('Fetched comments for post:', postId, comments);

        }
      })
      .addCase(incrementShare.fulfilled, (state, action) => {
        state.posts = state.posts.map(post =>
          post.id === action.payload.id ? { ...post, shares: action.payload.shares } : post
        );
      })
      .addCase(addPost.fulfilled, (state, action) => {
        state.posts.unshift(action.payload);
      })
      .addCase(editPost.fulfilled, (state, action) => {
        state.posts = state.posts.map(post =>
          post.id === action.payload.id ? { ...post, ...action.payload } : post
        );
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.posts = state.posts.filter(post => post.id !== action.payload);
      });
  },
});

export const { setPosts, updatePost } = postSlice.actions;
export default postSlice.reducer;
