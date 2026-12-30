import { useCallback, useEffect, useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Linking, Alert,
} from 'react-native'
import { examAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { colors, radius } from '../theme'

export default function ExamScreen({ route, navigation }: any) {
  const { id } = route.params
  const { user } = useAuth()
  const [exam, setExam] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    examAPI
      .getById(id)
      .then((res) => setExam(res.data))
      .catch(() => setExam(null))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  const openLink = async (url, label) => {
    if (!url) return Alert.alert('Indisponible', `${label} n'est pas encore disponible pour ce sujet.`)
    try {
      await Linking.openURL(url)
    } catch {
      Alert.alert('Erreur', 'Impossible d\'ouvrir le lien.')
    }
  }

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
  }
  if (!exam) {
    return <View style={styles.center}><Text style={{ color: colors.slate }}>Sujet introuvable.</Text></View>
  }

  const quizzes = exam.quizzes || []
  const chapters = [...new Set(quizzes.map((q) => q.chapter).filter(Boolean))]

  return (
    <ScrollView style={styles.safe} contentContainerStyle={styles.container}>
      <View style={styles.badges}>
        <View style={styles.badge}><Text style={styles.badgeText}>{exam.level}</Text></View>
        <View style={[styles.badge, { backgroundColor: colors.navy }]}><Text style={[styles.badgeText, { color: '#fff' }]}>{exam.subject}</Text></View>
        <View style={[styles.badge, { backgroundColor: colors.successBg }]}><Text style={[styles.badgeText, { color: colors.success }]}>{exam.year}</Text></View>
      </View>

      <Text style={styles.title}>{exam.title}</Text>
      {exam.description ? <Text style={styles.desc}>{exam.description}</Text> : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Documents</Text>
        <TouchableOpacity style={styles.primaryButton} onPress={() => openLink(exam.file_url, 'Le sujet')}>
          <Text style={styles.primaryButtonText}>Télécharger le sujet</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => openLink(exam.correction_url, 'Le corrigé')}>
          <Text style={styles.secondaryButtonText}>Télécharger le corrigé</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Quiz d'entraînement</Text>
        <Text style={styles.cardText}>
          {quizzes.length} question{quizzes.length > 1 ? 's' : ''} sur ce sujet. La correction s'affiche à la fin.
        </Text>
        {chapters.length > 0 && (
          <View style={styles.chapterRow}>
            {chapters.map((c) => (
              <View key={c} style={styles.chapterChip}><Text style={styles.chapterText}>{c}</Text></View>
            ))}
          </View>
        )}
        {quizzes.length > 0 ? (
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation.navigate('Quiz', { examId: exam.id, title: exam.title, quizzes })}
          >
            <Text style={styles.primaryButtonText}>Commencer le quiz</Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.muted}>Aucun quiz disponible pour ce sujet.</Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Informations</Text>
        <Row label="Niveau" value={exam.level} />
        <Row label="Matière" value={exam.subject} />
        <Row label="Année" value={String(exam.year)} />
        <Row label="Questions" value={String(quizzes.length)} />
        {exam.author_name ? <Row label="Publié par" value={exam.author_name} /> : null}
        {user?.role === 'teacher' ? (
          <Text style={styles.muted}>Connectez-vous sur le site web pour modifier ce sujet.</Text>
        ) : null}
      </View>
    </ScrollView>
  )
}

function Row({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  container: { padding: 16, paddingBottom: 40 },
  badges: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  badge: { backgroundColor: colors.alt, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100 },
  badgeText: { color: colors.primary, fontSize: 11, fontWeight: '700' },
  title: { fontSize: 22, fontWeight: '800', color: colors.navy, marginBottom: 6 },
  desc: { fontSize: 14, color: colors.slate, lineHeight: 21, marginBottom: 16 },
  card: { backgroundColor: colors.white, borderRadius: radius.md, padding: 16, borderWidth: 1, borderColor: colors.border, marginBottom: 14 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: colors.navy, marginBottom: 8 },
  cardText: { fontSize: 13, color: colors.slate, marginBottom: 10 },
  primaryButton: { backgroundColor: colors.primary, borderRadius: radius.sm, paddingVertical: 13, alignItems: 'center', marginTop: 8 },
  primaryButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  secondaryButton: { backgroundColor: colors.alt, borderRadius: radius.sm, paddingVertical: 13, alignItems: 'center', marginTop: 8 },
  secondaryButtonText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  chapterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 6 },
  chapterChip: { backgroundColor: colors.alt, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100 },
  chapterText: { color: colors.primary, fontSize: 11, fontWeight: '600' },
  muted: { fontSize: 13, color: colors.slateLight, marginTop: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { fontSize: 13, color: colors.slate },
  rowValue: { fontSize: 13, fontWeight: '700', color: colors.navy },
})
