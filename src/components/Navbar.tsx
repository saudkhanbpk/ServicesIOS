import { View, Text, StyleSheet } from 'react-native';
import React from 'react';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

interface NavbarProps {  
  title: string;  
}

const Navbar: React.FC<NavbarProps> = ({ title }) => { 
  return (
    <View style={styles.container}>
      <Text style={styles.h1}>  
        <Text style={styles.global}>{title}</Text> 
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: hp('13.8%'),
    backgroundColor: '#273AA1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  h1: {
    color: 'white',
    fontSize: wp('5.3%'),
    height: hp('2.4%'),
  },
  global: {
    fontWeight: '800',
  },
});

export default Navbar;
