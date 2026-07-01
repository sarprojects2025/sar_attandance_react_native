import React, {useState, useEffect, useCallback} from 'react';
import {View,Text,Alert,StyleSheet,ScrollView,Dimensions, TextBase, Touchable,
} from 'react-native';
import {Calendar, LocaleConfig} from 'react-native-calendars';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LottieView from 'lottie-react-native';
import CalendarIcon from '../assets/animations/CalendarIcon.json'
import { useFocusEffect } from '@react-navigation/native';
import { FlatList, TouchableOpacity } from 'react-native-gesture-handler';



LocaleConfig.locales['en'] = {
  monthNames: ['January','February','March','April','May','June','July','August','September','October','November','December',
  ],
  dayNames: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday',
  ],
  dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  today: 'Today',
};

LocaleConfig.defaultLocale = 'en';

const {width,left} = Dimensions.get('window');

const MyCalendar = ({navigation}) => {
  const [userId, setUserId] = useState('');
  const [attendanceData, setAttendanceData] = useState(null);
  const [holidays, setHolidays] = useState([]);
  const [selectedHoliday, setSelectedHoliday] = useState(null);
  const [showLottieAnimation,setShowLottieAnimation]= useState(true);
  const [selectedDayData,setSelectedDayData] =useState(null);

  const [HolidaysView,SetHolidaysView]=useState([]);
  const [showHolidays,setShowHolidays]=useState(false);

  // useEffect(() => {
  //   ViewHolidays();
  // }, []);


  useFocusEffect(
    useCallback(() =>{

      const fetchUserId = async () => {
        try {
          const storedUserId = await AsyncStorage.getItem('userId');
          if (storedUserId) {
            setUserId(storedUserId);
          } else {
            Alert.alert('Error', 'User ID not found. Please log in again.');
            navigation.navigate('Login');
          }
        } catch (error) {
          console.error('Error fetching user ID:', error);
        }
      };
      fetchUserId();
      fetchHolidays();
      ClickState('Wednesday')
      
      return() =>{

      };
  }, [])
);

  useFocusEffect(
    useCallback(()=>{
      setShowLottieAnimation(true);
      const timer = setTimeout(() =>{
        setShowLottieAnimation(false)
      },1000)

      return() =>clearTimeout(timer);
    },[])
  )
  const fetchHolidays = async () => {
    try {
      const response = await fetch(
        'https://qr.zimaxxtech.com/SAR_payroll/api/holiday_list.php',
      );
      const result = await response.json();
      if (result.Code == 200 && result.data) {
        console.log("Holi aagai",result)
        console.log("DATA",result.data)
        setHolidays(result.data.map(holiday => holiday.holiday_data));
      } else {
        console.error('Unexpected API response structure:', result);
      }
    } catch (error) {
      console.error('Error fetching holiday data:', error);
      Alert.alert('Error', `Could not fetch holiday data: ${error.message}`);
    }
  };

  const ClickState = async (day) => {
    const storedUserId = await AsyncStorage.getItem('userId');
    if (!storedUserId) {
      Alert.alert('Error', 'User ID is not set yet.');
      return;
    }
  
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December',
    ];
  
    const currentMonthIndex = new Date().getMonth();

    try {
      let combinedData = [];
  
      // Loop through the current month and previous months
      for (let i = currentMonthIndex; i >= 0; i--) {
        const month = monthNames[i];
  
        const formdata = new FormData();
        formdata.append('userid', storedUserId);
        formdata.append('monthName', month);
  
        const requestOptions = {
          method: 'POST',
          body: formdata,
          redirect: 'follow',
        };
  
        // Fetch the data for the month
        const response = await fetch(
          'https://qr.zimaxxtech.com/SAR_payroll/api/attendance_by_userid.php',
          requestOptions
        );
        const result = await response.json();
        // console.log(`${month} Result`, result);
        // console.log("Result Work From home",result)     ye wapas leke aana hai
        // wfh_status"
  
        if (result.Code == 200 && result.data?.length > 0) {
          combinedData = [...combinedData, ...result.data];
        }
      }
  
      // Now combinedData contains data for the current month and all previous months
      if (combinedData.length > 0) {
        setAttendanceData(combinedData);
  
        // Check for selected day data from combined data
        const selectedDayData = combinedData.find(
          record => record.date == day.dateString
        );
        setSelectedDayData(selectedDayData || null);
        // console.log('Selected Day Data', selectedDayData);
      } else {
        setSelectedDayData(null);
      }
  
      const holiday = holidays.find(holiday => holiday.date == day.dateString);
      setSelectedHoliday(holiday || null);

      const markedDates = {...allDates};

      combinedData.forEach(record =>{
        const date = record.date;

        // if (record.wfh_status == "1"){
        //   markedDates[date] = {
        //     customStyles:{
        //       container: { backgroundColor: 'purple', borderRadius: 5 },
        //       text: { color: 'white', fontWeight: 'bold' },
        //     }
        //   }
        // }
      })
      
  
    } catch (error) {
      console.error('Error making request:', error);
      setSelectedDayData(null);
    }
  };
  
  const allDates = {};
  const today = new Date();
  const StartDate = new Date('2025-02-07');
  const StartDate2 = new Date('2025-01-01');
  const endDate = new Date('2035-12-31');
  const formattedToday = today?.toISOString()?.split('T')[0];

  const existingDates = new Set([
    ...holidays.map(h => h.date),
    ...(Array.isArray(attendanceData) ? attendanceData.map(a => a.date) : []),
  ]);

  for (let d = new Date(StartDate); d <= today; d.setDate(d.getDate() + 1)) {
    const formattedDate = d?.toISOString()?.split('T')[0];

    if (!existingDates.has(formattedDate) && d.getDay() !==0){
      allDates[formattedDate] ={
          customStyles: {
            container: {backgroundColor: 'red', borderRadius: 5},
            text: {color: 'white', fontWeight: 'bold'},
          },
        };
      }
    }
      // || (selectedDayData?.attendance_status=='Absent' && selectedDayData?.half_day)
    // ) 

  for (let d = new Date(StartDate2); d <= endDate; d.setDate(d.getDate() + 1)) {
    const formattedDate = d.toISOString().split('T')[0];
  if (d.getDay() == 0) {
    allDates[formattedDate] = {
      customStyles: {
        container: { backgroundColor: 'grey', borderRadius: 5 },
        text: { color: 'white', fontWeight: 'bold' },
      },
      disabled: true, 
    };
  }
}

// console.log("Final allDates object:", allDates);
  


  // console.log('1', allDates);

  const markedDates = {...allDates};

  markedDates[formattedToday] = {
    customStyles: {
      container: {backgroundColor: 'blue', borderRadius: 100},
      text: {color: 'white', fontWeight: 'bold'},
    },
  };
  // console.log('attendanceData', attendanceData);
  if (Array.isArray(attendanceData)) {
    attendanceData.forEach(record => {
      const date = record.date;
  
      let backgroundColor = 'green'; // default to 'green' for Present
  
      // Check for 'half_day' and 'attendance_status'
      if (record.half_day === 'yes' || record.half_day === '') {
        backgroundColor = 'orange'; // Half day is orange
      }
  
      // If WFH status is 1, mark the date in purple
      if (record.wfh_status === '1') {
        backgroundColor = 'purple'; // WFH status 1 is purple
      }
  
      markedDates[date] = {
        customStyles: {
          container: {
            backgroundColor: backgroundColor,
            borderRadius: 5,
          },
          text: {color: 'white', fontWeight: 'bold'},
        },
      };
    });
  }
  

  holidays.forEach(holiday => {
    //  console.log("2",holiday);
    markedDates[holiday.date] = {
      ...markedDates[holiday.date],
      marked: true,
      dotColor: 'green',
    };
  });

  if(showLottieAnimation){
    return(
      <View style={styles.lottieOverlay1}>
        <LottieView
          source={require('../assets/animations/CalendarIcon.json')}
          autoPlay
          loop={false}
          style={styles.lottie}/>
      </View>
    )
  }

  return (
    <ScrollView style={styles.attendanceDetails}>
    <View style={styles.container}>
      <View style={styles.legendContainer}>
  <View style={styles.legendItem}>
    <Text style={styles.legendText}>Present</Text>
    <View style={[styles.legendDot, { backgroundColor: 'green' }]} />
    <Text style={styles.legendText}>Half Day</Text>
    <View style={[styles.legendDot, { backgroundColor: 'orange' }]} />
  </View>

  <View style={styles.legendItem}>
    <Text style={styles.legendText}>Absent</Text>
    <View style={[styles.legendDot, { backgroundColor: 'red' }]} />
    <Text style={styles.legendText}> Today</Text>
    <View style={[styles.legendDot, { backgroundColor: 'blue' }]} />
  </View>
  
  <View style={styles.legendItem}>
    <Text style={styles.legendText}>Holiday</Text>
    <View style={[styles.legendDot, { backgroundColor: 'green', borderRadius: 10, width: 10, height: 10 }]} />
    <Text style={styles.legendText}>  Sunday</Text>
    <View style={[styles.legendDot, { backgroundColor: 'grey' }]} />
  </View>
  <View style={styles.legendItem}>
    <Text style={styles.legendText2}>Work From Home</Text>
    <View style={[styles.legendDot2, { backgroundColor: 'purple' }]} />
  </View>

  {/* <TouchableOpacity
  style={styles.holidayButton}
  onPress={() => navigation.navigate('HolidayList')}
>
  <Text style={styles.holidayText}>View Holidays</Text>
</TouchableOpacity> */}
</View> 

{/* <TouchableOpacity
  style={styles.holidayButton}
  onPress={() => navigation.navigate('HolidayList')}
>
  <Text style={styles.holidayText}>View Holidays📅</Text>
</TouchableOpacity> */}
<View style={styles.CalContainer}>
        <Calendar
          backgroundColor="#f7d2dd"
          markingType="custom"
          onDayPress={ClickState}
          markedDates={markedDates}
          theme={{backgroundColor:"blue",selectedDayBackgroundColor: 'black',selectedDayTextColor: 'blue',todayTextColor: 'green',dayTextColor: 'black',arrowColor: 'orange',monthTextColor: 'black',textDayFontWeight: 'bold',textMonthFontWeight: 'bold',textDayHeaderFontWeight: 'bold',textDayFontSize: 16,textMonthFontSize: 18,textDayHeaderFontSize: 14,dayNames: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday',
            ],
            dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
            dayNamesStyle: {
              color: 'red',
              fontWeight: 'bold',
            },
            dayStyle: {
              borderWidth: 10,
              borderColor: 'black',
              backgroundColor: 'orange',
            },
            textDayStyle: {
              color: '#000',
            },
          }}
        />
      </View>
      {selectedDayData ? (
  <View style={styles.BackgroundC}>

    <View style={styles.circle}>
      <Text style={styles.circleText}>
       {selectedDayData.date.split('-')[2]}
      </Text>
    </View>
    
    <Text style={styles.attendanceText7}>Punch In</Text>

    <Text style={styles.attendanceText8}>Punch Out</Text>
   
    <Text style={styles.attendanceText1}>
      {selectedDayData.punch_in_time}
    </Text>
    <Text style={styles.attendanceText6}>
     {selectedDayData.punch_out_time}
    </Text>

    <View style={styles.attendanceRow}>
    <Text style={styles.attendanceText3}>{selectedDayData.punch_in_location}</Text>
    <Text style={styles.attendanceText9}>{selectedDayData.punch_out_location}</Text>
    </View>
    
    <Text style={styles.attendanceText2}>
      Half Day: {selectedDayData.half_day}
    </Text>

    <Text style={styles.attendanceText2}>
      Login Remark: {selectedDayData.login_remark}
    </Text>
    <Text style={styles.attendanceText2}>
      Total Hours: {selectedDayData.hrs_diff}
    </Text>
    <Text style={styles.attendanceText2}>
      Attendance Status: {selectedDayData.attendance_status}
    </Text>
    <Text style={styles.attendanceText2}>
      Work From Home Status: {selectedDayData.wfh_status}
    </Text>
  </View>
) 
: (
  <View style={styles.BackgroundC}>
    <Text style={styles.noDataText}>You Were Absent on This Day </Text>
  </View>
)
}

    {selectedHoliday ? (
      <View style={styles.BackgroundCC}>
        <Text style={styles.attendancetext1}>{selectedHoliday.title}
        </Text>
        <Text style={styles.attendancetext2}>
          Description:  <Text style={{color:'grey'}}>{selectedHoliday.description}</Text>
        </Text>
        <Text style={styles.attendancetext3}>
          Holiday Type: <Text style={{color:'grey'}}>{selectedHoliday.type}</Text>
        </Text>
      </View>
    ) : (
      <View style={styles.BackgroundC}>
        <Text style={styles.noDataText}>     No holiday on this date</Text>
      </View>
    )}
  </View>
  </ScrollView>
);
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 100,
  },
  attendanceDetails: {
    backgroundColor:'#f7d2dd',
    // padding: 10,
    borderRadius: 8,
  },
  attendanceText: {
    fontSize: 16,
    // marginVertical: 5,
    color: 'black',
    fontWeight: 'bold',
    width: width * 0.8,
    marginLeft:5
  },
  attendanceText4: {
    fontSize: 20,
    // marginVertical: 5,
    color: 'black',
    fontWeight: 'bold',
    width: width * 0.8,
    textAlign:'center'
  },
  attendanceText2: {
    fontSize: 20,
    color: 'black',
    fontWeight: 'bold',
    width: width * 0.8,
    textAlign: 'center',
    marginVertical: 10,
    
  },
  attendanceText3: {
    fontSize: 20,
    color: 'black',
    fontWeight: 'bold',
    width: width * 0.39, 
    textAlign: 'left',
    flexShrink: 1,  
    left:5,
    maxWidth: width * 0.39,
  },
  attendanceText9: {
    fontSize: 20,
    color: 'black',
    fontWeight: 'bold',
    width: width * 0.39,  
    textAlign: 'right',
    flexShrink: 1,  
    left:20,
    maxWidth: width * 0.39,
  },
  attendanceRow: {
    flexDirection: 'row',   
    justifyContent: 'flex-start',  
    alignItems: 'center',  
    width: width * 0.8,  
  },
  
  attendanceText1: {
    fontSize: 22,
    color: 'black',
    fontWeight: 'bold',
    width: width * 0.8,
    marginLeft: 5,
    marginTop: 10,
    marginBottom: 2,
  },
  attendanceText7: {
    fontSize: 22,
    color: 'black',
    fontWeight: 'bold',
    width: width * 0.8,
    top: 10,
    left: 5,
  },
  attendanceText6: {
    fontSize: 22,
    color: 'black',
    fontWeight: 'bold',
    width: width * 0.8,
    textAlign: 'right',
    marginTop: 10,
    marginBottom: 2,
    top: -45 ,
    left:13
  },
  attendanceText8: {
    fontSize: 22,
    color: 'black',
    fontWeight: 'bold',
    width: width * 0.8,
    textAlign: 'right',
    top: -20,
    left:15
  },
  noDataText: {
    fontSize: 20,
    marginTop: 10,
    color: 'gray',
    fontWeight: 'bold',
    marginLeft:30 
  },
  CalContainer: {
    width: width * 0.9,
    padding:10
  },
  BackgroundC: {
    marginTop: 20,
    borderCurve:'circular',
    borderRadius:15,
    borderColor:'black',
    backgroundColor: 'white',
    width: width * 0.85 ,
  },
  BackgroundCC: {
    marginTop: 20,
    borderRadius: 15,
    borderColor: 'black',
    backgroundColor: 'white',
    width: width * 0.85,
    padding: 20,
    alignItems: 'center', // Center all child elements horizontally
  },
  circle: {
    position: 'absolute',  // Position the circle absolutely inside the parent
    left: '50%',           // Place the left edge of the circle at 50% of the container's width
    transform: [{ translateX: -25 }],// Move it back by 50% of the circle's width, effectively centering it
    borderRadius: 40,
    backgroundColor: 'blue',
    justifyContent: 'center',
    alignItems: 'center',
    width: 40,
    height: 40,
    marginTop: 8, // Optional, for adjusting vertical spacing
},

  circleText: {
    fontSize: 28,
    color: 'white',
  },
  legendContainer: {
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    marginBottom: 10,
    padding: 10,
    borderRadius: 10,
    marginTop:-70,
    backgroundColor:'white'
  },
  
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  legendDot: {
    width: 17,
    height: 17,
    borderRadius: 5,
    marginTop:11,
    alignItems:'center',
    left:40,
    marginRight:60
  },
  legendDot2: {
    width: 17,
    height: 17,
    borderRadius: 5,
    marginTop:11,
    alignItems:'center',
    left:70,
    marginRight:60
  },
  
  legendText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'black',
    marginTop:10,
    left:30
  },
  legendText2: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'black',
    marginTop:10,
    left:65
  },

  attendancetext1: {
    fontSize: 22,
    color: 'black',
    fontWeight: 'bold',
    width: width * 0.8,
    // marginLeft: 5,
    marginTop: 5,
    textAlign: 'center',
    top:-10

  },
  attendancetext2: {
    fontSize: 20,
    color: 'black',
    fontWeight: 'bold',
    width: width * 0.8,
    marginLeft: 5,
    textAlign: 'center',
    marginTop: 5,
  },
  attendancetext3: {
    fontSize: 20,
    color: 'black',
    fontWeight: 'bold',
    width: width * 0.8,
    marginLeft: 5,
    textAlign: 'center',
    marginTop: 10,
  },
  lottieOverlay1: {
    flex: 1,
    backgroundColor: '#f7d2dd', // light baby blue
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  lottie: {
    width: 300,
    height: 300,
    alignItems: 'center',
    },
  holidayButton: {
    // backgroundColor: '#f7d2dd',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    left:10,
    
  },
  holidayText: {
    fontSize: 20,
    color: 'white',
    fontWeight: 'bold',
    color:'#841584'
  },
});

export default MyCalendar;
