import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import HomeScreen from './src/screens/HomeScreen';
import EmergencyContactScreen from './src/screens/EmergencyContactScreen';
import type { Profile } from './src/types';

const Stack = createNativeStackNavigator();

export const DEFAULT_PROFILE: Profile = {
  id: '',
  email: null,
  due_at: null,
  paused: false,
  emergency_contact_name: null,
  emergency_contact_email: null,
  emergency_contact_verified: false,
  push_token: null,
};

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Gaat het goed' }} />
          <Stack.Screen name="Noodcontact" component={EmergencyContactScreen} options={{ title: 'Noodcontact' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
