import { createStackNavigator } from '@react-navigation/stack';
import Posts from '../screens/posts/Posts';
import CreatePost from '../screens/posts/CreatePost';
import EditPost from '../screens/posts/EditPost';


const Stack = createStackNavigator();

export default function DiscussionStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Posts" component={Posts} />
      <Stack.Screen name='CreatePost' component={CreatePost}/>
      <Stack.Screen name='EditPost' component={EditPost}/>
    </Stack.Navigator>
  );
}
