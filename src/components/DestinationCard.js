import React, { useState } from 'react'
import { View, Image, TouchableOpacity } from 'react-native'

import SafeText from './SafeText'
import useTheme from '../hooks/useTheme'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'
import { glowStyle } from '../theme/glow'
import { handleImageError } from '../utils/unsplash'

// Support both old format (destination object) and new A2 format (title, image)
export default function DestinationCard({ title, image, destination, onPress }) {
  const { theme } = useTheme()

  // Handle old format: destination object
  if (destination) {
    const imageUrl = destination.image || destination.image_url || destination.cover_image_url
    const displayTitle = destination.name || destination.city_name || title || 'Unknown'
    const [imgSrc, setImgSrc] = useState(imageUrl ? { uri: imageUrl } : null)

    return (
      <TouchableOpacity
        onPress={onPress}
        style={{
          backgroundColor: theme.palette.card,
          borderRadius: 16,
          marginBottom: spacing.md,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: theme.palette.border,
          ...glowStyle(theme, 1),
        }}
      >
        {imgSrc ? (
          <Image
            source={imgSrc}
            style={{
              width: '100%',
              height: 180,
            }}
            resizeMode="cover"
            onError={handleImageError(setImgSrc, 'travel')}
          />
        ) : null}

        <View style={{ padding: spacing.md }}>
          <SafeText style={{ ...typography.h3, color: theme.palette.text }}>{displayTitle}</SafeText>
        </View>
      </TouchableOpacity>
    )
  }

  // Handle new A2 format: title and image props
  const [imgSrc, setImgSrc] = useState(image ? { uri: image } : null)

  return (
    <TouchableOpacity
      style={{
        backgroundColor: theme.palette.card,
        borderRadius: 16,
        marginBottom: spacing.md,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: theme.palette.border,
        ...glowStyle(theme, 1),
      }}
    >
      {imgSrc && (
        <Image
          source={imgSrc}
          style={{
            width: '100%',
            height: 180,
          }}
          resizeMode="cover"
          onError={handleImageError(setImgSrc, 'travel')}
        />
      )}

      <View style={{ padding: spacing.md }}>
        <SafeText style={{ ...typography.h3, color: theme.palette.text }}>{title}</SafeText>
      </View>
    </TouchableOpacity>
  )
}
