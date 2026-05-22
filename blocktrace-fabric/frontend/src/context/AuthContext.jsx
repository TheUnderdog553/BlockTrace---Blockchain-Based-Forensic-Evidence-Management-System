import { createContext, useContext, useState, useEffect } from 'react'
import { 
  createUserWithEmailAndPassword,
  fetchSignInMethodsForEmail,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth'
import { auth } from '../config/firebase'
import toast from 'react-hot-toast'

const AuthContext = createContext({})

export const useAuth = () => useContext(AuthContext)

const getAuthErrorMessage = (error, fallback) => {
  switch (error?.code) {
    case 'auth/email-already-in-use':
      return 'This email already has an account. Use Login instead.'
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Invalid email or password.'
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.'
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled in Firebase Authentication.'
    case 'auth/popup-closed-by-user':
      return 'Google sign-in was closed before it finished.'
    case 'auth/unauthorized-domain':
      return 'Google sign-in is blocked for this domain. Use localhost or add this domain in Firebase Authorized domains.'
    case 'auth/network-request-failed':
      return 'Network error while contacting Firebase. Check your internet connection.'
    case 'auth/redirecting-to-localhost':
      return ''
    default:
      return fallback
  }
}

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const redirectToLocalhost = () => {
    const currentUrl = new URL(window.location.href)
    currentUrl.hostname = 'localhost'
    window.location.replace(currentUrl.toString())
  }

  // Signup with email and password
  const signup = async (email, password, displayName) => {
    try {
      const signInMethods = await fetchSignInMethodsForEmail(auth, email)
      if (signInMethods.length > 0) {
        const existingError = new Error('Email already in use')
        existingError.code = 'auth/email-already-in-use'
        throw existingError
      }

      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(userCredential.user, { displayName })
      await sendEmailVerification(userCredential.user)
      
      // Store user info in localStorage
      localStorage.setItem('userProfile', JSON.stringify({
        email,
        displayName,
        uid: userCredential.user.uid,
        emailVerified: false
      }))
      
      toast.success('Account created! Please check your email for verification.')
      return userCredential.user
    } catch (error) {
      toast.error(getAuthErrorMessage(error, 'Failed to create account. Check Firebase Authentication settings.'))
      throw error
    }
  }

  // Login with email and password
  const login = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      
      if (!userCredential.user.emailVerified) {
        toast.error('Please verify your email before logging in')
        await signOut(auth)
        throw new Error('Email not verified')
      }
      
      toast.success('Logged in successfully!')
      return userCredential.user
    } catch (error) {
      if (error.message !== 'Email not verified') {
        toast.error(getAuthErrorMessage(error, 'Failed to login. Check Firebase Authentication settings.'))
      }
      throw error
    }
  }

  // Login with Google
  const loginWithGoogle = async () => {
    try {
      if (window.location.hostname === '127.0.0.1') {
        redirectToLocalhost()
        const redirectError = new Error('Redirecting to localhost for Firebase OAuth')
        redirectError.code = 'auth/redirecting-to-localhost'
        throw redirectError
      }

      const provider = new GoogleAuthProvider()
      const userCredential = await signInWithPopup(auth, provider)
      
      // Store user info
      localStorage.setItem('userProfile', JSON.stringify({
        email: userCredential.user.email,
        displayName: userCredential.user.displayName,
        uid: userCredential.user.uid,
        emailVerified: userCredential.user.emailVerified,
        photoURL: userCredential.user.photoURL
      }))
      
      toast.success('Logged in with Google successfully!')
      return userCredential.user
    } catch (error) {
      const message = getAuthErrorMessage(error, 'Failed to login with Google. Check Firebase Authentication settings.')
      if (message) toast.error(message)
      throw error
    }
  }

  // Logout
  const logout = async () => {
    try {
      await signOut(auth)
      localStorage.removeItem('userProfile')
      toast.success('Logged out successfully')
    } catch (error) {
      console.error('Logout error:', error)
      toast.error('Failed to logout')
    }
  }

  // Resend verification email
  const resendVerification = async () => {
    try {
      if (currentUser) {
        await sendEmailVerification(currentUser)
        toast.success('Verification email sent!')
      }
    } catch (error) {
      console.error('Resend verification error:', error)
      toast.error('Failed to send verification email')
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user)
      setLoading(false)
      
      if (user) {
        localStorage.setItem('userProfile', JSON.stringify({
          email: user.email,
          displayName: user.displayName,
          uid: user.uid,
          emailVerified: user.emailVerified,
          photoURL: user.photoURL
        }))
      }
    })

    return unsubscribe
  }, [])

  const value = {
    currentUser,
    signup,
    login,
    loginWithGoogle,
    logout,
    resendVerification
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}
