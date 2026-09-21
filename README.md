# D'S MOTO｜電單車目錄網站

純目錄用途的電單車展示網站：客戶可瀏覽新車／二手車、查看規格，並取得聯絡資訊。**不含線上購買。**

## 已填入的基本資料（來自 Google 地圖）

| 項目 | 內容 |
|------|------|
| 店名 | D'S MOTO |
| 電話 | 2572 8275（+852） |
| 地址 | 九龍大角咀晏架街 10 號周演森信託基金大廈地下 |
| 地圖 | https://maps.app.goo.gl/eJyWrKZknAtQn5Za6 |

營業時間尚未從地圖確認，頁面顯示「請先來電確認」。車款目前為示範資料。

## 本機執行

```bash
npm install
npm run dev
```

開啟 [http://127.0.0.1:43123](http://127.0.0.1:43123)。

## 如何更新內容

| 要改什麼 | 檔案 |
|---------|------|
| 公司電話、地址、營業時間 | `src/data/company.ts` |
| 車款清單、價格、照片 | `src/data/cars.ts` |

## 技術

- Next.js（App Router）+ TypeScript
- Tailwind CSS + shadcn/ui
- 靜態資料，無需資料庫
