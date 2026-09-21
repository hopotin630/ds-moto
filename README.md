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

- 登入保護（預設密碼 `dsmoto`）
- 新增／編輯／刪除車款
- 上傳車款照片（存到 `public/uploads/`）
- 編輯公司電話、地址、營業時間、WhatsApp
- **匯入 Stock list.xlsx**（`/admin/import`）：只讀取相關欄位，匯入為新車

### 庫存表匯入說明

Google Drive 直連因 OAuth 限制暫不可用。請從雲端硬碟下載 `Stock list.xlsx` 後上傳。

可對應欄位：`USED/NEW`、`Make`、`Model`、`Manufacture YEAR`、`Colour`、`cc`、`Selling Price`。目前只匯入 `USED/NEW = new` 且未全數 sold 的車款；同品牌＋車型合併為一款。

## 注意

此後台用本機檔案儲存，適合先試用與單機編輯。若之後要正式上雲、多人同時改，再升級成資料庫即可。
