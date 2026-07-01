import * as React from 'react';
import {
  View,
  StyleSheet,
  Text,
  Image,
  TouchableOpacity,
  Alert,
  ImageBackground,
  PermissionsAndroid,
  Platform
} from 'react-native';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItemList,
} from '@react-navigation/drawer';
import Home from './Home'; // Default page
import SwipePages from './SwipePages';
import SwipePages2 from './SwipePages2';
import Calendar from './Calendar';
import WorkFromHome from './WorkFromHome';
import WFHform from './WFHform';
import testing from './testing';
import Camera from './Camera';
import haha from './haha';
import sarl from '../assets/sarl.png';
import {DrawerContent} from '@react-navigation/drawer'; // For custom drawer content
import AsyncStorage from '@react-native-async-storage/async-storage';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import {useState, useEffect, useCallback} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import {BlurView} from '@react-native-community/blur';
import ReportNotification from './notification/ReportNotification';
import LottieView from 'lottie-react-native';
import ProfilePage from './ProfilePage';
import CardsL from './CardsL';

const Drawer = createDrawerNavigator();

const CustomDrawerContent = props => {
  const {navigation} = props;

  const [profilePhoto, setProfilePhoto] = useState(null);
  const [profileName, setProfileName] = useState('John Doe');
  const [isProfileModalVisible, setProfileModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      GetProfileImage();
    }, []), // ✅ Empty dependency array inside useCallback
  );

  

  // const requestCameraPermission = async () => {
  //   if (Platform.OS === 'android') {
  //     const granted = await PermissionsAndroid.request(
  //       PermissionsAndroid.PERMISSIONS.CAMERA,
  //       {
  //         title: "Camera Permission",
  //         message: "App needs access to your camera",
  //         buttonNeutral: "Ask Me Later",
  //         buttonNegative: "Cancel",
  //         buttonPositive: "OK"
  //       }
  //     );
  //     return granted === PermissionsAndroid.RESULTS.GRANTED;
  //   }
  //   return true;
  // };

  const GetProfileImage = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId'); // Fetch userId from AsyncStorage
      if (!userId) {
        console.log('No userId found');
        return;
      }

      const savedProfilePhoto = await AsyncStorage.getItem('profilePhoto');
      if (savedProfilePhoto) {
        setProfilePhoto(savedProfilePhoto);
      }

      const formdata = new FormData();
      formdata.append('userid', userId);

      const requestOptions = {
        method: 'POST',
        body: formdata,
        redirect: 'follow',
      };

      const response = await fetch(
        'https://qr.zimaxxtech.com/SAR_payroll/api/profile_fetch_user_details.php',
        requestOptions,
      );

      if (response.status == 200) {
        const result = await response.json(); // Ensure this is awaited
        console.log('Parsed Result profile_fetch_user_details : ', result);

        if (result && result.data && result.data.length > 0) {
          const user = result.data[0];
          if (!savedProfilePhoto) {
            setProfilePhoto(user.profile_img);
            await AsyncStorage.setItem('profilePhoto', user.profile_img);
          }

          setProfileName(user.name);
        } else {
          console.error('Invalid response data:', result);
        }
      } else {
        console.error(
          'Failed to fetch profile image, status code:',
          response.status,
        );
      }
    } catch (error) {
      console.error('Error during fetch operation:', error);
    }
  };

  const handleProfileClick = () => {
    setProfileModalVisible(true);
  };

  const handleEditProfile = async () => {
    navigation.navigate('ProfilePage');

    const hasPermission = await requestCameraPermission();

    if(!hasPermission){
      Alert.alert("Permission Denied","Camera access is required to take a photo.");
      return;
    }

    launchCamera(
      {
        mediaType: 'photo',
        maxWidth: 800,
        maxHeight: 600,
        quality: 0.5,
      },
      async response => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorCode) {
          console.error('ImagePicker Error: ', response.errorMessage);
        } else {
          const uri = response.assets[0].uri;
          setProfilePhoto(uri); // Update profile photo in state
          await UpdateProfileImage(uri); // Upload the new image to the server
          await AsyncStorage.setItem('profilePhoto', uri); // Update AsyncStorage directly
          await GetProfileImage();
        }
      },
    );
  };

  //Upload
  const UpdateProfileImage = async imageUri => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        console.error('No userId found');
        return;
      }

      const formdata = new FormData();
      formdata.append('userid', userId);
      formdata.append('profile_img', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'profile_image.jpg',
      });

      const requestOptions = {
        method: 'POST',
        body: formdata,
        redirect: 'follow',
      };

      const response = await fetch(
        'https://qr.zimaxxtech.com/SAR_payroll/api/upload_profile_image.php',
        requestOptions,
      );

      const responseText = await response.text();
      console.log('Raw Profile Upload Response:', responseText); // ✅ Log raw response

      let result;
      try {
        result = JSON.parse(responseText);
      } catch (error) {
        console.error('JSON Parse Error in UpdateProfileImage:', error);
        return;
      }

      if (result.status == 'Success') {
        // ✅ Now checking "status"
        console.log('Profile image uploaded successfully:', result);
        PythonCurl(); // ✅ Call PythonCurl only if successful
      } else {
        console.error(
          'UploadProfile error:',
          result.message || 'Unknown error',
        );
      }

      await AsyncStorage.setItem('profilePhoto', imageUri);
      setProfilePhoto(imageUri);
    } catch (error) {
      console.error('Error during image upload:', error);
    }
  };

  const PythonCurl = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId'); // Fetch userId from AsyncStorage
      if (!userId) {
        console.error('No userId found');
        return;
      }

      const formdata = new FormData();
      formdata.append('userid', userId);

      const requestOptions = {
        method: 'POST',
        body: formdata,
        redirect: 'follow',
      };

      const response = await fetch(
        'https://qr.zimaxxtech.com/SAR_payroll/api/pyython_curl.php',
        requestOptions,
      );
      const responseText = await response.text();
      console.log('Raw PythonCurl Response:', responseText); // ✅ Log raw response

      let result;
      try {
        result = JSON.parse(responseText); // ✅ Convert response to JSON
      } catch (error) {
        console.error('JSON Parse Error in PythonCurl:', error);
        return;
      }

      if (result.status == 'success' && result.response?.success == true) {
        // ✅ Check correct API format
        console.log('PythonCurl Success:', result.message);
        console.log('Face Encoding URL:', result.url); // ✅ Log the encoding URL
      } else {
        console.error('PythonCurl Error:', result.message || 'Unknown error');
      }
    } catch (error) {
      console.error('Error in PythonCurl:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Yes',
          onPress: async () => {
            try {
              // Remove user data from AsyncStorage
              await AsyncStorage.removeItem('userId');
              await AsyncStorage.removeItem('profilePhoto');
              await AsyncStorage.removeItem('isPunchedIn');
              await AsyncStorage.removeItem('isPunchedOut');
              await AsyncStorage.removeItem('lastPunchDate');
              await AsyncStorage.removeItem('punchInTime');
              await AsyncStorage.removeItem('punchOutTime');
              await AsyncStorage.removeItem('punchInLocation');
              await AsyncStorage.removeItem('punchOutLocation');
  
              setProfilePhoto(null);
              setProfileName(null);
  
              Alert.alert('Logged out', 'You have been logged out successfully');
              navigation.navigate('Login');
            } catch (error) {
              console.error('Failed to logout:', error);
            }
          },
        },
      ],
      { cancelable: true }
    );
  };
  
  

  return (
    <View style={styles.drawerContainer}>
      <DrawerContentScrollView {...props} contentContainerStyle={{flexGrow: 1}}>
        <View style={styles.drawerContent}>
          <Image source={sarl} style={styles.image} />

          {/* Profile Section */}
          <View style={styles.profileContainer}>
            <TouchableOpacity
              onPress={handleProfileClick}
              style={styles.profileImageContainer}>
              <Image
                source={
                  profilePhoto
                    ? {uri: `${profilePhoto}?${new Date().getTime()}`}
                    : require('../assets/defaultProfile.png')
                }
                style={styles.profileImage}
              />
              <View style={styles.plusIconContainer}>
                <Text style={styles.plusIcon}>+</Text>
              </View>
            </TouchableOpacity>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{profileName}</Text>
            </View>
          </View>

          <DrawerItemList {...props} />
        </View>
      </DrawerContentScrollView>

      {/* Profile Modal - View Profile and Edit */}
      {isProfileModalVisible && (
        <View
          style={styles.profileModalContainer}
          onTouchEnd={() => setProfileModalVisible(false)}>
          {/* Profile Image */}
          <TouchableOpacity
            style={styles.profileImageContainer}
            onPress={e => e.stopPropagation()} // Prevent closing modal when clicking the photo
          >
            <Image
              source={
                profilePhoto
                  ? {uri: `${profilePhoto}?${new Date().getTime()}`}
                  : require('../assets/defaultProfile.png')
              }
              style={styles.modalProfileImage}
            />

            {/* Pen Icon positioned near the bottom-right corner of the profile image */}
            <TouchableOpacity
              style={styles.penIconContainer}
              onPress={handleEditProfile} // Handle the profile edit
            >
              <Text style={styles.penIcon}>✏️</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      )}

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

const App = () => {

  return (
    <Drawer.Navigator
      initialRouteName="Punch In/Punch Out"
      drawerContent={props => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerStyle: styles.drawerStyle,
        headerStyle: styles.headerStyle,
        headerTitleStyle: styles.headerTitleStyle,
        drawerActiveTintColor: '#841584',
        drawerInactiveTintColor: '#000',
      }}>
    {/* <Drawer.Screen
  name="Punch In/Punch Out"
  component={Home}
  options={{
    drawerLabel: ({ focused, color }) => (
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ color, fontSize: 16, fontWeight:'bold' }}>Punch In/Punch Out</Text>
        <Image
          source={require('../assets/PunchBG.png')}
          style={{ width: 24, height: 24, marginLeft: 10 }} // size and spacing
          resizeMode="contain"
        />
      </View>
    ),
  }}
/>
    <Drawer.Screen
 name="Calendar"
 component={Calendar}
  options={{
    drawerLabel: ({ focused, color }) => (
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ color, fontSize: 16,fontWeight:'bold' }}>Calendar</Text>
        <Image
          source={require('../assets/Calendarbg.png')}
          style={{ width: 24, height: 24, marginLeft: 10 }} // size and spacing
          resizeMode="contain"
        />
      </View>
    ),
  }}
/> */}

{/* <Drawer.Screen
 name="Leaves" component={SwipePages}
  options={{
    drawerLabel: ({ focused, color }) => (
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ color, fontSize: 16, fontWeight:'bold' }}>Leaves</Text>
        <Image
          source={require('../assets/onLeave.jpg')}
          style={{ width: 24, height: 24, marginLeft: 10 }} // size and spacing
          resizeMode="contain"
        />
      </View>
    ),
  }}
/> */}

      <Drawer.Screen name="Punch In/Punch Out" component={Home}/>
      <Drawer.Screen name="Calendar" component={Calendar} />
      <Drawer.Screen name="Leaves" component={SwipePages} />
      <Drawer.Screen name="Profile Page" component={ProfilePage}/>
      <Drawer.Screen name="View Leaves" component={SwipePages2} />
      <Drawer.Screen name="Apply Work From Home" component={WFHform} />
      <Drawer.Screen name="Work From Home Update" component={WorkFromHome} />
      <Drawer.Screen name="Report Notification" component={ReportNotification} />
      <Drawer.Screen name="CardsL" component={CardsL} />
      {/* <Drawer.Screen name="Camera" component={Camera} />
      <Drawer.Screen name="haha" component={haha} /> */}
    </Drawer.Navigator>
  );
};

const styles = StyleSheet.create({
  drawerContent: {
    flex: 1,
    backgroundColor: '#f7d2dd',
    paddingTop: 20,
  },
  image: {
    width: '90%',
    height: 150,
    resizeMode: 'contain',
    left: 10,
  },
  drawerStyle: {
    marginTop: '10',
    backgroundColor: '#fff',
    width: 250,
  },
  headerStyle: {
    backgroundColor: '#f7d2dd',
  },
  headerTitleStyle: {
    color: 'black',
    fontSize: 20,
    fontWeight: 'bold',
  },
  drawerContainer: {
    flex: 1,
    justifyContent: 'space-between',
    backgroundColor: '#f7d2dd',
  },
  logoutButton: {
    backgroundColor: '#841584',
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    marginHorizontal: 20,
    borderRadius: 5,
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 5,
    marginBottom: 20,
  },
  profileImageContainer: {
    marginRight: 5,
    position: 'relative',
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    resizeMode: 'cover',
    borderColor: '#fff',
    borderWidth: 4,
  },
  plusIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15, // Circular blue background
    backgroundColor: '#007BFF', // Blue color
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff', // White border around the blue circle
  },
  plusIcon: {
    fontSize: 20,
    color: '#fff', // White "+" symbol
    fontWeight: 'bold',
  },
  profileInfo: {
    flex: 1,
    left: 10,
    alignItems: 'flex-start',
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  // Profile Modal Styles
  profileModal: {
    position: 'absolute',
    top: '30%',
    left: '10%',
    right: '10%',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
  modalProfileImage: {
    width: 180,
    height: 180,
    borderRadius: 90,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  modalButton: {
    backgroundColor: '#841584',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 14,
  },
  label: {
    fontSize: 16,
    marginTop: 20,
    color: 'black',
  },
  input: {
    width: '100%',
    height: 100,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    textAlignVertical: 'top', // Ensures text starts from the top in multiline input
  },
  profileModalContainer: {
    position: 'absolute', // Ensure the modal takes over the full screen
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000, // Ensure modal appears above all other content
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // Optional: Add a semi-transparent black background for the modal
  },

  // Pen icon near the photo (top-right corner of the photo)
  penIconContainer: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#000',
    alignItems: 'baseline',
    justifyContent: 'flex-end',
    borderWidth: 2,
    borderColor: '#fff',
    bottom: 16,
    right: 12,
  },
  penIcon: {
    fontSize: 18,
    color: '#fff',
  },
  profileImageContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default App;
