import React, { useRef, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

const slides = [
  {
    id: '1',
    image: require('../assets/images/home.png'),
    text: 'We Provide Professional Home Services at very friendly Places.',
    nextScreen: 'Education',
  },
  {
    id: '2',
    image: require('../assets/images/education.png'),
    text: 'Bring Expert to Your Home & Education.',
    nextScreen: 'Beauty',
  },
  {
    id: '3',
    image: require('../assets/images/beauty.png'),
    text: 'Get Beauty Parlor at your home and other Personal Grooming needs.',
    nextScreen: 'Innovation',
  },
  {
    id: '4',
    image: require('../assets/images/innovation.png'),
    text: 'Innovating the way you Learn and Live.',
    nextScreen: 'Auth',
  },
];

const Splash = () => {
    const navigation = useNavigation();
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
const handleSkip = ()=>{
    Alert.alert('Skip clicked');
    navigation.navigate('Auth')
}
  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentSlideIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const Slide = ({ item }: { item: typeof slides[0] }) => {
    return (
      <SafeAreaView style={styles.slideContainer}>
        <View style={styles.upperHalf}>
          <Image source={item.image} style={styles.profileImage} />
        </View>
        <View style={styles.lowerHalf}>
          <Text style={styles.infoText}>{item.text}</Text>
        </View>
      </SafeAreaView>
    );
  };

  return (
    <View style={styles.container}>
      {/* Skip Button (Only on first slide) */}
      {currentSlideIndex === 0 && (
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip} >
          <Text style={styles.skipButtonText}>Skip</Text>
        </TouchableOpacity>
      )}

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={slides}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => <Slide item={item} />}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
      />

      {/* Footer with Pagination and Next Button */}
      <View style={styles.footer}>
        {/* Pagination Dots */}
        <View style={styles.pagination}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, currentSlideIndex === index && styles.activeDot]}
            />
          ))}
        </View>

        {/* Next Button */}
      </View>
    </View>
  );
};

export default Splash;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  slideContainer: {
    width: wp(100), // 100% of screen width
    flex: 1,
    justifyContent: 'center',
  },
  upperHalf: {
    flex: 0.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: hp(10), // 10% of screen height
  },
  lowerHalf: {
    flex: 0.5,
    paddingHorizontal: wp(5),
    justifyContent: 'center',
    marginBottom: hp(10),
  },
  profileImage: {
    width: wp(60),
    height: wp(60),
    borderRadius: wp(30), // Circular Image
    borderWidth: hp(1),
    borderColor: '#F2F4FF',
  },
  infoText: {
    fontSize: hp(3),
    textAlign: 'center',
    color: '#333',
  },
  button: {
    alignSelf: 'center',
    backgroundColor: '#273AA1',
    borderRadius: hp(2),
    padding: hp(2),
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  skipButton: {
    position: 'absolute',
    top: hp(8),
    right: wp(5),
    backgroundColor: '#F2F4FF',
    borderRadius: hp(2),
    padding: hp(1.5),
    zIndex: 1,
  },
  skipButtonText: {
    fontSize: hp(2.2),
    color: '#4285f4',
  },
  footer: {
    position: 'absolute',
    bottom: hp(6),
    width: wp(100),
    alignItems: 'center',
  },
  pagination: {
    flexDirection: 'row',
    marginBottom: hp(2),
  },
  dot: {
    height: hp(1),
    width: hp(1),
    backgroundColor: '#ccc',
    marginHorizontal: wp(1),
    borderRadius: hp(0.5),
  },
  activeDot: {
    backgroundColor: '#273AA1',
    width: hp(2.5),
    height: hp(1.3),
  },
});