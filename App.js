import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DetailsScreen } from './src/screens/DetailsScreen';
import { ResultsScreen } from './src/screens/ResultsScreen';
import { SearchScreen } from './src/screens/SearchScreen';
import { color } from './src/theme';

const Stack = createNativeStackNavigator();
const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: color.background, border: color.line, primary: color.accent, text: color.ink },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <NavigationContainer theme={theme} documentTitle={{ formatter: options => `${options?.title ?? 'Explore'} | EventScout` }}>
        <Stack.Navigator initialRouteName="Search" screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.background } }}>
          <Stack.Screen name="Search" component={SearchScreen} options={{ title: 'Search events' }} />
          <Stack.Screen name="Results" component={ResultsScreen} options={{ title: 'Event listings' }} />
          <Stack.Screen name="Details" component={DetailsScreen} options={{ title: 'Event details' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
