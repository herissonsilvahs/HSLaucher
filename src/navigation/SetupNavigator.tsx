import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  SetupFolderScreen,
  SetupScanningScreen,
  SetupReviewScreen,
} from '../screens/setup';
import type { SetupStackParamList } from '../types';

const Stack = createNativeStackNavigator<SetupStackParamList>();

export function SetupNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#0a0a0f' },
        animation: 'slide_from_right',
        gestureEnabled: false,
      }}
    >
      <Stack.Screen name="SetupFolder" component={SetupFolderScreen} />
      <Stack.Screen name="SetupScanning" component={SetupScanningScreen} />
      <Stack.Screen name="SetupReview" component={SetupReviewScreen} />
    </Stack.Navigator>
  );
}



