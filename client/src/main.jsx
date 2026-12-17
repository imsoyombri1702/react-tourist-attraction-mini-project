import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// จุดเริ่มต้นของ React: ผูก App เข้ากับ element #root ที่ประกาศใน client/index.html
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
