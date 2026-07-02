import React, { useState,useCallback, useEffect } from "react";
import { Text,View,StyleSheet,SafeAreaView,Alert,Image,ScrollView, Touchable, TouchableOpacity} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { TextInput } from "react-native-gesture-handler";
import { launchImageLibrary } from 'react-native-image-picker';
import FastImage from "react-native-fast-image";
import { BASE_URL } from "../config";

const ProfilePage = ({navigation}) =>{

    const [userId, setUserId] = useState(null);
    const [userData, setUserData] = useState(null);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [profileImage, setProfileImage] = useState(null);

useFocusEffect(
    useCallback(() =>{
        ViewProfileDetails();
        const getUserId = async() =>{
            try{
                const storedUserId = await AsyncStorage.getItem('userId');
                if(storedUserId){
                    setUserId(storedUserId);
                    console.log("Fetched UserId",storedUserId)
                    ViewProfileDetails(storedUserId);
                }
            }catch (error){
                console.log("Error Fetching USerId",error);
            }
        };
        getUserId();
    },[])
);

useEffect(() => {
    if (userId) {
    ViewProfileDetails();
    }
  }, [userId]);

  useEffect(() => {
    if (userData) {
        setName(userData.name || '');
        setEmail(userData.email || '');
        setPassword(userData.password || '');
    }
}, [userData]);


const EditPage = async()=>{
    navigation.navigate('ProfilePage');
}

  const ViewProfileDetails = async () =>{
    const formdata = new FormData();

    formdata.append('userid',userId);

    const requestOptions ={
        method:'POST',
        body:formdata,
        redirect:'follow',
    };

    try{    
    const response = await fetch(  
        `${BASE_URL}/user_profile.php`,
        requestOptions,
    );
    const result = await response.json();
        if(result.Code==200){
            console.log("if 200 of View Profile ",result.msg)
            console.log("RESULTTT of VIEW",result)
            setUserData(result.data[0]);
        }else if(result.Code==250){
            console.log("If 250 of View Profile",result.msg);
            Alert.alert('Error', result.msg);
        }else if(result.Code==400){
            console.log("If 400 of View Profile ",result.msg);
            Alert.alert('Error', result.msg);
        }

        }catch(error){
            console.error(error);
            Alert.alert('Error', 'Failed to view. Try again.');
        }
}

    return(
        <SafeAreaView style={Styles.container}>
            <ScrollView style={Styles.ScrollContainer}>

            <View style={Styles.innerContainer}
            //  contentContainerStyle={Styles.scrollContent}
            >
                {userData ? (
                    <View style={Styles.profileRow}>
                        <FastImage
                        source={{uri: userData.profile_image}}
                        style={Styles.profileImage}
                        resizeMode={FastImage.resizeMode.cover}
                        />
                        <View style={Styles.detailsContainer}>
                            <Text style={Styles.name}>{userData.name}</Text>  
                            <Text style={Styles.name}>{userData.contact_no}</Text> 
                            <Text style={Styles.name}>{userData.email}</Text>
                            <Text style={Styles.name}>{userData.role}</Text> 
                            </View>
                    </View>
                ):(
                    <Text style={Styles.loadingText}>Loading profile...</Text>
                )}
            </View>
                <View style={Styles.editSection}>
                    <TouchableOpacity style={Styles.uploadButton} onPress={EditPage}>
                    <Text style={Styles.editTitle}>Edit Profile</Text>
                    </TouchableOpacity>
                    </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const Styles =StyleSheet.create({
    container:{
        flex:1,
        padding: 20,
        backgroundColor: '#f7d2dd',
        },
    innerContainer:{
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        elevation: 5,
    },
    ScrollContainer:{
        
    },
    scrollContent: {
        // justifyContent: 'flex-start',
        alignItems: 'center',
        paddingBottom: 20, 
      },
    text:{
        fontSize:24,
        fontWeight:'bold',
        color:'#000000',
    },
    loadingText: {
        fontSize: 18,
        color: '#888',
        textAlign: 'center',
        marginTop: 50,
      },
      profileRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
        marginLeft:3
      },
      profileImage: {
        width: 160,
        height: 160,
        borderRadius: 80,
        borderWidth: 2,
        borderColor: 'black', // Instagram style
      },
      detailsContainer: {
        marginLeft: 16,
        flex: 1,
      },
      name: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 6,
      },
      editSection: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        marginTop: 20,
        elevation: 5,
      },
      editTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#000',
      },
      inputLabel: {
        fontSize: 16,
        marginTop: 10,
        color: '#444',
        fontWeight:'bold'
      },
      input: {
        height: 40,
        borderColor: '#ccc',
        borderWidth: 1,
        borderRadius: 5,
        paddingHorizontal: 10,
        marginTop: 5,
        color:'black',
      },
      uploadButton: {
        backgroundColor: '#841584',
        padding: 10,
        borderRadius: 5,
        marginTop: 15,
        alignItems: 'center',
      },
      uploadText: {
        color: '#fff',
        fontWeight: 'bold',
      },
      saveButton: {
        backgroundColor: '#85e085',
        padding: 12,
        borderRadius: 5,
        marginTop: 20,
        alignItems: 'center',
      },
      saveButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
      },
});

export default ProfilePage;