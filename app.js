
/* ==================================================
   HOTEL MANAGEMENT SYSTEM
   7 TABLES - CHEN ER DIAGRAM
   Frontend - LocalStorage
   No SQL Server / No API
================================================== */

const emptyData = {
  customers: [],
  bookings: [],
  "booking-detail": [],
  payments: [],
  "room-types": [],
  rooms: [],
  housekeeping: []
};

let data = cloneEmptyData();

const STORAGE_KEY = "HotelFlow_Data";

/* ==================================================
   DATABASE SCHEMA
================================================== */

const schema = {
  customers: {
    title: "ข้อมูลลูกค้า",
    table: "CUSTOMER",
    description: "จัดการข้อมูลลูกค้าที่ใช้บริการโรงแรม",
    fields: [
      ["CustomerID", "รหัสลูกค้า", "number", "PK"],
      ["FirstName", "ชื่อ", "text"],
      ["LastName", "นามสกุล", "text"],
      ["Phone", "เบอร์โทรศัพท์", "tel"],
      ["Email", "อีเมล", "email"]
    ]
  },

  bookings: {
    title: "รายการจอง",
    table: "BOOKING",
    description: "จัดการรายการจองห้องพักของลูกค้า",
    fields: [
      ["BookingID", "รหัสการจอง", "number", "PK"],
      ["CustomerID", "ลูกค้า", "select", "FK"],
      ["BookingDate", "วันที่ทำรายการจอง", "date"],
      ["BookingStatus", "สถานะการจอง", "status"]
    ]
  },

  "booking-detail": {
    title: "รายละเอียดการจอง",
    table: "BOOKING_DETAIL",
    description: "จัดการห้องพักและช่วงเวลาของแต่ละรายการจอง",
    fields: [
      ["DetailID", "รหัสรายละเอียด", "number", "PK"],
      ["BookingID", "รายการจอง", "select", "FK"],
      ["RoomID", "ห้องพัก", "select", "FK"],
      ["CheckInDate", "วันที่เข้าพัก", "date"],
      ["CheckOutDate", "วันที่ออก", "date"],
      ["PricePerNight", "ราคาต่อคืน", "number"],
      ["ActualCheckIn", "เวลาเข้าพักจริง", "datetime"],
      ["ActualCheckOut", "เวลาออกจริง", "datetime"]
    ]
  },

  payments: {
    title: "การชำระเงิน",
    table: "PAYMENT",
    description: "บันทึกและตรวจสอบการชำระเงินของลูกค้า",
    fields: [
      ["PaymentID", "รหัสการชำระเงิน", "number", "PK"],
      ["BookingID", "รายการจอง", "select", "FK"],
      ["Amount", "จำนวนเงิน", "number"],
      ["PaymentDate", "วันที่ชำระเงิน", "date"],
      ["PaymentMethod", "วิธีชำระเงิน", "paymentMethod"],
      ["PaymentStatus", "สถานะการชำระเงิน", "paymentStatus"]
    ]
  },

  "room-types": {
    title: "ประเภทห้องพัก",
    table: "ROOM_TYPE",
    description: "กำหนดประเภทห้อง จำนวนผู้เข้าพัก และราคาพื้นฐาน",
    fields: [
      ["RoomTypeID", "รหัสประเภทห้อง", "number", "PK"],
      ["TypeName", "ชื่อประเภทห้อง", "text"],
      ["Capacity", "จำนวนผู้เข้าพัก", "number"],
      ["BasePrice", "ราคาพื้นฐาน", "number"]
    ]
  },

  rooms: {
    title: "จัดการห้องพัก",
    table: "ROOM",
    description: "จัดการหมายเลขห้อง ประเภทห้อง และสถานะห้องพัก",
    fields: [
      ["RoomID", "รหัสห้อง", "number", "PK"],
      ["RoomTypeID", "ประเภทห้อง", "select", "FK"],
      ["RoomNumber", "หมายเลขห้อง", "text"],
      ["RoomStatus", "สถานะห้อง", "roomStatus"]
    ]
  },

  housekeeping: {
    title: "สถานะแม่บ้าน",
    table: "HOUSEKEEPING_STATUS",
    description: "ติดตามสถานะการทำความสะอาดของแต่ละห้อง",
    fields: [
      ["HousekeepingID", "รหัสรายการแม่บ้าน", "number", "PK"],
      ["RoomID", "ห้องพัก", "select", "FK"],
      ["HousekeepingStatus", "สถานะการทำความสะอาด", "housekeepingStatus"],
      ["UpdatedAt", "วันที่อัปเดต", "datetime"]
    ]
  }
};

/* ==================================================
   MENU
================================================== */

const pageFiles = {
  "index.html": "dashboard",
  "customers.html": "customers",
  "bookings.html": "bookings",
  "booking-detail.html": "booking-detail",
  "payments.html": "payments",
  "room-types.html": "room-types",
  "rooms.html": "rooms",
  "housekeeping.html": "housekeeping"
};

const menu = [
  { key: "dashboard", label: "ภาพรวมระบบ", icon: "▦", href: "index.html" },
  { key: "customers", label: "ข้อมูลลูกค้า", icon: "♙", href: "customers.html" },
  { key: "room-types", label: "ประเภทห้องพัก", icon: "▤", href: "room-types.html" },
  { key: "rooms", label: "จัดการห้องพัก", icon: "▣", href: "rooms.html" },
  { key: "bookings", label: "รายการจอง", icon: "▧", href: "bookings.html" },
  { key: "booking-detail", label: "รายละเอียดการจอง", icon: "☷", href: "booking-detail.html" },
  { key: "payments", label: "การชำระเงิน", icon: "฿", href: "payments.html" },
  { key: "housekeeping", label: "สถานะแม่บ้าน", icon: "✧", href: "housekeeping.html" }
];

/* ==================================================
   LOAD / SAVE DATA
   ใช้ LocalStorage แทน SQL Server
================================================== */

function cloneEmptyData() {
  return JSON.parse(JSON.stringify(emptyData));
}

// โหลดข้อมูลจาก LocalStorage
function loadData() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (savedData) {
      const parsedData = JSON.parse(savedData);

      data = {
        ...cloneEmptyData(),
        ...parsedData
      };
    } else {
      data = cloneEmptyData();
      saveData();
    }
  } catch (error) {
    console.error("Load data error:", error);
    data = cloneEmptyData();
    saveData();
  }
}

// บันทึกข้อมูลลง LocalStorage
function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Save data error:", error);
    throw new Error("ไม่สามารถบันทึกข้อมูลได้ กรุณาตรวจสอบพื้นที่จัดเก็บ");
  }
}

// จำลอง API เดิมด้วย LocalStorage
// ทำให้ส่วนเพิ่ม แก้ไข และลบข้อมูลยังใช้โค้ดเดิมได้
async function api(method, url, body) {
  const parts = url.split("/").filter(Boolean);
  const key = parts[1];
  const id = parts[2];

  if (!data[key]) {
    throw new Error("ไม่พบตารางข้อมูล");
  }

  const config = schema[key];

  if (!config) {
    throw new Error("ไม่พบโครงสร้างตาราง");
  }

  const pkField = config.fields.find(field => field[3] === "PK");

  if (!pkField) {
    throw new Error("ไม่พบ Primary Key");
  }

  const pk = pkField[0];

  // GET
  if (method === "GET") {
    return data[key];
  }

  // POST
  if (method === "POST") {
    const duplicate = data[key].some(item =>
      String(item[pk]) === String(body[pk])
    );

    if (duplicate) {
      throw new Error("รหัสข้อมูลนี้มีอยู่แล้ว");
    }

    data[key].push(body);
    saveData();

    return body;
  }

  // PUT
  if (method === "PUT") {
    const index = data[key].findIndex(item =>
      String(item[pk]) === String(id)
    );

    if (index === -1) {
      throw new Error("ไม่พบข้อมูลที่ต้องการแก้ไข");
    }

    data[key][index] = {
      ...body,
      [pk]: data[key][index][pk]
    };

    saveData();

    return data[key][index];
  }

  // DELETE
  if (method === "DELETE") {
    const index = data[key].findIndex(item =>
      String(item[pk]) === String(id)
    );

    if (index === -1) {
      throw new Error("ไม่พบข้อมูลที่ต้องการลบ");
    }

    data[key].splice(index, 1);
    saveData();

    return { success: true };
  }

  throw new Error("ไม่รองรับคำสั่งนี้");
}

/* ==================================================
   GENERAL FUNCTIONS
================================================== */

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function currentPage() {
  const file = location.pathname.split("/").pop() || "index.html";
  return pageFiles[file] || "dashboard";
}

function getNextID(key) {
  const config = schema[key];
  const pk = config.fields.find(field => field[3] === "PK")[0];

  return Math.max(
    0,
    ...data[key].map(item => Number(item[pk]) || 0)
  ) + 1;
}

function getLabel(key, item) {
  if (!item) return "-";

  if (key === "customers") {
    return `${item.FirstName || ""} ${item.LastName || ""}`.trim();
  }

  if (key === "bookings") return `การจอง #${item.BookingID}`;
  if (key === "rooms") return `ห้อง ${item.RoomNumber}`;
  if (key === "room-types") return item.TypeName;
  if (key === "booking-detail") return `รายละเอียด #${item.DetailID}`;

  return `#${Object.values(item)[0]}`;
}

function foreignOptions(fieldName) {
  const relations = {
    CustomerID: "customers",
    BookingID: "bookings",
    RoomID: "rooms",
    RoomTypeID: "room-types"
  };

  const key = relations[fieldName];
  return key ? data[key] : [];
}

function getRelatedKey(fieldName) {
  return {
    CustomerID: "customers",
    BookingID: "bookings",
    RoomID: "rooms",
    RoomTypeID: "room-types"
  }[fieldName];
}

function getLocalDate() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getLocalDateTime() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hour = String(now.getHours()).padStart(2, "0");
  const minute = String(now.getMinutes()).padStart(2, "0");
  const second = String(now.getSeconds()).padStart(2, "0");

  return `${year}-${month}-${day}T${hour}:${minute}:${second}`;
}

/* ==================================================
   ROOM TYPE / PRICE
================================================== */

function getRoomType(roomId) {
  const room = data.rooms.find(
    item => String(item.RoomID) === String(roomId)
  );

  if (!room) return null;

  return data["room-types"].find(
    item => String(item.RoomTypeID) === String(room.RoomTypeID)
  ) || null;
}

function getRoomPrice(roomId) {
  const roomType = getRoomType(roomId);

  return roomType ? Number(roomType.BasePrice) : 0;
}

/* ==================================================
   HOUSEKEEPING STATUS
================================================== */

function getLatestHousekeeping(roomId) {
  const records = data.housekeeping
    .filter(item => String(item.RoomID) === String(roomId))
    .sort((a, b) =>
      String(b.UpdatedAt || "").localeCompare(String(a.UpdatedAt || ""))
    );

  return records[0] || null;
}

function isRoomClean(roomId) {
  const record = getLatestHousekeeping(roomId);

  if (!record) return false;

  return ["clean", "สะอาด"].includes(
    String(record.HousekeepingStatus).toLowerCase()
  );
}

function isRoomReady(room) {
  if (!room) return false;

  return ["available", "พร้อมใช้งาน"].includes(
    String(room.RoomStatus).toLowerCase()
  );
}

/* ==================================================
   AUTO UPDATE ROOM STATUS
================================================== */

// ตรวจสอบสถานะจากเวลา Check-in และ Check-out จริง
async function syncRoomStatus(roomId) {
  const room = data.rooms.find(
    item => String(item.RoomID) === String(roomId)
  );

  if (!room) return;

  // ไม่เปลี่ยนสถานะห้องที่ปิดปรับปรุง
  if (
    String(room.RoomStatus).toLowerCase() === "maintenance"
  ) {
    return;
  }

  // ตรวจสอบว่ามีผู้เข้าพักอยู่หรือไม่
  const occupied = data["booking-detail"].some(detail =>
    String(detail.RoomID) === String(roomId) &&
    detail.ActualCheckIn &&
    !detail.ActualCheckOut
  );

  const newStatus = occupied ? "Occupied" : "Available";

  if (String(room.RoomStatus) === newStatus) return;

  await api(
    "PUT",
    `/api/rooms/${room.RoomID}`,
    {
      ...room,
      RoomStatus: newStatus
    }
  );

  await loadData();
}

/* ==================================================
   ROOM AVAILABILITY
================================================== */

function isRoomAvailable(
  roomId,
  checkIn,
  checkOut,
  excludeDetailId = null
) {
  const room = data.rooms.find(
    item => String(item.RoomID) === String(roomId)
  );

  if (!room) return false;
  if (!isRoomReady(room)) return false;
  if (!isRoomClean(roomId)) return false;

  if (!checkIn || !checkOut) return true;
  if (checkOut <= checkIn) return false;

  const hasOverlap = data["booking-detail"].some(detail => {
    if (
      excludeDetailId !== null &&
      String(detail.DetailID) === String(excludeDetailId)
    ) {
      return false;
    }

    if (String(detail.RoomID) !== String(roomId)) return false;

    const booking = data.bookings.find(
      item => String(item.BookingID) === String(detail.BookingID)
    );

    if (
      booking &&
      ["cancelled", "ยกเลิก"].includes(
        String(booking.BookingStatus).toLowerCase()
      )
    ) {
      return false;
    }

    const oldStart = String(detail.CheckInDate || "").slice(0, 10);
    const oldEnd = String(detail.CheckOutDate || "").slice(0, 10);

    if (!oldStart || !oldEnd) return false;

    return checkIn < oldEnd && checkOut > oldStart;
  });

  return !hasOverlap;
}

function getAvailableRooms(
  checkIn,
  checkOut,
  excludeDetailId = null
) {
  return data.rooms.filter(room =>
    isRoomAvailable(
      room.RoomID,
      checkIn,
      checkOut,
      excludeDetailId
    )
  );
}

/* ==================================================
   BOOKING TOTAL / PAYMENT CALCULATION
================================================== */

function getBookingTotal(bookingId) {
  const details = data["booking-detail"].filter(item =>
    String(item.BookingID) === String(bookingId)
  );

  return details.reduce((total, detail) => {
    if (!detail.CheckInDate || !detail.CheckOutDate) {
      return total;
    }

    const start = new Date(`${detail.CheckInDate}T00:00:00`);
    const end = new Date(`${detail.CheckOutDate}T00:00:00`);

    const nights = Math.round(
      (end - start) / (1000 * 60 * 60 * 24)
    );

    if (!Number.isFinite(nights) || nights <= 0) {
      return total;
    }

    const price = Number(
      detail.PricePerNight || getRoomPrice(detail.RoomID)
    );

    return total + nights * price;
  }, 0);
}

function getBookingPaid(bookingId, excludePaymentId = null) {
  return data.payments
    .filter(payment => {
      if (String(payment.BookingID) !== String(bookingId)) {
        return false;
      }

      if (
        excludePaymentId !== null &&
        String(payment.PaymentID) === String(excludePaymentId)
      ) {
        return false;
      }

      return ["paid", "ชำระแล้ว"].includes(
        String(payment.PaymentStatus).toLowerCase()
      );
    })
    .reduce((sum, payment) =>
      sum + Number(payment.Amount || 0), 0
    );
}

function getBookingBalance(bookingId, excludePaymentId = null) {
  const total = getBookingTotal(bookingId);
  const paid = getBookingPaid(bookingId, excludePaymentId);

  return Math.max(0, total - paid);
}

/* ==================================================
   DISPLAY FUNCTIONS
================================================== */

function statusClass(value) {
  const text = String(value || "").toLowerCase();

  if ([
    "confirmed", "paid", "available", "clean",
    "completed", "ชำระแล้ว", "ยืนยันแล้ว",
    "พร้อมใช้งาน", "สะอาด"
  ].includes(text)) return "green";

  if ([
    "pending", "reserved", "cleaning",
    "รอดำเนินการ", "กำลังทำความสะอาด", "รอชำระ"
  ].includes(text)) return "orange";

  if ([
    "cancelled", "maintenance", "dirty", "unpaid",
    "ยกเลิก", "ซ่อมบำรุง", "ยังไม่ชำระ", "ไม่สะอาด"
  ].includes(text)) return "red";

  if (["occupied", "มีผู้เข้าพัก"].includes(text)) {
    return "blue";
  }

  return "blue";
}

function displayValue(key, field, value) {
  if (field[3] === "FK") {
    const relatedKey = getRelatedKey(field[0]);

    const found = relatedKey && data[relatedKey].find(item =>
      String(item[field[0]]) === String(value)
    );

    return found
      ? escapeHTML(getLabel(relatedKey, found))
      : `#${escapeHTML(value ?? "-")}`;
  }

  if ([
    "status", "roomStatus",
    "housekeepingStatus", "paymentStatus"
  ].includes(field[2])) {
    return `<span class="badge ${statusClass(value)}">${escapeHTML(value || "-")}</span>`;
  }

  if ([
    "Amount", "BasePrice", "PricePerNight"
  ].includes(field[0])) {
    return Number(value || 0).toLocaleString("th-TH", {
      minimumFractionDigits: 2
    });
  }

  return escapeHTML(value || "-");
}

/* ==================================================
   MAIN LAYOUT
================================================== */

function renderShell(page) {
  const active = page === "dashboard" ? "dashboard" : page;
  const config = schema[page];

  document.body.innerHTML = `
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-mark">H</div>
        <div class="brand-text">
          <strong>HotelFlow</strong>
          <small>HOTEL MANAGEMENT</small>
        </div>
      </div>

      <div class="nav-label">MAIN MENU</div>

      <nav class="nav">
        ${menu.map(item => `
          <a href="${item.href}"
            class="${active === item.key ? "active" : ""}">
            <span class="nav-icon">${item.icon}</span>
            <span>${item.label}</span>
          </a>
        `).join("")}
      </nav>

      <div class="side-foot">
        HOTEL MANAGEMENT SYSTEM<br>
        ระบบบริหารจัดการโรงแรม
      </div>
    </aside>

    <main class="main">
      <header class="topbar">
        <div class="breadcrumb">
          HotelFlow / ${page === "dashboard" ? "ภาพรวมระบบ" : config.title}
        </div>

        <div class="top-right">
          <span class="today" id="todayText"></span>

          <div class="profile">
            <div class="avatar">H</div>
            <div>
              <strong>Hotel Staff</strong>
              <small>เจ้าหน้าที่โรงแรม</small>
            </div>
          </div>
        </div>
      </header>

      <section class="content" id="pageContent"></section>
    </main>

    <div class="modal-backdrop" id="modalBackdrop">
      <div class="modal">
        <div class="modal-head">
          <h3 id="modalTitle">เพิ่มข้อมูล</h3>
          <button class="icon-btn" onclick="closeModal()">✕</button>
        </div>

        <form id="dataForm">
          <div class="modal-content">
            <div class="form-grid" id="formFields"></div>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-light"
              onclick="closeModal()">ยกเลิก</button>

            <button type="submit" class="btn btn-primary">
              บันทึกข้อมูล
            </button>
          </div>
        </form>
      </div>
    </div>

    <div class="toast" id="toast"></div>
  `;

  document.getElementById("todayText").textContent =
    new Date().toLocaleDateString("th-TH", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric"
    });
}

/* ==================================================
   DASHBOARD
================================================== */

function renderDashboard() {
  const content = document.getElementById("pageContent");

  const totalRooms = data.rooms.length;

  const availableRooms = data.rooms.filter(room =>
    isRoomReady(room) && isRoomClean(room.RoomID)
  ).length;

  const totalBookings = data.bookings.length;
  const totalCustomers = data.customers.length;

  const paidAmount = data.payments
    .filter(payment =>
      ["paid", "ชำระแล้ว"].includes(
        String(payment.PaymentStatus).toLowerCase()
      )
    )
    .reduce((sum, payment) =>
      sum + Number(payment.Amount || 0), 0
    );

  const recentBookings = [...data.bookings].slice(-5).reverse();

  content.innerHTML = `
    <div class="page-head">
      <div>
        <div class="eyebrow">HOTEL OVERVIEW</div>
        <h1>ภาพรวมการบริหารโรงแรม</h1>
        <p>ติดตามข้อมูลห้องพัก การจอง ลูกค้า และการชำระเงินภายในระบบ</p>
      </div>

      <a href="bookings.html" class="btn btn-primary">
        ＋ สร้างรายการจอง
      </a>
    </div>

    <div class="stats">
      <div class="stat">
        <div class="stat-top">ห้องพักทั้งหมด <span class="stat-icon">▣</span></div>
        <strong>${totalRooms}</strong>
        <small>จำนวนห้องที่มีในระบบ</small>
      </div>

      <div class="stat">
        <div class="stat-top">ห้องพักพร้อมใช้งาน <span class="stat-icon">✓</span></div>
        <strong>${availableRooms}</strong>
        <small>ห้องที่พร้อมและทำความสะอาดแล้ว</small>
      </div>

      <div class="stat">
        <div class="stat-top">รายการจองทั้งหมด <span class="stat-icon">▧</span></div>
        <strong>${totalBookings}</strong>
        <small>จำนวนรายการจองในระบบ</small>
      </div>

      <div class="stat">
        <div class="stat-top">ลูกค้าทั้งหมด <span class="stat-icon">♙</span></div>
        <strong>${totalCustomers}</strong>
        <small>จำนวนลูกค้าที่ลงทะเบียน</small>
      </div>
    </div>

    <div class="grid-two">
      <div class="panel">
        <div class="panel-head">
          <div>
            <h2>รายการจองล่าสุด</h2>
            <p>ข้อมูลจากตาราง BOOKING</p>
          </div>
          <a class="btn btn-light btn-sm" href="bookings.html">ดูทั้งหมด</a>
        </div>

        ${recentBookings.length ? `
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>รหัสจอง</th>
                  <th>ลูกค้า</th>
                  <th>วันที่จอง</th>
                  <th>สถานะ</th>
                </tr>
              </thead>
              <tbody>
                ${recentBookings.map(item => `
                  <tr>
                    <td>#${item.BookingID}</td>
                    <td>${displayValue("bookings", schema.bookings.fields[1], item.CustomerID)}</td>
                    <td>${escapeHTML(item.BookingDate || "-")}</td>
                    <td>${displayValue("bookings", schema.bookings.fields[3], item.BookingStatus)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        ` : `<div class="empty">ยังไม่มีข้อมูลการจอง</div>`}
      </div>

      <div class="panel">
        <div class="panel-head">
          <div>
            <h2>สรุปการชำระเงิน</h2>
            <p>ยอดรวมรายการที่ชำระแล้ว</p>
          </div>
          <span class="stat-icon">฿</span>
        </div>

        <div style="padding:22px">
          <div style="color:#7b8798;font-size:11px">ยอดชำระเงินทั้งหมด</div>
          <div style="font-size:29px;font-weight:600;margin:8px 0 18px">
            ฿${paidAmount.toLocaleString("th-TH")}
          </div>
          <a href="payments.html" class="btn btn-light">จัดการการชำระเงิน</a>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div>
          <h2>เมนูจัดการระบบ</h2>
          <p>เลือกส่วนที่ต้องการจัดการ</p>
        </div>
      </div>

      <div class="quick-grid" style="padding:17px">
        ${menu.filter(item => item.key !== "dashboard").map(item => `
          <a class="quick-card" href="${item.href}">
            <span style="font-size:20px">${item.icon}</span>
            <b>${item.label}</b>
            <small>เปิดหน้าจัดการข้อมูล</small>
          </a>
        `).join("")}
      </div>
    </div>

    <div class="footer-note">HotelFlow Hotel Management System</div>
  `;
}

/* ==================================================
   TABLE PAGES
================================================== */

function renderTablePage(key) {
  const config = schema[key];
  const content = document.getElementById("pageContent");
  const rows = data[key];

  content.innerHTML = `
    <div class="page-head">
      <div>
        <div class="eyebrow">${config.table}</div>
        <h1>${config.title}</h1>
        <p>${config.description}</p>
      </div>

      <button class="btn btn-primary" onclick="openAddForm('${key}')">
        ＋ เพิ่มข้อมูล
      </button>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div>
          <h2>รายการ${config.title}</h2>
          <p>ตารางข้อมูล ${config.table} · ${rows.length} รายการ</p>
        </div>

        <input class="search" id="tableSearch" placeholder="ค้นหาข้อมูล...">
      </div>

      <div class="table-wrap">
        <table id="dataTable">
          <thead>
            <tr>
              ${config.fields.map(field => `<th>${field[1]}</th>`).join("")}
              <th>จัดการ</th>
            </tr>
          </thead>

          <tbody>
            ${rows.length ? rows.map((item, index) => `
              <tr>
                ${config.fields.map(field => `
                  <td>${displayValue(key, field, item[field[0]])}</td>
                `).join("")}

                <td>
                  <div class="actions">
                    <button class="icon-btn" onclick="openEditForm('${key}', ${index})">แก้ไข</button>
                    <button class="icon-btn" onclick="deleteRecord('${key}', ${index})">ลบ</button>
                  </div>
                </td>
              </tr>
            `).join("") : `
              <tr>
                <td colspan="${config.fields.length + 1}" class="empty">
                  ยังไม่มีข้อมูลในตารางนี้
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </div>

    <div class="footer-note">
      ข้อมูลหน้านี้อ้างอิงตาราง ${config.table} ตาม ER Diagram
    </div>
  `;

  const search = document.getElementById("tableSearch");

  search.addEventListener("input", () => {
    const query = search.value.toLowerCase();

    document.querySelectorAll("#dataTable tbody tr").forEach(row => {
      row.style.display =
        row.textContent.toLowerCase().includes(query) ? "" : "none";
    });
  });
}

/* ==================================================
   FORM INPUT
================================================== */

function inputHTML(field, value, key, record = {}) {
  const [name, label, type, role] = field;
  const id = `field_${name}`;

  const safeValue = escapeHTML(
    type === "date"
      ? String(value ?? "").slice(0, 10)
      : (value ?? "")
  );

  // วันที่บันทึกอัตโนมัติ
  if (name === "PaymentDate" || name === "UpdatedAt") {
    return `
      <div class="field">
        <label>${label}</label>
        <input type="text" value="ระบบบันทึกอัตโนมัติ" readonly>
      </div>
    `;
  }

  // Primary Key
  if (role === "PK") {
    return `
      <div class="field">
        <label for="${id}">${label} (Primary Key)</label>
        <input id="${id}" name="${name}" type="number" value="${safeValue}" readonly>
      </div>
    `;
  }

  // Foreign Key
  if (role === "FK") {
    let options = foreignOptions(name);

    if (key === "booking-detail" && name === "RoomID") {
      options = getAvailableRooms(
        record.CheckInDate || "",
        record.CheckOutDate || "",
        record.DetailID ?? null
      );
    }

    const relatedKey = getRelatedKey(name);

    return `
      <div class="field">
        <label for="${id}">${label} (Foreign Key)</label>

        <select id="${id}" name="${name}" required>
          <option value="">-- เลือก${label} --</option>

          ${options.map(item => {
            const optionValue = item[name];

            return `
              <option value="${escapeHTML(optionValue)}"
                ${String(optionValue) === String(value) ? "selected" : ""}>
                ${escapeHTML(getLabel(relatedKey, item))}
              </option>
            `;
          }).join("")}
        </select>

        ${key === "booking-detail" && name === "RoomID" ? `
          <small style="color:#8490a1;font-size:10px">
            แสดงเฉพาะห้องที่พร้อมใช้งานและทำความสะอาดแล้ว
          </small>
        ` : ""}
      </div>
    `;
  }

  // ราคาต่อคืนดึงจากประเภทห้อง
  if (name === "PricePerNight") {
    return `
      <div class="field">
        <label for="${id}">${label}</label>
        <input id="${id}" name="${name}" type="number" value="${safeValue}" readonly required>
        <small style="color:#8490a1;font-size:10px">
          ระบบดึงราคาจากประเภทห้องพักอัตโนมัติ
        </small>
      </div>
    `;
  }

  // จำนวนเงินดึงจากรายการจอง
  if (name === "Amount") {
    return `
      <div class="field">
        <label for="${id}">${label}</label>
        <input id="${id}" name="${name}" type="number"
          value="${safeValue}" readonly required>
        <small style="color:#8490a1;font-size:10px">
          ระบบคำนวณยอดเงินจากรายละเอียดการจองอัตโนมัติ
        </small>
      </div>
    `;
  }

  const choices = {
    status: ["Pending", "Confirmed", "Cancelled"],
    roomStatus: ["Available", "Occupied", "Maintenance"],
    housekeepingStatus: ["Clean", "Dirty", "Cleaning"],
    paymentStatus: ["Pending", "Paid", "Unpaid", "Cancelled"],
    paymentMethod: ["Cash", "Credit Card", "Bank Transfer", "PromptPay"]
  };

  if (choices[type]) {
    return `
      <div class="field">
        <label for="${id}">${label}</label>

        <select id="${id}" name="${name}" required>
          <option value="">-- เลือก${label} --</option>

          ${choices[type].map(option => `
            <option value="${option}" ${option === value ? "selected" : ""}>
              ${option}
            </option>
          `).join("")}
        </select>
      </div>
    `;
  }

  const inputType = type === "datetime" ? "datetime-local" : type;
  const optional = ["ActualCheckIn", "ActualCheckOut"].includes(name);

  return `
    <div class="field">
      <label for="${id}">${label}</label>
      <input id="${id}" name="${name}" type="${inputType}"
        value="${safeValue}"
        ${type === "number" ? 'min="0" step="0.01"' : ""}
        ${optional ? "" : "required"}>
    </div>
  `;
}

/* ==================================================
   OPEN ADD / EDIT FORM
================================================== */

function openAddForm(key) {
  const config = schema[key];
  const record = {};

  const pk = config.fields.find(field => field[3] === "PK")[0];
  record[pk] = getNextID(key);

  showForm(key, record, false);
}

function openEditForm(key, index) {
  showForm(key, { ...data[key][index] }, true, index);
}

/* ==================================================
   SHOW FORM
================================================== */

function showForm(key, record, isEdit, index = null) {
  const config = schema[key];

  document.getElementById("modalTitle").textContent =
    `${isEdit ? "แก้ไข" : "เพิ่ม"}${config.title}`;

  document.getElementById("formFields").innerHTML =
    config.fields.map(field =>
      inputHTML(field, record[field[0]], key, record)
    ).join("");

  document.getElementById("modalBackdrop").classList.add("show");

  const form = document.getElementById("dataForm");
  const pk = config.fields.find(field => field[3] === "PK")[0];

  /* ------------------------------------------
     UPDATE AVAILABLE ROOMS
  ------------------------------------------ */

  function refreshAvailableRooms() {
    if (key !== "booking-detail") return;

    const checkIn = form.elements.CheckInDate.value;
    const checkOut = form.elements.CheckOutDate.value;
    const roomSelect = form.elements.RoomID;
    const priceInput = form.elements.PricePerNight;

    const selectedRoom = roomSelect.value;

    const availableRooms = getAvailableRooms(
      checkIn,
      checkOut,
      record.DetailID ?? null
    );

    roomSelect.innerHTML = `
      <option value="">-- เลือกห้องที่พร้อมใช้งาน --</option>

      ${availableRooms.map(room => `
        <option value="${room.RoomID}">
          ห้อง ${escapeHTML(room.RoomNumber)}
        </option>
      `).join("")}
    `;

    if (availableRooms.some(room =>
      String(room.RoomID) === String(selectedRoom)
    )) {
      roomSelect.value = selectedRoom;
    } else {
      roomSelect.value = "";
    }

    priceInput.value = roomSelect.value
      ? getRoomPrice(roomSelect.value)
      : "";
  }

  if (key === "booking-detail") {
    form.elements.CheckInDate.addEventListener(
      "change", refreshAvailableRooms
    );

    form.elements.CheckOutDate.addEventListener(
      "change", refreshAvailableRooms
    );

    form.elements.RoomID.addEventListener("change", () => {
      const roomId = form.elements.RoomID.value;

      form.elements.PricePerNight.value = roomId
        ? getRoomPrice(roomId)
        : "";
    });

    refreshAvailableRooms();
  }

  /* ------------------------------------------
     AUTO PAYMENT AMOUNT
  ------------------------------------------ */

  function refreshPaymentAmount() {
    if (key !== "payments") return;

    const bookingId = form.elements.BookingID.value;
    const amountInput = form.elements.Amount;

    if (!bookingId) {
      amountInput.value = "";
      return;
    }

    const excludePaymentId = isEdit
      ? record.PaymentID
      : null;

    const balance = getBookingBalance(
      bookingId,
      excludePaymentId
    );

    amountInput.value = balance.toFixed(2);
  }

  if (key === "payments") {
    form.elements.BookingID.addEventListener(
      "change", refreshPaymentAmount
    );

    refreshPaymentAmount();
  }

  /* ------------------------------------------
     SUBMIT FORM
  ------------------------------------------ */

  form.onsubmit = async event => {
    event.preventDefault();

    const formData = new FormData(form);
    const newRecord = {};

    config.fields.forEach(field => {
      const name = field[0];
      const value = formData.get(name);

      if (field[2] === "number") {
        newRecord[name] = Number(value);
      } else if (field[2] === "datetime" && value === "") {
        newRecord[name] = null;
      } else {
        newRecord[name] = value;
      }
    });

    // วันที่ชำระเงินบันทึกอัตโนมัติ
    if (key === "payments") {
      newRecord.PaymentDate = getLocalDate();
    }

    // วันที่อัปเดตสถานะแม่บ้านบันทึกอัตโนมัติ
    if (key === "housekeeping") {
      newRecord.UpdatedAt = getLocalDateTime();
    }

    // ตรวจสอบรายละเอียดการจอง
    if (key === "booking-detail") {
      if (
        !newRecord.CheckInDate ||
        !newRecord.CheckOutDate ||
        newRecord.CheckOutDate <= newRecord.CheckInDate
      ) {
        showToast("กรุณาตรวจสอบวันที่เข้าพักและวันที่ออก");
        return;
      }

      if (!isRoomAvailable(
        newRecord.RoomID,
        newRecord.CheckInDate,
        newRecord.CheckOutDate,
        record.DetailID ?? null
      )) {
        showToast("ห้องนี้ไม่พร้อมใช้งานหรือมีรายการจองทับช่วงวัน");
        return;
      }

      newRecord.PricePerNight = getRoomPrice(newRecord.RoomID);

      if (!newRecord.PricePerNight) {
        showToast("ไม่พบราคาประเภทห้อง กรุณาตรวจสอบข้อมูล");
        return;
      }

      // ป้องกันการบันทึก Check-out โดยไม่มี Check-in
      if (newRecord.ActualCheckOut && !newRecord.ActualCheckIn) {
        showToast("กรุณาบันทึกเวลาเข้าพักจริงก่อน Check-out");
        return;
      }

      // เวลา Check-out ต้องไม่อยู่ก่อนเวลา Check-in
      if (
        newRecord.ActualCheckIn &&
        newRecord.ActualCheckOut &&
        new Date(newRecord.ActualCheckOut) < new Date(newRecord.ActualCheckIn)
      ) {
        showToast("เวลา Check-out ต้องไม่ก่อนเวลา Check-in");
        return;
      }
    }

    // ตรวจสอบยอดชำระเงิน
    if (key === "payments") {
      const balance = getBookingBalance(
        newRecord.BookingID,
        isEdit ? record.PaymentID : null
      );

      if (balance <= 0) {
        showToast("รายการจองนี้ชำระเงินครบแล้ว หรือยังไม่มีรายละเอียดการจอง");
        return;
      }

      newRecord.Amount = balance;

      if (newRecord.Amount <= 0) {
        showToast("ไม่พบยอดเงินที่ต้องชำระ");
        return;
      }
    }

    // ตรวจสอบ Foreign Key
    if (!validateForeignKeys(key, newRecord)) return;

    try {
      if (isEdit) {
        await api("PUT", `/api/${key}/${record[pk]}`, newRecord);
      } else {
        await api("POST", `/api/${key}`, newRecord);
      }

      await loadData();

      // เปลี่ยนสถานะห้องอัตโนมัติหลัง Check-in / Check-out
      if (key === "booking-detail") {
        const roomIds = new Set([
          record.RoomID,
          newRecord.RoomID
        ].filter(Boolean));

        for (const roomId of roomIds) {
          await syncRoomStatus(roomId);
        }
      }

    } catch (error) {
      showToast(error.message);
      return;
    }

    closeModal();
    renderCurrentPage();

    showToast(
      isEdit
        ? "แก้ไขข้อมูลเรียบร้อยแล้ว"
        : "เพิ่มข้อมูลเรียบร้อยแล้ว"
    );
  };
}

/* ==================================================
   VALIDATE FOREIGN KEYS
================================================== */

function validateForeignKeys(key, record) {
  const config = schema[key];

  for (const field of config.fields) {
    if (field[3] !== "FK") continue;

    const relatedKey = getRelatedKey(field[0]);

    const found = relatedKey && data[relatedKey].some(item =>
      String(item[field[0]]) === String(record[field[0]])
    );

    if (!record[field[0]] || !found) {
      showToast(`กรุณาเลือก${field[1]}ให้ถูกต้อง`);
      return false;
    }
  }

  return true;
}

/* ==================================================
   DELETE RECORD
================================================== */

async function deleteRecord(key, index) {
  const config = schema[key];
  const record = data[key][index];

  const pk = config.fields.find(field => field[3] === "PK")[0];

  const references = {
    customers: [
      ["bookings", "CustomerID"]
    ],

    bookings: [
      ["booking-detail", "BookingID"],
      ["payments", "BookingID"]
    ],

    rooms: [
      ["booking-detail", "RoomID"],
      ["housekeeping", "RoomID"]
    ],

    "room-types": [
      ["rooms", "RoomTypeID"]
    ]
  };

  const hasReference = (references[key] || []).some(
    ([otherKey, foreignKey]) =>
      data[otherKey].some(item =>
        String(item[foreignKey]) === String(record[pk])
      )
  );

  if (hasReference) {
    showToast("ไม่สามารถลบได้ เนื่องจากมีข้อมูลอื่นอ้างอิงอยู่");
    return;
  }

  if (!confirm("ยืนยันการลบข้อมูลรายการนี้หรือไม่?")) return;

  try {
    await api("DELETE", `/api/${key}/${record[pk]}`);

    await loadData();

    // ตรวจสอบสถานะห้องอีกครั้งเมื่อลบรายละเอียดการจอง
    if (key === "booking-detail") {
      await syncRoomStatus(record.RoomID);
    }

  } catch (error) {
    showToast(error.message);
    return;
  }

  renderCurrentPage();

  showToast("ลบข้อมูลเรียบร้อยแล้ว");
}

/* ==================================================
   MODAL / TOAST
================================================== */

function closeModal() {
  document.getElementById("modalBackdrop").classList.remove("show");
}

function showToast(message) {
  const toast = document.getElementById("toast");

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

/* ==================================================
   RENDER PAGE
================================================== */

function renderCurrentPage() {
  const page = currentPage();

  if (page === "dashboard") {
    renderDashboard();
  } else {
    renderTablePage(page);
  }
}

/* ==================================================
   START APPLICATION
================================================== */

function startApp() {
  const page = currentPage();

  renderShell(page);

  // โหลดข้อมูลจาก LocalStorage
  loadData();

  renderCurrentPage();
}

document.addEventListener("DOMContentLoaded", startApp);
