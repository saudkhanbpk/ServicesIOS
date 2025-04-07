import React from 'react';
import { Text, TouchableOpacity, Animated } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import HomeStack from './HomeStack';
import DiscussionStack from './DiscussionStack';
import ProfileStack from './ProfileStack';
import ServicesStack from './ServicesStack';

const Tab = createBottomTabNavigator();

export default function BottomTabNavigator() {
  return (
    <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: '#007bff',
      tabBarInactiveTintColor: '#8e8e8e',
      tabBarHideOnKeyboard: true,
      tabBarStyle: {
        backgroundColor: '#fff',
        paddingBottom: 10, // Adjust padding at the bottom
        paddingTop: 5, // Adjust padding at the top
        height: 60, // Increase height for better spacing
        borderTopWidth: 1,
        borderTopColor: '#ddd',
        elevation: 5, // Adds a shadow on Android
        shadowOpacity: 0.1, // Adds a shadow on iOS
        shadowRadius: 4,
      },
      tabBarLabelStyle: {
        fontSize: 14, // Adjust label font size
        fontWeight: '600',
      },
    }}
  >
      <Tab.Screen
        name="Home"
        component={HomeStack}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Services"
        component={ServicesStack}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="briefcase" color={color} size={size} />
          ),
        }}
      />
      {/* <Tab.Screen
        name="Discussion"
        component={DiscussionStack}
        options={({ navigation }) => ({
            tabBarIcon: ({ color, focused }) => {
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
                    bottom: 10, // Adjust position
                    width: 48,
                    height: 48,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: '#273AA1', // Blue background
                    borderRadius: 30,
                    // shadowColor: '#000',
                    // shadowOpacity: 0.3,
                    // shadowRadius: 5,
                    // elevation: 6,
                  }}
                >
                  <MaterialCommunityIcons name="plus" color="#fff" size={42} />
                </Animated.View>
              ) : (
                <MaterialCommunityIcons name="forum" color={color} size={30} />
              );
            },

            tabBarLabel: ({ focused }) => (
              <Text style={{ color: '#000', fontSize: 14, marginBottom: 0 }}>
                {focused ? 'Create Post' : 'Discussion'}
              </Text>
            ),

            tabBarButton: (props) => (
              <TouchableOpacity
                {...props}
                onPress={() => {
                  const isFocused = props.accessibilityState?.selected ?? false;
                  if (!isFocused) {
                    props.onPress();
                  } else {
                    navigation.navigate('Discussion', { screen: 'CreatePost' });
                  }
                }}
              />
            ),
          })}
        /> */}
  <Tab.Screen
  name="Discussion"
  component={DiscussionStack}
  options={({ navigation }) => ({
    tabBarIcon: ({ color }) => (
      <MaterialCommunityIcons name="forum" color={color} size={30} />
    ),
    tabBarLabel: () => (
      <Text style={{ color: '#000', fontSize: 14 }}>Discussion</Text>
    ),
    tabBarButton: (props) => {
      return (
        <TouchableOpacity
          onPress={() => {
            props.onPress?.(); // safe call
          }}
          activeOpacity={0.7}
          style={props.style} // apply default styles if needed
        >
          {props.children}
        </TouchableOpacity>
      );
    },
  })}
/>

      <Tab.Screen
        name="Profile"
        component={ProfileStack}
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
