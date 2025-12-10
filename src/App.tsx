import { HashRouter, Routes, Route } from 'react-router-dom';
import Management from './pages/Management';
import Lottery from './pages/Lottery';

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Management />} />
        <Route path="/lottery" element={<Lottery />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
