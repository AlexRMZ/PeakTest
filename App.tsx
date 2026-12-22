import React, { useCallback } from 'react';
import { Platform, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import { Lato_400Regular, Lato_700Bold } from '@expo-google-fonts/lato';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ROUTES, SCREENS } from './src/data/screens';
import { EXIT, JOURNEY_DATA, SPANISH_START, START, TOURS } from './src/navigation/flow';
import { SpecScreen } from './src/screens/SpecScreen';
import { TourScreen } from './src/screens/TourScreen';
import { AppHomeScreen } from './src/screens/AppHomeScreen';
import { JourneyDataScreen } from './src/screens/JourneyDataScreen';
import { AnswersProvider } from './src/state/answers';

SplashScreen.preventAutoHideAsync().catch(() => {});

const Stack = createNativeStackNavigator();

/** Spanish-speaking users skip onboarding and go straight to the Spanish tour. */
function initialRoute() {
  // Web preview only: open any screen directly with ?screen=<Figma frame name>.
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const requested = new URLSearchParams(window.location.search).get('screen');
    if (requested && ROUTES.has(requested)) return requested;
  }
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale ?? '';
    return locale.toLowerCase().startsWith('es') ? SPANISH_START : START;
  } catch {
    return START;
  }
}

export default function App() {
  const [loaded, error] = useFonts({
    'Cocon-Bold': require('./assets/fonts/Cocon-Bold.otf'),
    'Cocon-Regular': require('./assets/fonts/Cocon-Regular.otf'),
    Lato_400Regular,
    Lato_700Bold,
  });
  const onLayout = useCallback(() => {
    if (loaded || error) SplashScreen.hideAsync().catch(() => {});
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <SafeAreaProvider>
      <AnswersProvider>
        <View style={{ flex: 1 }} onLayout={onLayout}>
          <NavigationContainer>
            <Stack.Navigator initialRouteName={initialRoute()} screenOptions={{ headerShown: false, animation: 'slide_from_right', statusBarStyle: 'dark' }}>
              {SCREENS.map((s) => (
                <Stack.Screen key={s.id} name={s.id} component={SpecScreen} />
              ))}
              {TOURS.map((t) => (
                <Stack.Screen key={t.route} name={t.route} component={TourScreen} />
              ))}
              <Stack.Screen name={EXIT} component={AppHomeScreen} options={{ gestureEnabled: false, statusBarStyle: 'light' }} />
              <Stack.Screen name={JOURNEY_DATA} component={JourneyDataScreen} />
            </Stack.Navigator>
          </NavigationContainer>
        </View>
      </AnswersProvider>
    </SafeAreaProvider>
  );
}
