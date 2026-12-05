import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Input from '../../components/Input';
import { useAuth } from '../../context/AuthContext';
import { pickImage } from '../../utils/imagePicker';
import { colors, radius, spacing, shadow } from '../../theme/colors';

const STEPS = [
  {
    label: 'Cuenta',
    title: 'Tus datos de acceso',
    subtitle: 'Con estos datos entrarás a tu cuenta.',
    icon: 'person-add-outline'
  },
  {
    label: 'Perfil',
    title: 'Cuéntanos de ti',
    subtitle: 'Una buena bio ayuda a romper el hielo.',
    icon: 'sparkles-outline'
  },
  {
    label: 'Foto',
    title: 'Tu foto de perfil',
    subtitle: 'Es lo primero que verán. Elige una clara y reciente.',
    icon: 'camera-outline'
  }
];

const GENDERS = [
  { value: 'male', label: 'Hombre', icon: 'male' },
  { value: 'female', label: 'Mujer', icon: 'female' },
  { value: 'other', label: 'Otro', icon: 'person' }
];

const genderLabel = (value) => GENDERS.find((item) => item.value === value)?.label || 'Otro';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    age: '',
    gender: 'male',
    bio: '',
    interests: '',
    photo: null
  });

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const interests = form.interests
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 6);

  const goBack = () => {
    if (step === 0) navigation.goBack();
    else setStep((current) => current - 1);
  };

  const next = () => {
    if (step === 0) {
      const name = form.name.trim();
      const email = form.email.trim().toLowerCase();

      if (name.length < 2) return Alert.alert('Falta tu nombre', 'Escribe cómo te llamas');
      if (name.length > 16) {
        return Alert.alert('Nombre muy largo', 'Usa máximo 16 caracteres');
      }
      if (/\s/.test(form.email)) {
        return Alert.alert('Correo inválido', 'El correo no puede contener espacios');
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return Alert.alert('Email inválido', 'Revisa el correo que escribiste');
      }
      if (/\s/.test(form.password)) {
        return Alert.alert('Contraseña inválida', 'La contraseña no puede contener espacios');
      }
      if (form.password.length < 6) {
        return Alert.alert('Contraseña corta', 'Usa al menos 6 caracteres');
      }

      setForm((current) => ({ ...current, name, email }));
    }

    if (step === 1) {
      const age = Number(form.age);
      if (!Number.isInteger(age) || age < 18 || age > 120) {
        return Alert.alert('Edad inválida', 'Debes tener entre 18 y 120 años');
      }
      setForm((current) => ({ ...current, age: String(age) }));
    }

    setStep((current) => current + 1);
  };

  const choosePhoto = async () => {
    const image = await pickImage();
    if (image) set('photo', image);
  };

  const submit = async () => {
    if (!form.photo) {
      return Alert.alert('Falta tu foto', 'Elige una foto de perfil para terminar el registro');
    }

    try {
      setLoading(true);

      const data = new FormData();
      data.append('name', form.name.trim());
      data.append('email', form.email.trim().toLowerCase());
      data.append('password', form.password);
      data.append('age', String(form.age));
      data.append('gender', form.gender);
      if (form.bio.trim()) data.append('bio', form.bio.trim());
      if (form.interests.trim()) data.append('interests', form.interests.trim());
      data.append('photo', {
        uri: form.photo.uri,
        name: form.photo.fileName || 'perfil.jpg',
        type: form.photo.mimeType || 'image/jpeg'
      });

      await register(data);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'No se pudo crear la cuenta');
    } finally {
      setLoading(false);
    }
  };

  const current = STEPS[step];

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.glowTop} />
          <View style={styles.glowBottom} />

          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={goBack}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel="Volver"
            >
              <Ionicons name="chevron-back" size={22} color={colors.textPrimary} />
            </TouchableOpacity>

            <View style={styles.brandRow}>
              <View style={styles.logo}>
                <Ionicons name="people" size={15} color={colors.white} />
              </View>
              <Text style={styles.brand}>People Finder</Text>
            </View>

            <View style={styles.backBtnGhost} />
          </View>

          <Text style={styles.title}>Crear cuenta</Text>
          <Text style={styles.subtitle}>Tres pasos y empiezas a conectar.</Text>

          <View style={styles.progressBlock}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressStep}>
                PASO {step + 1} DE {STEPS.length}
              </Text>
              <Text style={styles.progressName}>{current.label}</Text>
            </View>

            <View style={styles.track}>
              <View
                style={[
                  styles.trackFill,
                  { width: `${((step + 1) / STEPS.length) * 100}%` }
                ]}
              />
            </View>

            <View style={styles.stepLabels}>
              {STEPS.map((item, index) => (
                <View key={item.label} style={styles.stepLabelItem}>
                  <View
                    style={[
                      styles.stepDot,
                      index < step && styles.stepDotDone,
                      index === step && styles.stepDotActive
                    ]}
                  >
                    {index < step ? (
                      <Ionicons name="checkmark" size={12} color={colors.white} />
                    ) : (
                      <Text
                        style={[
                          styles.stepDotText,
                          index === step && styles.stepDotTextActive
                        ]}
                      >
                        {index + 1}
                      </Text>
                    )}
                  </View>
                  <Text
                    style={[styles.stepLabel, index === step && styles.stepLabelActive]}
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardIcon}>
                <Ionicons name={current.icon} size={19} color={colors.primary} />
              </View>
              <View style={styles.cardHeaderText}>
                <Text style={styles.sectionTitle}>{current.title}</Text>
                <Text style={styles.sectionSubtitle}>{current.subtitle}</Text>
              </View>
            </View>

            {step === 0 && (
              <>
                <Input
                  label="Nombre"
                  value={form.name}
                  onChangeText={(value) => set('name', value)}
                  placeholder="Tu nombre"
                  maxLength={16}
                  autoCorrect={false}
                />
                <View style={styles.helperRow}>
                  <Text style={styles.helper}>Así te verán los demás.</Text>
                  <Text style={styles.counter}>{form.name.length}/16</Text>
                </View>

                <Input
                  label="Correo"
                  value={form.email}
                  onChangeText={(value) => set('email', value.replace(/\s/g, ''))}
                  placeholder="tu@email.com"
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                />

                <Input
                  label="Contraseña"
                  value={form.password}
                  onChangeText={(value) => set('password', value.replace(/\s/g, ''))}
                  placeholder="Mín. 6 caracteres"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  rightAccessory={
                    <TouchableOpacity
                      onPress={() => setShowPassword((value) => !value)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      accessibilityRole="button"
                      accessibilityLabel={
                        showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                      }
                    >
                      <Ionicons
                        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                        size={20}
                        color={colors.textSecondary}
                      />
                    </TouchableOpacity>
                  }
                />
                <View style={styles.helperRow}>
                  <Text style={styles.helper}>Mínimo 6 caracteres, sin espacios.</Text>
                </View>
              </>
            )}

            {step === 1 && (
              <>
                <Input
                  label="Edad"
                  value={form.age}
                  onChangeText={(value) => set('age', value.replace(/[^0-9]/g, ''))}
                  placeholder="Ej: 22"
                  keyboardType="numeric"
                  maxLength={3}
                />

                <Text style={styles.label}>Género</Text>
                <View style={styles.genderRow}>
                  {GENDERS.map((item) => {
                    const active = form.gender === item.value;
                    return (
                      <TouchableOpacity
                        key={item.value}
                        style={[styles.genderChip, active && styles.genderChipActive]}
                        onPress={() => set('gender', item.value)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                      >
                        <Ionicons
                          name={item.icon}
                          size={16}
                          color={active ? colors.white : colors.textSecondary}
                        />
                        <Text
                          style={[styles.genderText, active && styles.genderTextActive]}
                        >
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Input
                  label="Bio"
                  value={form.bio}
                  onChangeText={(value) => set('bio', value)}
                  placeholder="Cuéntanos de ti"
                  multiline
                  maxLength={300}
                  style={styles.bioInput}
                />
                <View style={styles.helperRow}>
                  <Text style={styles.helper}>Cuéntanos algo breve.</Text>
                  <Text style={styles.counter}>{form.bio.length}/300</Text>
                </View>

                <Input
                  label="Intereses"
                  value={form.interests}
                  onChangeText={(value) => set('interests', value)}
                  placeholder="música, viajes, gym"
                />
                <Text style={styles.helperStandalone}>Sepáralos con comas.</Text>

                {interests.length > 0 && (
                  <View style={styles.previewTags}>
                    {interests.map((tag, index) => (
                      <Text key={`${tag}-${index}`} style={styles.previewTag}>
                        #{tag}
                      </Text>
                    ))}
                  </View>
                )}
              </>
            )}

            {step === 2 && (
              <>
                <View style={styles.photoArea}>
                  <TouchableOpacity
                    style={styles.photoPicker}
                    onPress={choosePhoto}
                    activeOpacity={0.85}
                    accessibilityRole="button"
                    accessibilityLabel={
                      form.photo ? 'Cambiar foto de perfil' : 'Elegir foto de perfil'
                    }
                  >
                    {form.photo ? (
                      <>
                        <Image source={{ uri: form.photo.uri }} style={styles.photo} />
                        <View style={styles.changePhoto}>
                          <Ionicons name="camera" size={14} color={colors.white} />
                          <Text style={styles.changePhotoText}>Cambiar foto</Text>
                        </View>
                      </>
                    ) : (
                      <View style={styles.photoEmpty}>
                        <View style={styles.photoIcon}>
                          <Ionicons name="camera" size={30} color={colors.primary} />
                        </View>
                        <Text style={styles.photoEmptyTitle}>Agregar foto</Text>
                        <Text style={styles.photoEmptyText}>
                          Toca para elegir desde tu galería
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>

                <View style={styles.summary}>
                  <Text style={styles.summaryTitle}>Así te verán</Text>
                  <View style={styles.summaryRow}>
                    {form.photo ? (
                      <Image source={{ uri: form.photo.uri }} style={styles.summaryAvatar} />
                    ) : (
                      <View style={[styles.summaryAvatar, styles.summaryAvatarEmpty]}>
                        <Ionicons name="person" size={22} color={colors.primary} />
                      </View>
                    )}
                    <View style={styles.summaryInfo}>
                      <Text style={styles.summaryName} numberOfLines={1}>
                        {form.name.trim() || 'Tu nombre'}
                        {form.age ? `, ${form.age}` : ''}
                      </Text>
                      <Text style={styles.summaryMeta} numberOfLines={1}>
                        {genderLabel(form.gender)}
                        {form.bio.trim() ? ` · ${form.bio.trim()}` : ''}
                      </Text>
                    </View>
                  </View>

                  {interests.length > 0 && (
                    <View style={[styles.previewTags, styles.summaryTags]}>
                      {interests.map((tag, index) => (
                        <Text key={`${tag}-${index}`} style={styles.previewTag}>
                          #{tag}
                        </Text>
                      ))}
                    </View>
                  )}
                </View>
              </>
            )}
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.btnPrimary}
              onPress={step < 2 ? next : submit}
              disabled={loading}
              activeOpacity={0.85}
              accessibilityRole="button"
            >
              {loading ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <>
                  <Text style={styles.btnText}>
                    {step < 2 ? 'Continuar' : 'Crear cuenta'}
                  </Text>
                  <Ionicons
                    name={step < 2 ? 'arrow-forward' : 'checkmark'}
                    size={19}
                    color={colors.white}
                  />
                </>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.loginLink}
            disabled={loading}
          >
            <Text style={styles.link}>
              ¿Ya tienes cuenta?{' '}
              <Text style={styles.linkBold}>Inicia sesión</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  container: {
    padding: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    overflow: 'hidden'
  },
  glowTop: {
    position: 'absolute',
    top: -90,
    right: -80,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255,75,124,0.09)'
  },
  glowBottom: {
    position: 'absolute',
    bottom: -90,
    left: -90,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(123,94,255,0.07)'
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center'
  },
  backBtnGhost: { width: 40, height: 40 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  logo: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center'
  },
  brand: { fontSize: 15, fontWeight: '800', color: colors.primary },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center'
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.lg
  },
  progressBlock: {
    backgroundColor: '#FFF0F5',
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm
  },
  progressStep: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 0.8
  },
  progressName: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F7D9E3',
    overflow: 'hidden'
  },
  trackFill: { height: '100%', borderRadius: 3, backgroundColor: colors.primary },
  stepLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md
  },
  stepLabelItem: { flex: 1, alignItems: 'center', gap: 5 },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#F3C9D6',
    justifyContent: 'center',
    alignItems: 'center'
  },
  stepDotDone: { backgroundColor: colors.primary },
  stepDotActive: { backgroundColor: colors.primary },
  stepDotText: { fontSize: 10, fontWeight: '800', color: '#B26A82' },
  stepDotTextActive: { color: colors.white },
  stepLabel: { fontSize: 11, color: colors.textSecondary },
  stepLabelActive: { color: colors.primary, fontWeight: '700' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFE5ED',
    justifyContent: 'center',
    alignItems: 'center'
  },
  cardHeaderText: { flex: 1 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: colors.textPrimary },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
    lineHeight: 16
  },
  helperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: -spacing.sm,
    marginBottom: spacing.md
  },
  helper: { color: colors.textSecondary, fontSize: 12, flex: 1 },
  helperStandalone: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: -spacing.sm,
    marginBottom: spacing.sm
  },
  counter: { color: colors.textSecondary, fontSize: 11, fontWeight: '600' },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs
  },
  genderRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  genderChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border
  },
  genderChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  genderText: { color: colors.textPrimary, fontWeight: '600', fontSize: 13 },
  genderTextActive: { color: colors.white },
  bioInput: { minHeight: 96, textAlignVertical: 'top' },
  previewTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: spacing.sm
  },
  previewTag: {
    color: colors.primary,
    backgroundColor: '#FFE5ED',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    fontWeight: '600',
    fontSize: 12,
    overflow: 'hidden'
  },
  photoArea: { alignItems: 'center', marginBottom: spacing.lg },
  photoPicker: {
    width: 210,
    height: 260,
    borderRadius: radius.lg,
    backgroundColor: '#FFF0F5',
    borderWidth: 2,
    borderColor: '#F3C9D6',
    borderStyle: 'dashed',
    overflow: 'hidden'
  },
  photo: { width: '100%', height: '100%' },
  photoEmpty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg
  },
  photoIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md
  },
  photoEmptyTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  photoEmptyText: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 17
  },
  changePhoto: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(20,20,32,0.72)',
    paddingVertical: 8,
    borderRadius: radius.pill
  },
  changePhotoText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  summary: {
    backgroundColor: '#FFF0F5',
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#F7D9E3'
  },
  summaryTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 0.7,
    marginBottom: spacing.sm
  },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  summaryAvatar: { width: 48, height: 48, borderRadius: 24 },
  summaryAvatarEmpty: {
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center'
  },
  summaryInfo: { flex: 1 },
  summaryName: { fontSize: 15, fontWeight: '800', color: colors.textPrimary },
  summaryMeta: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  summaryTags: { marginTop: spacing.sm, marginBottom: 0 },
  actions: { marginTop: spacing.md },
  btnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: radius.pill
  },
  btnText: { color: colors.white, fontWeight: '700', fontSize: 16 },
  loginLink: { alignItems: 'center', marginTop: spacing.lg },
  link: { color: colors.textSecondary, fontSize: 14 },
  linkBold: { color: colors.primary, fontWeight: '700' }
});
