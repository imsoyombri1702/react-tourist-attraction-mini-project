import { useEffect, useState } from "react";
import { searchTrips } from "../services/trips";

// รวม state และ lifecycle ของการค้นหาไว้ให้ App ใช้โดยไม่ต้องจัดการ fetch เอง
export function useTripSearch() {
  // keywords เป็นค่าของ input ใน App; setKeywords ใช้ทั้งตอนพิมพ์และตอนเลือกหมวดหมู่
  const [keywords, setKeywords] = useState("");
  // trips เก็บ array ที่ service ดึงมาจาก response.data ของ Server
  const [trips, setTrips] = useState([]);
  // isLoading และ error ส่งให้ SearchResults แสดงสถานะของ request ปัจจุบัน
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // callback นี้ถูกส่งผ่าน App และ SearchResults ไปยังปุ่มแต่ละหมวดใน TripCard
  const addKeyword = (keyword) => {
    const selectedKeyword = keyword.trim().replace(/\s+/g, " ");
    if (!selectedKeyword) {
      return;
    }

    // ใช้ functional updater เพื่อเช็กกับ input ล่าสุดและไม่เพิ่มหมวดเดิมซ้ำ
    setKeywords((currentKeywords) => {
      const currentQuery = currentKeywords.trim().replace(/\s+/g, " ");
      const normalizedQuery = currentQuery.toLocaleLowerCase();
      const normalizedKeyword = selectedKeyword.toLocaleLowerCase();

      if (` ${normalizedQuery} `.includes(` ${normalizedKeyword} `)) {
        return currentKeywords;
      }

      return currentQuery
        ? `${currentQuery} ${selectedKeyword}`
        : selectedKeyword;
    });
  };

  useEffect(() => {
    // keywords เปลี่ยนทั้งจากการพิมพ์และเลือกหมวด; ค่าว่างส่งเป็น keywords= เพื่อดึงทั้งหมด
    const query = keywords.trim();
    setError("");
    setTrips([]);
    setIsLoading(true);
    const controller = new AbortController();
    // หน่วง 250ms ลดการยิง request ทุกครั้งระหว่างพิมพ์
    const timeoutId = window.setTimeout(async () => {
      try {
        // ส่ง query และ signal ยกเลิก request ไปยัง service; ผลลัพธ์จะกลายเป็น state trips
        const results = await searchTrips(query, controller.signal);
        setTrips(results);
      } catch (requestError) {
        // การยกเลิก request เป็นเรื่องปกติเมื่อพิมพ์คำใหม่ จึงไม่แสดงเป็น error
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "ไม่สามารถค้นหาข้อมูลได้");
        }
      } finally {
        // ไม่ปิด loading ของ request ใหม่ด้วยผลลัพธ์จาก request ที่ถูกยกเลิก
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 250);

    return () => {
      // ยกเลิก timer และ request เก่าเมื่อ query เปลี่ยนหรือ component ถูกถอดออก
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [keywords]);

  // App นำค่าที่คืนไปผูก input และส่งผลลัพธ์/สถานะต่อให้ SearchResults
  return { keywords, setKeywords, addKeyword, trips, isLoading, error };
}
