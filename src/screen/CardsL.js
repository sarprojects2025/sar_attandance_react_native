// import * as React from 'react';
// import { Avatar, Button, Card, Text } from 'react-native-paper';

// const LeftContent = props => <Avatar.Icon {...props} icon="folder" />

// const MyComponent = () => (
//   <Card>
//     <Card.Title title="Card Title" subtitle="Card Subtitle" left={LeftContent} />
//     <Card.Content>
//       <Text variant="titleLarge">Card title</Text>
//       <Text variant="bodyMedium">Card content</Text>
//     </Card.Content>
//     <Card.Cover source={{ uri: 'https://picsum.photos/700' }} />
//     <Card.Actions>
//       <Button>Cancel</Button>
//       <Button>Ok</Button>
//     </Card.Actions>
//   </Card>
// );

// export default MyComponent;



import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";

const TestApiScreen = () => {
  useEffect(() => {
    const testApi = async () => {
      const myHeaders = new Headers();
      myHeaders.append("Cookie", "ci_session=8dlkcupvj5gfpf51ipuhm82ueo98sgqh");

      const formdata = new FormData();
      formdata.append("sos_user_id", "5251");
      formdata.append("notes", "SOS");
      formdata.append("user_lat", "22.5434535");
      formdata.append("user_long", "81.5434534");

      const requestOptions = {
        method: "POST",
        headers: myHeaders,
        body: formdata,
        redirect: "follow",
      };

      try {
        const response = await fetch(
          "https://sarsspl.com/dial4567/backend/index.php/api/setVoiceSOSByUser",
          requestOptions
        );
        const result = await response.text();
        console.log("API Response:", result);
      } catch (error) {
        console.error("API Error:", error);
      }
    };

    testApi();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.blackText}>Testing API setvoicesosbyuser...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  blackText: {
    color: 'black',
    fontSize: 16,
  },
});

export default TestApiScreen;
