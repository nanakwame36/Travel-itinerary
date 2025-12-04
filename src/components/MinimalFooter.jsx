import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native'

import { spacing } from '../utils/typography'

const { width } = Dimensions.get('window')
const isMobile = width < 768

/**
 * Minimal Luxury Footer
 * Clean, simple footer with links and social icons
 */
export default function MinimalFooter() {
  const links = [
    { label: 'Destinations', href: '#destinations' },
    { label: 'Blog', href: '#blog' },
    { label: 'Terms', href: '#terms' },
    { label: 'Privacy', href: '#privacy' },
  ]

  const socialLinks = [
    { icon: 'logo-instagram', href: '#' },
    { icon: 'logo-facebook', href: '#' },
    { icon: 'logo-twitter', href: '#' },
    { icon: 'logo-linkedin', href: '#' },
  ]

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Links */}
        <View style={[styles.linksContainer, isMobile && styles.linksContainerMobile]}>
          {links.map((link, index) => (
            <TouchableOpacity
              key={index}
              style={styles.link}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Text style={styles.linkText}>{link.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Social Icons */}
        <View style={styles.socialContainer}>
          {socialLinks.map((social, index) => (
            <TouchableOpacity
              key={index}
              style={styles.socialButton}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Ionicons name={social.icon} size={20} color="rgba(255, 255, 255, 0.7)" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Copyright */}
        <Text style={styles.copyright}>
          © {new Date().getFullYear()} TravelAI. All rights reserved.
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: Platform.OS === 'web' ? spacing.xl : 0, // No side padding on mobile
    paddingVertical: spacing.xxxl,
    backgroundColor: '#000000',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  content: {
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
    alignItems: 'center',
  },
  linksContainer: {
    flexDirection: 'row',
    gap: spacing.xl,
    marginBottom: spacing.lg,
  },
  linksContainerMobile: {
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.md,
  },
  link: {
    paddingVertical: spacing.xs,
  },
  linkText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '400',
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  socialContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  socialButton: {
    padding: spacing.sm,
    borderRadius: 8,
  },
  copyright: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.5)',
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
})
