import React, { useState, useEffect,useCallback } from 'react';
import {SafeAreaView,StyleSheet,Text,TouchableOpacity,View,Alert,PermissionsAndroid,Button,ToastAndroid,TextInput
} from 'react-native';
import Spinner from 'react-native-loading-spinner-overlay';
import Geolocation from 'react-native-geolocation-service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Geocoder from 'react-native-geocoder';
import { Notifications } from 'react-native-notifications';
import { useFocusEffect } from '@react-navigation/native';
import { launchCamera,launchImageLibrary } from 'react-native-image-picker';
import LottieView from 'lottie-react-native';



const HomePage = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(null);
  const [Location, setLocation] = useState('');
  const [Locationn, setLocationn] = useState('');
  const [remark,setRemark] = useState('');
  const [storedLocations, setStoredLocations] = useState([]);
  const [loader, setLoader] = useState(false);
  const [isFormVisible, setIsFormVisible] = useState(false);  
  const [CameraDisabled, setCameraDisabled] = useState(true);
   const [showLottieAnimation, setShowLottieAnimation] = useState(true);

   const [status1,setStatus1] = useState('---');
   const [status2,setStatus2] = useState('---');
   const [status3,setStatus3] = useState('---');

   const STATUS_KEYS =[
    '1st_status_updated_at',
    '2nd_status_updated_at',
    '3rd_status_updated_at',
    'status_date_saved'
   ];


   useFocusEffect(
      useCallback(() => {
        setShowLottieAnimation(true);
        const timer = setTimeout(() => {
          setShowLottieAnimation(false);
        }, 1000);
        
        return () => clearTimeout(timer);
      }, [])
    );

   useFocusEffect(
      useCallback(() => {
        CameraCondition(); 
      }, [])
    );
  useEffect(() => {
    // initializeState();
    Userrr();
    getLocation();
  }, []);

  useEffect(() => {
    clearOldStatusTimes(); // From earlier utility function
  }, []);

  const loadStatusTimes = async () => {
    try {
      const s1 = await AsyncStorage.getItem('1st_status_updated_at');
      const s2 = await AsyncStorage.getItem('2nd_status_updated_at');
      const s3 = await AsyncStorage.getItem('3rd_status_updated_at');
  
      console.log('Loaded s1:', s1);
      setStatus1(s1 || '--');
      setStatus2(s2 || '--');
      setStatus3(s3 || '--');
    } catch (e) {
      console.error('Error loading status times:', e);
    }
  };
  
  useEffect(() => {
    loadStatusTimes();
  }, []);
  



  const requestCameraPermission = async () => {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: "Camera Permission",
          message: "App needs access to your camera",
          buttonPositive: "OK",
          buttonNegative: "Cancel",
        }
      );
      return granted == PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn("Camera permission error:", err);
      return false;
    }
  };

  const saveStatusTimes = async (data) => {
    const today = new Date().toDateString();
    const sql = data.sql || '';
  
    const extractTimestamp = (label, sql) => {
      const regex = new RegExp(`\`${label}\`\\s*=\\s*'(.*?)'`);
      const match = sql.match(regex);
      return match ? match[1] : null;
    };
  
    try {
      // Load previous values (in case not all punches arrive at once)
      const existing1 = await AsyncStorage.getItem('1st_status_updated_at');
      const existing2 = await AsyncStorage.getItem('2nd_status_updated_at');
      const existing3 = await AsyncStorage.getItem('3rd_status_updated_at');
  
      const status1 = extractTimestamp('1st_status_updated_at', sql) || existing1 || '--';
      const status2 = extractTimestamp('2nd_status_updated_at', sql) || existing2 || '--';
      const status3 = extractTimestamp('3rd_status_updated_at', sql) || existing3 || '--';
  
      // Save all status times
      await AsyncStorage.setItem('status_date_saved', today);
      await AsyncStorage.setItem('1st_status_updated_at', status1);
      await AsyncStorage.setItem('2nd_status_updated_at', status2);
      await AsyncStorage.setItem('3rd_status_updated_at', status3);
  
      console.log("Saved timestamps:", status1, status2, status3);
    } catch (e) {
      console.error('Error saving status update times:', e);
    }
  };
  

  const clearOldStatusTimes = async () =>{
    const today =new Date().toDateString();
    const savedDate = await AsyncStorage.getItem('status_date_saved');

    if (savedDate !==today){
      await Promise.all(STATUS_KEYS.map(key => AsyncStorage.removeItem(key)));
      console.log("Old status timestamps cleared.");
    }
  }

  const openCamera = async () =>{

    setCameraDisabled(true);
    setIsFormVisible(false);

    // setTimeout(() => {
    //   setCameraDisabled(false);
    // }, 30000);

  const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert("Permission Denied", "Camera permission is required.");
      return;
  }
      const options ={
        mediaType:'photo',
        cameraType:'front',
        saveToPhotos:true,
        includeBase64:false,
      };

      launchCamera(options, (response) => {
        if (response.didCancel) {
          console.log('User cancelled camera picker');
        } else if (response.errorCode) {
          console.log('Camera Error', response.errorMessage);
          setCameraDisabled(false); // Re-enable the button in case of an error
      setIsFormVisible(false);
        } else if (response.assets && response.assets.length > 0) {
          console.log('Image Uri:', response.assets[0].uri);
          Cameraaa(response.assets[0]); // Pass image object
        } else {
          console.error('Unexpected response structure:', response);
          setCameraDisabled(false); // Re-enable the button in case of an unexpected response
      setIsFormVisible(false); // Hide the form in case of error
        }
      });
    };

    const Cameraaa = async (image) => {
      if (!userId || !image || !image.uri) {
        console.error('No image selected');
        return;
      }
      
      setLoader(true);
      setCameraDisabled(true);
    
      const formdata = new FormData();
      formdata.append("userid", userId);
      formdata.append("detect_person_img", {
        uri: image.uri,
        name: "photo.jpg",
        type: image.type || "image/jpeg",
      });
    
      const requestOptions = {
        method: "POST",
        body: formdata,
        redirect: "follow"
      };
    
      try {
        const response = await fetch("https://qr.zimaxxtech.com/SAR_payroll/api/upload_detect_person.php", requestOptions);
        const result = await response.json();
    
        if (result.Code == 200) {
          console.log("Cameraa response:", result);
          Alert.alert("Success", "Face Detected Successfully");
          // setCameraDisabled(true);
          setIsFormVisible(true);   

        } else {
          console.log("Detection Failed:", result);
          Alert.alert("Error", result.msg|| "Face Detection Failed");
          // setCameraDisabled(false);  
          setIsFormVisible(false);
        }
      } catch (error) {
        console.error("Error Sending Camera", error);
        Alert.alert("Error", "An error occurred while uploading the image.");
        // setCameraDisabled(false);
        setIsFormVisible(false);
      } finally {
        setLoader(false);
        setTimeout(() => {
          setCameraDisabled(false);
        }, 30000);
      }
    };
    

const Userrr = async() =>{
    const storedUserId = await AsyncStorage.getItem('userId');
    console.log('Stored User ID:', storedUserId); 
    if (storedUserId) {
        setUserId(storedUserId);
    } else {
        ToastAndroid.show('Error', 'User ID not found. Please log in again.',ToastAndroid.SHORT);
        return;
          }
  }

  const saveLocation = async (newLocation) =>{
    try{
      const updatedLocations = [...storedLocations,newLocation];
      await AsyncStorage.setItem('wfh_locations',JSON.stringify(updatedLocations));
      setStoredLocations(updatedLocations);
    }catch(error){
      console.error("Error serving Location",error);
    }
  }

  const getLocation = () => {
    Geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const address = await getAddressFromLatLong(latitude, longitude);
          setLocation(address);
        } catch (error) {
          console.error('Error fetching address:', error);
          setLocation('Error fetching address');
        }
      },
      (error) => {
        console.error('Geolocation Error: ', error);
        Alert.alert('Location Error', 'Failed to get location.');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  const getAddressFromLatLong = async (lat, lng) => {
    try {
      const res = await Geocoder.geocodePosition({ lat, lng });
      return res.length > 0 ? res[0].formattedAddress : 'Address not found';
    } catch (error) {
      console.error('Error fetching address:', error);
      return 'Error fetching address';
    }
  };

  const handlePunch = async () => {
    if (remark.trim() == '') {
      Alert.alert('Error', 'Please enter a remark');
      return;
    }
  
    try {
    console.log('Setting loading to true');
    setLoading(true);
      Geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          const address = await getAddressFromLatLong(latitude, longitude);
  
          const formData = new FormData();
          formData.append('userid', userId);
          formData.append('latitude', latitude);
          formData.append('longitude', longitude);
          formData.append('update_remark', remark);
          formData.append('location', address);

          console.log('Submitting form data:', {
            userId,
            latitude,
            longitude,
            remark,
            address
          });

          try {
          const response = await fetch(
            'https://qr.zimaxxtech.com/SAR_payroll/api/updateWFHStatus.php',
            {
              method: 'POST',
              body: formData,
              headers: {
                'Accept': 'application/json', 
              },
            }
          );
  
          const responseText = await response.text(); 
          console.log(responseText); 
          
          let result;
          try {
            result = JSON.parse(responseText);
          } catch (jsonError) {
            console.error("JSON Parse Error:", jsonError);
            Alert.alert("Error", "Unexpected response from server.");
            setIsFormVisible(false);
            setLoading(false);
            return;
          }
          
          if (result.Code == 200) {
            console.log("Succes",result)
            console.log("1st_status_updated_at:", result['1st_status_updated_at']);
            await saveStatusTimes(result);
            await loadStatusTimes();
            Alert.alert("Success", "Work From Home status updated successfully.");
            saveLocation(address);
            setRemark("");
            setIsFormVisible(false);
          } else {
            Alert.alert("Error", result.msg || "Failed to update status.");
            console.log("ERROR",result);
            setIsFormVisible(true);  
          }
        } catch (apiError) {
          console.error('API Error:', apiError);
          Alert.alert('Error', 'Failed to update status.');
          setIsFormVisible(true);
        } finally {
          setLoading(false); // Stop loading after the API call is complete
        }
      },
      (error) => {
        console.error('Geolocation Error:', error);
        Alert.alert('Location Error', 'Failed to get location.');
        setIsFormVisible(false);
        setLoading(false); // Stop loading in case of geolocation error
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  } catch (error) {
    console.error('Error while submitting:', error);
    Alert.alert('Error', 'Something went wrong.');
    setIsFormVisible(false);
    setLoading(false); // Make sure to stop loading in the catch block as well
  }
};
  const handleSubmit = () => {
    if (remark.trim() == '') {
    Alert.alert('Error', 'Please enter a remark');
    return;
  }
  handlePunch();
};


const CameraCondition = async () =>{
  try {
    const userId = await AsyncStorage.getItem("userId");
    if (!userId) {
      console.error("No userId found");
      return;
    }
  const formdata = new FormData();
  formdata.append("userid", userId);

const requestOptions = {
  method: "POST",
  body: formdata,
  redirect: "follow"
};

const response = await fetch("https://qr.zimaxxtech.com/SAR_payroll/api/checkwfhnotificationupdates.php", requestOptions);

const responseText = await response.text(); // Get raw response
    console.log("Raw Camera able response",responseText);

    let result;
    try{
      result= JSON.parse(responseText);
    }catch(error){
      console.log("JSON Parse Error",error);
      return;
    }
    if(result.Code==200 || result.Code==450){
      console.log("CODEE 200 450",result)
      setCameraDisabled(true);
      setIsFormVisible(true)
    } else if (result.Code == 250 || result.Code == 400) { 
      console.log("CODEE 250 400 ",result) 
      setCameraDisabled(false); 
      setIsFormVisible(false);
    } else {
      console.log("CODEE",result)
      setCameraDisabled(true);
      setIsFormVisible(false);
    }

  } catch (error) {
    console.error("Error in CameraCondition:", error);
    setCameraDisabled(true); 
    setIsFormVisible(false);
  }
};

 if (showLottieAnimation) {
      return (
        <View style={styles.lottieOverlay1}>
          <LottieView
            source={require('../assets/animations/wfhu.json')}
            autoPlay
            loop={false}
            style={styles.lottie}
          />
        </View>
      );
    }


return (
  <SafeAreaView style={styles.container}>
      <View style={styles.innerContainer}>
        <Text style={styles.title}>Work From Home</Text>
        <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Location:</Text>
  <Text style={{marginBottom:20,color:'black'}}>{Location || 'Fetching location...'}</Text>

  <TouchableOpacity
      onPress={openCamera}
      disabled={CameraDisabled}
      style={{
        backgroundColor: CameraDisabled ? "gray" : "#841584",
        padding: 10,
        borderRadius: 5,
      }}
    >
      <Text style={{ color: "white" }}>
        {CameraDisabled ? "Please Wait for sometime..." : "Verify Face Detection"}
      </Text>
    </TouchableOpacity>
  
  {isFormVisible &&(
    <View style={styles.formContainer}>
          {/* Remark Input */}
          <Text style={styles.label}>Update Remark:</Text>
          <TextInput
            style={styles.input}
            multiline
            placeholder="Will Work On....."
            placeholderTextColor={'grey'}
            onChangeText={text => setRemark(text)} // Update remark state
            value={remark} // Bind input to the remark state
          />

          {/* Submit Button */}
          <TouchableOpacity
  style={[styles.submitButton, remark.trim() == '' && styles.disabledButton]}
  onPress={handleSubmit}
  disabled={remark.trim() == ''}>
  <Text style={styles.buttonText}>Submit</Text>
</TouchableOpacity>
        </View>
   )} 

      </View>
<View style={{ padding: 16, backgroundColor: 'White', borderRadius: 8, marginVertical: 10 }}>
<View style={styles.innerContainer}>
  <Text style={{ fontSize: 25, fontWeight: 'bold', marginBottom: 10,color:'#841584' }}>WFH Status Updates</Text>
  <Text style={{ fontSize: 20, color:'black',fontWeight:'bold' }}>1st Punch: {status1}</Text>
  <Text style={{ fontSize: 20, color:'black',fontWeight:'bold' }}>2nd Punch: {status2}</Text>
  <Text style={{ fontSize: 20, color:'black',fontWeight:'bold' }}>3rd Punch: {status3}</Text>
  </View>
</View>
      <Spinner visible={loading} textContent={'Loading...'} textStyle={styles.spinnerTextStyle} />
      <Spinner visible={loader} textContent={'...Detecting Face...'} textStyle={styles.spinnerTextStyle} />
    </SafeAreaView>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f7d2dd',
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
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#841584',
  },
  locationText: {
    fontSize: 16,
    color: 'black',
    marginBottom: 10,
  },
  dateTimeText: {
    fontSize: 16,
    color: 'black',
    marginBottom: 10,
  },
  punchButton: {
    backgroundColor: '#841584',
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
  formContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    elevation: 5,
    marginTop: 20,
    width: '100%',
  },
  label: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#aaa', // Light gray color for "Update Remark"
    marginBottom: 5,
    
  },
  submitButton: {
    backgroundColor: '#841584', // Default color
    borderRadius: 5,
    paddingVertical: 15,
    width: '100%',
    marginTop: 10,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#d3d3d3', // Light gray when disabled
  },
 
    input: {
      color: 'black',  
      borderWidth: 1,
      borderColor: 'gray',
      padding: 10,
      borderRadius: 5,
      backgroundColor: 'white',
    },
    CameraB:{
      marginTop:100,
    },
    lottie: {
      width: 300,
      height: 300,
      alignSelf: 'center',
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







 


// LOG  {"Code": 200, "details": "update work_from_home_notifications set 1st_notification_latitude = '37.4219983', 1st_notification_longitude = '-122.084', 1st_notification_update = 'gfg', 1st_notification_location = 'Google Building 43, 43 Amphitheatre Pkwy, Mountain View, CA 94043, USA', 1st_status_updated_at = '2025-03-11 13:41:13' where userid='5' ", "msg": "WFH Details Updated Successfully"} -----

