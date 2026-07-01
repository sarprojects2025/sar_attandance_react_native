import React, { useState, useEffect } from 'react';
import { View, Text, Button, PermissionsAndroid, Platform } from 'react-native';
import Voice from '@react-native-voice/voice';

const SpeechToText = () => {
  const [isListening, setIsListening] = useState(false);
  const [speechText, setSpeechText] = useState('');

  useEffect(() => {
    // Initialize voice recognition
    Voice.onSpeechStart = onSpeechStart;
    Voice.onSpeechEnd = onSpeechEnd;
    Voice.onSpeechResults = onSpeechResults;
    Voice.onSpeechError = onSpeechError;

    return () => {
      // Cleanup listeners
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  const onSpeechStart = () => {
    console.log('Speech recognition started');
  };

  const onSpeechEnd = () => {
    console.log('Speech recognition ended');
  };

  const onSpeechResults = (e) => {
    const result = e.value[0];
    setSpeechText(result);
    console.log('Speech results:', result);
  };

  const onSpeechError = (e) => {
    console.error('Speech recognition error:', e);
  };

  const startListening = async () => {
    if (Platform.OS == 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: 'Microphone Permission',
          message: 'We need access to your microphone for speech-to-text.',
          buttonPositive: 'OK',
        }
      );

      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        console.log('Microphone permission denied');
        return;
      }
    }

    setIsListening(true);
    try {
      await Voice.start('en-US'); // Start listening with English as the language
    } catch (error) {
      console.error('Error starting Voice:', error);
    }
  };

  const stopListening = async () => {
    setIsListening(false);
    try {
      await Voice.stop(); // Stop the speech recognition
    } catch (error) {
      console.error('Error stopping Voice:', error);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 24, marginBottom: 20, color:'red' }}>Speech to Text</Text>

      <Button
        title={isListening ? 'Stop Listening' : 'Start Listening'}
        onPress={isListening ? stopListening : startListening}
      />

      <Text style={{ marginTop: 20, fontSize: 18, color:'#000' }}>
        {speechText ? `You said: ${speechText}` : 'Waiting for speech...'}
      </Text>
    </View>
  );
};

export default SpeechToText;
