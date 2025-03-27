import {
    View,
    TouchableOpacity,
    TextInput,
    StyleSheet,
    Text,
  } from 'react-native';
  import React, { useState } from 'react';
  import { colors } from '../styles/colors';
  import Icon from 'react-native-vector-icons/AntDesign';
  import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
  
  interface CustomTextInputProps {
    label?: string;
    placeholder: string;
    secureTextEntry?: boolean;
    keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
    onChangeText: (text: string) => void;
    value: string;
  }
  
  const CustomTextInput = ({
    label,
    placeholder,
    secureTextEntry = false,
    keyboardType = 'default',
    onChangeText,
    value,
  }: CustomTextInputProps) => {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  
    const togglePasswordVisibility = () => {
      setIsPasswordVisible(!isPasswordVisible);
    };
  
    return (
      <View style={styles.inputContainer}>
        {label && <Text style={styles.label}>{label}</Text>}
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            placeholder={placeholder}
            placeholderTextColor={colors.greyColor}
            secureTextEntry={!isPasswordVisible && secureTextEntry}
            keyboardType={keyboardType}
            onChangeText={onChangeText}
            value={value}
            autoCapitalize="none"
          />
          {secureTextEntry && (
            <TouchableOpacity
              onPress={togglePasswordVisibility}
              style={styles.iconContainer}>
              <Icon
                name={isPasswordVisible ? 'eyeo' : 'eye'}
                size={wp(5)}
                color={colors.blackColor}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };
  
  const styles = StyleSheet.create({
    inputContainer: {
      width: wp(80),
      alignSelf: 'center',
      marginTop: hp(1.4),
    },
    label: {
      fontSize: wp(4.3),
      fontWeight: '600',
      marginBottom: wp(2),
      color: colors.blackColor,
      marginHorizontal: wp(2),
      fontFamily: 'Roboto-Medium',
    },
    inputWrapper: {
      width: '100%',
      borderWidth: 2,
      borderColor: colors.lightGrey,
      borderRadius: wp(2),
      height: hp(6.5),
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: wp(4),
    },
    input: {
      flex: 1,
      fontSize: wp(4),
      color: colors.blackColor,
      fontWeight: '500',
    },
    iconContainer: {
      paddingLeft: wp(2),
    },
  });
  
  export default CustomTextInput;