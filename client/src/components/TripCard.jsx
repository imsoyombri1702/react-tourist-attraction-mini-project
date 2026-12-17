import { useEffect, useRef, useState } from "react";
import "./TripCard.css";

// จำกัด description ไม่เกิน maxLength ตัวอักษร โดยสงวน 1 ตำแหน่งให้เครื่องหมาย …
function truncateDescription(description, maxLength = 100) {
  const characters = Array.from(description);
  if (characters.length <= maxLength) {
    return description;
  }

  return `${characters.slice(0, maxLength - 1).join("")}…`;
}

// trip prop คือข้อมูลสถานที่หนึ่งรายการจาก response.data ของ Server
// onSelectTag เป็น callback ที่ App ส่งผ่าน SearchResults เพื่อเพิ่มหมวดลง input
export function TripCard({ trip, onSelectTag }) {
  // photos[0] ใช้เป็นภาพใหญ่; รูปที่เหลือใช้เป็นภาพเล็กประกอบ
  const [coverPhoto, ...additionalPhotos] = trip.photos;
  // copyStatus เป็น state เฉพาะการ์ดนี้ ใช้แจ้งผลการคัดลอก URL
  const [copyStatus, setCopyStatus] = useState("");
  // เก็บ id ของ timer ไว้ยกเลิกข้อความแจ้งเตือนก่อนหน้าหรือเมื่อการ์ดถูกถอดออก
  const copyStatusTimeout = useRef(null);

  // ยกเลิก timer ที่ยังทำงาน เพื่อไม่ให้ timer เก่าลบข้อความแจ้งเตือนรอบใหม่
  const clearCopyStatusTimeout = () => {
    if (copyStatusTimeout.current !== null) {
      window.clearTimeout(copyStatusTimeout.current);
      copyStatusTimeout.current = null;
    }
  };

  // React เรียก cleanup นี้เมื่อ TripCard ถูกถอดออกจากหน้าจอ
  useEffect(() => clearCopyStatusTimeout, []);

  // แสดงผลคัดลอกชั่วคราว แล้วซ่อนข้อความอัตโนมัติหลัง 2 วินาที
  const showCopyStatus = (message) => {
    clearCopyStatusTimeout();
    setCopyStatus(message);
    copyStatusTimeout.current = window.setTimeout(() => {
      setCopyStatus("");
      copyStatusTimeout.current = null;
    }, 2000);
  };

  // ใช้ trip.url จาก API เป็น URL ที่คัดลอก; แจ้งทั้งกรณีสำเร็จและ Clipboard API ปฏิเสธคำขอ
  const copyTripLink = async () => {
    clearCopyStatusTimeout();
    setCopyStatus("");
    try {
      await navigator.clipboard.writeText(trip.url);
      showCopyStatus("คัดลอกลิงก์แล้ว");
    } catch (copyError) {
      showCopyStatus(
        copyError instanceof Error
          ? `คัดลอกลิงก์ไม่สำเร็จ: ${copyError.message}`
          : "คัดลอกลิงก์ไม่สำเร็จ",
      );
    }
  };

  return (
    <article className="trip-card">
      {/* ภาพใหญ่และชื่อทริปใช้ url ของ trip เพื่อเปิดรายละเอียดในแท็บใหม่ */}
      <a
        className="trip-cover-link"
        href={trip.url}
        target="_blank"
        rel="noreferrer"
        aria-label={`อ่านทริป ${trip.title}`}
      >
        <img className="trip-cover" src={coverPhoto} alt="" />
      </a>

      <div className="trip-content">
        <h2>
          {/* title แสดงชื่อจาก Server; url เปิดรายละเอียดในแท็บใหม่ */}
          <a href={trip.url} target="_blank" rel="noreferrer">
            {trip.title}
          </a>
        </h2>
        <p className="trip-description">
          {truncateDescription(trip.description)}
        </p>
        <a className="read-more" href={trip.url} target="_blank" rel="noreferrer">
          อ่านต่อ
        </a>

        {/* tags เป็น array จาก Server; แสดงแต่ละค่าเป็นหมวดหมู่ของรายการนี้ */}
        <div className="trip-categories" role="group" aria-label="หมวดหมู่">
          <span className="category-label">หมวด</span>
          {/* แต่ละ tag จาก trip.tags เรียก callback เพื่อเพิ่มคำนั้นใน keywords */}
          <ul className="trip-tags">
            {trip.tags.map((tag) => (
              <li key={tag}>
                <button
                  type="button"
                  className="trip-tag-button"
                  onClick={() => onSelectTag(tag)}
                >
                  {tag}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* ใช้รูปที่เหลือจาก photos สูงสุด 3 รูป โดยไม่ใช้รูปใหญ่ซ้ำ */}
        <div className="trip-photos" aria-label="รูปภาพเพิ่มเติม">
          {additionalPhotos.slice(0, 3).map((photo) => (
            <img key={photo} src={photo} alt="" loading="lazy" />
          ))}
        </div>
      </div>

      {/* ปุ่มนี้คัดลอก trip.url; copyStatus ประกาศผลให้ผู้ใช้และ screen reader */}
      <div className="trip-copy-action">
        <button
          type="button"
          className="trip-copy-button"
          onClick={copyTripLink}
          aria-label={`คัดลอกลิงก์ ${trip.title}`}
          title="คัดลอกลิงก์"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10.6 13.4a4 4 0 0 0 5.7 0l2.1-2.1a4 4 0 0 0-5.7-5.7l-1.2 1.2" />
            <path d="M13.4 10.6a4 4 0 0 0-5.7 0l-2.1 2.1a4 4 0 0 0 5.7 5.7l1.2-1.2" />
          </svg>
        </button>
        {copyStatus && (
          <span className="copy-status" role="status">
            {copyStatus}
          </span>
        )}
      </div>
    </article>
  );
}
