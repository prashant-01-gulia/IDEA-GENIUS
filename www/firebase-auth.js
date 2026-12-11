import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

// Apne Firebase Console ke actual config values yahan daalo.
const firebaseConfig = {
  apiKey: "AIzaSyC95JPAPioSqxVTSZEOo6mNayvqZx38mLM",
  authDomain: "idea-genius-934ae.firebaseapp.com",
  projectId: "idea-genius-934ae",
  storageBucket: "idea-genius-934ae.firebasestorage.app",
  messagingSenderId: "632106858911",
  appId: "1:632106858911:web:b8f30f8d6e95efa97f25aa"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

async function googleLogin() {
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

async function googleLogout() {
  await signOut(auth);
}

onAuthStateChanged(auth, (user) => {
  console.log(user ? "Logged in: " + user.email : "User not logged in");
});

window.IDEAGENIUS_AUTH = {
  auth,
  googleLogin,
  googleLogout
};
const loginButton = document.getElementById("google-login-btn");
const logoutButton = document.getElementById("google-logout-btn");
const userInfo = document.getElementById("user-info");

loginButton.addEventListener("click", async () => {
  try {
    loginButton.disabled = true;
    loginButton.textContent = "Signing in...";

    const user = await googleLogin();

    userInfo.textContent = user.email;
  } catch (error) {
    console.error("Google login error:", error);
    alert("Google login failed: " + error.message);
  } finally {
    loginButton.disabled = false;
    loginButton.textContent = "Sign in with Google";
  }
});

logoutButton.addEventListener("click", async () => {
  try {
    await googleLogout();
  } catch (error) {
    console.error("Logout error:", error);
    alert("Logout failed.");
  }
});

onAuthStateChanged(auth, (user) => {
  if (user) {
    loginButton.hidden = true;
    logoutButton.hidden = false;
    userInfo.textContent = user.email;
  } else {
    loginButton.hidden = false;
    logoutButton.hidden = true;
    userInfo.textContent = "";
  }
});