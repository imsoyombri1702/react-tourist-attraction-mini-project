import { SearchResults } from "./components/SearchResults";
import { useTripSearch } from "./hooks/useTripSearch";
import "./App.css";

// หน้าหลักที่ main.jsx นำไป render; รวมช่องค้นหาและส่ง state ไปยังส่วนแสดงผล
function App() {
  // useTripSearch เป็นแหล่ง state ของ input, ผลจาก Server และสถานะการค้นหา
  const {
    keywords,
    setKeywords,
    addKeyword,
    trips,
    isLoading,
    error,
  } = useTripSearch();

  return (
    <main className="app">
      <header className="search-header">
        <h1>เที่ยวไหนดี</h1>
        <label className="search-field">
          <span className="search-label">ค้นหาที่เที่ยว</span>
          {/* value อ่านจาก keywords; การพิมพ์เรียก setKeywords เพื่อเปลี่ยน state และค้นหาใหม่ */}
          <input
            type="search"
            value={keywords}
            onChange={(event) => setKeywords(event.target.value)}
            placeholder="หาที่เที่ยวแล้วไปกัน..."
            autoComplete="off"
          />
        </label>
      </header>
      {/* trips/isLoading/error มาจาก hook; hasSearched คำนวณจาก keywords */}
      {/* onSelectTag ส่ง callback เพิ่มหมวดหมู่จากการ์ดกลับไปอัปเดต input */}
      <SearchResults
        trips={trips}
        isLoading={isLoading}
        error={error}
        onSelectTag={addKeyword}
        hasSearched={Boolean(keywords.trim())}
      />
    </main>
  );
}

export default App;
