import * as React from 'react';
import {
  View,
  StyleSheet,
  Text,
  Image,
  TouchableOpacity,
  Alert,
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
import sarl from '../assets/sarl.png';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useState, useEffect, useCallback} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import { BASE_URL } from '../config';
import ReportNotification from './notification/ReportNotification';
// import ProfilePage from './ProfilePage';
import CardsL from './CardsL';
import FastImage from 'react-native-fast-image'; 
import Icon from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import HolidayList from './HolidayList';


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

  const GetProfileImage = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId'); // Fetch userId from AsyncStorage
      if (!userId) {
        console.log('No userId found');
        return;
      }

      const savedProfilePhoto = await AsyncStorage.getItem('profilePhoto');
      // if (savedProfilePhoto) {
      //   setProfilePhoto(savedProfilePhoto);
      // }

      const formdata = new FormData();
      formdata.append('userid', userId);

      const requestOptions = {
        method: 'POST',
        body: formdata,
        redirect: 'follow',
      };

      const response = await fetch(
        `${BASE_URL}/profile_fetch_user_details.php`,
        requestOptions,
      );

      if (response.status == 200) {
        const result = await response.json(); // Ensure this is awaited
        console.log('Parsed Result profile_fetch_user_details : ', result);

        if (result && result.data && result.data.length > 0) {
          const user = result.data[0];
          const newProfileImg = user.profile_img;
          if (newProfileImg !== savedProfilePhoto) {
            setProfilePhoto(newProfileImg);
            await AsyncStorage.setItem('profilePhoto', newProfileImg);
          } else {
            setProfilePhoto(savedProfilePhoto); // fallback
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
    // navigation.navigate('ProfilePage');
     navigation.navigate('ProfilePage');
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
              <FastImage
                source={
                  profilePhoto
                    ? {uri: `${profilePhoto}?${new Date().getTime()}`,
                    priority: FastImage.priority.high,
                    cache: FastImage.cacheControl.immutable,
                  }
                    : require('../assets/defaultProfile.png')
                }
                style={styles.profileImage}
                resizeMode={FastImage.resizeMode.cover}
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
            <FastImage
              source={
                profilePhoto
                  ? {uri: `${profilePhoto}?${new Date().getTime()}`,
                  priority: FastImage.priority.high,
                  cache: FastImage.cacheControl.immutable,
                    }
                  : require('../assets/defaultProfile.png')
              }
              style={styles.modalProfileImage}
              resizeMode={FastImage.resizeMode.cover}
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

      <Drawer.Screen name="Punch In/Punch Out" component={Home}
    //    options={{
    //   drawerIcon: ({ color, size }) => (
    //     <Icon name="access-time" size={size} color={color} />
    //   ),
    // }}
    />
      <Drawer.Screen name="Calendar" component={Calendar} />
      <Drawer.Screen name="Leaves" component={SwipePages} />
      {/* <Drawer.Screen name="Profile Page" component={ProfilePage}/> */}
      <Drawer.Screen name="View Leaves" component={SwipePages2} />
      <Drawer.Screen name="Apply Work From Home" component={WFHform} />
      <Drawer.Screen name="Work From Home Update" component={WorkFromHome} />
      <Drawer.Screen name="Report Notification" component={ReportNotification} />
      <Drawer.Screen name="Holiday List" component={HolidayList} />

      {/* <Drawer.Screen name="CardsL" component={CardsL}
    //    options={{
    //   drawerIcon: ({ color, size }) => (
    //     <Icon name="credit-card" size={size} color={color} />
    //   ),
    // }}
     /> */}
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
