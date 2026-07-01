// src/components/SplashScreen.js

// import React, { useEffect } from 'react';
// import { View, StyleSheet } from 'react-native';
// import LottieView from 'lottie-react-native';

// const SplashScreen = ({ onFinish }) => {
//   useEffect(() => {
//     const timer = setTimeout(() => {
//       onFinish(); // Call the callback to continue app flow
//     }, 10000); // duration in ms

//     return () => clearTimeout(timer);
//   }, []);

//   return (
//     <View style={styles.container}>
//       <LottieView
//         source={require('../assets/animations/SAR.gif')}
//         autoPlay
//         loop={false}
//         style={styles.animation}
//       />
//     </View>
//   );
// };

// export default SplashScreen;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff', // or dark theme, your call
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   animation: {
//     width: 200,
//     height: 200,
//   },
// });


// import React, {useEffect, useState} from 'react';
// import {View, StyleSheet} from 'react-native';
// import Video from 'react-native-video';

// const SplashScreen = ({onFinish}) => {
//   return (
//     <View style={styles.container}>
//       <Video
//         source={require('../assets/animations/SAR.mp4')}
//         resizeMode="cover"
//         style={styles.video}
//         onEnd={onFinish}
//         muted={true}
//         repeat={false}
//         fullscreen={true}
//       />
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#000', // optional
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   video: {
//     width: '100%',
//     height: '100%',
//   },
// });

// export default SplashScreen;


import React, { useEffect } from 'react';
import { View, StyleSheet, Image } from 'react-native';

const SplashScreen = ({ onFinish }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish(); // Call the callback to continue app flow
    }, 8000); // Match GIF duration

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/animations/SAR1.gif')}
        style={styles.gif}
        resizeMode="cover"
      />
    </View>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000', // match gif background
    justifyContent: 'center',
    alignItems: 'center',
  },
  gif: {
    width: '50%',
    height: '50%',
  },
});
