import { createStackNavigator } from '@react-navigation/stack';
import Services from '../screens/services/Services';
import ServiceDetail from '../screens/services/ServiceDetail';


const Stack = createStackNavigator();

export default function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Services" component={Services} />
      <Stack.Screen name='ServiceDetail' component={ServiceDetail} />
    </Stack.Navigator>
  );
}
