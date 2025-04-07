import React from 'react';
import { Text, TouchableOpacity, Animated, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import HomeStack from './HomeStack';
import DiscussionStack from './DiscussionStack';
import ProfileStack from './ProfileStack';
import ServicesStack from './ServicesStack';

const Tab = createBottomTabNavigator();

export default function BottomTabNavigator() {
  // Check if the device is an iPhone 16 Pro (or similar)
  const isIPhone16Pro = Platform.OS === 'ios' && (Platform.isPad === false && Platform.constants?.interfaceIdiom === 'phone' && (height > 800));
  
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#283891',
        tabBarInactiveTintColor: '#8e8e8e',
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: '#fff',
          paddingBottom: Platform.OS === 'ios' ? hp(2) : hp(1), // More padding for iOS
          paddingTop: hp(0.8),
          height: Platform.OS === 'ios' ? hp(9) : hp(8), // Adjusted for iPhone
          borderTopWidth: 1,
          borderTopColor: '#e0e0e0',
          elevation: 8,
          shadowOpacity: 0.2,
          shadowRadius: 5,
          shadowOffset: { width: 0, height: -3 },
          shadowColor: '#000',
        },
        tabBarLabelStyle: {
          fontSize: wp(3.2),
          fontWeight: '600',
          marginBottom: Platform.OS === 'ios' ? hp(0.8) : 0,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeStack}
        options={{
          tabBarIcon: ({ color, size, focused }) => {
            const iconSize = focused ? wp(7) : wp(6);
            return (
              <MaterialCommunityIcons name="home" color={color} size={iconSize} />
            );
          },
          tabBarLabel: ({ color, focused }) => (
            <Text style={{ 
              color, 
              fontSize: wp(3.2), 
              fontWeight: focused ? '700' : '500',
              marginBottom: Platform.OS === 'ios' ? hp(0.8) : 0 
            }}>
              Home
            </Text>
          ),
        }}
      />
      <Tab.Screen
        name="Services"
        component={ServicesStack}
        options={{
          tabBarIcon: ({ color, size, focused }) => {
            const iconSize = focused ? wp(7) : wp(6);
            return (
              <MaterialCommunityIcons name="briefcase" color={color} size={iconSize} />
            );
          },
          tabBarLabel: ({ color, focused }) => (
            <Text style={{ 
              color, 
              fontSize: wp(3.2), 
              fontWeight: focused ? '700' : '500',
              marginBottom: Platform.OS === 'ios' ? hp(0.8) : 0
            }}>
              Services
            </Text>
          ),
        }}
      />
  
      <Tab.Screen
        name="Discussion"
        component={DiscussionStack}
        options={({ navigation }) => ({
          tabBarIcon: ({ color, focused }) => {
            // Animated plus button for Discussion tab
            const scaleValue = React.useRef(new Animated.Value(focused ? 1.2 : 1.0)).current;

            React.useEffect(() => {
              Animated.timing(scaleValue, {
                toValue: focused ? 1.2 : 1.0,
                duration: 200,
                useNativeDriver: true,
              }).start();
            }, [focused]);

            return focused ? (
              <Animated.View
                style={{
                  transform: [{ scale: scaleValue }],
                  position: 'absolute',
                  bottom: Platform.OS === 'ios' ? hp(1.5) : hp(0.5),
                  width: wp(12),
                  height: wp(12),
                  justifyContent: 'center',
                  alignItems: 'center',
                  backgroundColor: '#283891',
                  borderRadius: wp(6),
                  shadowColor: '#000',
                  shadowOpacity: 0.3,
                  shadowRadius: 5,
                  elevation: 6,
                }}
              >
                <MaterialCommunityIcons name="forum" color="#fff" size={wp(6)} />
              </Animated.View>
            ) : (
              <MaterialCommunityIcons name="forum" color={color} size={wp(6)} />
            );
          },
          tabBarLabel: ({ focused }) => (
            <Text style={{ 
              color: focused ? '#283891' : '#8e8e8e', 
              fontSize: wp(3.2), 
              fontWeight: focused ? '700' : '500',
              marginBottom: Platform.OS === 'ios' ? hp(0.8) : 0
            }}>
              Discussion
            </Text>
          ),
          tabBarButton: (props) => (
            <TouchableOpacity
              {...props}
              onPress={() => navigation.navigate('Discussion', { screen: 'Posts' })}
              activeOpacity={0.7}
              style={props.style}
            />
          ),
        })}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileStack}
        options={{
          tabBarIcon: ({ color, size, focused }) => {
            const iconSize = focused ? wp(7) : wp(6);
            return (
              <MaterialCommunityIcons name="account" color={color} size={iconSize} />
            );
          },
          tabBarLabel: ({ color, focused }) => (
            <Text style={{ 
              color, 
              fontSize: wp(3.2), 
              fontWeight: focused ? '700' : '500',
              marginBottom: Platform.OS === 'ios' ? hp(0.8) : 0
            }}>
              Profile
            </Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
}
