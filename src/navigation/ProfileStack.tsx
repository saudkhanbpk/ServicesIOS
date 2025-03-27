import { createStackNavigator } from '@react-navigation/stack';
import Profile from '../screens/profile/Profile';


const Stack = createStackNavigator();

export default function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Profile" component={Profile} />

    </Stack.Navigator>
  );
}
