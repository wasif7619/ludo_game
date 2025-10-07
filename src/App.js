import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import First_page from "./First_page";
import SelectType from "./SelectType";
import Mainscreen from "./Mainscreen";

function App() {
  return (
    <>
      <Router>
        <Routes>
          <Route path="/" element={<First_page />} />
          <Route path="/SelectType" element={<SelectType />}/>
          <Route path="/Mainscreen" element={<Mainscreen />}/>
        </Routes>
      </Router>
    </>
  );
}

export default App;
