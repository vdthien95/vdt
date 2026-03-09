import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { 
  doc, 
  setDoc, 
  getDoc,
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { auth, db } from "./firebase.js";

export const registerTeacher = async (email, password, name, school) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Save teacher info to Firestore
    await setDoc(doc(db, "teachers", user.uid), {
      name: name,
      email: email,
      school: school,
      createdAt: serverTimestamp()
    });

    return { success: true, user };
  } catch (error) {
    console.error("Error registering teacher:", error);
    return { success: false, error: error.message };
  }
};

export const loginTeacher = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Get teacher info from Firestore
    const docRef = doc(db, "teachers", user.uid);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { success: true, teacher: docSnap.data(), user };
    } else {
      return { success: true, teacher: { email: user.email }, user };
    }
  } catch (error) {
    console.error("Error logging in teacher:", error);
    if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
      return { success: false, error: "Sai email hoặc mật khẩu" };
    }
    return { success: false, error: error.message };
  }
};

export const logoutUser = async () => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    console.error("Error logging out:", error);
    return { success: false, error: error.message };
  }
};
