// src/screens/GetSubscriptionId.js

import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, ActivityIndicator } from 'react-native';
import OneSignal from 'react-native-onesignal';

const GetSubscriptionId = () => {
  const [subscriptionId, setSubscriptionId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Function to fetch OneSignal Subscription ID
  const getSubscriptionId = async () => {
    try {
      const onesignalId = await OneSignal.getDeviceState(); // Fetch the device state
      console.log('OneSignal Subscription ID:', onesignalId.userId);
      setSubscriptionId(onesignalId.userId); // Store subscription ID
      setLoading(false);
    } catch (error) {
      console.error('Error fetching subscription ID:', error);
    }
  };

  useEffect(() => {
    getSubscriptionId(); // Fetch subscription ID once component is mounted
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>OneSignal Subscription ID</Text>
      {subscriptionId ? (
        <Text style={styles.subscriptionId}>ID: {subscriptionId}</Text>
      ) : (
        <Text style={styles.loadingText}>Loading Subscription ID...</Text>
      )}
      <Button title="Get Subscription ID" onPress={getSubscriptionId} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  subscriptionId: {
    fontSize: 18,
    marginBottom: 20,
    color: 'green',
  },
  loadingText: {
    fontSize: 18,
    color: 'gray',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default GetSubscriptionId;
