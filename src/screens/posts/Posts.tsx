import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import PostCard from "../../components/PostCard"; // Adjust path if needed
import Navbar from "../../components/Navbar";
import SearchBar from "../../components/SearchBar";

const posts = [
  {
    username: "John Doe",
    userImage: "https://randomuser.me/api/portraits/men/8.jpg",
    timeAgo: "2 hours ago",
    content: "This is a post with text and an image.",
    postImages: ["https://via.placeholder.com/300x200"],
  },
  {
    username: "Jane Smith",
    userImage: "https://via.placeholder.com/50",
    timeAgo: "5 minutes ago",
    content: "This post contains only a video!",
    postVideo: "https://www.w3schools.com/html/mov_bbb.mp4", 
  },
  {
    username: "Alex Johnson",
    userImage: "https://via.placeholder.com/50",
    timeAgo: "1 day ago",
    content: "Here is a post with multiple images and text.",
    postImages: [
      "https://via.placeholder.com/300x200",
      "https://via.placeholder.com/200x150",
    ],
  },
];

const Post: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  return (
    <View>
      <Navbar title="Posts" />
      <SearchBar
                placeholder="Search Post..."
                onChangeText={setSearchText}
                value={searchText}
            />
    <ScrollView style={{ backgroundColor: "#f2f2f2", padding: 10 }}>
      {posts.map((post, index) => (
        <PostCard key={index} {...post} />
      ))}
    </ScrollView>
    </View>
  );
};

export default Post;
