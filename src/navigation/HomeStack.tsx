import { createStackNavigator } from '@react-navigation/stack';
import Services from '../screens/services/Services';
import ServiceDetail from '../screens/services/ServiceDetail';
import Registor from '../screens/services/Register';
import CreateService from '../screens/services/CreateService';



const Stack = createStackNavigator();

export default function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="CreateService">
      <Stack.Screen name="Services" component={Services} />
      <Stack.Screen name="ServiceDetail" component={ServiceDetail} />
     <Stack.Screen name="Register" component={Registor}/>
     <Stack.Screen name="CreateService" component={CreateService}/>
    </Stack.Navigator>
  );
}
