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
    width: wp('80%'),  
    alignSelf: 'center',  
    position: 'absolute',  
    top: hp('10.5%'),  
    zIndex: 1,  
    backgroundColor: '#FFF',  
    borderRadius: wp('2%'),  
    borderWidth: 1,  
    borderColor: '#ccc',  
    paddingHorizontal: wp('2%'),
  },  
  searchBar: {  
    fontSize: wp('4.5%'),  
    height: hp('7%'),  
    color: '#000',  
    flex: 1,  
    paddingLeft: wp('2%'),  
  },   
  searchIcon: {  
    fontSize: wp('7%'),  
    color: '#aaa',   
    padding: wp('2%'),   
  },  
});  

export default SearchBar;
