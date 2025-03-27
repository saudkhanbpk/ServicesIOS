import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import React from 'react';
import { colors } from '../styles/colors';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';


interface ButtonProps {
  title: string;
  onPress: () => void;
  style?: object;
}

const CustomButton = ({ title, onPress, style}: ButtonProps) => {
  return (
    <TouchableOpacity
      style={[styles.button, style]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
};

export default CustomButton;

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    width: wp(40),
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.5),
    height: hp(6),
    borderRadius: wp(3),
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  text: {
    fontSize: wp(4.5),
    fontWeight: '600',
    color: colors.whiteColor,
    paddingHorizontal: wp(2),
  },
});
