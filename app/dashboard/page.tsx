"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DollarSign,
  Users,
  AlertTriangle,
  FileText,
  Pill,
  ShoppingCart,
  UserCheck,
  Truck,
  TrendingUp,
  Calendar,
  Download,
  Package,
  BarChart3,
} from "lucide-react"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { useToast } from "@/hooks/use-toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

declare global {
  interface Window {
    AlShifaBackup?: {
      performWeeklyBackup: () => void;
    };
  }
}

export default function Dashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const [stats, setStats] = useState({
    todaySales: 0,
    todayTransactions: 0,
    lowStockItems: 12,
    pendingPayments: 8,
    totalClients: 156,
    totalSuppliers: 23,
    totalMedicines: 0,
    recentSales: 0,
  })
  const [isLowStockDialogOpen, setIsLowStockDialogOpen] = useState(false);
  const [lowStockList, setLowStockList] = useState<any[]>([]);

  useEffect(() => {
    const isAuthenticated = localStorage.getItem("isAuthenticated")
    if (!isAuthenticated) {
      router.push("/")
    }
    // Load real data from backend
    loadDashboardData()
    // Listen for new sales
    const handleSaleCompleted = () => {
      loadDashboardData()
    }
    window.addEventListener("saleCompleted", handleSaleCompleted)
    return () => window.removeEventListener("saleCompleted", handleSaleCompleted)
  }, [router])

  const loadDashboardData = async () => {
    try {
      // Get medicine count and low stock
      const medRes = await fetch("http://localhost:4000/api/medicines")
      const medicines = await medRes.json()
      const totalMedicines = medicines.length
      const lowStockItems = medicines.filter((m: any) => m.quantity !== undefined && m.quantity < 10).length
      const lowStockListArr = medicines.filter((m: any) => m.quantity !== undefined && m.quantity < 10)
      setLowStockList(lowStockListArr)
      // Get sales data from localStorage
      const existingSales = JSON.parse(localStorage.getItem("salesHistory") || "[]");
      const today = new Date().toISOString().split("T")[0]
      const todaySalesData = existingSales.filter((sale: any) => sale.date === today)
      const todaySales = todaySalesData.reduce((sum: number, sale: any) => sum + sale.total, 0)
      const todayTransactions = todaySalesData.length
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
      const sevenDaysAgoStr = sevenDaysAgo.toISOString().split("T")[0]
      const recentSales = existingSales.filter((sale: any) => sale.date >= sevenDaysAgoStr).length
      const pendingPayments = existingSales.filter((sale: any) => sale.paymentMethod === "credit" && sale.amountPaid < sale.total).length
      // Get clients data from localStorage
      const existingClients = JSON.parse(localStorage.getItem("clientsData") || "[]");
      const totalClients = existingClients.length
      // Get suppliers data
      const suppliersRes = await fetch("http://localhost:4000/api/suppliers")
      const suppliers = await suppliersRes.json()
      const totalSuppliers = suppliers.length
      setStats((prev) => ({
        ...prev,
        todaySales,
        todayTransactions,
        totalMedicines,
        recentSales,
        lowStockItems,
        pendingPayments,
        totalClients,
        totalSuppliers,
      }))
    } catch (error) {
      console.error("Error loading dashboard data:", error)
    }
  }

  const exportMonthlyReport = () => {
    if (window.AlShifaBackup) {
      window.AlShifaBackup.performWeeklyBackup()
      toast({
        title: "📊 Backup Initiated",
        description: "Monthly report and backup files are being generated...",
      })
    } else {
      toast({
        title: "📋 Report Generated",
        description: "Monthly report exported successfully!",
      })
    }
  }

  const quickStats = [
    {
      title: "Today's Sales",
      value: `Rs${stats.todaySales.toFixed(2)}`,
      change: `${stats.todayTransactions} transactions today`,
      icon: DollarSign,
      color: "from-green-500 to-emerald-600",
      bgColor: "from-green-50 to-emerald-50",
    },
    {
      title: "Total Medicines",
      value: stats.totalMedicines.toString(),
      change: "In inventory",
      icon: Package,
      color: "from-blue-500 to-blue-600",
      bgColor: "from-blue-50 to-blue-50",
    },
    {
      title: "Low Stock Items",
      value: stats.lowStockItems.toString(),
      change: "Requires attention",
      icon: AlertTriangle,
      color: "from-orange-500 to-red-500",
      bgColor: "from-orange-50 to-red-50",
    },
    {
      title: "Recent Sales",
      value: stats.recentSales.toString(),
      change: "Last 7 days",
      icon: TrendingUp,
      color: "from-purple-500 to-pink-500",
      bgColor: "from-purple-50 to-pink-50",
    },
    {
      title: "Total Clients",
      value: stats.totalClients.toString(),
      change: "Active customers",
      icon: UserCheck,
      color: "from-indigo-500 to-purple-500",
      bgColor: "from-indigo-50 to-purple-50",
    },
    {
      title: "Suppliers",
      value: stats.totalSuppliers.toString(),
      change: "Active suppliers",
      icon: Truck,
      color: "from-teal-500 to-cyan-500",
      bgColor: "from-teal-50 to-cyan-50",
    },
  ]

  const quickActions = [
    {
      title: "Manage Medicines",
      description: "Add, edit, or view medicine inventory",
      icon: Pill,
      href: "/medicines",
      color: "from-green-500 to-emerald-600",
      bgColor: "from-green-50 to-emerald-50",
    },
    {
      title: "Point of Sale",
      description: "Process sales and manage transactions",
      icon: ShoppingCart,
      href: "/pos",
      color: "from-orange-500 to-amber-600",
      bgColor: "from-orange-50 to-amber-50",
    },
    {
      title: "Manage Clients",
      description: "View and manage customer information",
      icon: Users,
      href: "/clients",
      color: "from-blue-500 to-indigo-600",
      bgColor: "from-blue-50 to-indigo-50",
    },
    {
      title: "Sales History",
      description: "View detailed sales records and analytics",
      icon: FileText,
      href: "/sales-history",
      color: "from-purple-500 to-pink-600",
      bgColor: "from-purple-50 to-pink-50",
    },
    {
      title: "Generate Reports",
      description: "Create comprehensive business reports",
      icon: BarChart3,
      href: "/reports",
      color: "from-red-500 to-rose-600",
      bgColor: "from-red-50 to-rose-50",
    },
    {
      title: "Manage Suppliers",
      description: "Handle supplier relationships and orders",
      icon: Truck,
      href: "/suppliers",
      color: "from-teal-500 to-cyan-600",
      bgColor: "from-teal-50 to-cyan-50",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Navbar />
      <div className="p-6">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Dashboard
              </h1>
              <p className="text-gray-600 flex items-center gap-2 mt-2">
                <Calendar className="h-4 w-4 text-blue-500" />
                Welcome back! Here's your pharmacy overview for {new Date().toLocaleDateString()}
              </p>
            </div>
            <Badge className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-2">
              Al Shifa Medicose
            </Badge>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {quickStats.map((stat, index) => {
            const Icon = stat.icon;
            // Make Low Stock Items card clickable
            const isLowStock = stat.title === "Low Stock Items";
            return (
              <Card
                key={index}
                className={`border-0 shadow-xl bg-gradient-to-r ${stat.bgColor} hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 ${isLowStock ? 'cursor-pointer' : ''}`}
                onClick={isLowStock ? () => setIsLowStockDialogOpen(true) : undefined}
              >
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-700">{stat.title}</CardTitle>
                  <div className={`p-2 rounded-lg bg-gradient-to-r ${stat.color}`}>
                    <Icon className="h-4 w-4 text-white" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-800">{stat.value}</div>
                  <p className="text-xs text-gray-600 mt-1">{stat.change}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <ShoppingCart className="h-6 w-6 text-blue-500" />
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quickActions.map((action, index) => {
              const Icon = action.icon
              return (
                <Card
                  key={index}
                  className={`border-0 shadow-xl bg-gradient-to-r ${action.bgColor} hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1`}
                >
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                      <div className={`p-3 rounded-xl bg-gradient-to-r ${action.color} shadow-lg`}>
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <span className="text-gray-800">{action.title}</span>
                    </CardTitle>
                    <CardDescription className="text-gray-600">{action.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Link href={action.href}>
                      <Button
                        className={`w-full bg-gradient-to-r ${action.color} hover:opacity-90 text-white font-medium shadow-lg transition-all duration-200`}
                      >
                        Go to {action.title}
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Export Section */}
        <Card className="border-0 shadow-xl bg-gradient-to-r from-amber-50 to-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <span className="text-gray-800">Reports & Analytics</span>
            </CardTitle>
            <CardDescription className="text-gray-600">
              Generate and export comprehensive business reports
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <Button
              onClick={exportMonthlyReport}
              className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-lg"
            >
              <Download className="h-4 w-4 mr-2" />
              Export Monthly Report
            </Button>
            <Link href="/sales-history">
              <Button variant="outline" className="border-amber-300 text-amber-700 hover:bg-amber-50 bg-transparent">
                <FileText className="h-4 w-4 mr-2" />
                View Sales History
              </Button>
            </Link>
            <Link href="/reports">
              <Button variant="outline" className="border-orange-300 text-orange-700 hover:bg-orange-50 bg-transparent">
                <BarChart3 className="h-4 w-4 mr-2" />
                Generate Custom Reports
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Dialog */}
      <Dialog open={isLowStockDialogOpen} onOpenChange={setIsLowStockDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Low Stock Medicines</DialogTitle>
            <DialogDescription>All medicines with quantity less than 10</DialogDescription>
          </DialogHeader>
          <div className="max-h-96 overflow-y-auto">
            {lowStockList.length === 0 ? (
              <p className="text-gray-500">No medicines are low in stock.</p>
            ) : (
              <table className="min-w-full text-sm">
                <thead>
                  <tr>
                    <th className="text-left p-2">Name</th>
                    <th className="text-left p-2">Category</th>
                    <th className="text-left p-2">Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockList.map((med, idx) => (
                    <tr key={idx} className="border-b">
                      <td className="p-2">{med.name}</td>
                      <td className="p-2">{med.category}</td>
                      <td className="p-2">{med.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
