import { createStackNavigator } from '@react-navigation/stack';
import Posts from '../screens/posts/Posts';


const Stack = createStackNavigator();

export default function DiscussionStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Posts" component={Posts} />

    </Stack.Navigator>
  );
}
