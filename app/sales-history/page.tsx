"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FileText, Download, TrendingUp, DollarSign, RefreshCw, Calendar } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { useToast } from "@/hooks/use-toast"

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
  clientName?: string
  clientContact?: string
  subtotal: number
  tax: number
  amountPaid: number
  change: number
  timestamp: string
  clientType?: string
  discountPercentage?: number
  discountAmount?: number
  clientId?: number
}

export default function SalesHistoryPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [sales, setSales] = useState<Sale[]>([])
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [filterPayment, setFilterPayment] = useState("all")
  const [isLoading, setIsLoading] = useState(false)

  // Fetch sales from localStorage
  useEffect(() => {
    const isAuthenticated = localStorage.getItem("isAuthenticated")
    if (!isAuthenticated) {
      router.push("/")
    }
    const existingSales = JSON.parse(localStorage.getItem("salesHistory") || "[]");
    setSales(existingSales.reverse());
  }, [router, toast])

  // Listen for new sales from POS
  useEffect(() => {
    const handleSaleCompleted = (event: any) => {
      const existingSales = JSON.parse(localStorage.getItem("salesHistory") || "[]");
      setSales(existingSales.reverse());
      toast({
        title: "✅ Sales Updated",
        description: "New sale has been added to history",
      })
    }
    window.addEventListener("saleCompleted", handleSaleCompleted)
    return () => window.removeEventListener("saleCompleted", handleSaleCompleted)
  }, [toast])

  const filteredSales = sales.filter((sale) => {
    const saleDate = new Date(sale.date)
    const fromDate = dateFrom ? new Date(dateFrom) : null
    const toDate = dateTo ? new Date(dateTo) : null

    const matchesDateRange = (!fromDate || saleDate >= fromDate) && (!toDate || saleDate <= toDate)
    const matchesPayment = filterPayment === "all" || sale.paymentMethod === filterPayment

    return matchesDateRange && matchesPayment
  })

  // Calculate today's sales
  const today = new Date().toISOString().split("T")[0]
  const todaySales = sales.filter((sale) => sale.date === today)
  const todayTotal = todaySales.reduce((sum, sale) => sum + sale.total, 0)
  const todayTransactions = todaySales.length

  const totalSales = filteredSales.reduce((sum, sale) => sum + sale.total, 0)
  const totalTransactions = filteredSales.length

  const exportToPDF = () => {
    // Create a simple CSV export for now
    const headers = ["Date", "Receipt ID", "Items", "Total", "Payment Method", "Client"]
    const csvContent = [
      headers.join(","),
      ...filteredSales.map((sale) =>
        [
          sale.date,
          sale.id,
          `"${sale.items.map((item) => `${item.name} x${item.quantity}`).join("; ")}"`,
          sale.total.toFixed(2),
          sale.paymentMethod,
          sale.clientName || "Walk-in",
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `al-shifa-sales-history-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)

    toast({
      title: "📊 Export Completed",
      description: "Sales history exported successfully!",
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Sales History</h1>
            <p className="text-gray-600">View and analyze your sales data</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => {
              setDateFrom("")
              setDateTo("")
              setFilterPayment("all")
              const existingSales = JSON.parse(localStorage.getItem("salesHistory") || "[]");
              setSales(existingSales.reverse());
            }} variant="outline" disabled={isLoading}>
              {isLoading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
              Refresh
            </Button>
            <Button onClick={exportToPDF}>
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Today's Sales Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card className="border-0 shadow-xl bg-gradient-to-r from-green-50 to-emerald-50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-700">Today's Sales</CardTitle>
              <Calendar className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-800">Rs{todayTotal.toFixed(2)}</div>
              <p className="text-xs text-green-600">From {todayTransactions} transactions today</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Rs{totalSales.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">From {filteredSales.length} transactions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Transactions</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalTransactions}</div>
              <p className="text-xs text-muted-foreground">Total sales count</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Sale</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                Rs{totalTransactions > 0 ? (totalSales / totalTransactions).toFixed(2) : "0.00"}
              </div>
              <p className="text-xs text-muted-foreground">Per transaction</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date-from">From Date</Label>
                <Input id="date-from" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="date-to">To Date</Label>
                <Input id="date-to" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Payment Method</Label>
                <Select value={filterPayment} onValueChange={setFilterPayment}>
                  <SelectTrigger>
                    <SelectValue placeholder="All methods" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Methods</SelectItem>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="credit">Credit</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setDateFrom("")
                    setDateTo("")
                    setFilterPayment("all")
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sales Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Sales Records ({filteredSales.length})
              {isLoading && <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredSales.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">
                  {sales.length === 0 ? "No sales recorded yet" : "No sales match your filters"}
                </p>
                {sales.length === 0 && (
                  <p className="text-sm text-gray-400 mt-2">
                    Sales will appear here after completing transactions in POS
                  </p>
                )}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Receipt ID</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Client</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSales.map((sale) => (
                    <TableRow key={sale.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{sale.date}</div>
                          <div className="text-xs text-gray-500">{new Date(sale.timestamp).toLocaleTimeString()}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono text-xs">
                          #{sale.id}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {sale.items.slice(0, 2).map((item, index) => (
                            <div key={index} className="text-sm">
                              {item.name} x{item.quantity}
                            </div>
                          ))}
                          {sale.items.length > 2 && (
                            <div className="text-xs text-gray-500">+{sale.items.length - 2} more items</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">Rs{sale.total.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            sale.paymentMethod === "cash"
                              ? "default"
                              : sale.paymentMethod === "card"
                                ? "secondary"
                                : "destructive"
                          }
                        >
                          {sale.paymentMethod}
                        </Badge>
                      </TableCell>
                      <TableCell>{sale.clientName || "Walk-in"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
