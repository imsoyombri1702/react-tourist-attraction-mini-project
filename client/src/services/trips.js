// Endpoint ของ Express API ที่ประกาศ route GET /trips ไว้ใน server/app.js
const API_URL = "http://localhost:4001/trips";

// รับ query และ AbortSignal จาก useTripSearch; server/app.js ค้นข้อมูลใน server/db.js
export async function searchTrips(keywords, signal) {
  // URLSearchParams เข้ารหัส query; ค่าว่างยังส่งเป็น ?keywords= เพื่อขอข้อมูลทั้งหมด
  const params = new URLSearchParams({ keywords });
  const response = await fetch(`${API_URL}?${params}`, { signal });

  if (!response.ok) {
    throw new Error(`การค้นหาล้มเหลว (${response.status})`);
  }

  const result = await response.json();
  // server/app.js ส่งรายการที่ค้นพบกลับเป็น { data: [...] }; ตรวจรูปแบบก่อนส่งให้ hook
  if (!Array.isArray(result.data)) {
    throw new Error("รูปแบบข้อมูลจากเซิร์ฟเวอร์ไม่ถูกต้อง");
  }

  return result.data;
}
