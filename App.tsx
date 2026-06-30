import React from 'react';
import { StatusBar, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { store } from './src/store';
import AppNavigator from './src/navigation/AppNavigator';
import { Colors } from './src/theme';
import CyberBackground from './src/components/CyberBackground';

const AppTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'transparent',
  },
};

function App(): React.JSX.Element {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <SafeAreaProvider>
          <View style={{ flex: 1, backgroundColor: '#0A0E17' }}>
            <CyberBackground />
            <NavigationContainer theme={AppTheme}>
              <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
              <AppNavigator />
            </NavigationContainer>
          </View>
        </SafeAreaProvider>
      </Provider>
    </GestureHandlerRootView>
  );
}

export default App;
