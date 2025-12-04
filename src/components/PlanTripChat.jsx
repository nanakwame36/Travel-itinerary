import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useState, useEffect, useRef } from 'react'
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Animated,
  Dimensions,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
} from 'react-native'

import { typography, colors, spacing, borderRadius, shadows } from '../utils/typography'

const { width, height } = Dimensions.get('window')
const isMobile = width < 768

const MESSAGES = {
  greeting: "👋 Hi! I'm your AI travel assistant. Where would you like to go?",
  askDates: 'Great choice! When are you planning to travel?',
  askGuests: 'Perfect! How many people will be traveling?',
  askTripType: 'What type of trip are you planning?',
  askPreferences: 'Any specific interests or preferences?',
  ready: 'Excellent! I have all the information I need. Ready to search?',
}

export default function PlanTripChat({ onSearch }) {
  const messageIdCounter = useRef(2) // Start at 2 since initial message has id 1
  // eslint-disable-next-line react-hooks/purity
  const initialTimestamp = Date.now()
  const [messages, setMessages] = useState([
    { id: 1, type: 'ai', text: MESSAGES.greeting, timestamp: initialTimestamp },
  ])
  const [userInput, setUserInput] = useState('')
  const [currentStep, setCurrentStep] = useState('destination')
  const [formData, setFormData] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    guests: 2,
    tripType: 'leisure',
    interests: [],
  })
  const [showQuickReplies, setShowQuickReplies] = useState(true)
  const [isTyping, setIsTyping] = useState(false)

  const scrollViewRef = useRef(null)
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(20)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start()
  }, [fadeAnim, slideAnim])

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true })
    }, 100)
  }, [messages])

  const addMessage = (text, type = 'user') => {
    const id = messageIdCounter.current++
    // eslint-disable-next-line react-hooks/purity
    const timestamp = Date.now()
    const newMessage = {
      id,
      type,
      text,
      timestamp,
    }
    setMessages(prev => [...prev, newMessage])
    return newMessage
  }

  const simulateAITyping = (responseText, delay = 1000) => {
    setIsTyping(true)
    setTimeout(() => {
      setIsTyping(false)
      addMessage(responseText, 'ai')
    }, delay)
  }

  const handleSend = () => {
    if (!userInput.trim()) return

    const input = userInput.trim()
    addMessage(input, 'user')
    setUserInput('')

    // Process based on current step
    setTimeout(() => {
      processUserInput(input)
    }, 500)
  }

  const processUserInput = input => {
    switch (currentStep) {
      case 'destination':
        setFormData({ ...formData, destination: input })
        setCurrentStep('dates')
        simulateAITyping(MESSAGES.askDates, 800)
        break

      case 'dates': {
        // Try to extract dates (simple parsing)
        const dateMatch = input.match(/(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})/g)
        if (dateMatch && dateMatch.length >= 2) {
          setFormData({ ...formData, startDate: dateMatch[0], endDate: dateMatch[1] })
          setCurrentStep('guests')
          simulateAITyping(MESSAGES.askDates, 800)
        } else {
          simulateAITyping(
            'I need both check-in and check-out dates. Please provide them in format: MM/DD/YYYY - MM/DD/YYYY',
            800
          )
        }
        break
      }

      case 'guests': {
        const guestMatch = input.match(/\d+/)
        if (guestMatch) {
          const guests = parseInt(guestMatch[0])
          setFormData({ ...formData, guests: Math.max(1, Math.min(20, guests)) })
          setCurrentStep('tripType')
          simulateAITyping(MESSAGES.askGuests, 800)
        } else {
          simulateAITyping(
            "Please tell me the number of travelers (e.g., '2 people' or '4 guests')",
            800
          )
        }
        break
      }

      case 'tripType': {
        const tripTypeMap = {
          leisure: ['leisure', 'vacation', 'relax', 'holiday'],
          business: ['business', 'work', 'corporate'],
          adventure: ['adventure', 'explore', 'outdoor', 'active'],
          romantic: ['romantic', 'honeymoon', 'couple', 'romance'],
        }
        const lowerInput = input.toLowerCase()
        let detectedType = 'leisure'
        for (const [type, keywords] of Object.entries(tripTypeMap)) {
          if (keywords.some(keyword => lowerInput.includes(keyword))) {
            detectedType = type
            break
          }
        }
        setFormData({ ...formData, tripType: detectedType })
        setCurrentStep('preferences')
        simulateAITyping(MESSAGES.askPreferences, 800)
        break
      }

      case 'preferences':
        setFormData({ ...formData, interests: input.split(',').map(i => i.trim()) })
        setCurrentStep('complete')
        simulateAITyping(MESSAGES.ready, 800)
        setShowQuickReplies(false)
        break

      default:
        break
    }
  }

  const handleQuickReply = text => {
    setUserInput(text)
    handleSend()
  }

  const handleFinish = () => {
    if (onSearch) {
      onSearch(formData)
    }
  }

  const quickReplies = {
    destination: ['Paris, France', 'Tokyo, Japan', 'Bali, Indonesia', 'New York, USA'],
    dates: ['Next month', 'In 3 months', 'This summer', 'December 2024'],
    guests: ['Just me', '2 people', 'Family of 4', 'Group of 6'],
    tripType: [
      'Leisure vacation',
      'Business trip',
      'Adventure travel',
      'Romantic getaway',
    ],
  }

  const getQuickReplies = () => {
    return quickReplies[currentStep] || []
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <Animated.View
        style={[
          styles.card,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <LinearGradient
              colors={[colors.primary, colors.primaryLight]}
              style={styles.aiAvatar}
            >
              <Ionicons name="sparkles" size={24} color="#FFFFFF" />
            </LinearGradient>
            <View>
              <Text style={styles.headerTitle}>AI Travel Assistant</Text>
              <Text style={styles.headerSubtitle}>Planning your perfect trip</Text>
            </View>
          </View>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.map(message => (
            <View
              key={message.id}
              style={[
                styles.messageWrapper,
                message.type === 'user' && styles.messageWrapperUser,
              ]}
            >
              {message.type === 'ai' && (
                <View style={styles.aiAvatarSmall}>
                  <Ionicons name="sparkles" size={16} color={colors.primary} />
                </View>
              )}
              <View
                style={[
                  styles.messageBubble,
                  message.type === 'user' && styles.messageBubbleUser,
                ]}
              >
                <Text
                  style={[
                    styles.messageText,
                    message.type === 'user' && styles.messageTextUser,
                  ]}
                >
                  {message.text}
                </Text>
              </View>
            </View>
          ))}

          {isTyping && (
            <View style={styles.messageWrapper}>
              <View style={styles.aiAvatarSmall}>
                <Ionicons name="sparkles" size={16} color={colors.primary} />
              </View>
              <View style={styles.messageBubble}>
                <View style={styles.typingIndicator}>
                  <View style={styles.typingDot} />
                  <View style={[styles.typingDot, styles.typingDotDelay1]} />
                  <View style={[styles.typingDot, styles.typingDotDelay2]} />
                </View>
              </View>
            </View>
          )}

          {/* Quick Replies */}
          {showQuickReplies && getQuickReplies().length > 0 && (
            <View style={styles.quickRepliesContainer}>
              <Text style={styles.quickRepliesLabel}>Quick replies:</Text>
              <View style={styles.quickReplies}>
                {getQuickReplies().map((reply, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.quickReplyButton}
                    onPress={() => handleQuickReply(reply)}
                    {...(Platform.OS === 'web'
                      ? { 'data-button': 'true', className: 'clickable' }
                      : {})}
                  >
                    <Text style={styles.quickReplyText}>{reply}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Finish Button */}
          {currentStep === 'complete' && (
            <View style={styles.finishContainer}>
              <TouchableOpacity
                style={styles.finishButton}
                onPress={handleFinish}
                {...(Platform.OS === 'web'
                  ? { 'data-button': 'true', className: 'clickable' }
                  : {})}
              >
                <LinearGradient
                  colors={[colors.primary, colors.primaryLight]}
                  style={styles.finishButtonGradient}
                >
                  <Text style={styles.finishButtonText}>Search Trips</Text>
                  <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>

        {/* Input Area */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Type your message..."
              placeholderTextColor="#999"
              value={userInput}
              onChangeText={setUserInput}
              multiline
              maxLength={200}
            />
            <TouchableOpacity
              style={[styles.sendButton, !userInput.trim() && styles.sendButtonDisabled]}
              onPress={handleSend}
              disabled={!userInput.trim()}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Ionicons
                name="send"
                size={20}
                color={userInput.trim() ? '#FFFFFF' : '#CCC'}
              />
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    padding: isMobile ? spacing.md : spacing.xl,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.xl + 4,
    ...shadows.xl,
    borderWidth: 1,
    borderColor: 'rgba(20, 164, 108, 0.1)',
    maxWidth: 800,
    alignSelf: 'center',
    width: '100%',
    height: isMobile ? height * 0.8 : 700,
    flexDirection: 'column',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  aiAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  headerTitle: {
    ...typography.h5,
    color: colors.text.primary,
    fontWeight: '700',
  },
  headerSubtitle: {
    ...typography.caption,
    color: colors.text.secondary,
    fontSize: 12,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  messageWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  messageWrapperUser: {
    flexDirection: 'row-reverse',
  },
  aiAvatarSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0F9F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  messageBubble: {
    maxWidth: '75%',
    backgroundColor: '#F5F5F5',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderTopLeftRadius: 4,
  },
  messageBubbleUser: {
    backgroundColor: colors.primary,
    borderTopLeftRadius: borderRadius.md,
    borderTopRightRadius: 4,
  },
  messageText: {
    ...typography.body,
    color: colors.text.primary,
    fontSize: 15,
    lineHeight: 22,
  },
  messageTextUser: {
    color: '#FFFFFF',
  },
  typingIndicator: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.text.secondary,
  },
  typingDotDelay1: {
    animationDelay: '0.2s',
  },
  typingDotDelay2: {
    animationDelay: '0.4s',
  },
  quickRepliesContainer: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  quickRepliesLabel: {
    ...typography.caption,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
    fontSize: 12,
  },
  quickReplies: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  quickReplyButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  quickReplyText: {
    ...typography.bodySmall,
    color: colors.text.primary,
    fontWeight: '600',
    fontSize: 13,
  },
  finishContainer: {
    marginTop: spacing.lg,
    alignItems: 'center',
  },
  finishButton: {
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    ...shadows.clickable,
  },
  finishButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md + 4,
    paddingHorizontal: spacing.xl,
  },
  finishButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 18,
  },
  inputContainer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    backgroundColor: '#FAFAFA',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 2,
    borderColor: colors.border.light,
    minHeight: 50,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text.primary,
    fontSize: 15,
    maxHeight: 100,
    paddingVertical: spacing.xs,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  sendButtonDisabled: {
    backgroundColor: '#E0E0E0',
  },
})
