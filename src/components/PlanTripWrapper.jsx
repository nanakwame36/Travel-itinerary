import { Ionicons } from '@expo/vector-icons'
import React, { useState } from 'react'
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Platform,
  Dimensions,
} from 'react-native'

import { typography, colors, spacing, borderRadius, shadows } from '../utils/typography'

import PlanTripChat from './PlanTripChat'
import PlanTripHero from './PlanTripHero'
import PlanTripMap from './PlanTripMap'
import PlanTripWizard from './PlanTripWizard'

const { width } = Dimensions.get('window')
const isMobile = width < 768

const DESIGNS = [
  { id: 'hero', label: 'Hero Style', icon: 'image-outline', component: PlanTripHero },
  { id: 'wizard', label: 'Wizard', icon: 'list-outline', component: PlanTripWizard },
  { id: 'map', label: 'Map View', icon: 'map-outline', component: PlanTripMap },
  { id: 'chat', label: 'AI Chat', icon: 'chatbubbles-outline', component: PlanTripChat },
]

export default function PlanTripWrapper({
  onSearch,
  defaultDesign = 'hero',
  showDesignSelector = true,
}) {
  const [currentDesign, setCurrentDesign] = useState(defaultDesign)

  const CurrentComponent =
    DESIGNS.find(d => d.id === currentDesign)?.component || PlanTripHero

  const handleDesignChange = designId => {
    setCurrentDesign(designId)
  }

  return (
    <View style={styles.container}>
      {/* Design Selector */}
      {showDesignSelector && (
        <View style={styles.selectorContainer}>
          <View style={styles.selector}>
            {DESIGNS.map(design => (
              <TouchableOpacity
                key={design.id}
                style={[
                  styles.selectorButton,
                  currentDesign === design.id && styles.selectorButtonActive,
                ]}
                onPress={() => handleDesignChange(design.id)}
                {...(Platform.OS === 'web'
                  ? { 'data-button': 'true', className: 'clickable' }
                  : {})}
              >
                <Ionicons
                  name={design.icon}
                  size={20}
                  color={currentDesign === design.id ? '#FFFFFF' : colors.text.secondary}
                />
                {!isMobile && (
                  <Text
                    style={[
                      styles.selectorButtonText,
                      currentDesign === design.id && styles.selectorButtonTextActive,
                    ]}
                  >
                    {design.label}
                  </Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Current Design Component */}
      <View style={styles.componentContainer}>
        <CurrentComponent onSearch={onSearch} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  selectorContainer: {
    width: '100%',
    padding: spacing.md,
    backgroundColor: '#FAFAFA',
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    ...(Platform.OS === 'web' && {
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }),
  },
  selector: {
    flexDirection: 'row',
    gap: spacing.sm,
    maxWidth: 1200,
    alignSelf: 'center',
    width: '100%',
    ...(isMobile && {
      flexWrap: 'wrap',
    }),
  },
  selectorButton: {
    flex: isMobile ? 1 : undefined,
    minWidth: isMobile ? '48%' : 120,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: colors.border.light,
    ...shadows.sm,
  },
  selectorButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    ...shadows.md,
    shadowColor: colors.primary,
  },
  selectorButtonText: {
    ...typography.buttonSmall,
    color: colors.text.secondary,
    fontWeight: '600',
    fontSize: 13,
  },
  selectorButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  componentContainer: {
    width: '100%',
  },
})
