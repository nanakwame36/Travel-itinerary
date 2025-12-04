import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native'

import { typography, colors, spacing } from '../utils/typography'

const footerLinks = {
  destinations: ['Paris', 'Tokyo', 'Bali', 'New York', 'Dubai', 'London'],
  company: ['About Us', 'Blog', 'Careers', 'Press'],
  support: ['Help Center', 'Contact', 'Privacy Policy', 'Terms of Service'],
  social: [
    { name: 'facebook', icon: 'logo-facebook' },
    { name: 'twitter', icon: 'logo-twitter' },
    { name: 'instagram', icon: 'logo-instagram' },
    { name: 'linkedin', icon: 'logo-linkedin' },
  ],
}

export default function Footer() {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Logo and Description */}
        <View style={styles.section}>
          <Text style={styles.logo}>TravelAI</Text>
          <Text style={styles.description}>
            Plan your perfect trip with AI-powered itineraries. Discover the world, one
            adventure at a time.
          </Text>
          <View style={styles.socialContainer}>
            {footerLinks.social.map((social, index) => (
              <TouchableOpacity
                key={index}
                style={styles.socialButton}
                {...(Platform.OS === 'web'
                  ? { 'data-button': 'true', className: 'clickable' }
                  : {})}
              >
                <Ionicons name={social.icon} size={20} color="#666" />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Destinations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Destinations</Text>
          {footerLinks.destinations.map((dest, index) => (
            <TouchableOpacity
              key={index}
              style={styles.link}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Text style={styles.linkText}>{dest}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Company */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Company</Text>
          {footerLinks.company.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.link}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Text style={styles.linkText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          {footerLinks.support.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.link}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Text style={styles.linkText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Copyright */}
      <View style={styles.copyright}>
        <Text style={styles.copyrightText}>© 2025 TravelAI. All rights reserved.</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: colors.background.dark,
    paddingVertical: spacing.xxxl + spacing.md,
    paddingHorizontal: spacing.lg,
  },
  content: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 40,
    gap: 32,
  },
  section: {
    flex: 1,
    minWidth: 200,
    marginBottom: 32,
  },
  logo: {
    ...typography.h4,
    color: colors.text.inverse,
    marginBottom: spacing.md,
  },
  description: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
    marginBottom: spacing.lg,
  },
  socialContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  socialButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2A2A2A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 16,
    fontFamily: 'Inter',
  },
  link: {
    marginBottom: 12,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '400',
    color: '#999',
    fontFamily: 'Inter',
  },
  copyright: {
    borderTopWidth: 1,
    borderTopColor: '#2A2A2A',
    paddingTop: 24,
    alignItems: 'center',
  },
  copyrightText: {
    fontSize: 14,
    fontWeight: '400',
    color: '#666',
    fontFamily: 'Inter',
  },
})
