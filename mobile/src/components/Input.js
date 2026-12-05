import React from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../theme/colors';

// Ley de similitud + conexión uniforme: label pegado al input, estilo único
export default function Input({ label, rightAccessory, style, ...props }) {
  return (
    <View style={styles.wrapper}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View>
        <TextInput
          style={[styles.input, rightAccessory && styles.inputWithAccessory, style]}
          placeholderTextColor={colors.textSecondary}
          {...props}
        />
        {rightAccessory ? <View style={styles.accessory}>{rightAccessory}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: spacing.md },
  label: { fontSize: 13, fontWeight: '600', color: colors.textPrimary, marginBottom: spacing.xs },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 15,
    backgroundColor: colors.surface,
    color: colors.textPrimary
  },
  inputWithAccessory: { paddingRight: 46 },
  accessory: {
    position: 'absolute',
    right: 12,
    top: 0,
    bottom: 0,
    justifyContent: 'center'
  }
});
