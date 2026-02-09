// 1. IMPORTS
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  onSnapshot,
  query,
  orderBy,
  deleteDoc,
  doc,
  updateDoc,
  where,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// 2. CONFIGURATION
// Keys removed for security. Replace with your own project config.
const firebaseConfig = {
  apiKey: "YOUR_API_KEY_HERE",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

// 3. INITIALIZATION
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// 4. ELEMENT SELECTION
// Auth Elements
const authContainer = document.getElementById("authContainer");
const todoContainer = document.getElementById("todoContainer");
const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");
const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");
const logoutBtn = document.getElementById("logoutBtn");
const authError = document.getElementById("authError");

// App Elements
const todoInput = document.getElementById("todoInput");
const addBtn = document.getElementById("addBtn");
const todoList = document.getElementById("todoList");
const dateInput = document.getElementById("dateInput");

// 5. AUTH STATE LISTENER
// automatically switches view between Login and App based on auth status
onAuthStateChanged(auth, function (user) {
  if (user) {
    console.log("User signed in:", user.email);
    authContainer.style.display = "none";
    todoContainer.style.display = "block";
    setupRealtimeListener(user); // Load user data
  } else {
    console.log("No user signed in.");
    authContainer.style.display = "block";
    todoContainer.style.display = "none";
    todoList.innerHTML = ""; // Clear data for security
  }
});

// 6. REALTIME DATA LISTENER
let unsubscribe;

function setupRealtimeListener(user) {
  // Prevent multiple listeners from stacking
  if (unsubscribe) unsubscribe();

  // Query: Fetch tasks for current user only, sorted by newest
  const q = query(
    collection(db, "tasks"),
    where("uid", "==", user.uid),
    orderBy("createdAt", "desc")
  );

  unsubscribe = onSnapshot(q, function (snapshot) {
    todoList.innerHTML = "";

    snapshot.docs.forEach((snapshotDoc) => {
      const task = snapshotDoc.data();
      const taskId = snapshotDoc.id;

      const li = document.createElement("li");

      // --- Content Wrapper (Text + Date) ---
      const textWrapper = document.createElement("div");
      textWrapper.style.display = "flex";
      textWrapper.style.flexDirection = "column";

      const textSpan = document.createElement("span");
      textSpan.textContent = task.text;
      textSpan.style.fontWeight = "bold";

      const dateSpan = document.createElement("span");
      if (task.dueDate) {
        dateSpan.textContent =
          "Due: " + new Date(task.dueDate).toLocaleString();
        dateSpan.style.fontSize = "0.8rem";
        dateSpan.style.color = "#666";
      }

      if (task.completed) {
        textSpan.style.textDecoration = "line-through";
        li.style.backgroundColor = "#d4edda";
        li.style.color = "#155724";
      }

      textWrapper.appendChild(textSpan);
      if (task.dueDate) textWrapper.appendChild(dateSpan);

      // --- Toggle Completion ---
      li.onclick = function () {
        updateDoc(doc(db, "tasks", taskId), { completed: !task.completed });
      };

      // --- Action Buttons (Edit/Delete) ---
      const buttonGroup = document.createElement("div");
      buttonGroup.className = "button-group";

      const editBtn = document.createElement("button");
      editBtn.textContent = "Edit";
      editBtn.style.backgroundColor = "#ffc107";
      editBtn.style.color = "black";

      editBtn.onclick = function (event) {
        event.stopPropagation(); // Prevent toggling completion
        const newText = prompt("Edit your task:", task.text);
        if (newText !== null && newText !== "") {
          updateDoc(doc(db, "tasks", taskId), { text: newText });
        }
      };

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "X";
      deleteBtn.onclick = function (event) {
        event.stopPropagation();
        deleteDoc(doc(db, "tasks", taskId));
      };

      buttonGroup.appendChild(editBtn);
      buttonGroup.appendChild(deleteBtn);

      li.appendChild(textWrapper);
      li.appendChild(buttonGroup);
      todoList.appendChild(li);
    });
  });
}

// 7. AUTH ACTIONS
signupBtn.onclick = async function () {
  try {
    await createUserWithEmailAndPassword(
      auth,
      emailInput.value,
      passwordInput.value
    );
  } catch (error) {
    authError.textContent = error.message;
  }
};

loginBtn.onclick = async function () {
  try {
    await signInWithEmailAndPassword(
      auth,
      emailInput.value,
      passwordInput.value
    );
  } catch (error) {
    authError.textContent = "Error: " + error.message;
  }
};

logoutBtn.onclick = async function () {
  await signOut(auth);
};

// 8. DATA ACTIONS
async function saveTaskToFirebase() {
  const user = auth.currentUser;
  if (todoInput.value !== "" && user) {
    await addDoc(collection(db, "tasks"), {
      text: todoInput.value,
      completed: false,
      createdAt: serverTimestamp(),
      uid: user.uid,
      dueDate: dateInput.value,
    });
    todoInput.value = "";
    dateInput.value = "";
  }
}

addBtn.onclick = saveTaskToFirebase;
todoInput.onkeypress = (e) => {
  if (e.key === "Enter") saveTaskToFirebase();
};
