import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'
import { colors, radius } from '../theme'

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { login } = useAuth()

  const handleSubmit = async () => {
    setError('')
    if (!email.trim() || !password) {
      setError('Email et mot de passe requis')
      return
    }
    setBusy(true)
    try {
      const res = await authAPI.login({ email: email.trim(), password })
      await login(res.data.token, res.data.user)
    } catch (err) {
      setError(err.response?.data?.message || 'Échec de la connexion')
    } finally {
      setBusy(false)
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.brandRow}>
            <Text style={styles.brand}>Nexora<Text style={{ color: colors.primary }}>.</Text></Text>
          </View>
          <Text style={styles.title}>Réussissez le BEPC et le BAC</Text>
          <Text style={styles.subtitle}>
            Annales, corrigés et quiz pour réviser où que vous soyez.
          </Text>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Connexion</Text>
            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="vous@exemple.com"
              placeholderTextColor={colors.slateLight}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />

            <Text style={styles.label}>Mot de passe</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={colors.slateLight}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={busy}>
              {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Se connecter</Text>}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.demoButton}
              onPress={() => {
                setEmail('student@nexora.app')
                setPassword('Student@1234')
                setError('')
              }}
            >
              <Text style={styles.demoText}>Essayer avec le compte élève de démonstration</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.linkRow}>
            <Text style={styles.linkMuted}>Pas de compte ? </Text>
            <Text style={styles.link}>Créer un compte</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.alt },
  container: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  brandRow: { alignItems: 'center', marginBottom: 8 },
  brand: { fontFamily: Platform.select({ ios: 'System', default: 'sans-serif' }), fontSize: 32, fontWeight: '800', color: colors.navy },
  title: { fontSize: 22, fontWeight: '800', color: colors.navy, textAlign: 'center', marginTop: 8 },
  subtitle: { fontSize: 14, color: colors.slate, textAlign: 'center', marginTop: 6, marginBottom: 24, lineHeight: 20 },
  card: { backgroundColor: colors.white, borderRadius: radius.md, padding: 20, borderWidth: 1, borderColor: colors.border, shadowColor: colors.navy, shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: colors.navy, marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: colors.navy, marginBottom: 6 },
  input: { borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: colors.navy, backgroundColor: colors.bg, marginBottom: 14 },
  button: { backgroundColor: colors.primary, borderRadius: radius.sm, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  demoButton: { marginTop: 14, paddingVertical: 10, borderRadius: radius.sm, backgroundColor: colors.alt, alignItems: 'center' },
  demoText: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  error: { backgroundColor: colors.dangerBg, color: colors.danger, borderRadius: radius.sm, padding: 10, fontSize: 13, marginBottom: 12 },
  linkRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  linkMuted: { color: colors.slate, fontSize: 14 },
  link: { color: colors.primary, fontWeight: '700', fontSize: 14 },
})
