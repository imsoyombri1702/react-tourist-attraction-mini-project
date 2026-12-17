import { TripCard } from "./TripCard";
import "./SearchResults.css";

// App ส่ง props มาให้: trips/isLoading/error จาก useTripSearch, hasSearched จาก keywords
// onSelectTag เป็น callback เดียวกับ addKeyword ใน useTripSearch สำหรับส่งหมวดกลับไปช่องค้นหา
export function SearchResults({
  trips,
  isLoading,
  error,
  hasSearched,
  onSelectTag,
}) {
  return (
    <section className="results" aria-live="polite">
      {/* แสดงสถานะ request; ข้อความไม่พบจะแสดงเมื่อค้นหาแล้วแต่ Server คืน array ว่าง */}
      {isLoading && <p className="status-message">กำลังค้นหา...</p>}
      {error && <p className="status-message error-message">{error}</p>}
      {!isLoading && !error && hasSearched && trips.length === 0 && (
        <p className="status-message">ไม่พบสถานที่ท่องเที่ยวที่ค้นหา</p>
      )}
      {/* trip แต่ละตัวคือ object จาก response.data; eid จาก Server ใช้เป็น key ของ React */}
      {/* ส่ง object และ callback เลือกหมวดหมู่ลงไปยัง TripCard */}
      {trips.map((trip) => (
        <TripCard key={trip.eid} trip={trip} onSelectTag={onSelectTag} />
      ))}
    </section>
  );
}
