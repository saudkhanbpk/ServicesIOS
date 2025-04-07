import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

interface NavbarProps {
  title: string;
  searchBar: React.ReactNode;
  categories: React.ReactNode;
}

const Navbar: React.FC<NavbarProps> = ({ title, searchBar, categories }) => {
  return (
    <View style={styles.container}>
      {/* Top row: Title and Search */}
      <View style={styles.headerRow}>
        <Text style={styles.titleText}>{title}</Text>
        {searchBar}
      </View>

      {/* Categories Row */}
      <View style={styles.categoryRow}>
        {categories}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1.5%'),
    paddingBottom: hp('0.5%'),
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleText: {
    fontSize: wp('4.5%'),
    fontWeight: '700',
    color: '#222',
  },
  categoryRow: {
    flexDirection: 'row',
    marginTop: hp('1.5%'),
    flexWrap: 'wrap',
    gap: wp('2%'),
  },
});

export default Navbar;
