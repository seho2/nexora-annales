import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Linking } from 'react-native'
import { useAuth } from '../context/AuthContext'
import { colors, radius } from '../theme'

const WEB_URL = process.env.EXPO_PUBLIC_WEB_URL || 'https://nexora-annales.vercel.app'

export default function AccountScreen() {
  const { user, logout } = useAuth()

  return (
    <ScrollView style={styles.safe} contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(user?.name || '?').charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{user?.role === 'teacher' ? 'Enseignant' : 'Élève'}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Réviser aussi sur le web</Text>
        <Text style={styles.text}>
          Votre compte et votre progression sont synchronisés entre l'application mobile et le site web.
        </Text>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => Linking.openURL(WEB_URL)}>
          <Text style={styles.secondaryButtonText}>Ouvrir le site web</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Text style={styles.logoutText}>Se déconnecter</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: 16, paddingBottom: 40 },
  card: { backgroundColor: colors.white, borderRadius: radius.md, padding: 20, borderWidth: 1, borderColor: colors.border, marginBottom: 14, alignItems: 'center' },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.alt, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { fontSize: 30, fontWeight: '800', color: colors.primary },
  name: { fontSize: 20, fontWeight: '800', color: colors.navy },
  email: { fontSize: 14, color: colors.slate, marginTop: 2, marginBottom: 10 },
  badge: { backgroundColor: colors.alt, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 100 },
  badgeText: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  cardTitle: { fontSize: 17, fontWeight: '700', color: colors.navy, marginBottom: 8, alignSelf: 'flex-start' },
  text: { fontSize: 13, color: colors.slate, lineHeight: 20, alignSelf: 'flex-start' },
  secondaryButton: { backgroundColor: colors.alt, borderRadius: radius.sm, paddingVertical: 12, alignItems: 'center', marginTop: 14, alignSelf: 'stretch' },
  secondaryButtonText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  logoutButton: { backgroundColor: colors.dangerBg, borderRadius: radius.sm, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: '#FECDCA' },
  logoutText: { color: colors.danger, fontWeight: '700', fontSize: 15 },
})
