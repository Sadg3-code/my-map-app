export default {
  expo: {
    name: "my-map-app",
    slug: "my-map-app",
    android: {
      package: "com.yourname.mymapapp",
    },
    plugins: [
      [
        "react-native-maps",
        {
          androidGoogleMapsApiKey: process.env.GOOGLE_MAPS_ANDROID_API_KEY,
        },
      ],
      ["expo-sqlite"],
    ],
  },
};
