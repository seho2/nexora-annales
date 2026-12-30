import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator,
} from 'react-native'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'
import { colors, radius } from '../theme'

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { login } = useAuth()

  const handleSubmit = async () => {
    setError('')
    if (name.trim().length < 2) return setError('Le nom doit contenir au moins 2 caractères')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError('Adresse email invalide')
    if (password.length < 8) return setError('Le mot de passe doit contenir au moins 8 caractères')
    setBusy(true)
    try {
      const res = await authAPI.register({ name: name.trim(), email: email.trim(), password, role: 'student' })
      await login(res.data.token, res.data.user)
    } catch (err) {
      setError(err.response?.data?.message || "Échec de l'inscription")
    } finally {
      setBusy(false)
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.alt }} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Créer un compte élève</Text>
      <Text style={styles.subtitle}>Suivez vos résultats sur le web et sur mobile.</Text>

      <View style={styles.card}>
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Text style={styles.label}>Nom complet</Text>
        <TextInput style={styles.input} placeholder="Ex : Aïcha Traoré" placeholderTextColor={colors.slateLight} value={name} onChangeText={setName} />

        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input} placeholder="vous@exemple.com" placeholderTextColor={colors.slateLight} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />

        <Text style={styles.label}>Mot de passe</Text>
        <TextInput style={styles.input} placeholder="8 caractères minimum" placeholderTextColor={colors.slateLight} value={password} onChangeText={setPassword} secureTextEntry />

        <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={busy}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>S'inscrire</Text>}
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.linkRow}>
        <Text style={styles.linkMuted}>Déjà un compte ? </Text>
        <Text style={styles.link}>Se connecter</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { padding: 24, paddingTop: 32 },
  title: { fontSize: 22, fontWeight: '800', color: colors.navy },
  subtitle: { fontSize: 14, color: colors.slate, marginTop: 6, marginBottom: 20 },
  card: { backgroundColor: colors.white, borderRadius: radius.md, padding: 20, borderWidth: 1, borderColor: colors.border },
  label: { fontSize: 13, fontWeight: '600', color: colors.navy, marginBottom: 6 },
  input: { borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: colors.navy, backgroundColor: colors.bg, marginBottom: 14 },
  button: { backgroundColor: colors.primary, borderRadius: radius.sm, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  error: { backgroundColor: colors.dangerBg, color: colors.danger, borderRadius: radius.sm, padding: 10, fontSize: 13, marginBottom: 12 },
  linkRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  linkMuted: { color: colors.slate, fontSize: 14 },
  link: { color: colors.primary, fontWeight: '700', fontSize: 14 },
})
