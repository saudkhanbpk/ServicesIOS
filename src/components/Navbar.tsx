import React from 'react';
import { View, Text, StyleSheet, Platform, SafeAreaView } from 'react-native';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

interface NavbarProps {
  title: string;
  searchBar: React.ReactNode;
  categories: React.ReactNode;
}

const Navbar: React.FC<NavbarProps> = ({ title, searchBar, categories }) => {
  const isIOS = Platform.OS === 'ios';
  
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Top row: Title and Search */}
        <View style={styles.headerRow}>
          <Text style={styles.titleText}>{title}</Text>
          <View style={styles.searchContainer}>
            {searchBar}
          </View>
        </View>

        {/* Categories Row */}
        <View style={styles.categoryRow}>
          {categories}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#fff',
    paddingTop: Platform.OS === 'ios' ? 0 : hp(1.5),
  },
  container: {
    backgroundColor: '#fff',
    paddingHorizontal: wp(4),
    paddingTop: Platform.OS === 'ios' ? hp(1) : 0,
    paddingBottom: hp(0.5),
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    zIndex: 100,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleText: {
    fontSize: wp(5),
    fontWeight: '700',
    color: '#283891',
    flex: 1,
  },
  searchContainer: {
    flex: Platform.OS === 'ios' && Platform.isPad === false ? 3 : 2,
  },
  categoryRow: {
    flexDirection: 'row',
    marginTop: hp(1.5),
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: wp(2),
  },
});

export default Navbar;
