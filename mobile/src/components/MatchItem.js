import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme/colors';

const pad = (value) => String(value).padStart(2, '0');

function formatTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return 'Ayer';

  const shortDate = `${date.getDate()}/${date.getMonth() + 1}`;
  return date.getFullYear() === now.getFullYear()
    ? shortDate
    : `${shortDate}/${String(date.getFullYear()).slice(-2)}`;
}

export default function MatchItem({ other, chat, unreadCount = 0, currentUserId, onPress }) {
  const photo = other?.photos?.[0]?.url;
  const lastMessage = chat?.lastMessage;
  const isMine = lastMessage?.senderId
    && String(lastMessage.senderId) === String(currentUserId);
  const preview = lastMessage?.type === 'image'
    ? '📷 Imagen'
    : lastMessage?.content || '¡Nuevo match! Saluda 👋';
  const time = formatTime(lastMessage?.createdAt);

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityLabel={`Abrir conversación con ${other?.name || 'usuario'}`}
    >
      <View>
        {photo ? (
          <Image source={{ uri: photo }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarFallback]}>
            <Text style={styles.avatarLetter}>{other?.name?.[0]?.toUpperCase() || '?'}</Text>
          </View>
        )}
        {other?.isOnline && <View style={styles.online} />}
      </View>

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.name} numberOfLines={1}>{other?.name || 'Usuario'}</Text>
          {!!time && (
            <Text style={[styles.time, unreadCount > 0 && styles.timeUnread]}>{time}</Text>
          )}
        </View>

        <View style={styles.bottomRow}>
          <Text style={styles.sub} numberOfLines={1}>
            {isMine ? `Tú: ${preview}` : preview}
          </Text>
          {unreadCount > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
            </View>
          ) : (
            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border
  },
  avatar: { width: 54, height: 54, borderRadius: 27 },
  avatarFallback: {
    backgroundColor: '#FFE5ED',
    justifyContent: 'center',
    alignItems: 'center'
  },
  avatarLetter: { fontSize: 20, fontWeight: '700', color: colors.primary },
  online: {
    position: 'absolute',
    right: 1,
    bottom: 1,
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.surface
  },
  content: { flex: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  time: { fontSize: 11, color: colors.textSecondary },
  timeUnread: { color: colors.primary, fontWeight: '700' },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: 3
  },
  sub: { flex: 1, color: colors.textSecondary, fontSize: 13 },
  badge: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center'
  },
  badgeText: { color: colors.white, fontSize: 11, fontWeight: '700' }
});
