## ⚠️ Important Security Note

**For security reasons, the Firebase Configuration Keys (API Key, Project ID, etc.) have been removed from `app.js` before uploading to GitHub.**

This follows standard security best practices to prevent unauthorized usage of the Firebase project quota.

### 🏃‍♂️ How to Run This Project Locally

To test the application on your local machine, please follow these steps:

1.  **Clone the repository.**
2.  **Create a Firebase Project:** Go to [console.firebase.google.com](https://console.firebase.google.com).
3.  **Enable Services:**
    * **Authentication:** Enable "Email/Password" sign-in method.
    * **Firestore Database:** Create a database and set standard security rules.
4.  **Get Your Config:** In Project Settings, copy your `firebaseConfig` object.
5.  **Update Code:** Open `app.js` and replace the placeholder config with your actual keys:

    ```javascript
    // In app.js (Section 2)
    const firebaseConfig = {
      apiKey: "PASTE_YOUR_KEY_HERE",
      authDomain: "PASTE_YOUR_PROJECT_ID.firebaseapp.com",
      // ... rest of your keys
    };
    ```
6.  **Launch:** Open `index.html` in your browser (using a local server like VS Code Live Server is recommended to avoid CORS issues).

---