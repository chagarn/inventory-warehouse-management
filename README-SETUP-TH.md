# Inventory & Warehouse Management System

## สิ่งที่เพิ่มในชุดนี้
- React UI แบบ Minimal Professional: Login, Dashboard, Products, Inventory, Stock Movements
- Axios client ที่แนบ JWT Bearer Token ให้อัตโนมัติ
- Product CRUD ตาม API เดิม
- API ดู Inventory และประวัติ Stock Movements
- Stock movement ใช้ userId จาก JWT ฝั่ง Backend
- ป้องกัน API Inventory ด้วย JWT และ Role

## 1) ตั้งค่า Backend
เปิด Terminal:
```bash
cd inventory-management/backend
npm install
```
คัดลอก `.env.example` เป็น `.env` แล้วแก้ค่าการเชื่อมต่อ PostgreSQL และตั้ง JWT_SECRET เป็นค่าสุ่มยาวอย่างน้อย 32 ตัวอักษร

```bash
npm run dev
```
Backend ใช้ `http://localhost:5000`

## 2) ตั้งค่า Frontend
เปิด Terminal อีกหน้าต่าง:
```bash
cd inventory-management/frontend
npm install
```
คัดลอก `.env.example` เป็น `.env` (หาก Backend ไม่ได้ใช้ port 5000 ให้แก้ VITE_API_URL)
```bash
npm run dev
```
เปิด URL ที่ Vite แสดงใน Terminal โดยปกติคือ `http://localhost:5173`

## 3) บัญชี Login
ใช้บัญชีที่มีอยู่ในตาราง `users` โดยคอลัมน์ password ต้องเป็น bcrypt hash และ role ต้องเป็น `admin`, `manager` หรือ `staff`
ห้ามใช้รหัสผ่านตัวอย่างจากเอกสารเป็นรหัสผ่านจริง

## 4) API ที่ Frontend ใช้
- `POST /api/auth/login`
- `GET /api/products`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`
- `GET /api/inventory`
- `GET /api/inventory/movements`
- `POST /api/inventory/movement`

## 5) หมายเหตุสำคัญ
- ตารางที่ API Inventory ต้องใช้: `inventory`, `products`, `warehouses`, `stock_movements`
- คอลัมน์ที่หน้าเว็บใช้งาน: `inventory.inventory_id, product_id, warehouse_id, quantity, updated_at`; `products.product_code, product_name, minimum_stock`; `warehouses.warehouse_name`; `stock_movements.movement_id, product_id, warehouse_id, user_id, movement_type, quantity, reference_note, created_at`
- โค้ดที่แนบมาไม่มี SQL schema/migration ของฐานข้อมูล จึงต้องตรวจสอบว่าชื่อตารางและคอลัมน์จริงตรงกับรายการนี้
- หน้า Stock Movement จะเลือกคลังจากคลังที่มีข้อมูลใน Inventory อยู่แล้ว เพราะโปรเจกต์ปัจจุบันยังไม่มี Warehouse CRUD API
- Dashboard ใช้ข้อมูลจาก Products และ Inventory จริง ไม่ได้แสดงข้อมูลจำลอง
- Reports, User management, Warehouse CRUD และ Transfer UI ยังไม่รวมในชุดนี้ เพราะ Backend ปัจจุบันยังไม่มี API ครบสำหรับใช้งานอย่างปลอดภัย
- ก่อนนำไปใช้งานจริง ต้องเพิ่ม validation/permission ตามนโยบายธุรกิจ ทดสอบกับฐานข้อมูลจริง และใช้ HTTPS
