"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  ShoppingCart,
  Scan,
  Plus,
  Minus,
  Trash2,
  Search,
  Grid3X3,
  List,
  Printer,
  Save,
  CheckCircle,
  User,
  UserCheck,
} from "lucide-react"
import { Navbar } from "@/components/navbar"
import { useToast } from "@/hooks/use-toast"

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  barcode: string
}

interface Medicine {
  id: string
  name: string
  price: number // required
  stock: number // required
  barcode: string
  imageUrl?: string
  category?: string
  sellingPrice?: number
  quantity?: number
}

interface Sale {
  id: string
  date: string
  items: Array<{
    name: string
    quantity: number
    price: number
  }>
  total: number
  paymentMethod: string
  clientType: string
  clientName?: string
  clientContact?: string
  subtotal: number
  discountPercentage: number
  discountAmount: number
  amountPaid: number
  change: number
  timestamp: string
}

export default function POSPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [cart, setCart] = useState<CartItem[]>([])
  const [barcodeInput, setBarcodeInput] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [paymentMethod, setPaymentMethod] = useState("cash")
  const [clientType, setClientType] = useState("walk-in")
  const [amountPaid, setAmountPaid] = useState("")
  const [clientName, setClientName] = useState("")
  const [clientContact, setClientContact] = useState("")
  const [viewMode, setViewMode] = useState<"list" | "categories">("categories")
  const [currentSale, setCurrentSale] = useState<Sale | null>(null)
  const [showReceiptDialog, setShowReceiptDialog] = useState(false)
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [filteredMedicines, setFilteredMedicines] = useState<Medicine[]>([])
  const [discountPercentage, setDiscountPercentage] = useState(0)
  const [clients, setClients] = useState<any[]>([])
  const [filteredClients, setFilteredClients] = useState<any[]>([])
  const [showClientSuggestions, setShowClientSuggestions] = useState(false)
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null)

  // Calculate subtotal, tax, and total BEFORE any useEffect that uses them
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const discountAmount = (subtotal * discountPercentage) / 100
  const total = subtotal - discountAmount

  // Fetch medicines from localStorage or create sample data
  useEffect(() => {
    const existingMedicines = JSON.parse(localStorage.getItem("medicineDatabase") || "[]");
    
    if (existingMedicines.length === 0) {
      // Create sample medicines if none exist
      const sampleMedicines = [
        {
          id: "1",
          name: "Panadol",
          price: 90.06,
          stock: 10,
          barcode: "123456789",
          category: "Tablets",
          imageUrl: "/placeholder.svg"
        },
        {
          id: "2", 
          name: "erit",
          price: 145.00,
          stock: 22,
          barcode: "987654321",
          category: "Capsules",
          imageUrl: "/placeholder.svg"
        },
        {
          id: "3",
          name: "asdf",
          price: 132.00,
          stock: 10,
          barcode: "456789123",
          category: "Capsules",
          imageUrl: "/placeholder.svg"
        }
      ];
      localStorage.setItem("medicineDatabase", JSON.stringify(sampleMedicines));
      setMedicines(sampleMedicines);
      setFilteredMedicines(sampleMedicines.slice(0, 20));
    } else {
      setMedicines(existingMedicines);
      setFilteredMedicines(existingMedicines.slice(0, 20));
    }
  }, [])

  // Filter medicines based on search input and category
  useEffect(() => {
    let filtered = medicines

    // Filter by search input
    if (searchInput.trim() !== "") {
      filtered = filtered.filter(
        (medicine: Medicine) =>
          medicine.name.toLowerCase().includes(searchInput.toLowerCase()) ||
          medicine.barcode.includes(searchInput) ||
          (medicine.category && medicine.category.toLowerCase().includes(searchInput.toLowerCase())),
      )
    }

    // Filter by category
    if ((selectedCategory ?? "all") !== "all") {
      filtered = filtered.filter((medicine: Medicine) => medicine.category === (selectedCategory ?? ""))
    }

    setFilteredMedicines(filtered.slice(0, 20))
  }, [searchInput, selectedCategory, medicines])

  // Fetch clients for regular customer search
  useEffect(() => {
    const existingClients = JSON.parse(localStorage.getItem("clientsData") || "[]");
    setClients(existingClients);
  }, [])

  // Reload clients when localStorage changes
  useEffect(() => {
    const handleStorageChange = () => {
      const existingClients = JSON.parse(localStorage.getItem("clientsData") || "[]");
      setClients(existingClients);
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Filter clients based on search input
  useEffect(() => {
    if (clientType === "regular" && clientName.trim() !== "") {
      const filtered = clients.filter(client =>
        client.name.toLowerCase().includes(clientName.toLowerCase()) ||
        client.contact.includes(clientName)
      );
      setFilteredClients(filtered.slice(0, 5));
      setShowClientSuggestions(filtered.length > 0);
    } else {
      setFilteredClients([]);
      setShowClientSuggestions(false);
    }
  }, [clientName, clientType, clients]);

  useEffect(() => {
    const isAuthenticated = localStorage.getItem("isAuthenticated")
    if (!isAuthenticated) {
      router.push("/")
    }
  }, [router])

  // Auto-update amount paid when total changes (for cash payments)
  useEffect(() => {
    if (paymentMethod === "cash" && cart.length > 0) {
      setAmountPaid(total.toFixed(2))
    } else if (cart.length === 0) {
      setAmountPaid("")
      setDiscountPercentage(0) // Reset discount when cart is empty
    }
  }, [total, paymentMethod, cart.length])

  // Clear client info when client type changes to walk-in
  useEffect(() => {
    if (clientType === "walk-in") {
      setClientName("")
      setClientContact("")
    }
  }, [clientType])

  useEffect(() => {
    // Listen for changes to medicineDatabase in localStorage (e.g., after reload in Medicines page)
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === "medicineDatabase") {
        // Reload medicines
        const savedData = localStorage.getItem("medicineDatabase")
        if (savedData) {
          const medicineDatabase = JSON.parse(savedData)
          const convertedMedicines = (medicineDatabase as any[]).map((med: any): Medicine => ({
            id: med.id,
            name: med.name,
            price: Number(med.sellingPrice ?? med.price ?? 0),
            stock: Number(med.quantity ?? med.stock ?? 0),
            barcode: med.barcode,
            imageUrl: med.imageUrl,
            category: med.category,
          })) as Medicine[];
          const inStockMedicines = convertedMedicines.filter((med) => med.stock > 0)
          setMedicines(inStockMedicines)
        }
      }
    }
    window.addEventListener("storage", handleStorageChange)
    return () => window.removeEventListener("storage", handleStorageChange)
  }, [])

  // Get unique categories (ensure only strings)
  const categories = [...new Set(medicines.map((m) => m.category).filter((c): c is string => typeof c === 'string'))].sort();

  // Group medicines by category
  const medicinesByCategory = categories.reduce(
    (acc, category) => {
      acc[category] = medicines.filter((med: Medicine) => med.category === category)
      return acc
    },
    {} as Record<string, Medicine[]>,
  )

  // All map/filter functions using 'med' or 'medicine' should have explicit types
  // Example:
  // .map((med: Medicine) => ...)
  // .filter((medicine: Medicine) => ...)
  // ...
  // When using medicinesByCategory, always index with string and provide fallback
  // When using medicinesByCategory, always index with a string, never undefined
  const safeMedicinesByCategory = (cat: string) => (typeof cat === 'string' && cat in medicinesByCategory ? (medicinesByCategory[cat] as Medicine[]) : []);
  // ...
  // When using selectedCategory, always provide a fallback string
  const safeSelectedCategory: string = selectedCategory ?? "";
  // ... existing code ...

  // Place all function declarations here, after variable declarations and before return
  const addToCart = (medicine: Medicine) => {
    console.log("Adding medicine to cart:", medicine);
    console.log("Current cart:", cart);
    
    if (!medicine || !medicine.id || !medicine.name) {
      console.error("Invalid medicine data:", medicine);
      toast({
        title: "Error",
        description: "Invalid medicine data",
        variant: "destructive",
      });
      return;
    }
    
    const existingItem = cart.find(item => item.id === medicine.id);
    if (existingItem) {
      console.log("Updating existing item quantity");
      updateQuantity(existingItem.id, existingItem.quantity + 1);
    } else {
      console.log("Adding new item to cart");
      const newCartItem = { 
        id: medicine.id, 
        name: medicine.name, 
        price: medicine.price || medicine.sellingPrice || 0, 
        quantity: 1, 
        barcode: medicine.barcode || medicine.id
      };
      console.log("New cart item:", newCartItem);
      setCart(prev => [...prev, newCartItem]);
    }
    
    toast({
      title: "Product Added",
      description: `${medicine.name} added to cart`,
    });
  };

  const updateQuantity = (id: string, newQuantity: number) => {
    setCart(prev => prev.map(item => item.id === id ? { ...item, quantity: newQuantity } : item));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const handleBarcodeSearch = () => {
    if (barcodeInput.trim()) {
      const medicine = medicines.find(m => m.barcode === barcodeInput.trim())
      if (medicine) {
        addToCart(medicine)
        setBarcodeInput("")
        toast({
          title: "Product Added",
          description: `${medicine.name} added to cart`,
        })
      } else {
        toast({
          title: "Product Not Found",
          description: "No product found with this barcode",
          variant: "destructive",
        })
      }
    }
  }

  const selectClient = (client: any) => {
    setClientName(client.name);
    setClientContact(client.contact);
    setSelectedClientId(client.id);
    setShowClientSuggestions(false);
    toast({
      title: "Client Selected",
      description: `${client.name} selected`,
    });
  };

  const change = Math.max(0, Number(amountPaid) - total);

  const processSale = () => {
    const amountPaidNum = Number.parseFloat(amountPaid) || 0;
    const totalRounded = Math.round(total * 100) / 100; // Round to 2 decimal places
    const amountPaidRounded = Math.round(amountPaidNum * 100) / 100;
    
    // For regular customers, allow partial payment or no payment
    if (paymentMethod === "cash" && clientType === "walk-in" && amountPaidRounded < totalRounded) {
      toast({
        title: "Insufficient Payment",
        description: `Amount paid (${amountPaidRounded.toFixed(2)}) is less than total (${totalRounded.toFixed(2)}).`,
        variant: "destructive",
      });
      return;
    }

    // For regular customers, require client name
    if (clientType === "regular" && !clientName.trim()) {
      toast({
        title: "Client Name Required",
        description: "Please enter a client name for regular customers.",
        variant: "destructive",
      });
      return;
    }

    // Auto-add regular customer to client list if not exists
    let finalClientId = selectedClientId;
    if (clientType === "regular" && clientName.trim()) {
      const existingClients = JSON.parse(localStorage.getItem("clientsData") || "[]");
      let existingClient = existingClients.find((c: any) => 
        c.name.toLowerCase() === clientName.toLowerCase() || 
        c.contact === clientContact
      );

      if (!existingClient) {
        // Create new client
        const newClient = {
          id: Date.now().toString(),
          name: clientName.trim(),
          contact: clientContact.trim() || "No contact",
          creditBalance: 0,
          totalPurchased: 0,
          lastPurchase: new Date().toISOString().split('T')[0]
        };
        existingClients.push(newClient);
        localStorage.setItem("clientsData", JSON.stringify(existingClients));
        finalClientId = newClient.id;
        
        toast({
          title: "New Client Created",
          description: `${clientName} has been added to clients list`,
        });
      } else {
        finalClientId = existingClient.id;
      }
    }

    const sale: Sale = {
      id: Date.now().toString(), // Simple ID generation
      date: new Date().toISOString().split('T')[0],
      items: cart.map(item => ({ name: item.name, quantity: item.quantity, price: item.price })),
      total: totalRounded,
      paymentMethod: paymentMethod,
      clientType: clientType,
      clientName: clientType === "regular" ? clientName : undefined,
      clientContact: clientType === "regular" ? clientContact : undefined,
      subtotal: Math.round(subtotal * 100) / 100,
      discountPercentage: discountPercentage,
      discountAmount: Math.round(discountAmount * 100) / 100,
      amountPaid: amountPaidRounded,
      change: Math.round(change * 100) / 100,
      timestamp: new Date().toISOString(),
    };

    // Save sale to localStorage
    const existingSales = JSON.parse(localStorage.getItem("salesHistory") || "[]");
    const updatedSales = [sale, ...existingSales];
    localStorage.setItem("salesHistory", JSON.stringify(updatedSales));

    // Update client data if it's a regular customer
    if (clientType === "regular" && finalClientId) {
      const existingClients = JSON.parse(localStorage.getItem("clientsData") || "[]");
      const clientIndex = existingClients.findIndex((c: any) => c.id === finalClientId);
      
      if (clientIndex !== -1) {
        const dueAmount = totalRounded - amountPaidRounded;
        existingClients[clientIndex].creditBalance += dueAmount;
        existingClients[clientIndex].totalPurchased += totalRounded;
        existingClients[clientIndex].lastPurchase = sale.date;
        localStorage.setItem("clientsData", JSON.stringify(existingClients));
      }
    }

    setCurrentSale(sale);
    setShowReceiptDialog(true);
    setCart([]); // Clear cart after sale
    setAmountPaid(""); // Reset amount paid
    setDiscountPercentage(0); // Reset discount
    setClientName(""); // Reset client name
    setClientContact(""); // Reset client contact
    setSelectedClientId(null); // Reset selected client
    toast({
      title: "Sale Processed",
      description: `Sale #${sale.id} processed successfully.`,
    });
    
    // Dispatch event for other components
    window.dispatchEvent(new CustomEvent("saleCompleted", { detail: sale }));
  };

  const printReceipt = () => {
    if (currentSale) {
      const receiptContent = `
Al Shifa Medicose
Receipt #${currentSale.id}
${new Date(currentSale.timestamp).toLocaleString()}

Items:
${currentSale.items.map((item, index) => `${index + 1}. ${item.name} x${item.quantity} = Rs${(item.price * item.quantity).toFixed(2)}`).join('\n')}

Subtotal: Rs${currentSale.subtotal.toFixed(2)}
Discount (${currentSale.discountPercentage}%): Rs${currentSale.discountAmount.toFixed(2)}
Total: Rs${currentSale.total.toFixed(2)}

Payment Method: ${currentSale.paymentMethod}
Customer: ${currentSale.clientName || "Walk-in"} (${currentSale.clientType})
Amount Paid: Rs${currentSale.amountPaid.toFixed(2)}
Change: Rs${currentSale.change.toFixed(2)}
`;
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Receipt</title>
              <style>
                body { font-family: 'Arial', sans-serif; font-size: 12px; line-height: 1.5; }
                .header { text-align: center; margin-bottom: 10px; }
                .items { margin-top: 10px; }
                .items div { margin-bottom: 5px; }
                .total { margin-top: 10px; text-align: right; font-weight: bold; }
                .change { margin-top: 10px; text-align: right; color: green; }
              </style>
            </head>
            <body>
              <div class="header">
                <h3>Al Shifa Medicose</h3>
                <p>Receipt #${currentSale.id}</p>
                <p>${new Date(currentSale.timestamp).toLocaleString()}</p>
              </div>
              <div class="items">
                ${currentSale.items.map((item, index) => `
                  <div>${index + 1}. ${item.name} x${item.quantity} = Rs${(item.price * item.quantity).toFixed(2)}</div>
                `).join('')}
              </div>
              <div class="total">
                Subtotal: Rs${currentSale.subtotal.toFixed(2)}
                ${currentSale.discountPercentage > 0 ? `<br>Discount (${currentSale.discountPercentage}%): Rs${currentSale.discountAmount.toFixed(2)}` : ''}
                <br>Total: Rs${currentSale.total.toFixed(2)}
              </div>
              <div class="total">
                Payment Method: ${currentSale.paymentMethod}
                <br>Customer: ${currentSale.clientName || "Walk-in"} (${currentSale.clientType})
                <br>Amount Paid: Rs${currentSale.amountPaid.toFixed(2)}
                <br>Change: Rs${currentSale.change.toFixed(2)}
              </div>
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
        printWindow.close();
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <Navbar />
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
            Point of Sale
          </h1>
          <p className="text-gray-600 flex items-center gap-2">
            <ShoppingCart className="h-4 w-4 text-orange-500" />
            Process sales and manage transactions
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Product Search & Selection */}
          <div className="lg:col-span-2 space-y-6">
            {/* Barcode Scanner & Search */}
            <Card className="border-0 shadow-xl bg-gradient-to-r from-orange-50 to-amber-50">
              <CardHeader className="bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <Scan className="h-5 w-5" />
                  Product Search
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 p-6">
                {/* Barcode Scanner */}
                <div className="space-y-2">
                  <Label className="text-orange-700 font-medium">Barcode Scanner</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Scan or enter barcode..."
                      value={barcodeInput}
                      onChange={(e) => setBarcodeInput(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleBarcodeSearch()}
                      className="border-orange-200 focus:border-orange-400 focus:ring-orange-400"
                    />
                    <Button
                      onClick={handleBarcodeSearch}
                      className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Medicine Search */}
                <div className="space-y-2">
                  <Label className="text-orange-700 font-medium">Search Medicines</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-2 top-2.5 h-4 w-4 text-orange-400" />
                      <Input
                        placeholder="Search by name, category..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        className="pl-8 border-orange-200 focus:border-orange-400 focus:ring-orange-400"
                      />
                    </div>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="w-48 border-orange-200 focus:border-orange-400">
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.filter((c): c is string => Boolean(c)).map((category: string) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex gap-2">
                    <Button
                      onClick={() => handleBarcodeSearch()}
                      className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-md"
                    >
                      <Scan className="h-4 w-4 mr-2" />
                      Scan
                    </Button>
                    <Button
                      onClick={() => {
                        if (medicines.length > 0) {
                          addToCart(medicines[0]);
                        }
                      }}
                      className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-md"
                    >
                      Test Add
                    </Button>
                  </div>
              </CardContent>
            </Card>

            {/* View Mode Toggle */}
            <div className="flex justify-between items-center">
              <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as "list" | "categories")}>
                <TabsList className="bg-gradient-to-r from-orange-100 to-amber-100">
                  <TabsTrigger
                    value="categories"
                    className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white"
                  >
                    <Grid3X3 className="h-4 w-4" />
                    Categories
                  </TabsTrigger>
                  <TabsTrigger
                    value="list"
                    className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white"
                  >
                    <List className="h-4 w-4" />
                    List View
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              <Badge variant="outline" className="border-orange-300 text-orange-700 bg-orange-50">
                {filteredMedicines.length} medicines available
              </Badge>
            </div>

            {/* Available Medicines */}
            <Card className="border-0 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-t-lg">
                <CardTitle>
                  Available Medicines
                  {searchInput && <span className="text-emerald-100 text-sm font-normal ml-2">- Filtered results</span>}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {viewMode === "categories" ? (
                  // Category View
                  <div className="space-y-6 max-h-96 overflow-y-auto">
                    {categories.filter((c): c is string => Boolean(c)).map((category: string) => {
                      const categoryMedicines = safeMedicinesByCategory(category).filter((medicine: Medicine) => {
                        const matchesSearch =
                          searchInput.trim() === "" ||
                          medicine.name.toLowerCase().includes(searchInput.toLowerCase()) ||
                          medicine.barcode.includes(searchInput)
                        return matchesSearch
                      }) || []

                      if (categoryMedicines.length === 0) return null

                      return (
                        <div
                          key={category}
                          className="border-2 border-emerald-200 rounded-xl p-4 bg-gradient-to-r from-emerald-50 to-teal-50"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="font-semibold text-lg text-emerald-700">{category}</h3>
                            <Badge className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white">
                              {categoryMedicines.length} items
                            </Badge>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {categoryMedicines.slice(0, 6).map((medicine) => (
                              <div
                                key={medicine.id}
                                className="border border-emerald-200 rounded-lg p-3 flex justify-between items-center bg-white/80 hover:bg-white transition-all duration-200 hover:shadow-md"
                              >
                                <div className="flex items-center gap-3">
                                  {medicine.imageUrl && (
                                    <img
                                      src={medicine.imageUrl || "/placeholder.svg"}
                                      alt={medicine.name}
                                      className="w-8 h-8 rounded object-cover"
                                      onError={(e) => {
                                        e.currentTarget.style.display = "none"
                                      }}
                                    />
                                  )}
                                  <div>
                                    <h4 className="font-medium text-sm text-gray-800">{medicine.name}</h4>
                                    <p className="text-sm text-emerald-600 font-semibold">
                                      Rs{(medicine.price || medicine.sellingPrice || 0).toFixed(2)}
                                    </p>
                                    <Badge variant={medicine.stock > 10 ? "default" : "secondary"} className="text-xs">
                                      Stock: {medicine.stock}
                                    </Badge>
                                  </div>
                                </div>
                                <Button
                                  onClick={() => addToCart(medicine)}
                                  disabled={medicine.stock === 0}
                                  size="sm"
                                  className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-md"
                                >
                                  <Plus className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                          </div>
                          {categoryMedicines.length > 6 && (
                            <p className="text-xs text-emerald-600 mt-2 text-center">
                              Showing first 6 items in {category}
                            </p>
                          )}
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  // List View
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                    {filteredMedicines.map((medicine) => (
                      <div
                        key={medicine.id}
                        className="border border-emerald-200 rounded-lg p-4 flex justify-between items-center bg-gradient-to-r from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 transition-all duration-200"
                      >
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
                            <h3 className="font-medium text-sm text-gray-800">{medicine.name}</h3>
                            <p className="text-sm text-emerald-600 font-semibold">Rs{(medicine.price || medicine.sellingPrice || 0).toFixed(2)}</p>
                            <div className="flex items-center gap-2">
                              <Badge variant={medicine.stock > 10 ? "default" : "secondary"}>
                                Stock: {medicine.stock}
                              </Badge>
                              {medicine.category && (
                                <Badge variant="outline" className="text-xs border-emerald-300 text-emerald-700">
                                  {medicine.category}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <Button
                          onClick={() => addToCart(medicine)}
                          disabled={medicine.stock === 0}
                          size="sm"
                          className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-md"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
                {searchInput && filteredMedicines.length === 0 && (
                  <p className="text-sm text-gray-500 mt-2 text-center">No medicines found matching your search.</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Cart & Checkout */}
          <div className="space-y-6">
            {/* Shopping Cart */}
            <Card className="border-0 shadow-xl">
              <CardHeader className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-t-lg">
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  Shopping Cart ({cart.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {cart.length === 0 ? (
                  <div className="text-center py-8">
                    <ShoppingCart className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">Cart is empty</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {cart.map((item) => (
                      <div key={item.id} className="flex justify-between items-center border-b border-blue-100 pb-3">
                        <div className="flex-1">
                          <h4 className="font-medium text-sm text-gray-800">{item.name}</h4>
                          <p className="text-sm text-blue-600 font-semibold">Rs{item.price.toFixed(2)} each</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="border-blue-200 hover:bg-blue-50"
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center font-semibold">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="border-blue-200 hover:bg-blue-50"
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeFromCart(item.id)}
                            className="border-red-200 hover:bg-red-50 text-red-600"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Bill Summary */}
            {cart.length > 0 && (
              <Card className="border-0 shadow-xl">
                <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-t-lg">
                  <CardTitle className="flex items-center justify-between">
                    <span>Bill Summary</span>
                    <Badge className="bg-white/20 text-white">Live Total</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 p-6">
                  <div className="flex justify-between text-gray-700">
                    <span>Subtotal:</span>
                    <span className="font-semibold">Rs{subtotal.toFixed(2)}</span>
                  </div>
                  
                  {/* Discount Input */}
                  <div className="space-y-2">
                    <Label className="text-purple-700 font-medium text-sm">Discount (%)</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        step="0.1"
                        placeholder="0"
                        value={discountPercentage}
                        onChange={(e) => setDiscountPercentage(Number(e.target.value) || 0)}
                        className="border-purple-200 focus:border-purple-400 focus:ring-purple-400"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDiscountPercentage(0)}
                        className="border-purple-200 text-purple-700 hover:bg-purple-50"
                      >
                        Clear
                      </Button>
                    </div>
                  </div>
                  
                  {discountPercentage > 0 && (
                    <div className="flex justify-between text-gray-700">
                      <span>Discount ({discountPercentage}%):</span>
                      <span className="font-semibold text-green-600">-Rs{discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <Separator className="bg-purple-200" />
                  <div className="flex justify-between font-bold text-lg text-purple-700">
                    <span>Total:</span>
                    <span>Rs{total.toFixed(2)}</span>
                  </div>
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-2">
                    <p className="text-xs text-purple-600 text-center">💡 Amount auto-updates when total changes</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Payment & Client Info */}
            {cart.length > 0 && (
              <Card className="border-0 shadow-xl">
                <CardHeader className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-t-lg">
                  <CardTitle>Payment & Client Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 p-6">
                  {/* Client Type Selection */}
                  <div className="space-y-2">
                    <Label className="text-green-700 font-medium">Customer Type</Label>
                    <Select value={clientType} onValueChange={setClientType}>
                      <SelectTrigger className="border-green-200 focus:border-green-400">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="walk-in">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            Walk-in Customer
                          </div>
                        </SelectItem>
                        <SelectItem value="regular">
                          <div className="flex items-center gap-2">
                            <UserCheck className="h-4 w-4" />
                            Regular Customer
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Client Information - Only show for regular customers */}
                  {clientType === "regular" && (
                    <>
                      <div className="space-y-2 relative">
                        <Label className="text-green-700 font-medium">Client Name *</Label>
                        <Input
                          placeholder="Enter client name"
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          className="border-green-200 focus:border-green-400 focus:ring-green-400"
                          required
                        />
                        {showClientSuggestions && (
                          <div className="absolute z-10 w-full mt-1 bg-white border border-green-200 rounded-md shadow-lg max-h-48 overflow-y-auto">
                            {filteredClients.map((client) => (
                              <div
                                key={client.id}
                                className="px-3 py-2 hover:bg-green-50 cursor-pointer border-b border-green-100 last:border-b-0"
                                onClick={() => selectClient(client)}
                              >
                                <div className="font-medium text-sm">{client.name}</div>
                                <div className="text-xs text-gray-600">{client.contact}</div>
                                {client.creditBalance > 0 && (
                                  <div className="text-xs text-red-600">Due: Rs{client.creditBalance.toFixed(2)}</div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label className="text-green-700 font-medium">Contact Number</Label>
                        <Input
                          placeholder="Enter contact number"
                          value={clientContact}
                          onChange={(e) => setClientContact(e.target.value)}
                          className="border-green-200 focus:border-green-400 focus:ring-green-400"
                        />
                      </div>
                    </>
                  )}

                  <div className="space-y-2">
                    <Label className="text-green-700 font-medium">Payment Method</Label>
                    <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                      <SelectTrigger className="border-green-200 focus:border-green-400">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">💵 Cash</SelectItem>
                        <SelectItem value="card">💳 Card</SelectItem>
                        <SelectItem value="credit">📝 Credit</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Credit payment requires client name */}
                  {paymentMethod === "credit" && clientType === "walk-in" && (
                    <>
                      <div className="space-y-2">
                        <Label className="text-green-700 font-medium">Client Name *</Label>
                        <Input
                          placeholder="Enter client name for credit"
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          className="border-green-200 focus:border-green-400 focus:ring-green-400"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-green-700 font-medium">Contact Number</Label>
                        <Input
                          placeholder="Enter contact number"
                          value={clientContact}
                          onChange={(e) => setClientContact(e.target.value)}
                          className="border-green-200 focus:border-green-400 focus:ring-green-400"
                        />
                      </div>
                    </>
                  )}

                  {paymentMethod === "cash" && (
                    <div className="space-y-2">
                      <Label className="text-green-700 font-medium flex items-center gap-2">
                        Amount Paid
                        <Badge variant="outline" className="text-xs bg-green-50 text-green-600 border-green-200">
                          {clientType === "regular" ? "Optional" : "Auto-updated"}
                        </Badge>
                      </Label>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={amountPaid}
                        onChange={(e) => setAmountPaid(e.target.value)}
                        className="border-green-200 focus:border-green-400 focus:ring-green-400 bg-green-50"
                      />
                      {clientType === "regular" && selectedClientId && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                          <p className="text-sm text-yellow-700">
                            💡 Regular customer can pay any amount or leave empty for full credit
                          </p>
                        </div>
                      )}
                      {amountPaid && Number.parseFloat(amountPaid) >= total && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                          <p className="text-sm text-green-700 font-semibold">💰 Change: Rs{change.toFixed(2)}</p>
                        </div>
                      )}
                      {clientType === "regular" && amountPaid && Number.parseFloat(amountPaid) < total && (
                        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                          <p className="text-sm text-orange-700 font-semibold">
                            📝 Due Amount: Rs{(total - Number.parseFloat(amountPaid)).toFixed(2)}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  <Button
                    onClick={processSale}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold py-3 shadow-lg"
                    size="lg"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Process & Save Sale
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Receipt Dialog */}
        <Dialog open={showReceiptDialog} onOpenChange={setShowReceiptDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-green-700">
                <CheckCircle className="h-5 w-5" />
                Sale Completed Successfully!
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {currentSale && (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4">
                  <div className="text-center mb-4">
                    <h3 className="font-bold text-green-800">Al Shifa Medicose</h3>
                    <p className="text-sm text-green-600">Receipt #{currentSale.id}</p>
                    <p className="text-xs text-gray-600">{new Date(currentSale.timestamp).toLocaleString()}</p>
                  </div>

                  <div className="space-y-2 text-sm">
                    {currentSale.items.map((item, index) => (
                      <div key={index} className="flex justify-between">
                        <span>
                          {item.name} x{item.quantity}
                        </span>
                        <span>Rs{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-green-200 mt-3 pt-3 space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>Rs{currentSale.subtotal.toFixed(2)}</span>
                    </div>
                    {currentSale.discountPercentage > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Discount ({currentSale.discountPercentage}%):</span>
                        <span>-Rs{currentSale.discountAmount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-green-700">
                      <span>Total:</span>
                      <span>Rs{currentSale.total.toFixed(2)}</span>
                    </div>
                    {currentSale.paymentMethod === "cash" && currentSale.change > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Change:</span>
                        <span>Rs{currentSale.change.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Customer:</span>
                      <span>
                        {currentSale.clientName ? `${currentSale.clientName} (${currentSale.clientType})` : "Walk-in"}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <Button
                  onClick={printReceipt}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600"
                >
                  <Printer className="h-4 w-4 mr-2" />
                  Print Receipt
                </Button>
                <Button onClick={() => setShowReceiptDialog(false)} variant="outline" className="flex-1">
                  Close
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
