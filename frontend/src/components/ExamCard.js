import Link from 'next/link'

export default function ExamCard({ exam }) {
  const levelClass = exam.level === 'BAC' ? 'badge-secondary' : 'badge-soft'
  return (
    <div className="card-premium flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <span className={`badge-soft ${levelClass}`}>
          <i className="bi bi-mortarboard"></i> {exam.level}
        </span>
        <span className="text-xs text-slate-light font-medium">{exam.subject} · {exam.year}</span>
      </div>
      <h3 className="text-lg mb-2 leading-snug">{exam.title}</h3>
      {exam.description && <p className="text-sm text-slate mb-4 flex-1">{exam.description}</p>}
      <div className="flex items-center justify-between pt-3 border-t border-line mt-auto">
        <span className="text-xs text-slate-light">
          <i className="bi bi-patch-question me-1"></i>
          {exam.quiz_count ?? 0} question{(exam.quiz_count ?? 0) > 1 ? 's' : ''}
        </span>
        <Link href={`/annales/${exam.id}`} className="card-link-arrow">
          Voir le sujet <i className="bi bi-arrow-right"></i>
        </Link>
      </div>
    </div>
  )
}
