import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import EntypoIcon from 'react-native-vector-icons/Entypo';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

interface SearchBarProps {
  placeholder?: string;
  onChangeText: (text: string) => void;
  value: string;
}

const SearchBar: React.FC<SearchBarProps> = ({ placeholder, onChangeText, value }) => {
  return (
    <View style={styles.searchBarContainer}>
      <EntypoIcon name="magnifying-glass" style={styles.searchIcon} />
      <TextInput
        style={styles.searchBar}
        placeholder={placeholder || "Search..."}
        placeholderTextColor="#bbb"
        onChangeText={onChangeText}
        value={value}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f1f1',
    borderRadius: wp('10%'),
    paddingHorizontal: wp('3%'),
    paddingVertical: hp('0%'),
    width: wp('55%'),
  },
  searchBar: {
    fontSize: wp('4%'),
    flex: 1,
    color: '#000',
    paddingLeft: wp('2%'),
  },
  searchIcon: {
    fontSize: wp('5.5%'),
    color: '#aaa',
  },
});

export default SearchBar;
