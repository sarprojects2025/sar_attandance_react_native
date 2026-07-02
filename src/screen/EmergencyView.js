import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Alert,
  StyleSheet,
  ScrollView, 
  Text,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { BASE_URL } from '../config';
const ViewLeave = () => {
  const [userId, setUserId] = useState('');
  const [vview, setView] = useState('');

  useFocusEffect(
    useCallback(() => {
      const getUserId = async () => {
        try {
          const storedUserId = await AsyncStorage.getItem('userId');
          console.log("Fetched userId from AsyncStorage: ", storedUserId);
          if (storedUserId) {
            setUserId(storedUserId);
            ViewLeaves(storedUserId);  // Force update on focus
          } else {
            console.log('No userId found in AsyncStorage');
          }
        } catch (error) {
          console.error('Error fetching user id', error);
        }
      };
  
      getUserId();
    }, []) // Runs every time the screen comes into focus
  );

  useEffect(() => {
    if (userId) {
      ViewLeaves(userId);
    }
  }, [userId]);

  const ViewLeaves = async (userId) => {
    console.log('Inside ViewLeaves, userId:', userId);
    if (!userId) {
      console.log('No userId provided to ViewLeaves');
      return;
    }

    const formdata = new FormData();
    formdata.append('userid', userId);

    const requestOptions = {
      method: 'POST',
      body: formdata,
      redirect: 'follow',
    };

    try {
      const response = await fetch(
        `${BASE_URL}/view_emergency_leaves_by_userid.php`,
        requestOptions,
      );

      const result = await response.json();
      console.log('API result:', result);

      if (result.Code == 200) {
        console.log('API response data:', result.data);
        setView(result.data.map(item => item.leave_details));
      } else {
        console.error("Unexpected API response:", result);
        Alert.alert("Error", result.msg || "Unable to fetch leave data");
      }
    } catch (error) {
      console.error('Error fetching holiday data:', error);
      Alert.alert('Error', `Could not fetch holiday data: ${error.message}`);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Applied Emergency Leaves</Text>
      {vview.length > 0 ? (
        vview.map((leave, index) => (
          <View key={index} style={styles.leaveContainer}>
            <Text style={styles.leaveText}>Username:<Text style={{ fontWeight: 'bold', color: 'grey' }}> {leave.username}</Text></Text>
            <Text style={styles.leaveText}>From: <Text style={{ fontWeight: 'bold', color: 'grey' }}>{leave.from_date}</Text></Text>
            <Text style={styles.leaveText}>To: <Text style={{ fontWeight: 'bold', color: 'grey' }}>{leave.to_date}</Text></Text>
            <Text style={styles.leaveText}>Type: <Text style={{ fontWeight: 'bold', color: 'grey' }}>{leave.leave_type}</Text></Text>
            <Text style={styles.leaveText}>Status: <Text style={{ fontWeight: 'bold', color: 'grey' }}>{leave.approval_status}</Text></Text>
            <Text style={styles.leaveText}>Reason: <Text style={{ fontWeight: 'bold', color: 'grey' }}>{leave.reason}</Text></Text>
            <Text style={styles.leaveText}>Total Days: <Text style={{ fontWeight: 'bold', color: 'grey' }}>{leave.total_days}</Text></Text>
            <Text style={styles.leaveText}>Applied On: <Text style={{ fontWeight: 'bold', color: 'grey' }}>{leave.applied_date}</Text></Text>
          </View>
        ))
      ) : (
        <Text style={styles.leaveText}>No leaves applied yet.</Text>
      )}
    </ScrollView>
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
    color: '#333',
  },
  leaveContainer: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
    marginBottom: 30
  },
  leaveText: {
    fontSize: 16,
    color: "black",
    fontWeight: 'bold'
  },
});

export default ViewLeave;
