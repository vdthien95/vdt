import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { 
  getFirestore, 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  setDoc, 
  doc, 
  deleteDoc, 
  updateDoc, 
  getDoc,
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAJ128d2NBe16yRyPXpy1Bznx5P6Dmui6E",
  authDomain: "gen-lang-client-0972638641.firebaseapp.com",
  projectId: "gen-lang-client-0972638641",
  storageBucket: "gen-lang-client-0972638641.firebasestorage.app",
  messagingSenderId: "241032220714",
  appId: "1:241032220714:web:179f8bf8c7d12f874db353"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Class Management
export const getTeacherClasses = async (email) => {
  const q = query(collection(db, "classes"), where("teacherEmail", "==", email));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
};

export const createClass = async (classInfo) => {
  const { id, ...rest } = classInfo;
  await setDoc(doc(db, "classes", id), {
    ...rest,
    createdAt: serverTimestamp()
  });
};

export const deleteClass = async (id) => {
  await deleteDoc(doc(db, "classes", id));
};

// Student Management
export const getStudentsByClass = async (classCode) => {
  const q = query(collection(db, "students"), where("classCode", "==", classCode));
  const querySnapshot = await getDocs(q);
  
  const classQ = query(collection(db, "classes"), where("code", "==", classCode));
  const classSnap = await getDocs(classQ);
  const classInfo = classSnap.empty ? null : classSnap.docs[0].data();

  return {
    students: querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        student: {
          name: data.name,
          classCode: data.classCode,
        },
        progress: data.progress || { theory: [], practice: [], challenges: [], problem_history: [] },
        analysis: data.analysis || null
      };
    }),
    classInfo
  };
};

export const studentLogin = async (name, classCode) => {
  const q = query(collection(db, "students"), where("name", "==", name), where("classCode", "==", classCode));
  const querySnapshot = await getDocs(q);
  
  let studentData;
  if (querySnapshot.empty) {
    const id = `${classCode}_${name}_${Date.now()}`;
    studentData = {
      name,
      classCode,
      progress: { theory: [], practice: [], challenges: [], problem_history: [] },
      analysis: null,
      createdAt: serverTimestamp()
    };
    await setDoc(doc(db, "students", id), studentData);
  } else {
    studentData = querySnapshot.docs[0].data();
  }

  // Get class and teacher info
  const classQ = query(collection(db, "classes"), where("code", "==", classCode));
  const classSnap = await getDocs(classQ);
  if (classSnap.empty) throw new Error("Lớp học không tồn tại");
  const classInfo = classSnap.docs[0].data();

  const teacherQ = query(collection(db, "teachers"), where("email", "==", classInfo.teacherEmail));
  const teacherSnap = await getDocs(teacherQ);
  if (teacherSnap.empty) throw new Error("Không tìm thấy thông tin giáo viên");
  const teacher = teacherSnap.docs[0].data();

  return {
    success: true,
    student: {
      name: studentData.name,
      className: classInfo.name,
      grade: classInfo.grade,
      schoolName: teacher.school,
      teacherName: teacher.name,
      classCode: studentData.classCode
    },
    progress: studentData.progress,
    analysis: studentData.analysis || null
  };
};

export const syncStudentProgress = async (name, classCode, progress, analysis) => {
  const q = query(collection(db, "students"), where("name", "==", name), where("classCode", "==", classCode));
  const querySnapshot = await getDocs(q);
  if (!querySnapshot.empty) {
    const studentDoc = querySnapshot.docs[0];
    await updateDoc(doc(db, "students", studentDoc.id), {
      progress,
      analysis,
      updatedAt: serverTimestamp()
    });
  }
};
