import { SURVEY_MOCK_DATA } from '@/app/(dashboard)/brand/survey/_components/shared/mockData'

// Static export 환경용: 동적 route에 대한 정적 params 생성
export async function generateStaticParams() {
  return SURVEY_MOCK_DATA.map(s => ({ surveyId: String(s.id) }))
}

export default function SurveyPreviewRedirect({ params }) {
  const surveyId = params?.surveyId
  const href = `/survey/preview?surveyId=${surveyId}`

  return (
    <html>
      <head>
        <meta httpEquiv='refresh' content={`0; url=${href}`} />
      </head>
      <body>
        <p>
          Redirecting to <a href={href}>{href}</a>
        </p>
      </body>
    </html>
  )
}
