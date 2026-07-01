import React, { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ProfilePage = () => {
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [profileName, setProfileName] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Function to fetch user profile details using userId from AsyncStorage
  const getProfileDetails = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId'); // Fetch userId from AsyncStorage
      if (!userId) {
        console.log("No userId found");
        return;
      }
  
      const formdata = new FormData();
      formdata.append("userid", userId); // Append userId to the API request
  
      const requestOptions = {
        method: 'POST',
        body: formdata,
        redirect: 'follow',
      };
  
      const response = await fetch(
        'https://qr.zimaxxtech.com/SAR_payroll/api/profile_fetch_user_details.php',
        requestOptions
      );
  
      if (response.status === 200) {
        const result = await response.json(); // Parse the response JSON
  
        // Check if the response contains 'data' and profile details
        if (result && result.data && result.data.length > 0) {
          const user = result.data[0]; // Access the first user in the data array
          setProfilePhoto(user.profile_img);
          setProfileName(user.name);
        } else {
          console.error("Invalid response data:", result);
        }
      } else {
        console.error("Failed to fetch profile image, status code:", response.status);
      }
    } catch (error) {
      console.error("Error during fetch operation:", error);
    } finally {
      setIsLoading(false); // Hide the loading spinner when the request is complete
    }
  };
  

  // Fetch the profile details when the component mounts
  useEffect(() => {
    getProfileDetails();
  }, []);

  // Show a loading spinner while the data is being fetched
  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#841584" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      
      {/* Display the profile photo */}
      <Image
        source={profilePhoto ? { uri: profilePhoto } : require('../assets/defaultProfile.png')}
        style={styles.profileImage}
      />
      
      {/* Display the profile name */}
      <Text style={styles.profileName}>{profileName}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f7d2dd',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#841584',
    marginBottom: 20,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 20,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
});

export default ProfilePage;
