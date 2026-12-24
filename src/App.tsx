import { useRoutes, BrowserRouter } from 'react-router-dom'
import { DraftVerseProvider } from '@context/DraftVerseProvider'
import { Home } from '@pages/Home/HomePage'
import { NotFound } from '@pages/NotFound/NotFoundPage'
import './App.css'

const AppRoutes = () => {
  let routes = useRoutes([
    { path: '/', element: <Home /> },
    { path: '/wwe-2k-draft-verse', element: <Home /> },
    { path: '/*', element: <NotFound /> }
  ])

  return (
    routes
  )
}

function App() {
  return (
    <DraftVerseProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </DraftVerseProvider>
  )
}

export default App
