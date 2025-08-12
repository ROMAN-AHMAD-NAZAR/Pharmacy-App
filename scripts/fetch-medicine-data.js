// Fetch and analyze the medicine dataset
const response = await fetch(
  "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Medicine_Details-Mk3TxGqc3roEw8iBkDBrP4kIlBMixE.csv",
)
const csvText = await response.text()

// Parse CSV data
function parseCSV(text) {
  const lines = text.split("\n")
  const headers = lines[0].split(",").map((h) => h.replace(/"/g, "").trim())
  const data = []

  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim()) {
      const values = []
      let current = ""
      let inQuotes = false

      for (let j = 0; j < lines[i].length; j++) {
        const char = lines[i][j]
        if (char === '"') {
          inQuotes = !inQuotes
        } else if (char === "," && !inQuotes) {
          values.push(current.trim())
          current = ""
        } else {
          current += char
        }
      }
      values.push(current.trim())

      if (values.length === headers.length) {
        const row = {}
        headers.forEach((header, index) => {
          row[header] = values[index]
        })
        data.push(row)
      }
    }
  }

  return data
}

const medicineData = parseCSV(csvText)

console.log("Dataset Analysis:")
console.log("Total medicines:", medicineData.length)
console.log("Sample record:", medicineData[0])

// Analyze manufacturers
const manufacturers = [...new Set(medicineData.map((m) => m.Manufacturer))]
console.log("Total manufacturers:", manufacturers.length)
console.log("Top 10 manufacturers:", manufacturers.slice(0, 10))

// Analyze medicine categories (extract from composition)
const compositions = medicineData.map((m) => m.Composition)
console.log("Sample compositions:", compositions.slice(0, 5))

// Export processed data for use in the app
const processedMedicines = medicineData.map((medicine, index) => ({
  id: (index + 1).toString(),
  name: medicine["Medicine Name"],
  composition: medicine.Composition,
  uses: medicine.Uses,
  sideEffects: medicine.Side_effects,
  imageUrl: medicine["Image URL"],
  manufacturer: medicine.Manufacturer,
  excellentReview: Number.parseFloat(medicine["Excellent Review %"]) || 0,
  averageReview: Number.parseFloat(medicine["Average Review %"]) || 0,
  poorReview: Number.parseFloat(medicine["Poor Review %"]) || 0,
  // Add pharmacy-specific fields
  category: extractCategory(medicine.Composition),
  quantity: Math.floor(Math.random() * 100) + 10, // Random stock
  expiryDate: generateRandomExpiryDate(),
  buyingPrice: generateRandomPrice(5, 50),
  sellingPrice: 0, // Will be calculated
  barcode: generateBarcode(index + 1),
  supplier: medicine.Manufacturer,
}))

// Helper functions
function extractCategory(composition) {
  if (composition.toLowerCase().includes("tablet")) return "Tablet"
  if (composition.toLowerCase().includes("syrup")) return "Syrup"
  if (composition.toLowerCase().includes("capsule")) return "Capsule"
  if (composition.toLowerCase().includes("injection")) return "Injection"
  if (composition.toLowerCase().includes("cream") || composition.toLowerCase().includes("ointment")) return "Cream"
  if (composition.toLowerCase().includes("drops")) return "Drops"
  if (composition.toLowerCase().includes("shampoo")) return "Shampoo"
  return "Other"
}

function generateRandomExpiryDate() {
  const start = new Date()
  const end = new Date()
  end.setFullYear(start.getFullYear() + 3)
  const randomDate = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
  return randomDate.toISOString().split("T")[0]
}

function generateRandomPrice(min, max) {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100
}

function generateBarcode(id) {
  return `PC${id.toString().padStart(10, "0")}`
}

// Calculate selling price (markup of 40-80%)
processedMedicines.forEach((medicine) => {
  const markup = 1.4 + Math.random() * 0.4 // 40-80% markup
  medicine.sellingPrice = Math.round(medicine.buyingPrice * markup * 100) / 100
})

console.log("Processed medicines sample:", processedMedicines[0])
console.log("Total processed medicines:", processedMedicines.length)

// Save to localStorage for the app to use
if (typeof window !== "undefined") {
  localStorage.setItem("medicineDatabase", JSON.stringify(processedMedicines))
  console.log("Medicine database saved to localStorage")
}
