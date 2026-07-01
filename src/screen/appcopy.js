import React, { useEffect, useState, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NewLogin from './src/screen/NewLogin'; // Path to the Login page
import SignUp from './src/screen/SignUp'; // Path to the SignUp page
import Drawer from './src/screen/Drawer';
import { ActivityIndicator, View, StyleSheet, Platform, PermissionsAndroid, Text } from 'react-native';
import PushNotification from 'react-native-push-notification';
import ReportNotification from './src/screen/notification/ReportNotification';
import SplashScreen from './src/components/SplashScreen';


const Stack = createNativeStackNavigator();

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSplashing, setIsSplashing] = useState(true); // Splash screen state
  const navigationRef = useRef(null); // Navigation ref for handling notifications
  const [screen, setScreen] = useState('ReportNotification');

  useEffect(() => {
    checkSession();
  }, []);

  useEffect(() => {
    async function getPermission() {
      if (Platform.OS == 'android') {
        try {
          await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          );
        } catch (error) {
          console.log('Error requesting notification permission', error);
        }
      }
    }
    getPermission();
  }, []);

  const checkSession = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (userId) {
        setIsAuthenticated(true);
        setupPushNotifications();
      } else {
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Error checking session:', error);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
      setIsSplashing(false);
    }
  };

  const setupPushNotifications = () => {
    PushNotification.configure({
      onNotification: function (notification) {
        console.log('Received notification: ', notification);
        handleNotification(notification);
      },
      permissions: {
        alert: true,
        badge: true,
        sound: true,
      },
      popInitialNotification: true,
      requestPermissions: true,
    });
  };

  const handleNotification = (notification) => {
    console.log('Handling notification...');
    console.log('notification data:', notification);

    // Extract the screen name from the notification data
    const screenName = notification?.data?.screen;
    if (screenName) {
      console.log('Navigating to screen:', screenName);
      if (navigationRef.current) {
        navigationRef.current.navigate(screenName); // Navigate to the screen
      } else {
        console.log('Navigation ref is not ready.');
      }
    }
  };

  // if (isSplashing) {
  //   return <SplashScreen onFinish={() => setIsSplashing(false)} />;
  // }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator initialRouteName={isAuthenticated ? 'Drawer' : 'Login'}>
        <Stack.Screen
          name="Login"
          component={NewLogin}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="SignUp"
          component={SignUp}
          options={{ title: 'Sign Up' }}
        />
        <Stack.Screen
          name="Drawer"
          component={Drawer}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ReportNotification"
          component={ReportNotification}
          options={({ route }) => ({
            title: route?.params?.title || 'Report Notification',
            headerShown: true,
            headerTitleAlign: 'center',
            headerBackVisible: true,
            headerRight: route?.params?.headerRight,
            headerTitleStyle: { color: '#000000', fontWeight: '600' },
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

