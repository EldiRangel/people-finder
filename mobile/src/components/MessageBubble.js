import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../theme/colors';

function formatTime(value) {
  if (!value) return '';
  const date = new Date(value);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export default function MessageBubble({ message, mine }) {
  const isImage = message.type === 'image';

  return (
    <View style={[styles.wrap, mine ? styles.mine : styles.theirs]}>
      <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
        {isImage ? (
          <Image source={{ uri: message.imageUrl }} style={styles.image} resizeMode="cover" />
        ) : (
          <Text style={[styles.text, mine && { color: colors.white }]}>
            {message.content}
          </Text>
        )}
        <Text style={[styles.time, mine && styles.timeMine]}>
          {formatTime(message.createdAt)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: spacing.md, marginVertical: 2 },
  mine: { alignItems: 'flex-end' },
  theirs: { alignItems: 'flex-start' },
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 6,
    borderRadius: radius.md
  },
  bubbleMine: { backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  bubbleTheirs: { backgroundColor: colors.surface, borderBottomLeftRadius: 4 },
  text: { color: colors.textPrimary, fontSize: 15 },
  image: { width: 200, height: 200, borderRadius: radius.sm },
  time: { fontSize: 10, color: colors.textSecondary, marginTop: 4, alignSelf: 'flex-end' },
  timeMine: { color: 'rgba(255,255,255,0.8)' }
});
