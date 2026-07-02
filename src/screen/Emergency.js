import React, {useState, useEffect,useCallback} from 'react';
import {
  View,
  TextInput,
  Alert,
  StyleSheet,
  TouchableOpacity,
  Text,
  ToastAndroid
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DatePicker from 'react-native-date-picker';
import Spinner from 'react-native-loading-spinner-overlay';
import { useFocusEffect } from '@react-navigation/native';
import { BASE_URL } from '../config';

const LeaveApplication = () => {
  const [loading,setLoader] =useState(false);
  const [userId, setUserId] = useState('');
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [reason, setReason] = useState('');
  const [openFromDate, setOpenFromDate] = useState(false);
  const [openToDate, setOpenToDate] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const maxWords = 2000;

  const checkTime = () => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentDate = now.toDateString();
    const fromDateString =new Date(fromDate).toDateString();
    const toDateString =new Date(toDate).toDateString();

    // Disable the button if it's after 10 AM today
    if (currentDate == fromDateString || currentDate==toDateString && currentHour >= 10) {
      setIsButtonDisabled(true);
    } else {
      setIsButtonDisabled(false);
    }
  };

  useFocusEffect(
  useCallback(() => {
    const getUserId = async () => {
      try {
        const storedUserId = await AsyncStorage.getItem('userId');
        if (storedUserId) {
          setUserId(storedUserId);
          console.log("Fetched userId:", storedUserId); 
        }
      } catch (error) {
        console.error('Error fetching user id', error);
      }
    };
    getUserId();
    checkTime();
}, [fromDate,toDate])
);

  const handleApplyLeave = async () => {
    if (!userId || !fromDate || !toDate || !reason) {
      ToastAndroid.show('Error', 'Please fill all the fields',ToastAndroid.SHORT);
      return;
    }

    const formdata = new FormData();
    formdata.append('userid', userId);
    formdata.append('from_date', fromDate.toISOString().split('T')[0]);
    formdata.append('to_date', toDate.toISOString().split('T')[0]);
    formdata.append('leave_type', 'emergency_leave'); 
    formdata.append('reason', reason);
    
    const currentDate = new Date();
    const datetime = currentDate.toISOString().split('T');
    const formattedDatetime = `${datetime[0]} ${datetime[1].split('.')[0]}`;
    
    formdata.append("datetime", formattedDatetime);

    console.log('userid', String(userId));
    console.log('from_date', fromDate.toISOString().split('T')[0]);
    console.log('to_date', toDate.toISOString().split('T')[0]);
    console.log('leave_type','emergency_leave');
    console.log('reason', reason);
    console.log("datetime", formattedDatetime);

    const requestOptions = {
      method: 'POST',
      body: formdata,
      redirect: 'follow',
    };

    try {
      setLoader(true);
      const response = await fetch(
        `${BASE_URL}/emergency_leave.php`,
        requestOptions,
      );
      const result = await response.json();
      setLoader(false); 
      if (result.Code == 200) {
        console.log("1",result.msg)
        Alert.alert('Success', result.msg); 
      } else if (result.Code == 250) {
        console.log("2",result.msg)
        Alert.alert('Error', result.msg); 
      } else if (result.Code == 202) {
        console.log("3",result.msg)
        Alert.alert('Error', result.msg); 
      } else if (result.Code == 203) {
        console.log("4",result.msg)
        Alert.alert('Error', result.msg); 
      } else if (result.Code == 400) {
        console.log("5",result.msg)
        Alert.alert('Error', result.msg); 
      } else if(result.Code==201){
        console.log('6',result.msg)
        Alert.alert(result.msg)
      }else {
        Alert.alert('Error', 'Unexpected error occurred');
      }
    } catch (error) {
      setLoader(false);
      console.error(error);
      Alert.alert('Error', 'Failed to apply leave. Try again.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Apply For Emergency Leave</Text>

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
        minimumDate={new Date()}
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

      <Text style={styles.label}>Reason:</Text>
      <TextInput
        style={styles.textArea}
        multiline
        maxLength={2000}
        placeholder="Enter Reason (Max 2000 Words)"
        placeholderTextColor={'pink'}
        onChangeText={text => setReason(text)}
        value={reason}
      />

      <Text style={styles.wordCount}>
        {/* {reason.split('').length}/{maxWords} words */}
        {reason.trim().split(/\s+/).length}/{maxWords} words

      </Text>

       <TouchableOpacity
              style={[styles.button, isButtonDisabled && { backgroundColor: 'gray' }]}
              onPress={handleApplyLeave}
              disabled={isButtonDisabled}>
              <Text style={styles.buttonText}>
                {isButtonDisabled
                  ? 'Disabled After 10 AM for Today'
                  : 'Apply Leave'}
              </Text>
            </TouchableOpacity>


      <Spinner visible={loading} textContent={'Loading...'} textStyle={styles.spinnerTextStyle} />
    </View>
  );
};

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
    color: '#841584',
    marginTop: 10,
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
    color: 'black',
    fontWeight: 'bold',
    color:'black'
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
});

export default LeaveApplication;

