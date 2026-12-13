import { Route, Routes } from 'react-router-dom'

function App() {
  return (
    <Routes>
      <Route path="/" element={<h1 className="p-8 text-2xl font-semibold">AI Use Case Tracker</h1>} />
    </Routes>
  )
}

export default App
