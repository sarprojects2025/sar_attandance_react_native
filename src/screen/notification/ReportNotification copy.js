import {
  StyleSheet,
  Text,
  Image,
  View,
  ScrollView,
  TouchableOpacity,
  Keyboard,
  BackHandler,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import Icon1 from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/AntDesign';
import moment from 'moment';
import DateTimePicker from '@react-native-community/datetimepicker';
import Spinner from 'react-native-loading-spinner-overlay';

export default function ReportNotification({navigation}) {
  const [loading, setLoading] = useState(true);
  const [details, setDetails] = useState([]);
  const [date, setDate] = useState(new Date());
  const [date1, setDate1] = useState('');
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(false);
    getDetails();
    navigation.setOptions({title: `Report Notification`});
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => {
            Keyboard.dismiss(), showDatePicker();
          }}
          style={{marginEnd: '3%'}}>
          {/* <Icon name="calendar" size={25} color="#d80032" /> */}
          <Image
            source={require('../../assets/schedule.png')}
            alt="logo"
            style={{
              width: 40,
              height: 40,
              resizeMode: 'contain',
              margin: 6,
            }}
          />
        </TouchableOpacity>
      ),
    });
    // setLoading(false);
  }, []);

  const getDetails = async d => {
    setLoading(true);

    const formdata = new FormData();
    if (d) {
      formdata.append('date', d);
    } else {
      formdata.append('date', '');
    }

    const requestOptions = {
      method: 'POST',
      body: formdata,
      redirect: 'follow',
    };

    try {
      const response = await fetch(
        'https://qr.zimaxxtech.com/SAR_payroll/api/view_report_notification_list.php',
        requestOptions,
      );
      const result = await response.json();
      console.log('result_report_notification', result);
      if (result?.Code == 200) {
        var _data = result?.data;
        console.log('_data', _data);
        setDetails(_data);
      }
      else{
        setDetails([]);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error Sending Notifications', error);
      setLoading(false);
    }
  };

  const showDatePicker = () => {
    setShow(true);
  };

  const onChange = (event, selectedDate) => {
    setShow(false);
    const currentDate = selectedDate || date;
    setDate(currentDate);
    var d = moment(selectedDate).format('YYYY-MM-DD');
    console.log('currentDate', currentDate);
    console.log('currentDate.split', d);
    setDate1(d);
    getDetails(d);
  };

  return (
    <View style={styles.container}>
      <ScrollView>
        <Spinner
          visible={loading}
          textContent={'Loading...'}
          textStyle={styles.spinnerTextStyle}
        />

        {date1 !== '' && (
          <Text
            style={{
              color: '#208040',
              fontSize: 18,
              marginTop: '2%',
              textAlign: 'center',
              fontWeight: '800',
            }}>
            {date1}{' '}
            <Text
              style={{
                color: 'blue',
                fontSize: 16,
                marginTop: '2%',
                textAlign: 'center',
                fontWeight: '800',
              }}>
              ({details?.length > 0 && details?.length})
            </Text>
          </Text>
        )}

        <View style={{marginTop: '3%', marginBottom: '2%'}}>
          {details?.length > 0 ? (
            <>
              {details?.map((data, key) => (
                <View key={key} style={styles.viw}>
                  <View style={{}}>
                    <Image
                      source={require('../../assets/subscribe.png')}
                      alt="logo"
                      style={{
                        width: 45,
                        height: 45,
                        resizeMode: 'contain',
                        marginLeft: 10,
                        marginRight: 20,
                      }}
                    />
                  </View>

                  <View style={{flexDirection: 'column', width: '90%'}}>
                    <Text style={styles.txt1}>{data?.application_name}</Text>
                    <Text style={styles.txt2}>{data?.purpose}</Text>
                    <Text
                      style={{
                        fontSize: 14,
                        color: 'gray',
                        fontWeight: '600',
                        right: '8%',
                        textAlign: 'right',
                      }}>
                      {data?.created_at}
                    </Text>
                  </View>
                </View>
              ))}
            </>
          ) : (
            <View style={{paddingBottom: '5%'}}>
              <Text
                style={{
                  color: '#000',
                  fontWeight: '800',
                  textAlign: 'center',
                  fontSize: 20,
                  marginTop: '75%',
                }}>
                Notifications not found
              </Text>
            </View>
          )}
        </View>
        {show && (
          <DateTimePicker
            testID="dateTimePicker"
            value={date}
            mode="date"
            is24Hour={true}
            display="default"
            onChange={onChange}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(147, 171, 181,0.2)',
    marginVertical: 2,
    justifyContent: 'center',
  },
  viw: {
    flexDirection: 'row',
    paddingVertical: 10,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingRight: '4%',
    backgroundColor: '#fff',
    marginTop: '1.5%',
    borderRadius: 6,
    shadowColor: '#3f37c9',
    shadowOffset: {width: 0, height: 20},
    shadowOpacity: 0.34,
    shadowRadius: 6.27,
    elevation: 5,
    marginLeft: '2%',
    marginRight: '2%',
    width: '95%',
  },
  txt1: {
    color: '#1b263b',
    fontSize: 17,
    fontWeight: '800',
  },
  txtI: {
    color: '#0828a6',
    fontSize: 17,
    fontWeight: '600',
  },
  txt2: {
    color: '#7f5539',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 5,
    paddingEnd: '4%',
  },
  spinnerTextStyle: {
    color: '#841584',
  },
});
