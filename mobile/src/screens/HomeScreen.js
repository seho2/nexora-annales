import { useCallback, useEffect, useState } from 'react'
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, ScrollView,
  ActivityIndicator, RefreshControl, TextInput,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../context/AuthContext'
import { examAPI, statsAPI } from '../services/api'
import { colors, radius } from '../theme'

export default function HomeScreen({ navigation }: any) {
  const { user } = useAuth()
  const [exams, setExams] = useState([])
  const [meta, setMeta] = useState({ subjects: [] })
  const [stats, setStats] = useState(null)
  const [level, setLevel] = useState('')
  const [subject, setSubject] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const loadExams = useCallback(async () => {
    const params = {}
    if (level) params.level = level
    if (subject) params.subject = subject
    if (search.trim()) params.search = search.trim()
    const res = await examAPI.getAll(params)
    setExams(res.data || [])
  }, [level, subject, search])

  const loadAll = useCallback(async () => {
    setError('')
    try {
      await Promise.all([
        loadExams(),
        examAPI.getMeta().then((res) => setMeta(res.data)),
        statsAPI.getMine().then((res) => setStats(res.data)),
      ])
    } catch (err) {
      setError('Impossible de charger les données. Vérifiez votre connexion.')
    }
  }, [loadExams])

  useEffect(() => {
    setLoading(true)
    loadAll().finally(() => setLoading(false))
  }, [loadAll])

  const onRefresh = async () => {
    setRefreshing(true)
    await loadAll()
    setRefreshing(false)
  }

  const renderExam = ({ item }) => (
    <TouchableOpacity style={styles.examCard} activeOpacity={0.8} onPress={() => navigation.navigate('Exam', { id: item.id })}>
      <View style={styles.examTop}>
        <View style={[styles.badge, item.level === 'BAC' && { backgroundColor: '#F4F0FF' }]}>
          <Text style={[styles.badgeText, item.level === 'BAC' && { color: colors.secondary }]}>{item.level}</Text>
        </View>
        <Text style={styles.examMeta}>{item.subject} · {item.year}</Text>
      </View>
      <Text style={styles.examTitle}>{item.title}</Text>
      {item.description ? <Text style={styles.examDesc} numberOfLines={2}>{item.description}</Text> : null}
      <View style={styles.examFooter}>
        <Text style={styles.quizCount}>{item.quiz_count || 0} question{item.quiz_count > 1 ? 's' : ''}</Text>
        <Text style={styles.examLink}>Voir le sujet ›</Text>
      </View>
    </TouchableOpacity>
  )

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <FlatList
        data={exams}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderExam}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListHeaderComponent={
          <View>
            <Text style={styles.hello}>Bonjour, {user?.name?.split(' ')[0]} 👋</Text>
            {error ? <Text style={styles.error}>{error}</Text> : null}

            {stats && (
              <View style={styles.progressCard}>
                <View style={styles.progressTop}>
                  <View>
                    <Text style={styles.progressLabel}>Taux de réussite</Text>
                    <Text style={styles.progressValue}>{stats.totals.successRate}%</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.progressLabel}>Quiz réalisés</Text>
                    <Text style={styles.progressValue}>{stats.totals.attempts}</Text>
                  </View>
                </View>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${stats.totals.successRate}%` }]} />
                </View>
                <Text style={styles.progressHint}>
                  {stats.weakChapters.length
                    ? `${stats.weakChapters.length} chapitre${stats.weakChapters.length > 1 ? 's' : ''} à revoir`
                    : stats.totals.answered
                    ? 'Aucun chapitre faible détecté'
                    : 'Faites un quiz pour suivre votre progression'}
                </Text>
              </View>
            )}

            <TextInput
              style={styles.search}
              placeholder="Rechercher un sujet..."
              placeholderTextColor={colors.slateLight}
              value={search}
              onChangeText={setSearch}
            />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
              {[{ v: '', l: 'Tous niveaux' }, { v: 'BEPC', l: 'BEPC' }, { v: 'BAC', l: 'BAC' }].map((o) => (
                <TouchableOpacity
                  key={o.v}
                  style={[styles.chip, level === o.v && styles.chipActive]}
                  onPress={() => setLevel(o.v)}
                >
                  <Text style={[styles.chipText, level === o.v && styles.chipTextActive]}>{o.l}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              <TouchableOpacity style={[styles.chip, subject === '' && styles.chipActive]} onPress={() => setSubject('')}>
                <Text style={[styles.chipText, subject === '' && styles.chipTextActive]}>Toutes matières</Text>
              </TouchableOpacity>
              {(meta.subjects || []).map((s) => (
                <TouchableOpacity key={s} style={[styles.chip, subject === s && styles.chipActive]} onPress={() => setSubject(s)}>
                  <Text style={[styles.chipText, subject === s && styles.chipTextActive]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.sectionTitle}>
              {exams.length} sujet{exams.length > 1 ? 's' : ''} disponible{exams.length > 1 ? 's' : ''}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Aucun sujet trouvé</Text>
            <Text style={styles.emptyText}>Essayez d'autres filtres.</Text>
          </View>
        }
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  list: { padding: 16, paddingBottom: 32 },
  hello: { fontSize: 22, fontWeight: '800', color: colors.navy, marginBottom: 12 },
  error: { backgroundColor: colors.dangerBg, color: colors.danger, borderRadius: radius.sm, padding: 10, fontSize: 13, marginBottom: 12 },
  progressCard: { backgroundColor: colors.white, borderRadius: radius.md, padding: 16, borderWidth: 1, borderColor: colors.border, marginBottom: 16 },
  progressTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  progressLabel: { fontSize: 12, color: colors.slate },
  progressValue: { fontSize: 24, fontWeight: '800', color: colors.navy, marginTop: 2 },
  track: { height: 10, borderRadius: 100, backgroundColor: colors.alt, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.primary, borderRadius: 100 },
  progressHint: { fontSize: 12, color: colors.slate, marginTop: 8 },
  search: { borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, color: colors.navy, backgroundColor: colors.white, marginBottom: 12 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 100, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, marginRight: 8 },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.slate, fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: colors.navy, marginBottom: 10 },
  examCard: { backgroundColor: colors.white, borderRadius: radius.md, padding: 16, borderWidth: 1, borderColor: colors.border, marginBottom: 12 },
  examTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  badge: { backgroundColor: colors.alt, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 100 },
  badgeText: { color: colors.primary, fontSize: 11, fontWeight: '700' },
  examMeta: { color: colors.slateLight, fontSize: 12 },
  examTitle: { fontSize: 16, fontWeight: '700', color: colors.navy, marginBottom: 4 },
  examDesc: { fontSize: 13, color: colors.slate, lineHeight: 19, marginBottom: 6 },
  examFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10, marginTop: 6 },
  quizCount: { fontSize: 12, color: colors.slateLight },
  examLink: { fontSize: 13, fontWeight: '700', color: colors.primary },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.navy },
  emptyText: { fontSize: 13, color: colors.slate, marginTop: 4 },
})
