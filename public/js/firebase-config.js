import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDv8HE3Ixj52hgdeW8A8bmr0SkkNCsfdkA",
    authDomain: "fir-realtimeweb-8ce12.firebaseapp.com",
    databaseURL: "https://fir-realtimeweb-8ce12.firebaseio.com",
    projectId: "fir-realtimeweb-8ce12",
    storageBucket: "fir-realtimeweb-8ce12.firebasestorage.app",
    messagingSenderId: "711975625932",
    appId: "1:711975625932:web:ea6327ae41a98573ab8e69"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { app, db, auth, googleProvider };
