import React, { cloneElement, useEffect } from 'react';
import { View, Button, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';
import { getFCMToken } from './fcmtoken';
import { BASE_URL } from './config';

// // Foreground Notification Listener
// const useForegroundNotification = () => {
//   useEffect(() => {
//     const unsubscribe = messaging().onMessage(async remoteMessage => {
//       console.log(' Foreground Notification:', remoteMessage);
//       Alert.alert(remoteMessage.notification?.title || 'New Notification', remoteMessage.notification?.body || 'You have a new message.');
//     });

//     return unsubscribe;
//   }, []);
// };

const SendNotificationScreen = () => {
//   useForegroundNotification(); // Attach foreground notification listener

  const sendNotification = async () => {
    try {
      const token = await AsyncStorage.getItem('fcm_token'); 
      console.log('FCM Token:', token);
  
      if (!token) {
        Alert.alert('Error', 'FCM Token not available.');
        return;
      }
  
      const response = await fetch(`${BASE_URL}/firebaseTest.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ device_token: token }),  
      });
  
      const responseText = await response.json();
      console.log(' Notification API Raw Response:', responseText);
  
    //   try {
    //     const responseJson = JSON.parse(responseText);
    //     console.log(' Parsed JSON Response:', responseJson);
  
    //     if (responseJson.success == 1) {
    //       Alert.alert('Notification Sent', 'Your notification has been sent.');
    //     } else {
    //       Alert.alert('Error', 'Failed to send notification.');
    //     }
    //   } catch (error) {
    //     console.error(' JSON Parse Error:', error);
    //     Alert.alert('Error', 'Invalid API response.');
    //   }
  
    } catch (error) {
      console.error(' Error sending notification:', error);
      Alert.alert('Error', 'Failed to send notification.');
    }
  };

  const geToken = async() => {
    const token = await getFCMToken();
    console.log('token', token);

  }

  useEffect(() => {
    geToken()
  }, [])

  return (
    <View>
      <Button title="Send Test Notification" onPress={sendNotification} />
    </View>
  );
};

export default SendNotificationScreen;
