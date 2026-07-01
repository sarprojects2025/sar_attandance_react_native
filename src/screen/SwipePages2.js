import React,{useState,useCallback} from 'react';
import { View, StyleSheet, Text } from 'react-native';
import PagerView from 'react-native-pager-view';
import EmergencyView from './EmergencyView'
import View_Leaves from './View_Leaves';
import {useFocusEffect} from '@react-navigation/native';
import LottieView from 'lottie-react-native';

const SwipePages = () => {
    const [currentPage, setCurrentPage] = useState(0);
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

             if (showLottieAnimation) {
                 return (
                   <View style={styles.lottieOverlay1}>
                     <LottieView
                       source={require('../assets/animations/View.json')}
                       autoPlay
                       loop={false}
                       style={styles.lottie}
                     />
                   </View>
                 );
               }
  
    return (
      <View style={{ flex: 1 }}>
        <PagerView
          style={styles.pagerView}
          initialPage={0}
          onPageSelected={(e) => setCurrentPage(e.nativeEvent.position)}
        >
          <View key="1">
            <View_Leaves />
          </View>
          <View key="2">
            <EmergencyView />
          </View>
        </PagerView>
  
        {/* Pagination Dots */}
        <View style={styles.pagination}>
          <View style={[styles.dot, currentPage == 0 && styles.activeDot]} />
          <View style={[styles.dot, currentPage == 1 && styles.activeDot]} />
        </View>
      </View>
    );
  };
  
  const styles = StyleSheet.create({
    pagerView: {
      flex: 1,
    },
    pagination: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 10,
      backgroundColor:'#f7d2dd',
    },
    dot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: 'gray',
      marginHorizontal: 5,
    },
    activeDot: {
      backgroundColor: 'blue', // Active dot color
      width: 12,
      height: 12,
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
  
  export default SwipePages;
  