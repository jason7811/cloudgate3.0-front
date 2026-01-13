// Component Imports
import BlankLayout from '@layouts/BlankLayout'
import NotFound from '@views/NotFound'

const NotFoundPage = () => {
  // Vars
  const mode = 'light' // Static export에서는 기본값 사용

  return (
    <BlankLayout systemMode={mode}>
      <NotFound mode={mode} />
    </BlankLayout>
  )
}

export default NotFoundPage
