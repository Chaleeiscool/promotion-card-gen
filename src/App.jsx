import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Admin from './pages/Admin'
import Admin2 from './pages/Admin2'
import Preview from './pages/Preview'
import Promotions from './pages/Promotions'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Admin />} />
        <Route path="/form2" element={<Admin2 />} />
        <Route path="/preview" element={<Preview />} />
        <Route path="/promotions" element={<Promotions />} />
      </Routes>
    </BrowserRouter>
  )
}
