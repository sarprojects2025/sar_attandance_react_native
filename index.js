import React, { useEffect, useState } from 'react';
import { AppRegistry, Alert, PermissionsAndroid, Platform } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MainApp = () => {

  useEffect(() => {
      requestUserPermission(); 
  }, []);

  
  const requestUserPermission = async () => {
    if (Platform.OS == 'android') {
      try {
        const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
        if (granted == PermissionsAndroid.RESULTS.GRANTED) {
          console.log("Notification permission granted");
        } else {
          console.log("Notification permission denied");
        }
      } catch (error) {
        console.error("Error requesting notification permission", error);
      }
    }
  };
  
  // To check if FCM messaging works in the foreground
  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      console.log('Foreground message received', remoteMessage);

      const { notification } = remoteMessage;
      const messageBody = notification?.body || 'No message body';
      const messageTitle = notification?.title || 'No title';

      Alert.alert(messageTitle, messageBody);
    });

    return () => unsubscribe();
  }, []);

  // To handle background messages
  messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('Message handled in the background!', remoteMessage);
  });

  return <App />;
};

AppRegistry.registerComponent(appName, () => MainApp);
