/**
 * Authentication Context
 * Manages user authentication state and session
 */
import AsyncStorage from '@react-native-async-storage/async-storage'
import React, { createContext, useState, useEffect, useContext } from 'react'
import { Platform } from 'react-native'

import { supabase } from '../services/supabaseClient'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState(null)

  useEffect(() => {
    // Check for existing session
    checkSession()

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔄 Auth state changed:', event, {
        hasSession: !!session,
        hasUser: !!session?.user,
        userEmail: session?.user?.email,
      })
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)

      // Save session to AsyncStorage
      if (session) {
        await AsyncStorage.setItem('supabase_session', JSON.stringify(session))
        console.log('💾 Session saved to AsyncStorage')
      } else {
        await AsyncStorage.removeItem('supabase_session')
        console.log('🗑️ Session removed from AsyncStorage')
      }
    })

    return () => {
      subscription?.unsubscribe()
    }
  }, [])

  const checkSession = async () => {
    try {
      // Check AsyncStorage first
      const storedSession = await AsyncStorage.getItem('supabase_session')
      if (storedSession) {
        const session = JSON.parse(storedSession)
        setSession(session)
        setUser(session?.user ?? null)
      }

      // Verify with Supabase
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession()
      if (error) throw error

      setSession(session)
      setUser(session?.user ?? null)
    } catch (error) {
      console.error('Error checking session:', error)
      setUser(null)
      setSession(null)
    } finally {
      setLoading(false)
    }
  }

  const signUp = async (email, password, fullName) => {
    try {
      setLoading(true)

      // Sign up with Supabase Auth
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      })

      if (error) throw error

      // Create user profile in public.users table
      if (data.user) {
        const { error: profileError } = await supabase.from('users').insert({
          id: data.user.id,
          email: data.user.email,
          full_name: fullName,
        })

        if (profileError) {
          console.error('Error creating user profile:', profileError)
          // Don't throw - auth succeeded, profile can be created later
        }
      }

      return { user: data.user, error: null }
    } catch (error) {
      console.error('Sign up error:', error)
      return { user: null, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email, password) => {
    try {
      setLoading(true)
      console.log('🔐 Attempting sign in...', { email })

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        console.error('❌ Sign in error:', error)
        // Provide more helpful error messages
        let errorMessage = error.message
        if (error.message.includes('Invalid login credentials')) {
          errorMessage = 'Invalid email or password. Please check and try again.'
        } else if (error.message.includes('Email not confirmed')) {
          errorMessage =
            'Please verify your email address. Check your inbox for the confirmation link.'
        }
        throw new Error(errorMessage)
      }

      console.log('✅ Sign in successful!', { user: data.user?.email })
      return { user: data.user, error: null }
    } catch (error) {
      console.error('Sign in error:', error)
      return { user: null, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const signOut = async () => {
    try {
      setLoading(true)
      const { error } = await supabase.auth.signOut()
      if (error) throw error

      setUser(null)
      setSession(null)
      await AsyncStorage.removeItem('supabase_session')
    } catch (error) {
      console.error('Sign out error:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }

  /**
   * Sign in with Google OAuth
   */
  const signInWithGoogle = async () => {
    try {
      setLoading(true)
      console.log('🔐 Attempting Google sign in...')

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo:
            Platform.OS === 'web'
              ? window.location.origin
              : 'com.travelitinerary://auth/callback',
        },
      })

      if (error) throw error

      console.log('✅ Google sign in initiated')
      return { data, error: null }
    } catch (error) {
      console.error('Google sign in error:', error)
      return { data: null, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  /**
   * Sign in with Apple OAuth (iOS only)
   */
  const signInWithApple = async () => {
    try {
      setLoading(true)
      console.log('🔐 Attempting Apple sign in...')

      if (Platform.OS !== 'ios') {
        throw new Error('Apple Sign In is only available on iOS')
      }

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'apple',
        options: {
          redirectTo: 'com.travelitinerary://auth/callback',
        },
      })

      if (error) throw error

      console.log('✅ Apple sign in initiated')
      return { data, error: null }
    } catch (error) {
      console.error('Apple sign in error:', error)
      return { data: null, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const value = {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    signInWithGoogle,
    signInWithApple,
    isAuthenticated: !!user,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
