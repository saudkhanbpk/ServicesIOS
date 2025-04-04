import { createStackNavigator } from '@react-navigation/stack';
import Services from '../screens/services/Services';
import ServiceDetail from '../screens/services/ServiceDetail';
import Registor from '../screens/services/Register';
import CreateService from '../screens/services/CreateService';
import MyServices from '../screens/services/MyServices';
import EditService from '../screens/services/EditService';
import HomeScreen from '../screens/home/HomeScreen';



const Stack = createStackNavigator();

export default function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="HomeScreen">
      <Stack.Screen name='HomeScreen' component={HomeScreen}/>
      {/* <Stack.Screen name="Services" component={Services} /> */}
      <Stack.Screen name="ServiceDetail" component={ServiceDetail} />
     {/* <Stack.Screen name="Register" component={Registor}/> */}
     {/* <Stack.Screen name="CreateService" component={CreateService}/> */}
     {/* <Stack.Screen name='MyServices' component={MyServices}/> */}
     {/* <Stack.Screen name='EditService' component={EditService}/> */}
    </Stack.Navigator>
  );
}
