import { Ionicons } from '@expo/vector-icons'
import React, { useState, useEffect } from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'

import AppHeader from '../components/AppHeader'
import BottomNavigation from '../components/BottomNavigation'
import IntroductionModal from '../components/IntroductionModal'
import SafeText from '../components/SafeText'
import { useAuth } from '../context/AuthContext'
import { useIntroduction } from '../hooks/useIntroduction'
import useTheme from '../hooks/useTheme'

export default function ProfileScreen({ navigation }) {
  const { user, signOut } = useAuth()
  const { showIntro, markAsSeen } = useIntroduction('profile')
  const [showModal, setShowModal] = useState(showIntro)
  const { theme, updateTheme } = useTheme()

  useEffect(() => {
    // Defer to avoid setState in effect
    setTimeout(() => {
      setShowModal(showIntro)
    }, 0)
  }, [showIntro])

  const handleGotIt = () => {
    markAsSeen()
    setShowModal(false)
  }

  const handleLogout = async () => {
    try {
      await signOut()
      // Navigation will be handled by App.js based on auth state
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const toggleTheme = () => {
    const newMode = theme.mode === 'dark' ? 'light' : 'dark'
    updateTheme(newMode)
  }

  // Safety check: ensure theme and gradient exist
  const gradientColors = theme?.gradient || ['#1A1A1D', '#1A1A1D']
  
  return (
    <LinearGradient colors={gradientColors} style={{ flex: 1 }}>
      <View style={[styles.container, { flex: 1, padding: 16 }]}>
        {Platform.OS === 'web' && <AppHeader navigation={navigation} />}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={Platform.OS !== 'web' ? { paddingBottom: 80 } : undefined}
        >
        <View style={styles.content}>
          {/* Profile Header */}
          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={64} color="#4A90E2" />
            </View>
            <SafeText style={styles.userName}>
              {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Traveler'}
            </SafeText>
            <SafeText style={styles.userEmail}>
              {user?.email || 'user@example.com'}
            </SafeText>
          </View>

          {/* Menu Items */}
          <View style={styles.menuSection}>
            <TouchableOpacity 
              style={[styles.menuItem, { backgroundColor: theme.palette.card, borderColor: theme.palette.border }]} 
              onPress={toggleTheme}
            >
              <Ionicons 
                name={theme.mode === 'dark' ? 'moon' : 'sunny'} 
                size={24} 
                color={theme.palette?.primary || theme.primary || '#3A86FF'} 
              />
              <SafeText style={[styles.menuText, { color: theme.palette.text }]}>
                Switch to {theme.mode === 'dark' ? 'Light' : 'Dark'} Mode
              </SafeText>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="settings-outline" size={24} color="#333" />
              <SafeText style={styles.menuText}>Settings</SafeText>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="heart-outline" size={24} color="#333" />
              <SafeText style={styles.menuText}>Saved Trips</SafeText>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="help-circle-outline" size={24} color="#333" />
              <SafeText style={styles.menuText}>Help & Support</SafeText>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={24} color="#ff4444" />
              <SafeText style={[styles.menuText, styles.logoutText]}>Logout</SafeText>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>
          </View>
        </View>
        </ScrollView>
        {Platform.OS !== 'web' && <BottomNavigation />}

      <IntroductionModal
        visible={showModal}
        onClose={handleGotIt}
        onGotIt={handleGotIt}
        title="Profile"
        icon="person"
        description="Manage your account settings, view your travel preferences, and customize your TravelAI experience."
        features={[
          'Update your profile information',
          'Manage account settings',
          'View your travel preferences',
          'Access help and support',
        ]}
      />
      </View>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 40,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#e8ecf1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: '#666',
  },
  menuSection: {
    marginTop: 32,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 16,
  },
  logoutText: {
    color: '#ff4444',
  },
})
