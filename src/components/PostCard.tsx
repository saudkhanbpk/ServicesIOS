import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Video from 'react-native-video';

interface PostProps {
  username: string;
  userImage: string;
  timeAgo: string;
  content: string;
  postImages?: string[]; // Supports multiple images
  postVideo?: string; // Supports a single video
}

const PostCard: React.FC<PostProps> = ({ username, userImage, timeAgo, content, postImages, postVideo }) => {
  return (
    <View style={styles.card}>
      {/* User Info */}
      <View style={styles.userInfo}>
        <Image source={{ uri: userImage }} style={styles.userImage} />
        <View>
          <Text style={styles.username}>{username}</Text>
          <Text style={styles.timeAgo}>{timeAgo}</Text>
        </View>
      </View>

      {/* Post Content */}
      {content ? <Text style={styles.content}>{content}</Text> : null}

      {/* Post Images (if available) */}
      {postImages && postImages.length > 0 && (
        <View style={styles.imageContainer}>
          {postImages.map((img, index) => (
            <Image key={index} source={{ uri: img }} style={styles.postImage} />
          ))}
        </View>
      )}

      {/* Post Video (if available) */}
      {postVideo && (
        <Video
          source={{ uri: postVideo }}
          style={styles.video}
          useNativeControls
          resizeMode="contain"
          shouldPlay={false}
        />
      )}

      {/* Interaction Buttons */}
      <View style={styles.actionContainer}>
        <TouchableOpacity style={styles.actionButton}>
          <MaterialCommunityIcons name="thumb-up-outline" size={24} color="gray" />
          <Text style={styles.actionText}>Like</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <MaterialCommunityIcons name="comment-outline" size={24} color="gray" />
          <Text style={styles.actionText}>Comment</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <MaterialCommunityIcons name="share-outline" size={24} color="gray" />
          <Text style={styles.actionText}>Share</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  userImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 8,
  },
  username: {
    fontSize: 16,
    fontWeight: "bold",
  },
  timeAgo: {
    fontSize: 12,
    color: "gray",
  },
  content: {
    fontSize: 14,
    color: "#333",
    marginBottom: 8,
  },
  imageContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    marginBottom: 8,
  },
  postImage: {
    width: "100%",
    height: 200,
    borderRadius: 8,
  },
  video: {
    width: "100%",
    height: 250,
    borderRadius: 8,
    marginBottom: 8,
  },
  actionContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionText: {
    marginLeft: 4,
    color: "gray",
    fontSize: 14,
  },
});

export default PostCard;
