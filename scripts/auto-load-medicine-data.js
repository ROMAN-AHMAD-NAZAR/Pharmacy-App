// Auto-load medicine database on application startup
console.log("🏥 Al Shifa Medicose - Auto-loading medicine database...")

async function autoLoadMedicineDatabase() {
  try {
    // Check if database already exists
    const existingData = localStorage.getItem("medicineDatabase")
    if (existingData) {
      const data = JSON.parse(existingData)
      console.log(`✅ Medicine database already loaded: ${data.length} medicines`)
      return data
    }

    console.log("📥 Fetching medicine database from server...")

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

    console.log("📊 Dataset Analysis:")
    console.log("Total medicines:", medicineData.length)

    // Enhanced category extraction with more comprehensive mapping
    function extractCategory(composition, medicineName) {
      const comp = composition.toLowerCase()
      const name = medicineName.toLowerCase()

      // Specific medicine types
      if (comp.includes("tablet") || comp.includes("tab")) return "Tablets"
      if (comp.includes("capsule") || comp.includes("cap")) return "Capsules"
      if (comp.includes("syrup") || comp.includes("suspension") || comp.includes("liquid")) return "Syrups & Liquids"
      if (comp.includes("injection") || comp.includes("vial") || comp.includes("ampoule")) return "Injections"
      if (comp.includes("cream") || comp.includes("ointment") || comp.includes("gel") || comp.includes("lotion"))
        return "Topical Medicines"
      if (comp.includes("drops") || comp.includes("solution")) return "Drops & Solutions"
      if (comp.includes("inhaler") || comp.includes("spray")) return "Inhalers & Sprays"
      if (comp.includes("powder") || comp.includes("granules")) return "Powders"
      if (comp.includes("suppository")) return "Suppositories"
      if (comp.includes("patch")) return "Patches"

      // Medicine purpose-based categories
      if (name.includes("vitamin") || name.includes("mineral") || name.includes("supplement"))
        return "Vitamins & Supplements"
      if (name.includes("antibiotic") || comp.includes("antibiotic")) return "Antibiotics"
      if (name.includes("painkiller") || name.includes("pain") || comp.includes("analgesic")) return "Pain Relief"
      if (name.includes("antacid") || name.includes("digestive")) return "Digestive Health"
      if (name.includes("cough") || name.includes("cold")) return "Cough & Cold"
      if (name.includes("eye") || name.includes("ophthalmic")) return "Eye Care"
      if (name.includes("skin") || name.includes("dermatology")) return "Skin Care"
      if (name.includes("heart") || name.includes("cardiac")) return "Cardiac Care"
      if (name.includes("diabetes") || name.includes("diabetic")) return "Diabetes Care"
      if (name.includes("blood pressure") || name.includes("hypertension")) return "Blood Pressure"

      return "General Medicines"
    }

    // Helper functions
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
      return `ASM${id.toString().padStart(10, "0")}`
    }

    // Process and convert data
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
      // Enhanced category system
      category: extractCategory(medicine.Composition, medicine["Medicine Name"]),
      quantity: Math.floor(Math.random() * 100) + 10, // Random stock
      expiryDate: generateRandomExpiryDate(),
      buyingPrice: generateRandomPrice(10, 500), // PKR prices
      sellingPrice: 0, // Will be calculated
      barcode: generateBarcode(index + 1),
      supplier: medicine.Manufacturer,
    }))

    // Calculate selling price (markup of 40-80%)
    processedMedicines.forEach((medicine) => {
      const markup = 1.4 + Math.random() * 0.4 // 40-80% markup
      medicine.sellingPrice = Math.round(medicine.buyingPrice * markup * 100) / 100
    })

    // Analyze categories
    const categories = {}
    processedMedicines.forEach((med) => {
      categories[med.category] = (categories[med.category] || 0) + 1
    })

    console.log("📋 Medicine Categories:")
    Object.entries(categories)
      .sort(([, a], [, b]) => b - a)
      .forEach(([category, count]) => {
        console.log(`  ${category}: ${count} medicines`)
      })

    console.log("✅ Processed medicines sample:", processedMedicines[0])
    console.log("📦 Total processed medicines:", processedMedicines.length)

    // Save to localStorage
    localStorage.setItem("medicineDatabase", JSON.stringify(processedMedicines))
    localStorage.setItem("medicineDatabaseLoaded", "true")
    localStorage.setItem("medicineDatabaseLoadDate", new Date().toISOString())

    console.log("💾 Medicine database saved to localStorage")
    console.log("🎉 Al Shifa Medicose database ready!")

    return processedMedicines
  } catch (error) {
    console.error("❌ Error auto-loading medicine database:", error)
    return []
  }
}

// Execute auto-load
autoLoadMedicineDatabase()
