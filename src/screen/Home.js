import React, {useState, useEffect, useCallback} from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  PermissionsAndroid,
  ToastAndroid,
  Vibration,
  Image,
  ImageBackground
} from 'react-native';
import Spinner from 'react-native-loading-spinner-overlay';
import Geolocation from 'react-native-geolocation-service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Geocoder from 'react-native-geocoder';
import {useFocusEffect} from '@react-navigation/native';
import messaging from '@react-native-firebase/messaging';
import PushNotification from 'react-native-push-notification';
import LottieView from 'lottie-react-native';
import locationIMG from '../assets/locationIMG.png'; // adjust the path as needed
import clock from '../assets/clock.png'; 

const HomePage = ({navigation}) => {
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(null);
  const [punchInLocation, setPunchInLocation] = useState('');
  const [punchOutLocation, setPunchOutLocation] = useState('');
  const [punchInTime, setPunchInTime] = useState('');
  const [punchOutTime, setPunchOutTime] = useState('');
  const [isPunchedIn, setIsPunchedIn] = useState(false);
  const [isPunchedOut, setIsPunchedOut] = useState(false);
  const [punchDisabled, setPunchDisabled] = useState(false);
  const [punchData, setPunchData] = useState('');
  const [screen, setScreen] = useState('')
  const [showLottieAnimation, setShowLottieAnimation] = useState(true);

  // useEffect(() => {
  //   const timer = setTimeout(() => {
  //     setShowLottieAnimation(false);
  //   }, 2000); // show Lottie for 3 seconds
  
  //   return () => clearTimeout(timer);
  // }, []);

  useFocusEffect(
    useCallback(() => {
      setShowLottieAnimation(true);
      const timer = setTimeout(() => {
        setShowLottieAnimation(false);
      }, 1700);
      
      return () => clearTimeout(timer);
    }, [])
  );

  useFocusEffect(
    useCallback(() => {
      callHomepageAPI();
    }, []),
  );

  useEffect(() => {
    initializeState();
    requestLocationPermission();
  }, []);

  useEffect(() => {
    callHomepageAPI();
  }, []);

  const initializeState = async () => {
    try {
      const storedUserId = await AsyncStorage.getItem('userId');
      const today = new Date().toDateString();

      if (storedUserId) {
        setUserId(storedUserId);
        await generateFCMToken(storedUserId);
      } else {
        ToastAndroid.show(
          'Error',
          'User ID not found. Please log in again.',
          ToastAndroid.SHORT,
        );
        navigation.navigate('Login');
        return;
      }

      const storedPunchInTime = await AsyncStorage.getItem('punchInTime');
      const storedPunchOutTime = await AsyncStorage.getItem('punchOutTime');
      const storedPunchInLocation = await AsyncStorage.getItem(
        'punchInLocation',
      );
      const storedPunchOutLocation = await AsyncStorage.getItem(
        'punchOutLocation',
      );
      const lastPunchDate = await AsyncStorage.getItem('lastPunchDate');

      if (lastPunchDate == today) {
        const punchedIn = (await AsyncStorage.getItem('isPunchedIn')) == 'true';
        const punchedOut =
          (await AsyncStorage.getItem('isPunchedOut')) == 'true';

        setIsPunchedIn(punchedIn);
        setIsPunchedOut(punchedOut);
        setPunchDisabled(punchedIn && punchedOut);

        if (punchedIn) setPunchInTime(storedPunchInTime || '');
        if (punchedOut) setPunchOutTime(storedPunchOutTime || '');
        if (punchedIn) setPunchInLocation(storedPunchInLocation || '');
        if (punchedOut) setPunchOutLocation(storedPunchOutLocation || '');
      } else {
        await AsyncStorage.multiRemove([
          'isPunchedIn',
          'isPunchedOut',
          'punchInTime',
          'punchOutTime',
          'punchInLocation',
          'punchOutLocation',
        ]);
        setIsPunchedIn(false);
        setIsPunchedOut(false);
        setPunchDisabled(false);
      }
    } catch (error) {
      console.error('Initialization Error: ', error);
      ToastAndroid.show(
        'Error',
        'Failed to initialize app state.',
        ToastAndroid.SHORT,
      );
    }
  };

  const generateFCMToken = async storedUserId => {
    try {
      // Request permission to receive notifications
      await messaging().requestPermission();

      // Get the FCM token
      const token = await messaging().getToken();

      if (token) {
        // Call the API to send the token along with the user ID
        sendNotificationWithFCMToken(token, storedUserId);
      } else {
        console.error('Failed to generate FCM Token');
      }
    } catch (error) {
      console.error('Error generating FCM token: ', error);
    }
  };
  const sendNotificationWithFCMToken = async (token, userId) => {
    const formdata = new FormData();
    formdata.append('userid', userId);
    formdata.append('fcm_token', token);

    // console.log('Sending FCM Token to API:', formdata);

    const requestOptions = {
      method: 'POST',
      body: formdata,
      redirect: 'follow',
    };

    try {
      const response = await fetch(
        'https://qr.zimaxxtech.com/SAR_payroll/api/saveFCMToken.php',
        requestOptions,
      );
      const result = await response.json();
      // console.log('Notification Response:', result);
    } catch (error) {
      console.error('Error Sending Notifications', error);
    }
  };

  const requestLocationPermission = async () => {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Geolocation Permission',
          message: 'Can we access your location?',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      if (granted == PermissionsAndroid.RESULTS.GRANTED) {
        getLocation();
      } else {
        ToastAndroid.show(
          'Permission Denied',
          'Location access is required.',
          ToastAndroid.SHORT,
        );
      }
    } catch (err) {
      console.error('Permission error: ', err);
    }
  };

  const getLocation = () => {
    Geolocation.getCurrentPosition(
      async position => {
        const {latitude, longitude} = position.coords;

        try {
          const address = await getAddressFromLatLong(latitude, longitude);
          setPunchInLocation(address);
        } catch (error) {
          console.error('Error fetching address:', error);
          setPunchInLocation('Error fetching address');
        }
      },
      error => {
        console.error('Geolocation Error: ', error);
        ToastAndroid.show(
          'Location Error',
          'Failed to get location.',
          ToastAndroid.SHORT,
        );
      },
      {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
    );
  };

  const getAddressFromLatLong = async (lat, lng) => {
    try {
      const res = await Geocoder.geocodePosition({lat, lng});
      return res.length > 0 ? res[0].formattedAddress : 'Address not found';
    } catch (error) {
      console.error('Error fetching address:', error);
      return 'Error fetching address';
    }
  };

  const handlePunch = async () => {
    if (punchDisabled) {
      ToastAndroid.show(
        'Punch Limit Reached',
        'You have already punched in and out today.',
        ToastAndroid.SHORT,
      );
      return;
    }

    try {
      setLoading(true);
      Geolocation.getCurrentPosition(
        async position => {
          const {latitude, longitude} = position.coords;
          const address = await getAddressFromLatLong(latitude, longitude);

          const proceedWithPunch = async () => {
            try {
              const formData = new FormData();
              formData.append('userid', userId);
              formData.append('datetime', new Date().toISOString());
              formData.append('latitude', latitude);
              formData.append('longitude', longitude);
              formData.append('type', isPunchedIn ? 'punch_out' : 'punch_in');
              if (!isPunchedIn) {
                formData.append('punchin_location', address);
              } else {
                formData.append('punchout_location', address);
              }

              const response = await fetch(
                'https://qr.zimaxxtech.com/SAR_payroll/api/punch_in_out_test.php',
                {method: 'POST', body: formData},
              );
              const result = await response.json();
              // console.log(result, '-----');
              console.log("result",result)
if (result.Code === 200) {
  if (!isPunchedIn) {
    setIsPunchedIn(true);
    setPunchInTime(new Date().toLocaleTimeString());
    setPunchInLocation(address);
    await AsyncStorage.setItem('isPunchedIn', 'true');
  } else {
    setIsPunchedOut(true);
    setPunchOutTime(new Date().toLocaleTimeString());
    setPunchOutLocation(address);
    await AsyncStorage.setItem('isPunchedOut', 'true');
  }

  await AsyncStorage.setItem('lastPunchDate', new Date().toDateString());

  if (isPunchedIn && isPunchedOut) setPunchDisabled(true);

  ToastAndroid.show(result.msg, ToastAndroid.LONG);
  Vibration.vibrate(1000);
  callHomepageAPI();

} else if (result.Code === 250) {
  ToastAndroid.show(`Error: ${result.msg}`, ToastAndroid.LONG);

} else if (result.Code === 406 || result.Code === 450) {
  ToastAndroid.show(`Location Issue: ${result.msg}`, ToastAndroid.LONG);

} else if (result.Code === 403) {
  ToastAndroid.show(`Access Denied: ${result.msg}`, ToastAndroid.LONG);

} else if (result.Code === 500) {
  ToastAndroid.show(`Server Error: ${result.msg}`, ToastAndroid.LONG);

} else if (result.Code === 404) {
  ToastAndroid.show('Error: Punch In Time not found!', ToastAndroid.LONG);

} else if (result.Code === 400) {
  ToastAndroid.show('Invalid Request!', ToastAndroid.LONG);

} else {
  ToastAndroid.show('Unknown Error Occurred', ToastAndroid.LONG);
}

            } catch (error) {
              console.error('Error during punch process: ', error);
              ToastAndroid.show(
                'Error',
                'Failed to process punch request.',
                ToastAndroid.SHORT,
              );
            } finally {
              setLoading(false);
            }
          };

          if (isPunchedIn) {
            Alert.alert(
              'Confirm Punch-Out',
              'Are you sure you want to punch out?',
              [
                {
                  text: 'Cancel',
                  style: 'cancel',
                  onPress: () => setLoading(false),
                },
                {text: 'Yes', onPress: proceedWithPunch},
              ],
            );
          } else {
            await proceedWithPunch();
          }
        },
        error => {
          console.error('Geolocation Error: ', error);
          setLoading(false);
          ToastAndroid.show(
            'Location Error',
            'Failed to get location.',
            ToastAndroid.SHORT,
          );
        },
        {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
      );
    } catch (error) {
      console.error('Error while checking punch status: ', error);
      ToastAndroid.show('Error', 'Something went wrong.', ToastAndroid.SHORT);
      setLoading(false);
    }
  };

  const callHomepageAPI = async () => {
    try {
      const storedUserId = await AsyncStorage.getItem('userId');
      const formData = new FormData();
      formData.append('userid', storedUserId);
      formData.append('date', new Date().toISOString().split('T')[0]); // >> to remove the extra lines <<

      const requestOptions = {
        method: 'POST',
        body: formData,
        redirect: 'follow',
      };

      const response = await fetch(
        'https://qr.zimaxxtech.com/SAR_payroll/api/homepage.php',
        requestOptions,
      );
      const result = await response.json();

      // console.log('Homepage API Result:', result);

      if (result.Code == 200 && result.data && result.data.length > 0) {
        const punchData1 = result.data[0]; // >> Accessing first object in array <<

        setPunchData(punchData1);

        const punchedIn = punchData1.punchedin_status == '1';
        const punchedOut = punchData1.punchedout_status == '1';

        setIsPunchedIn(punchedIn);
        setIsPunchedOut(punchedOut);
        setPunchDisabled(punchedIn && punchedOut);

        // console.log(
        //   'Setting Punch-In Time:',
        //   punchData1.punch_in_time || 'Not Available',
        // );
        // console.log(
        //   'Setting Punch-Out Time:',
        //   punchData1.punch_out_time || 'Not Available',
        // );

        setPunchInTime(punchData1.punch_in_time || '');
        setPunchOutTime(punchData1.punch_out_time || '');
        setPunchInLocation(punchData1.punchin_location || '');
        setPunchOutLocation(punchData1.punchout_location || '');
      } else {
        console.warn('No punch data found.');
      }
    } catch (error) {
      console.error('Error calling homepage API:', error);
    }
  };

  useEffect(() => {
    PushNotification.configure({
      onNotification: function (notification) {
        console.log('Notification_Draw :- ', notification);
        var _scrn = notification?.data?.screen;
        // Check if the app was opened by a notification
        if (notification.userInteraction) {
          // Navigate to a specific screen based on the notification
          // For simplicity, we navigate to the HomeScreen
          setScreen(_scrn);
          navigation.navigate(_scrn);
        }
        notification.finish('backgroundFetchResultNewData');
      },
      permissions: {
        alert: true,
        badge: true,
        sound: true,
      },
      popInitialNotification: true,
      requestPermissions: true,
    });
  }, []);

  if (showLottieAnimation) {
    return (
      <View style={styles.lottieOverlay1}>
        <LottieView
          source={require('../assets/animations/Location.json')}
          autoPlay
          loop={false}
          style={styles.lottie}
        />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
    {/* <SafeAreaView style={styles.safeArea}>
       <ImageBackground
      source={require('../assets/SARBG.jpeg')} // your image path
      style={styles.container}
      resizeMode="cover"
    > */}
      <View style={styles.innerContainer}>
        <Text style={styles.title}>Punch In/Punch Out</Text>

        <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft:42}}>
            <Image source={locationIMG} style={{ width: 25, height: 25,marginBottom:15 }} />
        <Text style={styles.locationText1}>
             Punch In Location: {punchInLocation || 'Not Available'}
        </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft:17}}>
        <Image source={clock} style={{ width: 15, height: 15,marginBottom:12 }} />
        <Text style={styles.dateTimeText1}>
          Punch In Time: {punchInTime || 'Not Available'}
        </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center',}}>
            <Image source={locationIMG} style={{ width: 25, height: 25, marginTop:2 }} />
        <Text style={styles.locationText2}>
            Punch Out Location: {punchOutLocation || 'Not Available'}
        </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft:38}}>
        <Image source={clock} style={{ width: 15, height: 15,marginBottom:10, }} />
        <Text style={styles.dateTimeText2}>
          Punch Out Time: {punchOutTime || 'Not Available'}
        </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.punchButton,
            punchDisabled && {backgroundColor: 'gray'},
          ]}
          onPress={handlePunch}
          disabled={punchDisabled}>
          <Text style={styles.buttonText}>
            {isPunchedIn ? 'Punch Out' : 'Punch In'}
          </Text>
        </TouchableOpacity>

        {/* <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity> */}
      </View>
      {/* <Spinner
        visible={loading}
        textContent={'Loading...'}
        textStyle={styles.spinnerTextStyle}
      /> */}
       {loading && (
        <View style={styles.lottieOverlay}>
          <LottieView
            source={require('../assets/animations/Loading.json')}
            autoPlay
            loop
            style={styles.lottie}
          />
        </View>
       )}
       {/* </ImageBackground> */}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f7d2dd',
    // justifyContent: 'center', 

  },
  safeArea: {
    flex: 1,
  },
  innerContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    elevation: 5,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    // marginBottom: 10,
    textAlign: 'center',
    color: '#841584',
  },
  locationText1: {
    fontSize: 16,
    color: 'black',
    marginBottom: 10,
    marginTop:15,
    // marginVertical:10,
    marginHorizontal:3
    },
  locationText2: {
    fontSize: 16,
    color: 'black',
    marginBottom: 10,
    marginTop:15,
    // marginVertical:10,
    marginHorizontal:3
    },
  dateTimeText1: {
    fontSize: 16,
    color: 'black',
    marginBottom: 10,
    marginHorizontal:12
  },
  dateTimeText2: {
    fontSize: 16,
    color: 'black',
    marginBottom: 10,
    marginHorizontal:12
  },
  punchButton: {
    backgroundColor: '#841584',
    borderRadius: 5,
    paddingVertical: 15,
    width: '100%',
    marginTop: 10,
  },
  logoutButton: {
    backgroundColor: '#007bff',
    borderRadius: 5,
    paddingVertical: 15,
    width: '100%',
    marginTop: 10,
  },
  CalendarButton: {
    backgroundColor: '#fc5e03',
    borderRadius: 5,
    paddingVertical: 15,
    width: '100%',
    marginTop: 10,
  },
  LeaveButton: {
    backgroundColor: 'red',
    borderRadius: 5,
    paddingVertical: 15,
    width: '100%',
    marginTop: 10,
  },
  ViewButton: {
    backgroundColor: '#d611bf',
    borderRadius: 5,
    paddingVertical: 15,
    width: '100%',
    marginTop: 10,
  },
  buttonText: {
    textAlign: 'center',
    color: '#ffffff',
    fontWeight: 'bold',
  },
  spinnerTextStyle: {
    color: '#841584',
  },
  lottieOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', // optional dim background
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
},

lottie: {
    width: 300,
    height: 300,
    alignSelf: 'center',
    },
    animationContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#fff',
    },
    lottieOverlay1: {
      flex: 1,
      backgroundColor: '#f7d2dd', // light baby blue
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
    },
    
});

export default HomePage;

// distributionUrl=https\://services.gradle.org/distributions/gradle-7.5-all.zip

// Open android/gradle/wrapper/gradle-wrapper.properties
