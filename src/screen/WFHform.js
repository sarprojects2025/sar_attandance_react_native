import React, {useState, useEffect,useCallback} from 'react';
import {
  View,
  TextInput,
  Alert,
  StyleSheet,
  TouchableOpacity,
  Text,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DatePicker from 'react-native-date-picker';
import {Picker} from '@react-native-picker/picker';
import Spinner from 'react-native-loading-spinner-overlay';
import { toFormData } from 'axios';
import LottieView from 'lottie-react-native';
import {useFocusEffect} from '@react-navigation/native';
import { BASE_URL } from '../config';
import wfh from '../assets/animations/wfh.json'

const LeaveApplication = () => {
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState('');
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [leaveType, setLeaveType] = useState('');
  const [reason, setReason] = useState('');
  const [openFromDate, setOpenFromDate] = useState(false);
  const [openToDate, setOpenToDate] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const maxWords = 2000;
  const [showLottieAnimation, setShowLottieAnimation] = useState(true);
  
 useFocusEffect(
    useCallback(() => {
      setShowLottieAnimation(true);
      const timer = setTimeout(() => {
        setShowLottieAnimation(false);
      }, 1600);
      
      return () => clearTimeout(timer);
    }, [])
  );


  const checkTime = () => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentDate = now.toDateString();
    const fromDateString =new Date(fromDate).toDateString();
    const toDateString =new Date(toDate).toDateString();

    // Disable the button if it's after 9 AM today
    if (currentDate == fromDateString || currentDate==toDateString && currentHour >= 9) {
      setIsButtonDisabled(true);
    } else {
      setIsButtonDisabled(false);
    }
  };


  useEffect(() => {
    const getUserId = async () => {
      try {
        const storedUserId = await AsyncStorage.getItem('userId');
        if (storedUserId) {
          setUserId(storedUserId);
          console.log("Fetched userId:", storedUserId);  // Debugging log
        }
      } catch (error) {
        console.error('Error fetching user id', error);
      }
    };
    getUserId();

    // const CheckTime = () =>{
    //     const now = new Date();
    //     if(now.getHours() >= 9){
    //         setIsButtonDisabled(true);
    //     }else{
    //         setIsButtonDisabled(false)
    //     }
    // };
    // CheckTime();

    // const interval =setInterval(() => {
    //     CheckTime();
    // }, 60000);

    // return () =>clearInterval(interval);
    checkTime();
}, [fromDate,toDate]);

  const handleApplyLeave = async () => {
    if (!userId || !fromDate || !toDate || !reason) {
      Alert.alert('Error', 'Please fill all the fields');
      return;
    }

    const TimeDifference =toDate.getTime() - fromDate.getTime();
    const totalDays = Math.ceil(TimeDifference/(1000 *3600 *24)) +1;

    const formdata = new FormData();
    formdata.append('userid', userId);
    formdata.append('from_date', fromDate.toISOString().split('T')[0]);
    formdata.append('to_date', toDate.toISOString().split('T')[0]);
    formdata.append("no_of_days",totalDays.toString());
    formdata.append('reason', reason);

    const currentDate = new Date();
    const datetime = currentDate.toISOString().split('T');
    const formattedDatetime = `${datetime[0]} ${datetime[1].split('.')[0]}`;
    
    formdata.append("datetime", formattedDatetime);

    const requestOptions = {
      method: 'POST',
      body: formdata,
      redirect: 'follow',
    };

    try {
      setLoading(true);
      const response = await fetch(
        `${BASE_URL}/apply_work_from_home.php`,
        requestOptions,
      );

      const result = await response.json();
      console.log(result);
      setLoading(false);
      if (result.Code == 200) {
             console.log("1",result.msg)
             Alert.alert('Success', result.msg); 
           } else if (result.Code == 250) {
             console.log("2",result.msg)
             Alert.alert('Error2', result.msg); 
           } else if (result.Code == 202) {
             console.log("3333333",result.msg)
             Alert.alert('Error3', result.msg); 
           } else if (result.Code == 203) {
             console.log("4",result.msg)
             Alert.alert('Error4', result.msg); 
           } else if (result.Code == 400) {
             console.log("5",result.msg)
             Alert.alert('Error5', result.msg); 
           } else if(result.Code==201){
             console.log('6',result.msg)
             Alert.alert(result.msg)
           }else {
             Alert.alert('Error', 'Unexpected error occurred');
           }
         } catch (error) {
           console.error(error);
           Alert.alert('Error', 'Failed to apply leave. Try again.');
         }
  };

   if (showLottieAnimation) {
      return (
        <View style={styles.lottieOverlay1}>
          <LottieView
            source={require('../assets/animations/wfh.json')}
            autoPlay
            loop={false}
            style={styles.lottie}
          />
        </View>
      );
    }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Apply For Work From Home</Text>

      <Text style={styles.label}>From Date:</Text>
      <TouchableOpacity
        style={styles.dateButton}
        onPress={() => setOpenFromDate(true)}>
        <Text style={styles.dateText}>
          {fromDate.toISOString().split('T')[0]}
        </Text>
      </TouchableOpacity>

      <DatePicker
  modal
  open={openFromDate}
  date={fromDate}
  mode="date"
  minimumDate={new Date()} // Prevents selecting past dates
  onConfirm={date => {
    setFromDate(date);
    if (date > toDate) {
      setToDate(date); // Adjust toDate if needed
    }
    checkTime();
    setOpenFromDate(false);
  }}
  onCancel={() => setOpenFromDate(false)}
/>

      <Text style={styles.label}>To Date:</Text>
      <TouchableOpacity
        style={styles.dateButton}
        onPress={() => setOpenToDate(true)}>
        <Text style={styles.dateText}>
          {toDate.toISOString().split('T')[0]}
        </Text>
      </TouchableOpacity>

      <DatePicker
  modal
  open={openToDate}
  date={toDate}
  mode="date"
  onConfirm={date => {
    if (date < fromDate) {
      Alert.alert("Invalid Date", "To Date cannot be before From Date");
    } else {
      setToDate(date);
      checkTime(); // Re-check the time after updating toDate
    }
    setOpenToDate(false);
  }}
  onCancel={() => setOpenToDate(false)}
/>


      {/* <Text style={styles.label}>Leave Type</Text>
      <Picker
        selectedValue={leaveType}
        onValueChange={itemValue => setLeaveType(itemValue)}
        style={styles.picker}>
        <Picker.Item label="Select Leave Type" value="" />
        <Picker.Item label="Half Day (Fisrt Half)" value="Half_Day_first" />
        <Picker.Item label="Half Day (Second Half)" value="Half_Day_second" />
        <Picker.Item label="Full Day" value="Full_Day" />
      </Picker> */}

      <Text style={styles.label}>Reason:</Text>
      <TextInput
        style={styles.textArea}
        multiline
        maxLength={2000}
        placeholder="Enter Reason (Max 2000 Words)"
        onChangeText={text => setReason(text)}
        value={reason}
      />

      <Text style={styles.wordCount}>
        {reason.split('').length}/{maxWords}words
      </Text>

      <TouchableOpacity
        style={[styles.button, isButtonDisabled && { backgroundColor: 'gray' }]}
        onPress={handleApplyLeave}
        disabled={isButtonDisabled}>
        <Text style={styles.buttonText}>
          {isButtonDisabled
            ? 'Disabled After 9 AM for Today'
            : 'Apply Work From Home'}
        </Text>
      </TouchableOpacity>

      {/* <TouchableOpacity 
        style={[styles.button, isButtonDisabled && { backgroundColor: 'gray' }]} 
        onPress={handleApplyLeave} 
        disabled={isButtonDisabled}
    >
        <Text style={styles.buttonText}>
            {isButtonDisabled ? 'Disabled After 9 AM' : 'Apply Leave'}
        </Text>
    </TouchableOpacity> */}

      <Spinner visible={loading} textContent={'Loading...'} textStyle={styles.spinnerTextStyle} />
            </View>
    );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f7d2dd',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: '#841584',
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    color: 'black',
    marginTop: 10,
  },
  datePicker: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  picker: {
    backgroundColor: '#fff',
    borderRadius: 5,
    marginBottom: 10,
    fontWeight: 'bold',
    color:'black'
  },
  textArea: {
    height: 100,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 10,
    padding: 10,
    backgroundColor: '#fff',
    textAlignVertical: 'top',
    color:'black',
    fontWeight:'bold'
  },
  wordCount: {
    fontSize: 14,
    color: '#777',
    textAlign: 'right',
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#841584',
    padding: 12,
    borderRadius: 5,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dateButton: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 5,
    borderColor: '#ccc',
    borderWidth: 1,
    marginBottom: 10,
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
  },
  spinnerTextStyle: {
    color: '#841584',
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

export default LeaveApplication;
