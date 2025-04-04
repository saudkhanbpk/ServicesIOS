import React, { useRef, useState } from 'react';
import { View, Image, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Swiper from 'react-native-swiper';
import Video from 'react-native-video';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

interface ServiceCardProps {
  images: string[];
  videos: string[];
  name: string;
  price: number;
  description: string;
  location: string;
  availableTime: string;
  onPress: () => void;
}

const HomeServiceCard: React.FC<ServiceCardProps & { isFocused: boolean }> = ({
  images = [],
  videos = [],
  name,
  price,
  description,
  availableTime,
  location,
  onPress,
  isFocused,
}) => {
  const swiperRef = useRef<Swiper>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const mediaList = [...(images || []), ...(videos || [])];

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      {/* Swiper Section (Image/Video - 60% height) */}
      <View style={styles.mediaContainer}>
        <Swiper
          ref={swiperRef}
          loop={true}
          autoplay={isFocused}
          autoplayTimeout={4}
          onIndexChanged={setCurrentIndex}
          showsPagination={true}
          removeClippedSubviews={false}
          style={styles.swiper}
        >
          {mediaList.map((item, index) =>
            index < images.length ? (
              <Image key={index} source={{ uri: item }} style={styles.image} />
            ) : (
              <Video
                key={index}
                source={{ uri: item }}
                style={styles.video}
                resizeMode="cover"
                controls
                paused={!isFocused || currentIndex !== index}
                onError={(error) => console.error('Video Error:', error)}
              />
            )
          )}
        </Swiper>
      </View>

      {/* Service Details Section */}
      <View style={styles.detailsContainer}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.price}>Starting at ${price}</Text>
        <Text style={styles.rating}>⭐⭐⭐⭐⭐ 5.0</Text>
        <Text style={styles.location}>{location}</Text>
        <Text style={styles.available}>Available until {availableTime}</Text>
      </View>
    </TouchableOpacity>
  );
};

// Styles
const styles = StyleSheet.create({
  container: {
    width: wp(45), // Make it take 45% width for better layout
    backgroundColor: '#fff',
    borderRadius: wp(3),
    overflow: 'hidden',
    margin: wp(2.5),
    elevation: 3, // Shadow effect
  },
  mediaContainer: {
    width: '100%',
    height: hp(25), // 60% height for media
  },
  swiper: {
    height: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  detailsContainer: {
    padding: wp(3),
  },
  name: {
    fontSize: wp(4.5),
    fontWeight: 'bold',
    color: '#000',
    marginBottom: hp(0.5),
  },
  price: {
    fontSize: wp(4),
    fontWeight: 'bold',
    color: '#283891',
    marginBottom: hp(0.5),
  },
  rating: {
    fontSize: wp(3.5),
    color: '#f4a000',
    fontWeight: 'bold',
    marginBottom: hp(0.5),
  },
  location: {
    fontSize: wp(3.5),
    color: '#000',
    marginBottom: hp(0.5),
  },
  available: {
    fontSize: wp(3.5),
    color: '#30C863',
    fontWeight: '500',
  },
});

export default HomeServiceCard;
