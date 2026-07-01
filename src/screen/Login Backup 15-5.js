
// Android Permission

{/* <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" /> */}
import React, { useState,useEffect } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  TextInput,
  Text,
  TouchableOpacity,
  View,
  Alert,
  BackHandler,
  ToastAndroid,
  ImageBackground,
  PermissionsAndroid, 
  Platform, 
  Button,
} from 'react-native';
import Spinner from 'react-native-loading-spinner-overlay';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ConfettiCannon from 'react-native-confetti-cannon';
import LottieView from 'lottie-react-native';
import { launchCamera } from 'react-native-image-picker';

const LoginPage = ({ navigation }) => {
  const [number, setNumber] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showUploadButton, setShowUploadButton] = useState(false);


  const [showConfetti,setShowConfetti]=useState(false);

  useEffect(() => {
    const backAction = () => {
      Alert.alert('Exit App', 'Are you sure you want to exit?', [
        {
          text: 'Cancel',
          onPress: () => null,
          style: 'cancel',
        },
        { text: 'YES', onPress: () => BackHandler.exitApp() },
      ]);
      return true; // Prevent default behavior
    };

    BackHandler.addEventListener('hardwareBackPress', backAction);

    // Cleanup the event listener on unmount
    return () => {
      BackHandler.removeEventListener('hardwareBackPress', backAction);
    };
  }, []);

  const requestCameraPermission = async () => {
  if (Platform.OS === 'android') {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: "Camera Permission",
          message: "App needs access to your camera to take a profile photo.",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "OK"
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn(err);
      return false;
    }
  } else {
    // iOS automatically handles permission on first use
    return true;
  }
};

const handleEditProfile = async () => {
    const hasPermission = await requestCameraPermission();

    if (!hasPermission) {
      Alert.alert("Permission Denied", "Camera access is required to take a photo.");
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
          await UpdateProfileImage(uri);
        }
      },
    );
  };

  // Upload the profile image to the server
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
      console.log('Raw Profile Upload Response:', responseText);

      let result;
      try {
        result = JSON.parse(responseText);
      } catch (error) {
        console.error('JSON Parse Error in UpdateProfileImage:', error);
        return;
      }

      if (result.status == 'Success') {
        console.log('Profile image uploaded successfully:', result);
         navigation.navigate('Drawer');
        // await PythonCurl();
      } else {
        console.error('UploadProfile error:', result.message || 'Unknown error');
      }
    } catch (error) {
      console.error('Error during image upload:', error);
    }
  };

  // Trigger Python Curl after a successful upload
  // const PythonCurl = async () => {
  //   try {
  //     const userId = await AsyncStorage.getItem('userId');
  //     if (!userId) {
  //       console.error('No userId found');
  //       return;
  //     }

  //     const formdata = new FormData();
  //     formdata.append('userid', userId);

  //     const requestOptions = {
  //       method: 'POST',
  //       body: formdata,
  //       redirect: 'follow',
  //     };

  //     const response = await fetch(
  //       'https://qr.zimaxxtech.com/SAR_payroll/api/pyython_curl.php',
  //       requestOptions,
  //     );
  //     const responseText = await response.text();
  //     console.log('Raw PythonCurl Response:', responseText);

  //     let result;
  //     try {
  //       result = JSON.parse(responseText);
  //     } catch (error) {
  //       console.error('JSON Parse Error in PythonCurl:', error);
  //       return;
  //     }

  //     if (result.status == 'success' && result.response?.success === true) {
  //       console.log('PythonCurl Success:', result.message);
  //       console.log('Face Encoding URL:', result.url);
  //        navigation.navigate('Drawer');
  //     } else {
  //       console.error('PythonCurl Error:', result.message || 'Unknown error');
  //     }
  //   } catch (error) {
  //     console.error('Error in PythonCurl:', error);
  //   }
  // };




const handleLogin = async () => {
  if (!number || !password) {
    Alert.alert('Error', 'Please fill in all fields.');
    return;
  }

  setLoading(true);

  try {
    const formData = new FormData();
    formData.append('mobile_no', number);
    formData.append('password', password);

    const response = await fetch('https://qr.zimaxxtech.com/SAR_payroll/api/login.php', {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();
    setLoading(false);

    console.warn('result..........................', result);

    if (result.Code == 200) {
      const userId = result.user_id;
      await AsyncStorage.setItem('userId', userId);
      ToastAndroid.show(`Login Success ${result.msg}`, ToastAndroid.SHORT);

      // ✅ Now check profile photo and then navigate
      checkProfilePhoto(userId);
    } else {
      Alert.alert('Error', result.msg || 'Invalid login credentials.');
    }
  } catch (error) {
    console.error('Login Error: ', error);
    setLoading(false);
    Alert.alert('Error', 'Something went wrong. Please try again.');
  }
};

const checkProfilePhoto = async (userId) => {
  try {
    const formData = new FormData();
    formData.append("userid", userId);

    const response = await fetch(
      "https://qr.zimaxxtech.com/SAR_payroll/api/checkprofileimage.php",
      {
        method: "POST",
        body: formData,
      }
    );

    const rawText = await response.text(); // Get raw response
    console.log('📸 Raw response from profile check:', rawText);

    let result;
    try {
      result = JSON.parse(rawText); // Now safely try to parse
    } catch (jsonErr) {
      console.error('❌ JSON Parse failed:', jsonErr.message);
      Alert.alert('Error', 'Server returned invalid response.');
      return;
    }

    console.log('✅ Parsed Profile Check Result:', result);

    // Now decide navigation
    // if (result?.status === "success" || result?.image_exists === true) {
    if (result?.Code ==200) {
      navigation.navigate('Drawer');
    } else {
      Alert.alert('Profile Incomplete', 'Please upload your profile photo.');
    // handleEditProfile();
    setTimeout(() => {
      setShowUploadButton(true);
    }, 3000);

    }
  } catch (error) {
    console.error('❌ Profile Photo Check Error: ', error);
    Alert.alert('Error', 'Failed to check profile image.');
  }
};



  return (
    <SafeAreaView style={styles.safeArea}>
           <ImageBackground
          source={require('../assets/SARBG.jpeg')} // your image path
          style={styles.container}
          resizeMode="cover"
        >
      <View style={styles.innerContainer}>
        <Text style={styles.title}>Login</Text>

        <TextInput
          style={styles.input}
          placeholder="Contact Number"
          placeholderTextColor="grey"
          value={number}
          onChangeText={setNumber}
          keyboardType="numeric"
          maxLength={10}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="grey"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {showUploadButton && (
  <Button
    title="Upload Profile Photo"
    onPress={handleEditProfile}
    color="#1E90FF"
  />
)}

        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
          <Text style={styles.link}>Don’t have an account? Sign Up</Text>
        </TouchableOpacity>
      </View>
      {/* <Spinner
        visible={loading}
        textContent={'Loading...'}
        textStyle={styles.spinnerTextStyle} */}
    {/* /> */}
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

    </ImageBackground>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        justifyContent:'center'
        // backgroundColor: '#f7d2dd',
    },
    innerContainer: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        elevation: 5,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
        color: '#841584',
    },
    input: {
        height: 40,
        width: '100%',
        borderColor: '#841584',
        borderWidth: 1,
        borderRadius: 5,
        paddingHorizontal: 10,
        marginBottom: 15,
        color: 'black',
    },
    loginButton: {
        backgroundColor: '#841584',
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
    link: {
        color: '#841584',
        textAlign: 'center',
        marginTop: 10,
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
        width: 150,
        height: 150,
        },
        safeArea: {
          flex: 1,
        },
});

export default LoginPage;






















































































// Android Permission

{/* <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" /> */}
import React, { useState,useEffect } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  TextInput,
  Text,
  TouchableOpacity,
  View,
  Alert,
  BackHandler,
  ToastAndroid,
  ImageBackground,
   PermissionsAndroid, 
   Platform 
} from 'react-native';
import Spinner from 'react-native-loading-spinner-overlay';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ConfettiCannon from 'react-native-confetti-cannon';
import LottieView from 'lottie-react-native';

const LoginPage = ({ navigation }) => {
  const [number, setNumber] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const [showConfetti,setShowConfetti]=useState(false);

  useEffect(() => {
    const backAction = () => {
      Alert.alert('Exit App', 'Are you sure you want to exit?', [
        {
          text: 'Cancel',
          onPress: () => null,
          style: 'cancel',
        },
        { text: 'YES', onPress: () => BackHandler.exitApp() },
      ]);
      return true; // Prevent default behavior
    };

    BackHandler.addEventListener('hardwareBackPress', backAction);

    // Cleanup the event listener on unmount
    return () => {
      BackHandler.removeEventListener('hardwareBackPress', backAction);
    };
  }, []);




  const handleLogin = async () => {
    if (!number || !password) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('mobile_no', number);
      formData.append('password', password);

      const response = await fetch(
        'https://qr.zimaxxtech.com/SAR_payroll/api/login.php',
        {
          method: 'POST',
          body: formData,
        }
      );
      const result = await response.json();

      setLoading(false);
   console.warn('result..........................', result)
      if (result.Code == 200) {
        // setShowConfetti(true);
        // console.log('Triggering confetti.........................................................................................................................................................................................................................................................................................................................');
        await AsyncStorage.setItem('userId',result.user_id);
          // Alert.alert('Login Success', result.msg); 
          ToastAndroid.show(`Login Success ${result.msg}`, ToastAndroid.SHORT);
        setTimeout(() => {
          navigation.navigate('Drawer');
      }, 500); 
        console.log('full result',result);
       
      } else {
        Alert.alert('Error', result.msg || 'Invalid login credentials.');
      }
    } catch (error) {
      console.error('Login Error: ', error);
      setLoading(false);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
           <ImageBackground
          source={require('../assets/SARBG.jpeg')} // your image path
          style={styles.container}
          resizeMode="cover"
        >
      <View style={styles.innerContainer}>
        <Text style={styles.title}>Login</Text>

        <TextInput
          style={styles.input}
          placeholder="Contact Number"
          placeholderTextColor="grey"
          value={number}
          onChangeText={setNumber}
          keyboardType="numeric"
          maxLength={10}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="grey"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
          <Text style={styles.link}>Don’t have an account? Sign Up</Text>
        </TouchableOpacity>
      </View>
      {/* <Spinner
        visible={loading}
        textContent={'Loading...'}
        textStyle={styles.spinnerTextStyle} */}
    {/* /> */}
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


{/* {showConfetti && (
          <ConfettiCannon
          count={300}
          origin={{x: 50, y: 50}}
          fadeOut={true}
          autoStart={true}
          explosionSpeed={500}
          fallSpeed={1500}
          // colors={['#ff0000', '#00ff00', '#0000ff', '#ffff00']}
          style={{ position: 'absolute', zIndex: 999 }}
            onAnimationEnd={() => setShowConfetti(false)}
          />
        )} */}
    </ImageBackground>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        justifyContent:'center'
        // backgroundColor: '#f7d2dd',
    },
    innerContainer: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        elevation: 5,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
        color: '#841584',
    },
    input: {
        height: 40,
        width: '100%',
        borderColor: '#841584',
        borderWidth: 1,
        borderRadius: 5,
        paddingHorizontal: 10,
        marginBottom: 15,
        color: 'black',
    },
    loginButton: {
        backgroundColor: '#841584',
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
    link: {
        color: '#841584',
        textAlign: 'center',
        marginTop: 10,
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
        width: 150,
        height: 150,
        },
        safeArea: {
          flex: 1,
        },
});

export default LoginPage;
