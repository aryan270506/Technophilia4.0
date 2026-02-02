import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDpZkXW811zfia-y9roxU2xxbLKBgb3BX0",
  authDomain: "technophilia-c627f.firebaseapp.com",
  databaseURL: "https://technophilia-c627f-default-rtdb.firebaseio.com",
  projectId: "technophilia-c627f",
  storageBucket: "technophilia-c627f.appspot.com",
  messagingSenderId: "647198832294",
  appId: "1:647198832294:web:f31872736f900ff5382667",
};

// ✅ Initialize app
const app = initializeApp(firebaseConfig);

// ✅ CREATE & EXPORT DATABASE (THIS WAS MISSING)
export const db = getDatabase(app);
