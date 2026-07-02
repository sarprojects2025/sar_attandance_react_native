import React, {useState, useEffect} from 'react';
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
import { BASE_URL } from '../config';

const LeaveApplication = () => {
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState('');
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [leaveType, setLeaveType] = useState('');
  const [reason, setReason] = useState('');
  const [openFromDate, setOpenFromDate] = useState(false);
  const [openToDate, setOpenToDate] = useState(false);
  const maxWords = 2000;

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
  }, []);

  const handleApplyLeave = async () => {
    if (!userId || !fromDate || !toDate || !leaveType || !reason) {
      Alert.alert('Error', 'Please fill all the fields');
      return;
    }

    const formdata = new FormData();
    formdata.append('userid', userId);
    formdata.append('from_date', fromDate.toISOString().split('T')[0]);
    formdata.append('to_date', toDate.toISOString().split('T')[0]);
    formdata.append('leave_type', leaveType);
    formdata.append('reason', reason);

    const requestOptions = {
      method: 'POST',
      body: formdata,
      redirect: 'follow',
    };

    try {
      setLoading(true);
      const response = await fetch(
        `${BASE_URL}/apply_leave.php`,
        requestOptions,
      );

      const result = await response.text();
      console.log(result);
      setLoading(false);
      Alert.alert('Success', 'Leave applied successfully!');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to apply leave. Try again.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Apply For Leave</Text>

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
        onConfirm={date => {
          setFromDate(date);
    if (date > toDate) {
      setToDate(date); // Adjust toDate if needed
    }
    // checkTime();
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
                  //  checkTime(); // Re-check the time after updating toDate
                 }
                 setOpenToDate(false);
               }}
               onCancel={() => setOpenToDate(false)}
             />

      <Text style={styles.label}>Leave Type</Text>
      <Picker
        selectedValue={leaveType}
        onValueChange={itemValue => setLeaveType(itemValue)}
        style={styles.picker}>
        <Picker.Item label="Select Leave Type" value="" />
        <Picker.Item label="Half Day (Fisrt Half)" value="Half_Day_first" />
        <Picker.Item label="Half Day (Second Half)" value="Half_Day_second" />
        <Picker.Item label="Full Day" value="Full_Day" />
      </Picker>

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
        {reason.split('').length}/{maxWords}words
      </Text>

      <TouchableOpacity style={styles.button} onPress={handleApplyLeave}>
        <Text style={styles.buttonText}>Apply Leave</Text>
      </TouchableOpacity>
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
    color: '#841584',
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
});

export default LeaveApplication;
