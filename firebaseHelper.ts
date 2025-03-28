import firebase from '@react-native-firebase/app';
import '@react-native-firebase/auth';
import '@react-native-firebase/firestore';

try {
  const app = firebase.app(); // This should not throw an error
  console.log("✅ Firebase already initialized:", app.name);
} catch (error) {
  console.log("🚨 Firebase is NOT initialized, Error:", error);
}

console.log("🔥 Firebase Apps List:", firebase.apps);

export default firebase;
