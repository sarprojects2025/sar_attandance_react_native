// src/screens/HolidayListScreen.js
import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ScrollView } from 'react-native';
import { BASE_URL } from '../config';

const HolidayList = () => {
  const [holidays, setHolidays] = useState([]);

  useEffect(() => {
    ViewHolidays();
  }, []);

  const ViewHolidays = async () => {
    try {
      const response = await fetch(
        `${BASE_URL}/holiday_list.php`
      );
      const result = await response.json();
      if (result.Code == 200 && result.data) {
        setHolidays(result.data); // Keep full objects
      } else {
        console.error('Unexpected API response structure:', result);
      }
    } catch (error) {
      console.error('Error fetching holiday data:', error);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>📅 Holiday List</Text>
      <FlatList
        data={holidays}
        keyExtractor={(item) => item.holiday_data.id}
        renderItem={({ item }) => (
          <View style={styles.holidayItem}>
            <Text style={styles.holidayTitle}>{item.holiday_data.title}</Text>
            <Text style={styles.holidayDate}>📅 {item.holiday_data.date}</Text>
            <Text style={styles.holidayType}>🏷️ {item.holiday_data.type}</Text>
            <Text style={styles.holidayDescription}>📝 {item.holiday_data.description}</Text>
          </View>
        )}
      />
    </ScrollView>
  );
};

export default HolidayList;

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor:'#f7d2dd'
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color:'black'
  },
  holidayItem: {
    marginBottom: 16,
    backgroundColor: '#f2f2f2',
    padding: 12,
    borderRadius: 10,
  },
  holidayTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color:'black'
  },
  holidayDate: {
    fontSize: 14,
    color: '#555',
  },
  holidayType: {
    fontSize: 14,
    color: '#333',
  },
  holidayDescription: {
    fontSize: 13,
    fontStyle: 'italic',
    color: '#666',
  },
});
