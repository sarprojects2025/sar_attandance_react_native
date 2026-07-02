import React,{useState,useCallback} from "react";
import { SafeAreaView,StyleSheet,TextInput,Text,TouchableOpacity,View,Alert, ScrollView, ImageBackground } from "react-native";
import Spinner from 'react-native-loading-spinner-overlay';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import Animated, { useSharedValue,useAnimatedStyle,Easing, withTiming } from 'react-native-reanimated';
import ConfettiCannon from 'react-native-confetti-cannon';
import LottieView from "lottie-react-native";
import { useFocusEffect } from "@react-navigation/native";
import { BASE_URL } from "../config";


const SignUp = ({navigation}) =>{
    const [name,setName] = useState('');
    const [number,setNumber] = useState('');
    const [email,setEmail] = useState('');
    const [password,setPassword] = useState('');
    const [confirmPassword,setConfirmPassword] = useState('');
    const [role,setRole] =useState(null);
    const [loading,setloading] = useState(false);
    const [isRoleSelectorVisible,setIsRoleSelectorVisible]=useState(false);


    const scale = useSharedValue(1);
    const buttonX =useSharedValue(0);
    const x = useSharedValue(0);
    const y = useSharedValue(0);
    const [showConfetti,setShowConfetti]=useState(false);

    const animatedStyle = useAnimatedStyle(() =>{
        return{
            transform:[{scale:scale.value},
                       {translateX:buttonX.value},
                       { translateY: y.value },
            ],
        }
    })

    // const jump = () =>{
    //     const randomX = Math.random() *200-100;
    //     const randomY = Math.random() *100-50;
    //     x.value = withTiming(randomX,{duration:200});
    //     y.value = withTiming(randomY,{duration:200});
    // }

    // const jump = () => {
    //     const randomX = Math.random() * 10 - 10;
    //     const randomY = Math.random() * 100 - 50;
    //     buttonX.value = withTiming(randomX, { duration: 200 });
    //     y.value = withTiming(randomY, { duration: 200 });
    //   };
      

  // Handle press in (scale down) and press out (scale up)
//   const handlePressIn = () => {
//     const isValid = name && validateNumber(number) && validateEmail(email) && password && confirmPassword && password === confirmPassword && role;

//     if(!isValid){
//         const randomOffset =Math.random() >0.5 ?100 : -100
//         buttonX.value = withTiming(randomOffset,{duration:200});
//     }else{
//         buttonX.value = withTiming(0,{duration:200});
//     }
//     scale.value = withTiming(0.9,{duration:150,easing:Easing.ease});
//     // setScale(0.9); // Button scales down when pressed
//   };

const handlePressIn = () => {
    const isValid = name && validateNumber(number) && validateEmail(email) && password && confirmPassword && password === confirmPassword && role;
  
    if (!isValid) {
        const randomOffset = Math.random() > 0.5 ? 100 : -100;
        buttonX.value = withTiming(randomOffset, { duration: 200 });
      } else {
        buttonX.value = withTiming(0, { duration: 200 }); // Keep button in place
      }
    
      scale.value = withTiming(0.95, { duration: 100, easing: Easing.ease });
    };
  

  const handlePressOut = () => {
    scale.value = withTiming(0.9,{duration:150,easing:Easing.ease});
    // setScale(1); // Button scales back to normal when released
  };
      
    const roles =[
        {id:1,name:'Admin'},
        {id:2,name:'Software Developer'},
        {id:3,name:'Software Trainee'},
        {id:4,name:'Project Lead'},
        {id:5,name:'Technical Support'},
        {id:6,name:'Human Resources'},
    ]

    //Function to validate phone number 
    const validateNumber=(inputNumber) =>{
        const numberRegex =/^\d{10}$/;
        return numberRegex.test(inputNumber);
    };

    const validateEmail=(inputEmail) =>{
        const emailRegex =/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(inputEmail);
    };

    //Handle sign-up function
    const handleSignUp = () =>{
        //Validate inputs
        if(!name || !validateNumber(number)|| !validateEmail(email) ||!password|| !confirmPassword){
            Alert.alert('Error','Please fill in all fields correctly.');
            return;
        }
        if(password !==confirmPassword){
            Alert.alert('Error','Passwords do not match.');
            return;
        }
        if (!role) {
            Alert.alert('Error', 'Please select a role.');
            return;
          }
        setloading(true);

        //Create formData for the API request 
        const formData =new FormData();
        formData.append('user_name',name);
        formData.append('mobile_no',number);
        formData.append('email_id',email);
        formData.append('password',password);
        formData.append("user_role",role.id);

        const requestOptions ={
            method:'POST',
            body:formData,
            redirect:'follow',
        };

        //Make the API call 
        fetch(`${BASE_URL}/add_user.php`,requestOptions)
        .then((response) => {
            console.log('Response Status:', response.status); // Log the status code
            return response.text(); // Using text() to log the raw body
        })
        .then(async (result) =>{
            console.log('RAW Result:---',result);
            setloading(false);

            try{
                const parsedResult =JSON.parse(result);
                console.log('Parsed Result:---',parsedResult);

                if(parsedResult.Code ==200){
                    setShowConfetti(true);
                    Alert.alert('Sign Up Success',parsedResult.msg);
                    await AsyncStorage.setItem('mobile_no',number);
                    setTimeout(() => {
                        navigation.navigate('Login');
                    }, 5000);
                }else if(parsedResult.Code==400){
                    Alert.alert('Error',parsedResult.msg);
                }else if(parsedResult.Code==250){
                    Alert.alert('Error',parsedResult.msg)
                }else if(parsedResult.Code==450){
                    Alert.alert('Error',parsedResult.msg)
                }
                else{
                    Alert.alert('Error','An unexpected error occoured.please try again.');
                }
            }catch(error){
                console.error('JSON parsing Error: ',error);
                Alert.alert('Error','Failed to parse server response.');
            }
        })
        .catch((error) =>{
            console.error('Fetch Error: ',error);
            Alert.alert('Error','Sign up failed.Please try again.');
            setloading(false);
        });
    };

    return (
        <SafeAreaView style={styles.safeArea}>
                   <ImageBackground
                  source={require('../assets/SARBG.jpeg')} // your image path
                  style={styles.container}
                  resizeMode="cover"
                >
            <ScrollView contentContainerStyle={styles.scrollViewContainer}>
                <View style={styles.innerContainer}>
                    <Text style={styles.title}>Sign Up</Text>

                    <Animated.View
            style={animatedStyle}>
            <TouchableOpacity
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              style={styles.button}
            >
              {/* <Text style={styles.buttonText}>Sign Up</Text> */}
            </TouchableOpacity>
          </Animated.View>
  

                    <TextInput
                        style={styles.input}
                        placeholder="Full Name"
                        placeholderTextColor='grey'
                        value={name}
                        onChangeText={setName}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Contact Number"
                        placeholderTextColor='grey'
                        value={number}
                        onChangeText={setNumber}
                        keyboardType="numeric"
                        maxLength={10}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Email ID"
                        placeholderTextColor='grey'
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Password"
                        placeholderTextColor='grey'
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Confirm Password"
                        placeholderTextColor='grey'
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry
                    />

     {/* Role Dropdown */}
     <View style={styles.pickerContainer}>
                        {/* <Text style={styles.pickerLabel}>Select Role</Text> */}
                        <Picker
                            selectedValue={role}
                            onValueChange={(itemValue) => setRole(itemValue)}
                            style={styles.picker}
                        >
                            <Picker.Item label="Select a role" value={null} />
                            {roles.map((item) => (
                                <Picker.Item key={item.id} label={item.name} value={item} />
                            ))}
                        </Picker>
                    </View>

                    {/* Show selected role */}
                    {role && <Text style={styles.selectedRole}>Selected Role: {role.name}</Text>}

                <Animated.View style={[styles.animatedSignupWrapper,animatedStyle]}>
                    <TouchableOpacity 
                                    onPressIn={handlePressIn}
                                    onPressOut={handlePressOut}
                                    onPress={handleSignUp}
                                    style={styles.signupButtonInner}>
                        <Text style={styles.buttonText}>Sign Up</Text>
                    </TouchableOpacity>
                </Animated.View>

                    <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                        <Text style={styles.link}>Already have an account? Log In</Text>
                    </TouchableOpacity>
                </View>
                <Spinner visible={loading} textContent={'Loading...'} textStyle={styles.spinnerTextStyle} />
            </ScrollView>

             {/* Confetti Cannon */}
             {/* {showConfetti && (
          <ConfettiCannon
            count={200}
            origin={{x: 0, y: 0}}
            fadeOut={true}
            autoStart={true}
            explosionSpeed={350}
            fallSpeed={3000}
            onAnimationEnd={() => setShowConfetti(false)}
          />
        )} */}
         </ImageBackground>
        </SafeAreaView>
    );
};
const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f7d2dd',
    },
    scrollViewContainer: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    innerContainer: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        elevation: 5,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
        color: 'grey'
    },
    input: {
        height: 40,
        borderColor: '#841584',
        borderWidth: 1,
        borderRadius: 5,
        paddingHorizontal: 10,
        marginBottom: 15,
        color: 'black'
    },
    roleLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
        color: 'grey',
        left:110,
    },
    roleSelector: {
        maxHeight: 100,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        marginBottom: 15,
    },
    roleOption: {
        padding: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
    },
    roleText: {
        fontSize: 14,
        color: 'black',
    },
    selectedRole: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#841584',
        marginBottom: 15,
        textAlign: 'center',
    },
    signupButton: {
        backgroundColor: '#841584',
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 20,
    },
    buttonText: {
        textAlign: 'center',
        color: '#ffffff',
        fontWeight: 'bold',
    },
    link: {
        color: '#841584',
        textAlign: 'center',
        marginTop: 10,
    },
    spinnerTextStyle: {
        color: '#841584',
        zIndex: 1001
    },
    roleContainer: {
        marginBottom: 15,
    },
    pickerContainer: { width: '100%', borderWidth: 1, borderRadius: 5, marginBottom: 10 },
    pickerLabel: { padding: 10, fontWeight: 'bold', color: 'black' },
    picker: { width: '100%', color: 'black' 
    },
    animatedSignupWrapper: {
        alignSelf: 'center',
        marginTop: 20,
    },
    signupButtonInner: {
        backgroundColor: '#841584',
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
      },
      safeArea: {
        flex: 1,
      },
});


export default SignUp;
