/**
 * ==================================================================================
 * BANGNUR FINANCE - GOOGLE APPS SCRIPT REST API
 * ==================================================================================
 * Spreadsheet ID: 1yA2n0_efg7EJALSMDry9sRAvw_gObzOVFMrZHTXtW48
 * 
 * Struktur Kolom Spreadsheet:
 * 1. id
 * 2. tanggal
 * 3. jenis
 * 4. kategori
 * 5. deskripsi
 * 6. nominal
 * 7. metode
 * 8. catatan
 * 9. createdAt
 * 10. updatedAt
 * ==================================================================================
 */

const SPREADSHEET_ID = "1yA2n0_efg7EJALSMDry9sRAvw_gObzOVFMrZHTXtW48";
const SHEET_NAME = "Transaksi";

const HEADERS = [
  "id",
  "tanggal",
  "jenis",
  "kategori",
  "deskripsi",
  "nominal",
  "metode",
  "catatan",
  "createdAt",
  "updatedAt"
];

/**
 * Mendapatkan sheet Transaksi atau membuatnya jika belum ada
 */
function getOrCreateSheet() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName(SHEET_NAME);
  
  if (!sheet) {
    // Jika sheet belum ada, buat sheet baru
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    // Format header
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setFontWeight("bold")
      .setBackground("#6D5DF6")
      .setFontColor("#FFFFFF");
    sheet.setFrozenRows(1);
  } else {
    // Pastikan header ada di baris pertama
    var lastRow = sheet.getLastRow();
    if (lastRow === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length)
        .setFontWeight("bold")
        .setBackground("#6D5DF6")
        .setFontColor("#FFFFFF");
      sheet.setFrozenRows(1);
    }
  }
  
  return sheet;
}

/**
 * Utility untuk membuat response JSON
 */
function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * 1. ENDPOINT GET: Mengambil seluruh data transaksi atau mengeksekusi action
 */
function doGet(e) {
  try {
    // Jika terdapat parameter action pada GET request, teruskan ke handler doPost
    if (e && e.parameter && e.parameter.action) {
      return doPost(e);
    }

    var sheet = getOrCreateSheet();
    var lastRow = sheet.getLastRow();
    
    if (lastRow <= 1) {
      return createJsonResponse({
        status: "success",
        message: "Data transaksi kosong",
        data: []
      });
    }
    
    var dataRange = sheet.getRange(2, 1, lastRow - 1, HEADERS.length);
    var values = dataRange.getValues();
    
    var transactions = [];
    for (var i = 0; i < values.length; i++) {
      var row = values[i];
      if (!row[0]) continue; // Lewati baris kosong jika ada
      
      transactions.push({
        id: String(row[0]),
        tanggal: row[1] instanceof Date ? row[1].toISOString() : String(row[1] || ""),
        jenis: String(row[2] || "expense"),
        kategori: String(row[3] || ""),
        deskripsi: String(row[4] || ""),
        nominal: Number(row[5]) || 0,
        metode: String(row[6] || "Cash"),
        catatan: String(row[7] || ""),
        createdAt: row[8] instanceof Date ? row[8].toISOString() : String(row[8] || ""),
        updatedAt: row[9] instanceof Date ? row[9].toISOString() : String(row[9] || "")
      });
    }
    
    return createJsonResponse({
      status: "success",
      count: transactions.length,
      data: transactions
    });
  } catch (error) {
    return createJsonResponse({
      status: "error",
      message: "Gagal mengambil data dari spreadsheet: " + error.toString()
    });
  }
}

/**
 * 2. ENDPOINT POST: Tambah, Ubah, dan Hapus Transaksi
 * Menerima query param `?action=add|update|delete` atau body JSON `{ action: "add|update|delete" }`
 */
function doPost(e) {
  try {
    var sheet = getOrCreateSheet();
    var requestData = {};
    
    if (e && e.postData && e.postData.contents) {
      try {
        requestData = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        requestData = {};
      }
    }
    if (e && e.parameter) {
      for (var p in e.parameter) {
        if (requestData[p] === undefined) {
          requestData[p] = e.parameter[p];
        }
      }
    }
    
    // Action resolution (query parameter atau body JSON)
    var action = (e && e.parameter && e.parameter.action) || requestData.action;
    var nowIso = new Date().toISOString();
    
    // ACTION: ADD (Menambah Transaksi Baru)
    if (action === "add") {
      var item = requestData.data || requestData;
      var newId = item.id || ("tx-" + new Date().getTime() + "-" + Math.floor(Math.random() * 1000));
      var tanggal = item.tanggal || item.date || nowIso;
      var jenis = item.jenis || item.type || "expense";
      var kategori = item.kategori || item.category || "Umum";
      var deskripsi = item.deskripsi || item.name || "Transaksi";
      var nominal = Number(item.nominal !== undefined ? item.nominal : item.amount) || 0;
      var metode = item.metode || item.paymentMethod || "Cash";
      var catatan = item.catatan || item.note || "";
      var createdAt = item.createdAt || nowIso;
      var updatedAt = nowIso;
      
      sheet.appendRow([
        newId,
        tanggal,
        jenis,
        kategori,
        deskripsi,
        nominal,
        metode,
        catatan,
        createdAt,
        updatedAt
      ]);
      
      return createJsonResponse({
        status: "success",
        message: "Transaksi berhasil disimpan ke spreadsheet",
        data: {
          id: newId,
          tanggal: tanggal,
          jenis: jenis,
          kategori: kategori,
          deskripsi: deskripsi,
          nominal: nominal,
          metode: metode,
          catatan: catatan,
          createdAt: createdAt,
          updatedAt: updatedAt
        }
      });
    }
    
    // ACTION: UPDATE (Mengubah Transaksi)
    if (action === "update") {
      var updateItem = requestData.data || requestData;
      var targetId = String(updateItem.id || (requestData && requestData.id));
      
      if (!targetId) {
        return createJsonResponse({
          status: "error",
          message: "ID transaksi wajib disertakan untuk update"
        });
      }
      
      var lastRow = sheet.getLastRow();
      if (lastRow <= 1) {
        return createJsonResponse({
          status: "error",
          message: "Data transaksi tidak ditemukan di spreadsheet"
        });
      }
      
      var idValues = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      var rowIndexToUpdate = -1;
      
      for (var j = 0; j < idValues.length; j++) {
        if (String(idValues[j][0]) === targetId) {
          rowIndexToUpdate = j + 2; // offset header
          break;
        }
      }
      
      if (rowIndexToUpdate === -1) {
        return createJsonResponse({
          status: "error",
          message: "Transaksi dengan ID " + targetId + " tidak ditemukan di spreadsheet"
        });
      }
      
      var existingRow = sheet.getRange(rowIndexToUpdate, 1, 1, HEADERS.length).getValues()[0];
      
      var updatedTanggal = updateItem.tanggal || updateItem.date || existingRow[1];
      var updatedJenis = updateItem.jenis || updateItem.type || existingRow[2];
      var updatedKategori = updateItem.kategori || updateItem.category || existingRow[3];
      var updatedDeskripsi = updateItem.deskripsi || updateItem.name || existingRow[4];
      var updatedNominal = updateItem.nominal !== undefined ? Number(updateItem.nominal) : (updateItem.amount !== undefined ? Number(updateItem.amount) : Number(existingRow[5]));
      var updatedMetode = updateItem.metode || updateItem.paymentMethod || existingRow[6];
      var updatedCatatan = updateItem.catatan !== undefined ? updateItem.catatan : (updateItem.note !== undefined ? updateItem.note : existingRow[7]);
      var origCreatedAt = existingRow[8] || nowIso;
      
      sheet.getRange(rowIndexToUpdate, 1, 1, HEADERS.length).setValues([[
        targetId,
        updatedTanggal,
        updatedJenis,
        updatedKategori,
        updatedDeskripsi,
        updatedNominal,
        updatedMetode,
        updatedCatatan,
        origCreatedAt,
        nowIso
      ]]);
      
      return createJsonResponse({
        status: "success",
        message: "Transaksi berhasil diperbarui di spreadsheet",
        data: {
          id: targetId,
          tanggal: updatedTanggal,
          jenis: updatedJenis,
          kategori: updatedKategori,
          deskripsi: updatedDeskripsi,
          nominal: updatedNominal,
          metode: updatedMetode,
          catatan: updatedCatatan,
          createdAt: origCreatedAt,
          updatedAt: nowIso
        }
      });
    }
    
    // ACTION: DELETE (Menghapus Transaksi)
    if (action === "delete") {
      var deleteId = String(requestData.id || (requestData.data && requestData.data.id) || (e.parameter && e.parameter.id));
      
      if (!deleteId) {
        return createJsonResponse({
          status: "error",
          message: "ID transaksi wajib disertakan untuk delete"
        });
      }
      
      var lastRow = sheet.getLastRow();
      if (lastRow <= 1) {
        return createJsonResponse({
          status: "error",
          message: "Data transaksi tidak ditemukan di spreadsheet"
        });
      }
      
      var idValuesForDel = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      var rowIndexToDelete = -1;
      
      for (var k = 0; k < idValuesForDel.length; k++) {
        if (String(idValuesForDel[k][0]) === deleteId) {
          rowIndexToDelete = k + 2;
          break;
        }
      }
      
      if (rowIndexToDelete === -1) {
        return createJsonResponse({
          status: "error",
          message: "Transaksi dengan ID " + deleteId + " tidak ditemukan di spreadsheet"
        });
      }
      
      sheet.deleteRow(rowIndexToDelete);
      
      return createJsonResponse({
        status: "success",
        message: "Transaksi berhasil dihapus dari spreadsheet",
        deletedId: deleteId
      });
    }
    
    return createJsonResponse({
      status: "error",
      message: "Action tidak dikenal: " + action + ". Gunakan 'add', 'update', atau 'delete'."
    });
    
  } catch (error) {
    return createJsonResponse({
      status: "error",
      message: "Terjadi kesalahan pada server Apps Script: " + error.toString()
    });
  }
}
