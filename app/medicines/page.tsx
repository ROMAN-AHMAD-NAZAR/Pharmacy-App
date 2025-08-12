"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  AlertTriangle,
  Eye,
  Download,
  RefreshCw,
  TrendingUp,
  Grid3X3,
  List,
  Upload,
} from "lucide-react"
import { Navbar } from "@/components/navbar"
import { useToast } from "@/hooks/use-toast"

interface Medicine {
  id: string
  name: string
  category: string
  quantity: number
  expiryDate: string
  buyingPrice: number
  sellingPrice: number
  barcode: string
  supplier: string
  // Extended fields from dataset
  composition?: string
  uses?: string
  sideEffects?: string
  imageUrl?: string
  manufacturer?: string
  excellentReview?: number
  averageReview?: number
  poorReview?: number
}

function parseCSV(csv: string): Medicine[] {
  const lines = csv.trim().split("\n");
  const headers = lines[0].split(",").map(h => h.trim());
  return lines.slice(1).map(line => {
    const values = line.split(",").map(v => v.trim());
    const obj: any = {};
    headers.forEach((header, i) => {
      obj[header] = values[i];
    });
    return {
      id: obj.id || Date.now().toString() + Math.random(),
      name: obj.name || obj["Medicine Name"] || "",
      category: obj.category || obj["Category"] || "",
      quantity: Number(obj.quantity || obj["Stock"] || 0),
      expiryDate: obj.expiryDate || obj["Expiry Date"] || "",
      buyingPrice: Number(obj.buyingPrice || obj["Buying Price"] || 0),
      sellingPrice: Number(obj.sellingPrice || obj["Selling Price"] || 0),
      barcode: obj.barcode || obj["Barcode"] || "",
      supplier: obj.supplier || obj["Supplier"] || obj["Manufacturer"] || "",
      composition: obj.composition || obj["Composition"] || "",
      uses: obj.uses || obj["Uses"] || "",
      sideEffects: obj.sideEffects || obj["Side_effects"] || "",
      imageUrl: obj.imageUrl || obj["Image URL"] || "",
      manufacturer: obj.manufacturer || obj["Manufacturer"] || "",
      excellentReview: Number(obj.excellentReview || obj["Excellent Review %"] || 0),
      averageReview: Number(obj.averageReview || obj["Average Review %"] || 0),
      poorReview: Number(obj.poorReview || obj["Poor Review %"] || 0),
    };
  });
}

// Default medicines data (replace with your real data if needed)
const defaultMedicines: Medicine[] = [
  {
    id: "1",
    name: "Paracetamol",
    category: "Tablets",
    quantity: 100,
    expiryDate: "2025-01-01",
    buyingPrice: 10,
    sellingPrice: 15,
    barcode: "ASM00000001",
    supplier: "ABC Pharma",
    composition: "Paracetamol 500mg",
    uses: "Fever, Pain",
    sideEffects: "Nausea, Rash",
    imageUrl: "",
    manufacturer: "ABC Pharma",
    excellentReview: 90,
    averageReview: 8,
    poorReview: 2,
  },
  {
    id: "2",
    name: "Ibuprofen",
    category: "Tablets",
    quantity: 80,
    expiryDate: "2024-12-01",
    buyingPrice: 12,
    sellingPrice: 18,
    barcode: "ASM00000002",
    supplier: "XYZ Pharma",
    composition: "Ibuprofen 400mg",
    uses: "Pain, Inflammation",
    sideEffects: "Stomach upset, Dizziness",
    imageUrl: "",
    manufacturer: "XYZ Pharma",
    excellentReview: 85,
    averageReview: 10,
    poorReview: 5,
  },
  {
    id: "3",
    name: "Cough Syrup",
    category: "Syrups",
    quantity: 50,
    expiryDate: "2025-06-01",
    buyingPrice: 20,
    sellingPrice: 30,
    barcode: "ASM00000003",
    supplier: "CoughCo",
    composition: "Dextromethorphan Hydrobromide",
    uses: "Cough",
    sideEffects: "Drowsiness",
    imageUrl: "",
    manufacturer: "CoughCo",
    excellentReview: 80,
    averageReview: 15,
    poorReview: 5,
  },
  {
    id: "4",
    name: "Amoxicillin",
    category: "Capsules",
    quantity: 60,
    expiryDate: "2025-03-01",
    buyingPrice: 25,
    sellingPrice: 35,
    barcode: "ASM00000004",
    supplier: "Antibiotix",
    composition: "Amoxicillin 500mg",
    uses: "Bacterial Infection",
    sideEffects: "Diarrhea, Rash",
    imageUrl: "",
    manufacturer: "Antibiotix",
    excellentReview: 88,
    averageReview: 8,
    poorReview: 4,
  },
  {
    id: "5",
    name: "Vitamin B12 Injection",
    category: "Injections",
    quantity: 30,
    expiryDate: "2026-01-01",
    buyingPrice: 40,
    sellingPrice: 55,
    barcode: "ASM00000005",
    supplier: "VitaPharm",
    composition: "Cyanocobalamin 1000mcg/ml",
    uses: "Vitamin B12 Deficiency",
    sideEffects: "Pain at injection site",
    imageUrl: "",
    manufacturer: "VitaPharm",
    excellentReview: 92,
    averageReview: 6,
    poorReview: 2,
  },
  {
    id: "6",
    name: "Hydrocortisone Ointment",
    category: "Ointments",
    quantity: 40,
    expiryDate: "2025-09-01",
    buyingPrice: 18,
    sellingPrice: 25,
    barcode: "ASM00000006",
    supplier: "SkinCare Inc.",
    composition: "Hydrocortisone 1%",
    uses: "Skin Inflammation",
    sideEffects: "Burning, Itching",
    imageUrl: "",
    manufacturer: "SkinCare Inc.",
    excellentReview: 87,
    averageReview: 10,
    poorReview: 3,
  },
]

export default function MedicinesPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [isInitialLoad, setIsInitialLoad] = useState(true)
  const [viewMode, setViewMode] = useState<"list" | "categories">("categories")

  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState("all")
  const [filterManufacturer, setFilterManufacturer] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newMedicine, setNewMedicine] = useState<Partial<Medicine>>({
    name: "",
    category: "",
    quantity: 0,
    expiryDate: "",
    buyingPrice: 0,
    sellingPrice: 0,
    barcode: "",
    supplier: "",
  })
  const [markupPercentage, setMarkupPercentage] = useState(0) // Start with 0, will be calculated

  // Add state for editing and deleting
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editMedicine, setEditMedicine] = useState<Medicine | null>(null);
  const [editMarkupPercentage, setEditMarkupPercentage] = useState(0);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteMedicineId, setDeleteMedicineId] = useState<string | null>(null);
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [editingStockValue, setEditingStockValue] = useState<number>(0);

  // Fetch medicines from backend API
  useEffect(() => {
    const isAuthenticated = localStorage.getItem("isAuthenticated")
    if (!isAuthenticated) {
      router.push("/")
    }
    fetch("http://localhost:4000/api/medicines")
      .then(res => res.json())
      .then(data => {
        setMedicines(data)
        setIsInitialLoad(false)
      })
      .catch(() => {
        setMedicines([])
        setIsInitialLoad(false)
      })
  }, [router])

  // Debug log for newMedicine state
  useEffect(() => {
    console.log('newMedicine state updated:', newMedicine)
  }, [newMedicine])

  // Add medicine via API
  const addMedicine = () => {
    console.log('Adding medicine with data:', newMedicine) // Debug log
    const name = (newMedicine.name ?? "").trim();
    const category = (newMedicine.category ?? "").trim();
    if (name && category) {
      const exists = medicines.some(
        (m) =>
          m.name.trim().toLowerCase() === name.toLowerCase() &&
          m.category.trim().toLowerCase() === category.toLowerCase()
      );
      if (exists) {
        toast({
          title: "Duplicate Medicine",
          description: `A medicine named "${name}" already exists in category "${category}".`,
          variant: "destructive",
        });
        return;
      }
      fetch("http://localhost:4000/api/medicines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMedicine)
      })
        .then(res => res.json())
        .then(data => {
          fetch("http://localhost:4000/api/medicines")
            .then(res => res.json())
            .then(data => setMedicines(data))
          toast({
            title: "Medicine Added",
            description: `Medicine "${name}" added to inventory.`,
          });
          setIsAddDialogOpen(false);
          setNewMedicine({
            name: "",
            category: "",
            quantity: 0,
            expiryDate: "",
            buyingPrice: 0,
            sellingPrice: 0,
            barcode: "",
            supplier: "",
          });
          setMarkupPercentage(0); // Reset to empty
        })
        .catch(error => {
          console.error('Error adding medicine:', error);
          toast({
            title: "Error",
            description: "Failed to add medicine. Please try again.",
            variant: "destructive",
          });
        });
    } else {
      toast({
        title: "Validation Error",
        description: "Please fill in both medicine name and category.",
        variant: "destructive",
      });
    }
  };

  // Edit handler
  const handleEditMedicine = (medicine: Medicine) => {
    setEditMedicine(medicine);
    // Calculate markup percentage based on current buying and selling prices
    if (medicine.buyingPrice > 0 && medicine.sellingPrice > 0) {
      const markup = ((medicine.sellingPrice - medicine.buyingPrice) / medicine.buyingPrice) * 100;
      setEditMarkupPercentage(Math.round(markup * 10) / 10);
    } else {
      setEditMarkupPercentage(0);
    }
    setIsEditDialogOpen(true);
  };

  const handleEditSave = () => {
    if (editMedicine) {
      fetch(`http://localhost:4000/api/medicines/${editMedicine.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editMedicine)
      })
        .then(res => res.json())
        .then(() => {
          fetch("http://localhost:4000/api/medicines")
            .then(res => res.json())
            .then(data => setMedicines(data))
          toast({
            title: "Medicine Updated",
            description: `Medicine "${editMedicine.name}" updated.`,
          });
        })
      setIsEditDialogOpen(false);
    }
  };

  // Delete handler
  const handleDeleteMedicine = (id: string) => {
    setDeleteMedicineId(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteMedicine = () => {
    if (deleteMedicineId) {
      fetch(`http://localhost:4000/api/medicines/${deleteMedicineId}`, {
        method: "DELETE"
      })
        .then(res => res.json())
        .then(() => {
          fetch("http://localhost:4000/api/medicines")
            .then(res => res.json())
            .then(data => setMedicines(data))
          toast({
            title: "Medicine Deleted",
            description: `Medicine with ID ${deleteMedicineId} deleted.`,
          });
        })
      setIsDeleteDialogOpen(false);
      setDeleteMedicineId(null);
    }
  };

  // Inline stock editing functions
  const startStockEdit = (medicine: Medicine) => {
    setEditingStockId(medicine.id);
    setEditingStockValue(medicine.quantity);
  };

  const saveStockEdit = () => {
    if (editingStockId && editingStockValue >= 0) {
      const medicine = medicines.find(m => m.id === editingStockId);
      if (medicine) {
        fetch(`http://localhost:4000/api/medicines/${editingStockId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...medicine, quantity: editingStockValue })
        })
          .then(res => res.json())
          .then(() => {
            fetch("http://localhost:4000/api/medicines")
              .then(res => res.json())
              .then(data => setMedicines(data))
            toast({
              title: "Stock Updated",
              description: `Stock updated to ${editingStockValue} for ${medicine.name}.`,
            });
          })
          .catch(error => {
            console.error('Error updating stock:', error);
            toast({
              title: "Error",
              description: "Failed to update stock. Please try again.",
              variant: "destructive",
            });
          });
      }
    }
    setEditingStockId(null);
    setEditingStockValue(0);
  };

  const cancelStockEdit = () => {
    setEditingStockId(null);
    setEditingStockValue(0);
  };

  const filteredMedicines = medicines.filter((medicine) => {
    const matchesSearch =
      medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      medicine.barcode.includes(searchTerm) ||
      (medicine.composition && medicine.composition.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (medicine.manufacturer && medicine.manufacturer.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesCategory = filterCategory === "all" || medicine.category === filterCategory
    const matchesManufacturer =
      filterManufacturer === "all" ||
      medicine.supplier === filterManufacturer ||
      medicine.manufacturer === filterManufacturer

    const matchesLowStock = !showLowStockOnly || medicine.quantity < 10;

    return matchesSearch && matchesCategory && matchesManufacturer && matchesLowStock;
  })

  const generateBarcode = () => {
    const barcode = Math.random().toString().slice(2, 15)
    setNewMedicine({ ...newMedicine, barcode })
  }

  // Calculate selling price based on markup percentage
  const calculateSellingPrice = (buyingPrice: number, percentage: number) => {
    const markup = percentage / 100
    return Math.round((buyingPrice * (1 + markup)) * 100) / 100
  }

  // Update selling price when buying price or markup percentage changes
  const updateSellingPrice = (buyingPrice: number, percentage: number) => {
    const sellingPrice = calculateSellingPrice(buyingPrice, percentage)
    console.log('Updating selling price:', { buyingPrice, percentage, sellingPrice }) // Debug log
    setNewMedicine(prev => ({ ...prev, sellingPrice }))
  }

  // Update selling price for edit form
  const updateEditSellingPrice = (buyingPrice: number, percentage: number) => {
    const sellingPrice = calculateSellingPrice(buyingPrice, percentage)
    setEditMedicine(editMedicine ? { ...editMedicine, sellingPrice } : null)
  }

  const getStockStatus = (quantity: number) => {
    if (quantity === 0) return { label: "Out of Stock", color: "destructive" }
    if (quantity < 10) return { label: "Low Stock", color: "secondary" }
    return { label: "In Stock", color: "default" }
  }

  const exportToCSV = () => {
    const headers = [
      "Name",
      "Category",
      "Composition",
      "Uses",
      "Manufacturer",
      "Stock",
      "Buying Price",
      "Selling Price",
    ]
    const csvContent = [
      headers.join(","),
      ...filteredMedicines.map((medicine) =>
        [
          `"${medicine.name}"`,
          medicine.category,
          `"${medicine.composition || ""}"`,
          `"${medicine.uses || ""}"`,
          `"${medicine.manufacturer || medicine.supplier}"`,
          medicine.quantity,
          medicine.buyingPrice,
          medicine.sellingPrice,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "al-shifa-medicose-inventory.csv"
    a.click()
    window.URL.revokeObjectURL(url)
  }

  // Get unique categories and manufacturers for filters
  const defaultCategories = ["Tablets", "Syrups", "Capsules", "Injections", "Ointments"];
  const categories = [
    ...new Set([
      ...defaultCategories,
      ...medicines.map((m) => m.category)
    ])
  ].sort();
  const manufacturers = [...new Set(medicines.map((m) => m.manufacturer || m.supplier).filter(Boolean))].sort()

  // Group medicines by category
  const medicinesByCategory = categories.reduce(
    (acc, category) => {
      acc[category] = medicines.filter((med) => med.category === category)
      return acc
    },
    {} as Record<string, Medicine[]>,
  )

  if (isInitialLoad) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="p-6 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading Al Shifa Medicose inventory...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Medicines</h1>
            <p className="text-gray-600">Manage your medicine inventory and database</p>
          </div>
          <div className="flex gap-2">
            {/* No Export or Import CSV buttons */}
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-green-600 hover:bg-green-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Medicine
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Medicine</DialogTitle>
                  <DialogDescription>Enter the details for the new medicine</DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Medicine Name</Label>
                    <Input
                      id="name"
                      value={newMedicine.name || ""}
                      onChange={(e) => setNewMedicine({ ...newMedicine, name: e.target.value })}
                      placeholder="Enter medicine name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    {/* If you have a Combobox component, use it. Otherwise, fallback to dropdown+input */}
                    {categories.length > 0 ? (
                      <Select
                        value={newMedicine.category || ""}
                        onValueChange={(value) => setNewMedicine({ ...newMedicine, category: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select or type category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        id="category"
                        value={newMedicine.category || ""}
                        onChange={(e) => setNewMedicine({ ...newMedicine, category: e.target.value })}
                        placeholder="Enter category (e.g. Tablets, Syrup)"
                      />
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input
                      id="quantity"
                      type="number"
                      value={newMedicine.quantity === 0 ? "" : newMedicine.quantity || ""}
                      onChange={(e) => setNewMedicine({ ...newMedicine, quantity: Number.parseInt(e.target.value) || 0 })}
                      placeholder="Enter quantity"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expiry">Expiry Date</Label>
                    <Input
                      id="expiry"
                      type="date"
                      value={newMedicine.expiryDate || ""}
                      onChange={(e) => setNewMedicine({ ...newMedicine, expiryDate: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="buying-price">Buying Price (Rs)</Label>
                    <Input
                      id="buying-price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={newMedicine.buyingPrice === 0 ? "" : newMedicine.buyingPrice || ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        const buyingPrice = value === "" ? 0 : Number.parseFloat(value) || 0;
                        console.log('Buying price changed:', { value, buyingPrice }) // Debug log
                        setNewMedicine(prev => ({ ...prev, buyingPrice }))
                        updateSellingPrice(buyingPrice, markupPercentage)
                      }}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="markup-percentage">Markup Percentage (%)</Label>
                                         <Input
                       id="markup-percentage"
                       type="number"
                       step="0.1"
                       min="0"
                       max="200"
                       value={markupPercentage === 0 ? "" : markupPercentage}
                       onChange={(e) => {
                         const percentage = Number.parseFloat(e.target.value) || 0
                         setMarkupPercentage(percentage)
                         updateSellingPrice(newMedicine.buyingPrice || 0, percentage)
                       }}
                       placeholder="30"
                     />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="selling-price">Selling Price (Rs)</Label>
                    <Input
                      id="selling-price"
                      type="number"
                      step="0.01"
                      value={newMedicine.sellingPrice === 0 ? "" : newMedicine.sellingPrice || ""}
                      onChange={(e) => setNewMedicine({ ...newMedicine, sellingPrice: Number.parseFloat(e.target.value) || 0 })}
                      placeholder="0.00"
                      className="bg-gray-50"
                      readOnly
                    />
                    <p className="text-xs text-gray-500">
                      Calculated: Rs{newMedicine.buyingPrice || 0} + {markupPercentage}% = Rs{newMedicine.sellingPrice || 0}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="barcode">Barcode</Label>
                    <div className="flex gap-2">
                      <Input
                        id="barcode"
                        value={newMedicine.barcode || ""}
                        onChange={(e) => setNewMedicine({ ...newMedicine, barcode: e.target.value })}
                        placeholder="Enter or generate barcode"
                      />
                      <Button type="button" variant="outline" onClick={generateBarcode}>
                        Generate
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="supplier">Supplier</Label>
                    <Input
                      id="supplier"
                      value={newMedicine.supplier || ""}
                      onChange={(e) => setNewMedicine({ ...newMedicine, supplier: e.target.value })}
                      placeholder="Enter supplier name"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={addMedicine} className="bg-green-600 hover:bg-green-700">
                    Add Medicine
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Medicines</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{medicines.length}</div>
              <p className="text-xs text-muted-foreground">In inventory</p>
            </CardContent>
          </Card>

          <Card
            onClick={() => setShowLowStockOnly(!showLowStockOnly)}
            className={`cursor-pointer transition-shadow ${showLowStockOnly ? 'ring-2 ring-orange-500' : ''}`}
            title="Click to filter low stock medicines"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
              <AlertTriangle className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {medicines.filter((m) => m.quantity < 10).length}
              </div>
              <p className="text-xs text-muted-foreground">Need restocking</p>
              {showLowStockOnly && (
                <div className="mt-2 text-xs text-orange-700 font-semibold">Showing only low stock</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Filtered Results</CardTitle>
              <Search className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{filteredMedicines.length}</div>
              <p className="text-xs text-muted-foreground">Currently showing</p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search medicines by name, composition, manufacturer, or barcode..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterManufacturer} onValueChange={setFilterManufacturer}>
                <SelectTrigger>
                  <SelectValue placeholder="All Manufacturers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Manufacturers</SelectItem>
                  {manufacturers.slice(0, 20).map((manufacturer) => (
                    <SelectItem key={manufacturer} value={manufacturer}>
                      {manufacturer.length > 30 ? manufacturer.substring(0, 30) + "..." : manufacturer}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {showLowStockOnly && (
              <Button variant="outline" className="ml-2" onClick={() => setShowLowStockOnly(false)}>
                Clear Low Stock Filter
              </Button>
            )}
          </CardContent>
        </Card>

        {/* View Mode Toggle */}
        <div className="flex justify-between items-center mb-6">
          <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as "list" | "categories")}>
            <TabsList>
              <TabsTrigger value="categories" className="flex items-center gap-2">
                <Grid3X3 className="h-4 w-4" />
                Categories
              </TabsTrigger>
              <TabsTrigger value="list" className="flex items-center gap-2">
                <List className="h-4 w-4" />
                List View
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Medicine Display */}
        {viewMode === "categories" ? (
          // Category View
          <div className="space-y-6">
            {categories
              .filter((c): c is string => Boolean(c))
              .filter((category: string) => selectedCategory === "all" || category === selectedCategory)
              .map((category: string) => {
                const categoryMedicines = medicinesByCategory[category].filter((medicine: Medicine) => {
                  const matchesSearch =
                    searchTerm.trim() === "" ||
                    medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    medicine.barcode.includes(searchTerm)
                  return matchesSearch
                }) || []

                if (categoryMedicines.length === 0) return null

                return (
                  <Card key={category}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <Package className="h-5 w-5" />
                          {category}
                        </span>
                        <Badge variant="outline">{categoryMedicines.length} medicines</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {categoryMedicines.slice(0, 12).map((medicine) => {
                          const stockStatus = getStockStatus(medicine.quantity)
                          return (
                            <div key={medicine.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                              <div className="flex items-start gap-3">
                                {medicine.imageUrl && (
                                  <img
                                    src={medicine.imageUrl || "/placeholder.svg"}
                                    alt={medicine.name}
                                    className="w-12 h-12 rounded object-cover flex-shrink-0"
                                    onError={(e) => {
                                      e.currentTarget.style.display = "none"
                                    }}
                                  />
                                )}
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-medium text-sm truncate">{medicine.name}</h3>
                                  <p className="text-sm text-gray-600">Rs{medicine.sellingPrice.toFixed(2)}</p>
                                  <div className="flex items-center gap-2 mt-2">
                                    {editingStockId === medicine.id ? (
                                      <div className="flex items-center gap-1">
                                        <Input
                                          type="number"
                                          min="0"
                                          value={editingStockValue}
                                          onChange={(e) => setEditingStockValue(Number(e.target.value) || 0)}
                                          className="w-16 h-6 text-xs"
                                          autoFocus
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                              saveStockEdit();
                                            } else if (e.key === 'Escape') {
                                              cancelStockEdit();
                                            }
                                          }}
                                        />
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          onClick={saveStockEdit}
                                          className="h-6 px-1 text-xs"
                                        >
                                          ✓
                                        </Button>
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          onClick={cancelStockEdit}
                                          className="h-6 px-1 text-xs"
                                        >
                                          ✕
                                        </Button>
                                      </div>
                                    ) : (
                                      <>
                                        <Badge 
                                          variant={stockStatus.color as any} 
                                          className="text-xs cursor-pointer hover:bg-gray-100"
                                          onClick={() => startStockEdit(medicine)}
                                          title="Click to edit stock"
                                        >
                                          {medicine.quantity} in stock
                                        </Badge>
                                        {medicine.quantity < 10 && <AlertTriangle className="h-3 w-3 text-orange-500" />}
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="flex gap-2 mt-3">
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                                      <Eye className="h-3 w-3 mr-1" />
                                      View
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-2xl">
                                    <DialogHeader>
                                      <DialogTitle className="flex items-center gap-3">
                                        {medicine.imageUrl && (
                                          <img
                                            src={medicine.imageUrl || "/placeholder.svg"}
                                            alt={medicine.name}
                                            className="w-12 h-12 rounded object-cover"
                                          />
                                        )}
                                        {medicine.name}
                                      </DialogTitle>
                                    </DialogHeader>
                                    <div className="space-y-4">
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <Label className="font-semibold">Category</Label>
                                          <p>{medicine.category}</p>
                                        </div>
                                        <div>
                                          <Label className="font-semibold">Stock</Label>
                                          <p>{medicine.quantity} units</p>
                                        </div>
                                        <div>
                                          <Label className="font-semibold">Buying Price</Label>
                                          <p>Rs{medicine.buyingPrice.toFixed(2)}</p>
                                        </div>
                                        <div>
                                          <Label className="font-semibold">Selling Price</Label>
                                          <p>Rs{medicine.sellingPrice.toFixed(2)}</p>
                                        </div>
                                        <div>
                                          <Label className="font-semibold">Barcode</Label>
                                          <p className="font-mono text-sm">{medicine.barcode}</p>
                                        </div>
                                        <div>
                                          <Label className="font-semibold">Expiry Date</Label>
                                          <p>{medicine.expiryDate}</p>
                                        </div>
                                      </div>
                                      {medicine.composition && (
                                        <div>
                                          <Label className="font-semibold">Composition</Label>
                                          <p className="text-sm text-gray-600">{medicine.composition}</p>
                                        </div>
                                      )}
                                      {medicine.uses && (
                                        <div>
                                          <Label className="font-semibold">Uses</Label>
                                          <p className="text-sm text-gray-600">{medicine.uses}</p>
                                        </div>
                                      )}
                                      {medicine.sideEffects && (
                                        <div>
                                          <Label className="font-semibold">Side Effects</Label>
                                          <p className="text-sm text-gray-600">{medicine.sideEffects}</p>
                                        </div>
                                      )}
                                    </div>
                                  </DialogContent>
                                </Dialog>
                                <Button variant="outline" size="sm" onClick={() => handleEditMedicine(medicine)}>
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button variant="outline" size="sm" onClick={() => handleDeleteMedicine(medicine.id)}>
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                      {categoryMedicines.length > 12 && (
                        <p className="text-sm text-gray-500 mt-4 text-center">
                          Showing first 12 medicines in {category}. Use search to find specific items.
                        </p>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
          </div>
        ) : (
          // List View (existing table)
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Medicine Inventory ({filteredMedicines.length})
              </CardTitle>
              <CardDescription>
                Al Shifa Medicose comprehensive medicine database with detailed information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Medicine</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Expiry Date</TableHead>
                      <TableHead>Buying Price</TableHead>
                      <TableHead>Selling Price</TableHead>
                      <TableHead>Supplier</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMedicines.slice(0, 50).map((medicine) => {
                      const stockStatus = getStockStatus(medicine.quantity)
                      return (
                        <TableRow key={medicine.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              {medicine.imageUrl && (
                                <img
                                  src={medicine.imageUrl || "/placeholder.svg"}
                                  alt={medicine.name}
                                  className="w-10 h-10 rounded object-cover"
                                  onError={(e) => {
                                    e.currentTarget.style.display = "none"
                                  }}
                                />
                              )}
                              <div>
                                <div className="font-medium">{medicine.name}</div>
                                {medicine.composition && (
                                  <div className="text-xs text-gray-500 max-w-xs truncate">{medicine.composition}</div>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{medicine.category}</Badge>
                          </TableCell>
                          <TableCell>
                            {editingStockId === medicine.id ? (
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  min="0"
                                  value={editingStockValue}
                                  onChange={(e) => setEditingStockValue(Number(e.target.value) || 0)}
                                  className="w-20 h-8 text-sm"
                                  autoFocus
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      saveStockEdit();
                                    } else if (e.key === 'Escape') {
                                      cancelStockEdit();
                                    }
                                  }}
                                />
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={saveStockEdit}
                                  className="h-8 px-2"
                                >
                                  ✓
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={cancelStockEdit}
                                  className="h-8 px-2"
                                >
                                  ✕
                                </Button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span 
                                  className="cursor-pointer hover:bg-gray-100 px-2 py-1 rounded transition-colors"
                                  onClick={() => startStockEdit(medicine)}
                                  title="Click to edit stock"
                                >
                                  {medicine.quantity}
                                </span>
                                <Badge variant={stockStatus.color as any}>{stockStatus.label}</Badge>
                                {medicine.quantity < 10 && <AlertTriangle className="h-4 w-4 text-orange-500" />}
                              </div>
                            )}
                          </TableCell>
                          <TableCell>{medicine.expiryDate}</TableCell>
                          <TableCell>Rs{medicine.buyingPrice.toFixed(2)}</TableCell>
                          <TableCell>Rs{medicine.sellingPrice.toFixed(2)}</TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium text-sm">{medicine.supplier}</div>
                              {medicine.manufacturer && medicine.manufacturer !== medicine.supplier && (
                                <div className="text-xs text-gray-500">{medicine.manufacturer}</div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="outline" size="sm">
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl">
                                  <DialogHeader>
                                    <DialogTitle className="flex items-center gap-3">
                                      {medicine.imageUrl && (
                                        <img
                                          src={medicine.imageUrl || "/placeholder.svg"}
                                          alt={medicine.name}
                                          className="w-12 h-12 rounded object-cover"
                                        />
                                      )}
                                      {medicine.name}
                                    </DialogTitle>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <Label className="font-semibold">Category</Label>
                                        <p>{medicine.category}</p>
                                      </div>
                                      <div>
                                        <Label className="font-semibold">Stock</Label>
                                        <p>{medicine.quantity} units</p>
                                      </div>
                                      <div>
                                        <Label className="font-semibold">Buying Price</Label>
                                        <p>Rs{medicine.buyingPrice.toFixed(2)}</p>
                                      </div>
                                      <div>
                                        <Label className="font-semibold">Selling Price</Label>
                                        <p>Rs{medicine.sellingPrice.toFixed(2)}</p>
                                      </div>
                                      <div>
                                        <Label className="font-semibold">Barcode</Label>
                                        <p className="font-mono text-sm">{medicine.barcode}</p>
                                      </div>
                                      <div>
                                        <Label className="font-semibold">Expiry Date</Label>
                                        <p>{medicine.expiryDate}</p>
                                      </div>
                                    </div>
                                    {medicine.composition && (
                                      <div>
                                        <Label className="font-semibold">Composition</Label>
                                        <p className="text-sm text-gray-600">{medicine.composition}</p>
                                      </div>
                                    )}
                                    {medicine.uses && (
                                      <div>
                                        <Label className="font-semibold">Uses</Label>
                                        <p className="text-sm text-gray-600">{medicine.uses}</p>
                                      </div>
                                    )}
                                    {medicine.sideEffects && (
                                      <div>
                                        <Label className="font-semibold">Side Effects</Label>
                                        <p className="text-sm text-gray-600">{medicine.sideEffects}</p>
                                      </div>
                                    )}
                                    {(medicine.excellentReview || medicine.averageReview || medicine.poorReview) && (
                                      <div>
                                        <Label className="font-semibold">Customer Reviews</Label>
                                        <div className="flex gap-4 text-sm">
                                          <span className="text-green-600">Excellent: {medicine.excellentReview}%</span>
                                          <span className="text-yellow-600">Average: {medicine.averageReview}%</span>
                                          <span className="text-red-600">Poor: {medicine.poorReview}%</span>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </DialogContent>
                              </Dialog>
                              <Button variant="outline" size="sm" onClick={() => handleEditMedicine(medicine)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => handleDeleteMedicine(medicine.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
              {filteredMedicines.length > 50 && (
                <p className="text-sm text-gray-500 mt-4 text-center">
                  Showing first 50 results. Use filters to narrow down the search.
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </div>
      {/* Add Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Medicine</DialogTitle>
            <DialogDescription>Update the details for this medicine</DialogDescription>
          </DialogHeader>
          {editMedicine && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Medicine Name</Label>
                <Input
                  id="edit-name"
                  value={editMedicine.name}
                  onChange={(e) => setEditMedicine({ ...editMedicine, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-category">Category</Label>
                <Input
                  id="edit-category"
                  value={editMedicine.category}
                  onChange={(e) => setEditMedicine({ ...editMedicine, category: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-quantity">Quantity</Label>
                <Input
                  id="edit-quantity"
                  type="number"
                  value={editMedicine?.quantity === 0 ? "" : editMedicine?.quantity || ""}
                  onChange={(e) => setEditMedicine(editMedicine ? { ...editMedicine, quantity: Number(e.target.value) } : null)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-expiry">Expiry Date</Label>
                <Input
                  id="edit-expiry"
                  type="date"
                  value={editMedicine.expiryDate}
                  onChange={(e) => setEditMedicine({ ...editMedicine, expiryDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-buying-price">Buying Price (Rs)</Label>
                <Input
                  id="edit-buying-price"
                  type="number"
                  step="0.01"
                  value={editMedicine?.buyingPrice === 0 ? "" : editMedicine?.buyingPrice || ""}
                  onChange={(e) => {
                    const buyingPrice = Number.parseFloat(e.target.value) || 0
                    setEditMedicine(editMedicine ? { ...editMedicine, buyingPrice } : null)
                    updateEditSellingPrice(buyingPrice, editMarkupPercentage)
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-markup-percentage">Markup Percentage (%)</Label>
                                     <Input
                       id="edit-markup-percentage"
                       type="number"
                       step="0.1"
                       min="0"
                       max="200"
                       value={editMarkupPercentage === 0 ? "" : editMarkupPercentage}
                       onChange={(e) => {
                         const percentage = Number.parseFloat(e.target.value) || 0
                         setEditMarkupPercentage(percentage)
                         updateEditSellingPrice(editMedicine?.buyingPrice || 0, percentage)
                       }}
                       placeholder="30"
                     />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-selling-price">Selling Price (Rs)</Label>
                <Input
                  id="edit-selling-price"
                  type="number"
                  step="0.01"
                  value={editMedicine?.sellingPrice === 0 ? "" : editMedicine?.sellingPrice || ""}
                  onChange={(e) => setEditMedicine(editMedicine ? { ...editMedicine, sellingPrice: Number.parseFloat(e.target.value) || 0 } : null)}
                  className="bg-gray-50"
                  readOnly
                />
                <p className="text-xs text-gray-500">
                  Calculated: Rs{editMedicine?.buyingPrice || 0} + {editMarkupPercentage}% = Rs{editMedicine?.sellingPrice || 0}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-barcode">Barcode</Label>
                <Input
                  id="edit-barcode"
                  value={editMedicine.barcode}
                  onChange={(e) => setEditMedicine({ ...editMedicine, barcode: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-supplier">Supplier</Label>
                <Input
                  id="edit-supplier"
                  value={editMedicine.supplier}
                  onChange={(e) => setEditMedicine({ ...editMedicine, supplier: e.target.value })}
                />
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditSave} className="bg-green-600 hover:bg-green-700">
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      {/* Add Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Medicine</DialogTitle>
            <DialogDescription>Are you sure you want to delete this medicine? This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmDeleteMedicine} className="bg-red-600 hover:bg-red-700">
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
