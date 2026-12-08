# INNOKNOWVEX Psychology - Google Sheets Setup Guide

This guide explains how to connect your **Psychology Training & Internship Form** to a dedicated Google Sheet using **Google Apps Script**, with automatic routing into **separate language tabs** (`Telugu`, `Tamil`, `Hindi`, `Kannada`, `Malayalam`, `English`, `Other`, plus a master `All Leads` tab).

---

## ⚡ Setup Steps

### Step 1: Create a Google Sheet
1. Open Google Sheets: **[https://sheets.new](https://sheets.new)**
2. Name your spreadsheet: **`INNOKNOWVEX Psychology Leads`**

### Step 2: Paste the Apps Script Code
1. Click **`Extensions` ➔ `Apps Script`**.
2. Delete any default code and paste the code from [`google-apps-script.js`](./google-apps-script.js) *(or use the same multi-tab Apps Script code from the marketing form)*.
3. Save (`Ctrl + S` / `Cmd + S`).

### Step 3: Deploy as Web App
1. Click **`Deploy` ➔ `New deployment`**.
2. Click the Gear icon next to **Select type** ➔ choose **`Web app`**.
3. Configure:
   - **Execute as:** `Me`
   - **Who has access:** **`Anyone`**
4. Click **`Deploy`**, authorize permissions, and copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).

### Step 4: Configure the URL in `.env.local`
Create a `.env.local` file in the project root (based on [`.env.example`](./.env.example)) and set `VITE_GOOGLE_SHEETS_WEBHOOK_URL` to your copied Web app URL, then run `npm run build`.

---

### 💡 Pre-Create All Tabs Right Away (Optional)
In Apps Script, select **`setupAllTabs`** from the function dropdown and click **`Run`** to immediately create all 8 colored tabs (`All Leads`, `Telugu`, `Tamil`, `Hindi`, `Kannada`, `Malayalam`, `English`, `Other`).
