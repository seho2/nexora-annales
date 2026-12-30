import { useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator,
} from 'react-native'
import { quizAPI } from '../services/api'
import { colors, radius } from '../theme'

export default function QuizScreen({ route, navigation }: any) {
  const { examId, title, quizzes } = route.params
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const current = quizzes[index]
  const answeredCount = Object.keys(answers).length

  const choose = (option) => setAnswers((a) => ({ ...a, [current.id]: option }))

  const finish = async () => {
    setBusy(true)
    setError('')
    try {
      const payload = {
        exam_id: Number(examId),
        answers: quizzes
          .filter((q) => answers[q.id] !== undefined)
          .map((q) => ({ quiz_id: q.id, answer: answers[q.id] })),
      }
      const res = await quizAPI.submit(payload)
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.message || "Impossible d'envoyer les réponses")
    } finally {
      setBusy(false)
    }
  }

  const replay = () => {
    setAnswers({})
    setIndex(0)
    setResult(null)
    setError('')
  }

  if (result) {
    return (
      <ScrollView style={styles.safe} contentContainerStyle={styles.container}>
        <View style={styles.scoreCard}>
          <Text style={styles.scoreLabel}>Votre résultat</Text>
          <Text style={styles.scoreValue}>{result.percentage}%</Text>
          <Text style={styles.scoreSub}>{result.correct} / {result.total} bonnes réponses</Text>
        </View>

        <Text style={styles.sectionTitle}>Correction détaillée</Text>
        {result.results.map((r, i) => {
          const quiz = quizzes.find((q) => q.id === r.quiz_id)
          return (
            <View key={r.quiz_id} style={[styles.correction, { backgroundColor: r.is_correct ? colors.successBg : colors.dangerBg, borderColor: r.is_correct ? '#ABEFC6' : '#FECDCA' }]}>
              <Text style={styles.correctionQ}>{i + 1}. {quiz?.question}</Text>
              <Text style={styles.correctionLine}>Votre réponse : <Text style={styles.bold}>{r.selected_answer ?? 'Aucune'}</Text></Text>
              {!r.is_correct && (
                <Text style={styles.correctionLine}>Bonne réponse : <Text style={styles.bold}>{r.correct_answer}</Text></Text>
              )}
              {r.explanation ? <Text style={styles.correctionWhy}>{r.explanation}</Text> : null}
            </View>
          )
        })}

        <TouchableOpacity style={styles.primaryButton} onPress={replay}>
          <Text style={styles.primaryButtonText}>Rejouer</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.goBack()}>
          <Text style={styles.secondaryButtonText}>Retour au sujet</Text>
        </TouchableOpacity>
      </ScrollView>
    )
  }

  return (
    <ScrollView style={styles.safe} contentContainerStyle={styles.container}>
      <Text style={styles.quizTitle}>{title}</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.topRow}>
        <Text style={styles.counter}>Question {index + 1} / {quizzes.length}</Text>
        <Text style={styles.counter}>{answeredCount} répondue{answeredCount > 1 ? 's' : ''}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${((index + 1) / quizzes.length) * 100}%` }]} />
      </View>

      {current?.chapter ? <Text style={styles.chapter}>{current.chapter}</Text> : null}
      <Text style={styles.question}>{current?.question}</Text>

      {(current?.options || []).map((opt) => {
        const selected = answers[current.id] === opt
        return (
          <TouchableOpacity
            key={opt}
            style={[styles.option, selected && styles.optionSelected]}
            onPress={() => choose(opt)}
            activeOpacity={0.8}
          >
            <View style={[styles.radio, selected && { borderColor: colors.primary }]}>
              {selected ? <View style={styles.radioDot} /> : null}
            </View>
            <Text style={[styles.optionText, selected && { color: colors.navy, fontWeight: '700' }]}>{opt}</Text>
          </TouchableOpacity>
        )
      })}

      <View style={styles.navRow}>
        <TouchableOpacity
          style={[styles.secondaryButton, { flex: 1, marginTop: 0, opacity: index === 0 ? 0.4 : 1 }]}
          disabled={index === 0}
          onPress={() => setIndex((i) => Math.max(0, i - 1))}
        >
          <Text style={styles.secondaryButtonText}>‹ Précédent</Text>
        </TouchableOpacity>
        {index < quizzes.length - 1 ? (
          <TouchableOpacity style={[styles.primaryButton, { flex: 1, marginTop: 0 }]} onPress={() => setIndex((i) => i + 1)}>
            <Text style={styles.primaryButtonText}>Suivant ›</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.primaryButton, { flex: 1, marginTop: 0, opacity: busy || answeredCount === 0 ? 0.5 : 1 }]}
            onPress={finish}
            disabled={busy || answeredCount === 0}
          >
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Terminer</Text>}
          </TouchableOpacity>
        )}
      </View>
      {index === quizzes.length - 1 && answeredCount < quizzes.length ? (
        <Text style={styles.hint}>Les questions sans réponse comptent comme fausses.</Text>
      ) : null}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: 16, paddingBottom: 40 },
  quizTitle: { fontSize: 15, fontWeight: '700', color: colors.navy, marginBottom: 10 },
  error: { backgroundColor: colors.dangerBg, color: colors.danger, borderRadius: radius.sm, padding: 10, fontSize: 13, marginBottom: 10 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  counter: { fontSize: 14, color: colors.slate },
  track: { height: 8, borderRadius: 100, backgroundColor: colors.alt, overflow: 'hidden', marginBottom: 18 },
  fill: { height: '100%', backgroundColor: colors.primary, borderRadius: 100 },
  chapter: { alignSelf: 'flex-start', backgroundColor: colors.alt, color: colors.primary, fontSize: 11, fontWeight: '700', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, marginBottom: 10, overflow: 'hidden' },
  question: { fontSize: 20, fontWeight: '800', color: colors.navy, marginBottom: 16, lineHeight: 27 },
  option: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderWidth: 2, borderColor: colors.border, borderRadius: radius.md, padding: 14, marginBottom: 10 },
  optionSelected: { borderColor: colors.primary, backgroundColor: colors.alt },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.slateLight, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  optionText: { flex: 1, fontSize: 15, color: colors.slate },
  navRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  primaryButton: { backgroundColor: colors.primary, borderRadius: radius.sm, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  primaryButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  secondaryButton: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.sm, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  secondaryButtonText: { color: colors.navy, fontWeight: '700', fontSize: 15 },
  hint: { fontSize: 12, color: colors.slateLight, marginTop: 10 },
  scoreCard: { backgroundColor: colors.white, borderRadius: radius.md, padding: 22, alignItems: 'center', borderWidth: 1, borderColor: colors.border, marginBottom: 18 },
  scoreLabel: { fontSize: 13, color: colors.slate },
  scoreValue: { fontSize: 46, fontWeight: '800', color: colors.navy, marginVertical: 4 },
  scoreSub: { color: colors.success, fontWeight: '700', fontSize: 14 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: colors.navy, marginBottom: 10 },
  correction: { borderWidth: 1, borderRadius: radius.md, padding: 14, marginBottom: 10 },
  correctionQ: { fontSize: 14, fontWeight: '700', color: colors.navy, marginBottom: 6 },
  correctionLine: { fontSize: 13, color: colors.slate, marginBottom: 2 },
  correctionWhy: { fontSize: 12, color: colors.slate, marginTop: 4, lineHeight: 18 },
  bold: { fontWeight: '700', color: colors.navy },
})
