import { useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../config';

// Request Notification Permission
const requestUserPermission = async () => {
  if (Platform.OS == 'ios') {
    const authStatus = await messaging().requestPermission();
    return authStatus == messaging.AuthorizationStatus.AUTHORIZED || 
           authStatus == messaging.AuthorizationStatus.PROVISIONAL;
  }
  return true; // Android auto-grants permission
};

// Fetch and Store FCM Token
const getFCMToken = async () => {
  try {
    const hasPermission = await requestUserPermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Enable notifications in settings.');
      return null;
    }

    const token = await messaging().getToken();
    if (token) {
      console.log('FCM Token:', token);
      await AsyncStorage.setItem('fcm_token', token); // Store token
      sendFCMTokenToServer(token);
    } else {
      console.log('No FCM Token received');
    }
  } catch (error) {
    console.error('Error fetching FCM token:', error);
  }
  return null;
};

const sendFCMTokenToServer = (fcmToken) => {
  const formdata = new FormData();
  formdata.append("gcm_key", fcmToken); // Pass FCM token here

  console.log("Sending FCM Token:", fcmToken);
  
  const requestOptions = {
    method: "POST",
    body: formdata,
    redirect: "follow"
  };

  fetch(`${BASE_URL}/getfcmonesignal.php`, requestOptions)
    .then((response) => response.text())
    .then((result) => console.log("Server Response:", result))
    .catch((error) => console.error("API Error:", error));
};

// Use FCMTokenProvider in App
const FCMTokenProvider = () => {
  useEffect(() => {
    getFCMToken(); // Fetch and Store Token on App Start
  }, []);

  return null;
};

export { getFCMToken };
export default FCMTokenProvider;
