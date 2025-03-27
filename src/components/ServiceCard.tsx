import React, { useRef, useState, useCallback } from 'react';
import { View, Image, Text, StyleSheet, TouchableOpacity, FlatList, Dimensions } from 'react-native';
// import FastImage from 'react-native-fast-image';
import Swiper from 'react-native-swiper';
import Video from 'react-native-video';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

// Define the props interface  
interface ServiceCardProps {
  images: string[];
  videos: string[];
  name: string;
  price: string;
  description: string;
  location: string;
  availableTime: string;
  onPress: () => void;
}

const ServiceCard: React.FC<ServiceCardProps & { isFocused: boolean }> = ({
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
      {/* Swiper Section (Only Autoplay for Focused Service) */}
      <View style={styles.swiperContainer}>
        <Swiper
          ref={swiperRef}
          loop={true}
          autoplay={isFocused} // Autoplay only when focused
          autoplayTimeout={4}
          onIndexChanged={setCurrentIndex}
          showsPagination={true}
          removeClippedSubviews={false}
          style={styles.swiper}
        >
          {mediaList.map((item, index) => {
            if (index < images.length) {
              return (  <Image
                key={index}
                source={{ uri: item }}
                style={styles.image}
                resizeMode="cover"
              />);
              //  <Image key={index} source={{ uri: item }} style={styles.image} />;
            } else {
              return (
                <Video
                  key={index}
                  source={{ uri: item }}
                  style={styles.video}
                  resizeMode="cover"
                  controls
                  paused={!isFocused || currentIndex !== index} // Play only if focused
                  // onBuffer={() => console.log('Buffering...')}
                  onError={(error) => console.error('Video Error:', error)}
                />
              );
            }
          })}
        </Swiper>
      </View>

      {/* Service Details */}
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.description}>
            Start at <Text style={styles.price}>${price}</Text>
          </Text>
        </View>
        <Text style={styles.description}>5.0 ⭐⭐⭐⭐⭐</Text>
        <Text style={styles.description}>{location}</Text>
        <Text style={styles.available}>
          Available <Text style={styles.description}>until {availableTime}</Text>
        </Text>
      </View>
    </TouchableOpacity>
  );
};

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    elevation: 1,
    backgroundColor: '#fff',
    margin: wp(2.5),
    borderRadius: wp(3),
  },
  swiperContainer: {
    height: hp(25),
    borderRadius: wp(3),
    overflow: 'hidden',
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
  content: {
    padding: wp(3),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: wp(4.5),
    fontWeight: 'bold',
    color: '#283891',
  },
  name: {
    fontSize: wp(5),
    fontWeight: 'bold',
    color: '#000000',
  },
  description: {
    fontSize: wp(3.5),
    color: '#000',
    fontWeight: '500',
    marginTop: hp(0.5),
  },
  available: {
    fontSize: wp(3.5),
    color: '#30C863',
    fontWeight: '500',
  },
});

export default ServiceCard;
