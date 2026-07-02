import React, { useState, useEffect } from 'react';
import { View, Button, Alert } from 'react-native';
import { launchCamera } from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../config';

const ProfileScreen = ({ navigation }) => {
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    initializeState();
  }, []);

  const openCamera = () => {
    const options = {
      mediaType: 'photo',
      cameraType: 'front',
      saveToPhotos: true,
      includeBase64: false,
    };

    launchCamera(options, async (response) => {
      if (response.didCancel) {
        console.log('User cancelled camera picker');
      } else if (response.errorCode) {
        console.log('Camera Error', response.errorMessage);
      } else {
        console.log('Image Uri:', response.assets[0].uri);

        // Prepare form data for API request
        const formdata = new FormData();
        const storedUserId = await AsyncStorage.getItem('userId');
        if (storedUserId) {
          formdata.append("userid", storedUserId);
        } else {
          Alert.alert('Error', 'User ID not found. Please log in again.');
          return; // If no userId found, stop execution
        }

        // Add the image to the form data
        const file = {
          uri: response.assets[0].uri,
          type: 'image/jpeg', // Adjust this if necessary based on image type
          name: 'profile_image.jpg',
        };
        formdata.append("profile_img", file);

        // API request
        const requestOptions = {
          method: "POST",
          body: formdata,
          redirect: "follow",
        };

        fetch(`${BASE_URL}/profile.php`, requestOptions)
          .then((response) => response.text())
          .then((result) => {
            console.log(result);
            // Handle the API response here if needed
            return result; // Return the result of the API request
          })
          .catch((error) => {
            console.error(error);
            return error; // Return the error if something goes wrong
          });
      }
    });
  };

  const initializeState = async () => {
    try {
      const storedUserId = await AsyncStorage.getItem('userId');
      if (storedUserId) {
        setUserId(storedUserId);
      } else {
        Alert.alert('Error', 'User ID not found. Please log in again.');
        navigation.navigate('Login');
        return;
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <View>
      <Button title="Open Camera" onPress={openCamera} />
    </View>
  );
};

export default ProfileScreen;
