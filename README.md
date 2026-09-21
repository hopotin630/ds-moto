# D'S MOTO｜電單車目錄網站

純目錄用途的電單車展示網站，含簡易後台可上傳車款與公司資料。**不含線上購買。**

## 本機執行

```bash
npm install
npm run dev
```

- 前台：[http://127.0.0.1:43123](http://127.0.0.1:43123)
- 後台：[http://127.0.0.1:43123/admin/login](http://127.0.0.1:43123/admin/login)
- 預設密碼：`dsmoto`（可用環境變數 `ADMIN_PASSWORD` 更改）

## 後台功能

- 登入保護
- 新增／編輯／刪除車款
- 上傳車款照片（存到 `public/uploads/`）
- 編輯公司電話、地址、營業時間

資料檔：
- `content/company.json`
- `content/cars.json`

## 注意

此後台用本機檔案儲存，適合先試用與單機編輯。若之後要正式上雲、多人同時改，再升級成資料庫即可。
