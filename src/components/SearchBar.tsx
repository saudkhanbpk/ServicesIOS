import React from 'react';
import { StyleSheet, TextInput, View, Platform } from 'react-native';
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
        placeholderTextColor="#aaa"
        onChangeText={onChangeText}
        value={value}
        clearButtonMode="while-editing"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: Platform.OS === 'ios' ? wp(8) : wp(10),
    paddingHorizontal: wp(3),
    paddingVertical: Platform.OS === 'ios' ? hp(1) : hp(0.5),
    height: Platform.OS === 'ios' ? hp(4.5) : hp(5),
    width: '100%',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  searchBar: {
    fontSize: wp(3.8),
    flex: 1,
    color: '#000',
    paddingLeft: wp(2),
    fontWeight: '400',
    paddingVertical: Platform.OS === 'ios' ? 0 : 2,
    lineHeight: Platform.OS === 'ios' ? hp(2.2) : undefined,
  },
  searchIcon: {
    fontSize: wp(4.5),
    color: '#888',
  },
});

export default SearchBar;
