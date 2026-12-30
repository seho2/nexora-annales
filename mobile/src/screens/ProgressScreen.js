import { useCallback, useEffect, useState } from 'react'
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native'
import { useAuth } from '../context/AuthContext'
import { statsAPI } from '../services/api'
import { colors, radius } from '../theme'

const STATUS = {
  weak: { label: 'À revoir', bg: colors.dangerBg, fg: colors.danger },
  ok: { label: 'En progrès', bg: colors.warningBg, fg: colors.warning },
  mastered: { label: 'Maîtrisé', bg: colors.successBg, fg: colors.success },
  todo: { label: 'Non testé', bg: colors.alt, fg: colors.slate },
}

export default function ProgressScreen() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setError('')
    try {
      const res = await statsAPI.getMine()
      setStats(res.data)
    } catch {
      setError('Impossible de charger la progression.')
    }
  }, [])

  useEffect(() => {
    setLoading(true)
    load().finally(() => setLoading(false))
  }, [load])

  const onRefresh = async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
  }

  const t = stats?.totals

  return (
    <ScrollView
      style={styles.safe}
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {stats && (
        <>
          <View style={styles.statsGrid}>
            <StatCard label="Taux de réussite" value={`${t.successRate}%`} />
            <StatCard label="Questions répondues" value={String(t.answered)} />
            <StatCard label="Quiz réalisés" value={String(t.attempts)} />
            <StatCard label="Sujets commencés" value={`${t.examsAttempted}/${t.totalExams}`} />
          </View>

          {stats.weakChapters.length > 0 && (
            <View style={[styles.card, { borderLeftWidth: 4, borderLeftColor: colors.danger }]}>
              <Text style={styles.cardTitle}>À travailler en priorité</Text>
              {stats.weakChapters.map((c) => (
                <View key={c.id} style={styles.weakRow}>
                  <Text style={styles.weakName}>{c.chapter}</Text>
                  <Text style={styles.weakMeta}>{c.subject} · {c.successRate}%</Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Résultats par matière</Text>
            {stats.bySubject.length === 0 ? (
              <Text style={styles.muted}>Aucun résultat pour le moment. Faites un quiz pour commencer.</Text>
            ) : (
              stats.bySubject.map((s) => (
                <View key={s.subject} style={{ marginBottom: 12 }}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.subjectName}>{s.subject}</Text>
                    <Text style={styles.subjectRate}>{s.successRate}% ({s.correct}/{s.answered})</Text>
                  </View>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${s.successRate}%`, backgroundColor: s.successRate >= 80 ? colors.success : s.successRate < 60 ? '#DC6803' : colors.primary }]} />
                  </View>
                </View>
              ))
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Chapitres</Text>
            {stats.chapters.map((c) => {
              const st = STATUS[c.status] || STATUS.todo
              return (
                <View key={c.id} style={styles.chapterRow}>
                  <View style={{ flex: 1, marginRight: 10 }}>
                    <Text style={styles.chapterName}>{c.chapter}</Text>
                    <Text style={styles.chapterMeta}>{c.subject} · {c.level} · {c.answered ? `${c.correct}/${c.answered}` : `${c.total_questions} question${c.total_questions > 1 ? 's' : ''}`}</Text>
                    <View style={[styles.track, { marginTop: 6, marginBottom: 0 }]}>
                      <View style={[styles.fill, { width: `${c.answered ? c.successRate : 0}%`, backgroundColor: c.successRate >= 80 ? colors.success : c.answered > 0 && c.successRate < 60 ? '#DC6803' : colors.primary }]} />
                    </View>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: st.bg }]}>
                    <Text style={[styles.statusText, { color: st.fg }]}>{st.label}</Text>
                  </View>
                </View>
              )
            })}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Derniers quiz</Text>
            {stats.recentAttempts.length === 0 ? (
              <Text style={styles.muted}>Aucun quiz réalisé pour l'instant.</Text>
            ) : (
              stats.recentAttempts.map((a) => (
                <View key={a.attempt_id} style={styles.attemptRow}>
                  <View style={{ flex: 1, marginRight: 10 }}>
                    <Text style={styles.attemptTitle} numberOfLines={2}>{a.title}</Text>
                    <Text style={styles.attemptMeta}>{a.correct}/{a.total} · {new Date(a.created_at).toLocaleDateString('fr-FR')}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: a.score >= 80 ? colors.successBg : a.score < 60 ? colors.dangerBg : colors.warningBg }]}>
                    <Text style={[styles.statusText, { color: a.score >= 80 ? colors.success : a.score < 60 ? colors.danger : colors.warning }]}>{a.score}%</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </>
      )}
    </ScrollView>
  )
}

function StatCard({ label, value }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  container: { padding: 16, paddingBottom: 40 },
  error: { backgroundColor: colors.dangerBg, color: colors.danger, borderRadius: radius.sm, padding: 10, fontSize: 13, marginBottom: 12 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  statCard: { width: '48%', backgroundColor: colors.white, borderRadius: radius.md, padding: 14, borderWidth: 1, borderColor: colors.border },
  statValue: { fontSize: 24, fontWeight: '800', color: colors.navy },
  statLabel: { fontSize: 12, color: colors.slate, marginTop: 2 },
  card: { backgroundColor: colors.white, borderRadius: radius.md, padding: 16, borderWidth: 1, borderColor: colors.border, marginBottom: 14 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: colors.navy, marginBottom: 12 },
  muted: { fontSize: 13, color: colors.slate },
  weakRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  weakName: { fontSize: 14, fontWeight: '600', color: colors.navy, flex: 1, marginRight: 8 },
  weakMeta: { fontSize: 12, color: colors.danger },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  subjectName: { fontSize: 14, fontWeight: '600', color: colors.navy },
  subjectRate: { fontSize: 12, color: colors.slate },
  track: { height: 8, borderRadius: 100, backgroundColor: colors.alt, overflow: 'hidden', marginBottom: 4 },
  fill: { height: '100%', borderRadius: 100 },
  chapterRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  chapterName: { fontSize: 14, fontWeight: '600', color: colors.navy },
  chapterMeta: { fontSize: 12, color: colors.slate, marginTop: 2 },
  statusBadge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 100 },
  statusText: { fontSize: 11, fontWeight: '700' },
  attemptRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  attemptTitle: { fontSize: 14, fontWeight: '600', color: colors.navy },
  attemptMeta: { fontSize: 12, color: colors.slate, marginTop: 2 },
})
