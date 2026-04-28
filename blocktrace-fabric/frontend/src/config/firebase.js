import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getAnalytics, isSupported } from 'firebase/analytics'

// Firebase configuration
const firebaseConfig = {
  apiKey: 'AIzaSyAq88UalTnZpov_3FSR-EnZk7LWyvQM4-s',
  authDomain: 'blocktrace-24a06.firebaseapp.com',
  projectId: 'blocktrace-24a06',
  storageBucket: 'blocktrace-24a06.firebasestorage.app',
  messagingSenderId: '256850776338',
  appId: '1:256850776338:web:af673ffcccea1e71f923cb',
  measurementId: 'G-BZ3QX39RYV',
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Firebase Authentication
export const auth = getAuth(app)
export const analyticsPromise = isSupported().then((supported) => (supported ? getAnalytics(app) : null))

export default app
