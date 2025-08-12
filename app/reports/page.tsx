"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileText, Download, TrendingUp, Package, Users } from "lucide-react"
import { Navbar } from "@/components/navbar"

export default function ReportsPage() {
  const router = useRouter()
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth().toString())
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString())

  useEffect(() => {
    const isAuthenticated = localStorage.getItem("isAuthenticated")
    if (!isAuthenticated) {
      router.push("/")
    }
    // Example: fetch data for reports from backend if needed
    // fetch("http://localhost:4000/api/sales").then(...)
  }, [router])

  const generateMonthlyReport = () => {
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ]

    const reportData = {
      month: monthNames[Number.parseInt(selectedMonth)],
      year: selectedYear,
      totalSales: 15420.5,
      totalTransactions: 234,
      bestSellingItems: [
        { name: "Paracetamol 500mg", quantity: 145 },
        { name: "Cough Syrup", quantity: 89 },
        { name: "Vitamin C", quantity: 67 },
      ],
      lowStockItems: [
        { name: "Aspirin", stock: 5 },
        { name: "Bandages", stock: 8 },
      ],
      unpaidBalances: 234.75,
    }

    // In a real app, this would generate and download a PDF
    const reportWindow = window.open("", "_blank")
    if (reportWindow) {
      reportWindow.document.write(`
        <html>
          <head>
            <title>Monthly Report - ${reportData.month} ${reportData.year}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .section { margin-bottom: 20px; }
              .stats { display: flex; justify-content: space-around; margin: 20px 0; }
              .stat-box { text-align: center; padding: 10px; border: 1px solid #ddd; }
              table { width: 100%; border-collapse: collapse; margin: 10px 0; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Al Shifa Medicose Monthly Report</h1>
              <h2>${reportData.month} ${reportData.year}</h2>
            </div>
            
            <div class="stats">
              <div class="stat-box">
                <h3>Total Sales</h3>
                <p>Rs${reportData.totalSales.toFixed(2)}</p>
              </div>
              <div class="stat-box">
                <h3>Transactions</h3>
                <p>${reportData.totalTransactions}</p>
              </div>
              <div class="stat-box">
                <h3>Unpaid Balance</h3>
                <p>Rs${reportData.unpaidBalances.toFixed(2)}</p>
              </div>
            </div>

            <div class="section">
              <h3>Best Selling Items</h3>
              <table>
                <tr><th>Item</th><th>Quantity Sold</th></tr>
                ${reportData.bestSellingItems
                  .map((item) => `<tr><td>${item.name}</td><td>${item.quantity}</td></tr>`)
                  .join("")}
              </table>
            </div>

            <div class="section">
              <h3>Low Stock Alert</h3>
              <table>
                <tr><th>Item</th><th>Current Stock</th></tr>
                ${reportData.lowStockItems
                  .map((item) => `<tr><td>${item.name}</td><td>${item.stock}</td></tr>`)
                  .join("")}
              </table>
            </div>
          </body>
        </html>
      `)
      reportWindow.document.close()
      reportWindow.print()
    }
  }

  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i)
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600">Generate comprehensive business reports</p>
        </div>

        {/* Report Generator */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Monthly Report Generator
            </CardTitle>
            <CardDescription>Generate detailed monthly business reports</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 items-end">
              <div className="space-y-2">
                <label className="text-sm font-medium">Month</label>
                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {months.map((month, index) => (
                      <SelectItem key={index} value={index.toString()}>
                        {month}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Year</label>
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={generateMonthlyReport} className="bg-green-600 hover:bg-green-700">
                <Download className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Quick Reports */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Sales Analytics
              </CardTitle>
              <CardDescription>Detailed sales performance analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li>• Daily/Weekly/Monthly sales trends</li>
                <li>• Payment method breakdown</li>
                <li>• Peak sales hours analysis</li>
                <li>• Revenue growth metrics</li>
              </ul>
              <Button className="w-full mt-4 bg-transparent" variant="outline">
                Generate Sales Report
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Inventory Report
              </CardTitle>
              <CardDescription>Stock levels and inventory analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li>• Current stock levels</li>
                <li>• Low stock alerts</li>
                <li>• Expiring medicines</li>
                <li>• Best/Worst performing items</li>
              </ul>
              <Button className="w-full mt-4 bg-transparent" variant="outline">
                Generate Inventory Report
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Client Report
              </CardTitle>
              <CardDescription>Customer analysis and credit management</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li>• Client purchase history</li>
                <li>• Outstanding credit balances</li>
                <li>• Top customers by volume</li>
                <li>• Payment pattern analysis</li>
              </ul>
              <Button className="w-full mt-4 bg-transparent" variant="outline">
                Generate Client Report
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
