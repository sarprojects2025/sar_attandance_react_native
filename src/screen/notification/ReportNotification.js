import {
  StyleSheet,
  Text,
  Image,
  View,
  ScrollView,
  TouchableOpacity,
  Keyboard,
  BackHandler,
  TextInput,
  Button,
  ToastAndroid,
  Modal,
} from 'react-native';
import React, {useEffect, useState,useCallback} from 'react';
import Icon1 from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/AntDesign';
import moment from 'moment';
import DateTimePicker from '@react-native-community/datetimepicker';
import Spinner from 'react-native-loading-spinner-overlay';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useFocusEffect} from '@react-navigation/native';
import LottieView from 'lottie-react-native';


export default function ReportNotification({navigation}) {
  const [loading, setLoading] = useState(true);
  const [details, setDetails] = useState([]);
  const [date, setDate] = useState(new Date());
  const [date1, setDate1] = useState('');
  const [show, setShow] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [inputText, setInputText] = useState('');
  const [report_id, setReport_Id] = useState('');
  const [err, setErr] = useState(false);
    const [showLottieAnimation, setShowLottieAnimation] = useState(true);
  
     useFocusEffect(
        useCallback(() => {
          setShowLottieAnimation(true);
          const timer = setTimeout(() => {
            setShowLottieAnimation(false);
          }, 1700);
          
          return () => clearTimeout(timer);
        }, [])
      );
    

  useEffect(() => {
    setShow(false);
    setErr(false);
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
    // const user_id = await AsyncStorage.getItem('userId');
    // console.log('user_id', user_id);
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
      // console.log('result_report_notification', result);
      if (result?.Code == 200) {
        var _data = result?.data;
        // console.log('_data', _data);
        setDetails(_data);
      } else {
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

  const handleSubmit = async () => {
    console.log('Input Text:', inputText);
    console.log('report_id :', report_id);

    if (inputText !== '') {
      setModalVisible(false); // Hide the modal after submission

      const user_id = await AsyncStorage.getItem('userId');
      console.log('user_id', user_id);

      const formdata = new FormData();
      formdata.append('userid', user_id);
      formdata.append('report_id', report_id);
      formdata.append('reply_message', inputText);

      const requestOptions = {
        method: 'POST',
        body: formdata,
        redirect: 'follow',
      };

      try {
        const response = await fetch(
          'https://qr.zimaxxtech.com/SAR_payroll/api/report_notification_reply.php',
          requestOptions,
        );
        const result = await response.json();
        console.log('result_notification_reply', result);
        if (result?.Code == 200) {
          ToastAndroid.show(result?.message, ToastAndroid.SHORT);
          getDetails();
        } else {
          ToastAndroid.show(result?.message, ToastAndroid.SHORT);
        }

        setLoading(false);
      } catch (error) {
        console.error('Error Sending Notifications', error);
        setLoading(false);
      }
    } else {
      setErr(true);
    }
  };

  const onReply = async id => {
    setReport_Id(id);
    setModalVisible(true);
  };

  const onClose = async () => {
    setErr(false);
    setModalVisible(false);
  };

  const checkReply = async (reply_message, replied_by, key, status) => {
    console.log('reply_message, replied_by, key, status', reply_message, replied_by, key, status);
    let all_Data = [...details];
    if (key >= 0 && key < all_Data.length) {
        all_Data[key].r_show = status; 
    } else {
        console.log('Invalid key');
    }

    console.log('Updated all_Data:', all_Data);
    setDetails(all_Data);
};

if (showLottieAnimation) {
    return (
      <View style={styles.lottieOverlay1}>
        <LottieView
          source={require('../../assets/animations/Report.json')}
          autoPlay
          loop={false}
          style={styles.lottie}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView>
        <Spinner
          visible={loading}
          textContent={'Loading...'}
          textStyle={styles.spinnerTextStyle}
        />

        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalText}>Enter something:</Text>
              <View style={{width: '90%'}}>
                <TextInput
                  style={[styles.input, {borderColor: err ? 'red' : 'gray'}]}
                  value={inputText}
                  multiline
                  numberOfLines={5}
                  onChangeText={setInputText}
                  placeholder="Type here"
                />
                {err && (
                  <Text
                    style={{
                      color: 'red',
                      textAlign: 'left',
                      marginHorizontal: '2%',
                      marginBottom: 10,
                    }}>
                    Enter something to reply !
                  </Text>
                )}
              </View>

              <View style={styles.row}>
                <View style={styles.btn_close}>
                  <Button
                    title="Close"
                    onPress={() => onClose()}
                    color="#748cab"
                  />
                </View>
                <View style={styles.btn_submit}>
                  <Button
                    color="#c8553d"
                    title="Submit"
                    onPress={handleSubmit}
                  />
                </View>
              </View>
            </View>
          </View>
        </Modal>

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
                <View
                  key={key}
                  style={data?.is_reply == 1 ? styles.viw_r : styles.viw}>
                  <View>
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
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                      }}>
                      <Text style={styles.txt1}>{data?.application_name}</Text>
                      {data?.is_reply == 1 && (
                        <Image
                          source={require('../../assets/checkmark.png')}
                          alt="logo"
                          style={{
                            width: 30,
                            height: 30,
                            resizeMode: 'contain',
                            marginLeft: 20,
                            marginRight: 30,
                          }}
                        />
                      )}
                    </View>

                    <Text style={styles.txt2}>{data?.purpose}</Text>
                    {data?.is_reply == 0 ? (
                      <TouchableOpacity
                        onPress={() => onReply(data?.id)}
                        style={{width: '30%'}}>
                        <Text style={styles.reply_txt}>Reply</Text>
                      </TouchableOpacity>
                    ) : (
                      <>
                        <TouchableOpacity
                          onPress={() =>{
                            data?.r_show == 'false' ? 
                            checkReply(data?.reply_message, data?.replied_by, key, 'true' )
                            :  checkReply(data?.reply_message, data?.replied_by, key, 'false')
                           } }
                          style={{width: '30%'}}>
                          <Text style={styles.replied_txt}>
                            Replied{' '}
                            <Text
                              style={[
                                styles.replied_txt,
                                {fontWeight: '900', fontSize: 18},
                              ]}>
                              {data?.r_show == 'true' ? '↓' : '↑'}{' '}
                            </Text>{' '}
                          </Text>
                        </TouchableOpacity>
                        {data?.r_show == 'true' && (
                          <View style={{marginBottom:5}}>
                            <Text style={{color: '#0c0c0c', fontSize: 15}}>
                              Replied by: {data?.replied_by}
                            </Text>
                            {/* <Text style={{color: '#0c0c0c', fontSize: 14}}>
                            replied_message: {data?.reply_message}
                            </Text> */}
                          </View>
                        )}
                      </>
                    )}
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
    borderWidth: 1.5,
    borderColor: '#8abddb',
  },
  viw_r: {
    flexDirection: 'row',
    paddingVertical: 10,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingRight: '4%',
    backgroundColor: '#f6f7f5',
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
    borderWidth: 1.5,
    borderColor: '#38b000',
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
  reply_txt: {
    color: '#55a630',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 5,
    paddingEnd: '4%',
  },
  replied_txt: {
    color: '#ff6200',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 5,
    paddingEnd: '4%',
  },
  spinnerTextStyle: {
    color: '#841584',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)', // semi-transparent background
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '90%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalText: {
    fontSize: 18,
    marginBottom: 10,
    color: '#3da35d',
    marginTop: '10%',
  },
  input: {
    height: 80,
    borderColor: 'gray',
    borderWidth: 1,
    width: '100%',
    paddingLeft: 8,
    color: '#000',
    fontSize: 18,
  },
  row: {
    flexDirection: 'row',
    marginTop: '10%',
    marginBottom: '5%',
  },
  btn_close: {
    marginHorizontal: '5%',
  },
  btn_submit: {
    marginHorizontal: '5%',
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
