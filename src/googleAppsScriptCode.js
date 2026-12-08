export const APPS_SCRIPT_CODE = `/**
 * INNOKNOWVEX - Student Information & Lead Webhook (Multi-Tab by Language)
 * Paste this in Google Sheets > Extensions > Apps Script
 */

// Configuration: Set to true to ALSO keep a master 'All Leads' tab
var ALSO_RECORD_IN_ALL_LEADS = true;
var MASTER_TAB_NAME = "All Leads";

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: "active",
    service: "INNOKNOWVEX Multi-Tab Lead Webhook",
    message: "Google Apps Script is running and ready to receive submissions with language routing.",
    timestamp: new Date().toISOString()
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(30000);

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    var data = {};
    if (e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        data = e.parameter || {};
      }
    } else if (e.parameter) {
      data = e.parameter;
    }

    var langInput = data.knownLanguages || data.preferredLanguage || "";
    var targetLanguageTab = getLanguageTabName(langInput);

    var istTime = Utilities.formatDate(new Date(), "Asia/Kolkata", "dd/MM/yyyy HH:mm:ss");

    var row = [
      istTime,
      data.studentName || data.name || "",
      data.email || data.email_id || "",
      "'" + (data.contactNumber || data.phone || ""),
      data.collegeName || data.college || "",
      data.department || data.branch || "",
      data.yearOfStudy || data.year || "",
      data.domainInterested || data.domain || "Psychology & Behavioral Studies",
      langInput,
      "New Lead"
    ];

    // 1. Append lead to the specific language tab (auto-creates tab if needed)
    var langSheet = getOrCreateTab(ss, targetLanguageTab, getTabColor(targetLanguageTab));
    langSheet.appendRow(row);

    // 2. Also append to Master "All Leads" tab if enabled
    if (ALSO_RECORD_IN_ALL_LEADS && targetLanguageTab !== MASTER_TAB_NAME) {
      var masterSheet = getOrCreateTab(ss, MASTER_TAB_NAME, "#0f172a");
      masterSheet.appendRow(row);
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      message: "Lead recorded in tab: " + targetLanguageTab,
      tab: targetLanguageTab,
      timestamp: istTime
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function getLanguageTabName(lang) {
  if (!lang) return "Other";
  
  var str = lang.toString().toLowerCase().trim();
  
  if (str.indexOf("telugu") !== -1) return "Telugu";
  if (str.indexOf("tamil") !== -1) return "Tamil";
  if (str.indexOf("hindi") !== -1) return "Hindi";
  if (str.indexOf("kannada") !== -1) return "Kannada";
  if (str.indexOf("malayalam") !== -1) return "Malayalam";
  if (str.indexOf("english only") !== -1 || str === "english") return "English";
  
  return "Other";
}

function getTabColor(tabName) {
  var colors = {
    "All Leads": "#0f172a",
    "Telugu": "#2563eb",
    "Tamil": "#e11d48",
    "Hindi": "#ea580c",
    "Kannada": "#7c3aed",
    "Malayalam": "#0d9488",
    "English": "#0284c7",
    "Other": "#64748b"
  };
  return colors[tabName] || "#0052cc";
}

function getOrCreateTab(ss, tabName, colorHex) {
  var sheet = ss.getSheetByName(tabName);
  
  if (!sheet) {
    var sheets = ss.getSheets();
    if (tabName === MASTER_TAB_NAME && sheets.length === 1 && sheets[0].getName() === "Sheet1" && sheets[0].getLastRow() <= 1) {
      sheet = sheets[0];
      sheet.setName(MASTER_TAB_NAME);
    } else {
      sheet = ss.insertSheet(tabName);
    }
    
    if (colorHex) {
      try {
        sheet.setTabColor(colorHex);
      } catch (e) {}
    }
  }

  if (sheet.getLastRow() === 0) {
    var headers = [
      "Timestamp",
      "Student Name",
      "Email ID",
      "Contact Number",
      "College Name",
      "Department",
      "Year of Study",
      "Interested Domain",
      "Speaking Language",
      "Lead Status"
    ];
    
    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setValues([headers]);
    headerRange.setFontWeight("bold");
    headerRange.setBackground("#0052cc");
    headerRange.setFontColor("#ffffff");
    headerRange.setHorizontalAlignment("center");
    headerRange.setVerticalAlignment("middle");
    sheet.setRowHeight(1, 36);
    sheet.setFrozenRows(1);

    sheet.getRange(2, 4, 1000, 1).setNumberFormat("@");
    
    for (var col = 1; col <= headers.length; col++) {
      sheet.autoResizeColumn(col);
    }
  }

  return sheet;
}

function setupAllTabs() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var tabs = ["All Leads", "Telugu", "Tamil", "Hindi", "Kannada", "Malayalam", "English", "Other"];
  
  for (var i = 0; i < tabs.length; i++) {
    getOrCreateTab(ss, tabs[i], getTabColor(tabs[i]));
  }
}
`;
