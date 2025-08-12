// Weekly backup system for Al Shifa Medicose
console.log("🔄 Al Shifa Medicose - Weekly Backup System Initializing...")

// Function to convert JSON to Excel-compatible CSV with proper formatting
function jsonToExcelCSV(data, filename) {
  if (!data || data.length === 0) {
    console.log(`⚠️ No data to backup for ${filename}`)
    return null
  }

  const headers = Object.keys(data[0])
  const csvContent = [
    headers.join(","),
    ...data.map((row) =>
      headers
        .map((header) => {
          const value = row[header]
          // Handle special characters and commas in data
          if (typeof value === "string" && (value.includes(",") || value.includes('"') || value.includes("\n"))) {
            return `"${value.replace(/"/g, '""')}"`
          }
          return value || ""
        })
        .join(","),
    ),
  ].join("\n")

  return csvContent
}

// Function to trigger download
function downloadExcelFile(csvContent, filename) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", filename)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }
}

// Main backup function
function performWeeklyBackup() {
  const backupDate = new Date().toISOString().split("T")[0]
  console.log(`📊 Starting weekly backup for ${backupDate}`)

  try {
    // 1. Backup Medicine Database
    const medicineData = localStorage.getItem("medicineDatabase")
    if (medicineData) {
      const medicines = JSON.parse(medicineData)
      const medicineCSV = jsonToExcelCSV(medicines, "medicines")
      if (medicineCSV) {
        downloadExcelFile(medicineCSV, `Al_Shifa_Medicose_Medicines_${backupDate}.csv`)
        console.log("✅ Medicine database backed up")
      }
    }

    // 2. Backup Sales History
    const salesData = localStorage.getItem("salesHistory")
    if (salesData) {
      const sales = JSON.parse(salesData)
      // Flatten sales data for Excel
      const flattenedSales = sales.map((sale) => ({
        id: sale.id,
        date: sale.date,
        total: sale.total,
        paymentMethod: sale.paymentMethod,
        clientName: sale.clientName || "Walk-in",
        clientContact: sale.clientContact || "",
        items: sale.items.map((item) => `${item.name} (${item.quantity})`).join("; "),
        subtotal: sale.subtotal,
        tax: sale.tax,
        amountPaid: sale.amountPaid,
        change: sale.change || 0,
      }))
      const salesCSV = jsonToExcelCSV(flattenedSales, "sales")
      if (salesCSV) {
        downloadExcelFile(salesCSV, `Al_Shifa_Medicose_Sales_${backupDate}.csv`)
        console.log("✅ Sales history backed up")
      }
    }

    // 3. Backup Client Data
    const clientData = localStorage.getItem("clientsData")
    if (clientData) {
      const clients = JSON.parse(clientData)
      const clientCSV = jsonToExcelCSV(clients, "clients")
      if (clientCSV) {
        downloadExcelFile(clientCSV, `Al_Shifa_Medicose_Clients_${backupDate}.csv`)
        console.log("✅ Client data backed up")
      }
    }

    // 4. Backup Supplier Data
    const supplierData = localStorage.getItem("suppliersData")
    if (supplierData) {
      const suppliers = JSON.parse(supplierData)
      const supplierCSV = jsonToExcelCSV(suppliers, "suppliers")
      if (supplierCSV) {
        downloadExcelFile(supplierCSV, `Al_Shifa_Medicose_Suppliers_${backupDate}.csv`)
        console.log("✅ Supplier data backed up")
      }
    }

    // Update last backup date
    localStorage.setItem("lastBackupDate", backupDate)
    console.log("🎉 Weekly backup completed successfully!")

    // Show success notification if in browser context
    if (typeof window !== "undefined" && window.dispatchEvent) {
      window.dispatchEvent(
        new CustomEvent("backupCompleted", {
          detail: { date: backupDate, success: true },
        }),
      )
    }
  } catch (error) {
    console.error("❌ Error during weekly backup:", error)
    if (typeof window !== "undefined" && window.dispatchEvent) {
      window.dispatchEvent(
        new CustomEvent("backupCompleted", {
          detail: { date: backupDate, success: false, error: error.message },
        }),
      )
    }
  }
}

// Check if backup is needed (weekly check)
function checkBackupSchedule() {
  const lastBackup = localStorage.getItem("lastBackupDate")
  const today = new Date()

  if (!lastBackup) {
    console.log("📅 No previous backup found, scheduling first backup")
    return true
  }

  const lastBackupDate = new Date(lastBackup)
  const daysSinceBackup = Math.floor((today.getTime() - lastBackupDate.getTime()) / (1000 * 60 * 60 * 24))

  console.log(`📊 Days since last backup: ${daysSinceBackup}`)

  return daysSinceBackup >= 7 // Weekly backup
}

// Auto-schedule backup check
function initializeBackupSystem() {
  console.log("🔧 Initializing Al Shifa Medicose backup system...")

  // Check immediately on load
  if (checkBackupSchedule()) {
    console.log("⏰ Backup needed - will prompt user")
    // Set flag for UI to show backup prompt
    localStorage.setItem("backupNeeded", "true")
  }

  // Set up periodic check (every hour)
  if (typeof setInterval !== "undefined") {
    setInterval(
      () => {
        if (checkBackupSchedule()) {
          localStorage.setItem("backupNeeded", "true")
        }
      },
      60 * 60 * 1000,
    ) // Check every hour
  }
}

// Export functions for use in components
if (typeof window !== "undefined") {
  window.AlShifaBackup = {
    performWeeklyBackup,
    checkBackupSchedule,
    initializeBackupSystem,
  }
}

// Initialize on load
initializeBackupSystem()
