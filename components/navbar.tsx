"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Pill,
  Home,
  Package,
  Users,
  Truck,
  ShoppingCart,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Download,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [showBackupAlert, setShowBackupAlert] = useState(false)
  const { toast } = useToast()

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated")
    router.push("/")
  }

  // Check for backup notifications
  useEffect(() => {
    const checkBackupStatus = () => {
      const backupNeeded = localStorage.getItem("backupNeeded")
      if (backupNeeded === "true") {
        setShowBackupAlert(true)
      }
    }

    checkBackupStatus()

    // Listen for backup completion events
    const handleBackupCompleted = (event: any) => {
      const { success, date } = event.detail
      if (success) {
        toast({
          title: "✅ Backup Completed",
          description: `Weekly backup completed successfully on ${date}`,
        })
        localStorage.removeItem("backupNeeded")
        setShowBackupAlert(false)
      } else {
        toast({
          title: "❌ Backup Failed",
          description: "Weekly backup failed. Please try again.",
          variant: "destructive",
        })
      }
    }

    window.addEventListener("backupCompleted", handleBackupCompleted)
    return () => window.removeEventListener("backupCompleted", handleBackupCompleted)
  }, [toast])

  const handleBackupNow = () => {
    if (window.AlShifaBackup) {
      window.AlShifaBackup.performWeeklyBackup()
    }
  }

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: Home, color: "from-blue-500 to-blue-600" },
    { href: "/medicines", label: "Medicines", icon: Package, color: "from-green-500 to-green-600" },
    { href: "/suppliers", label: "Suppliers", icon: Truck, color: "from-purple-500 to-purple-600" },
    { href: "/clients", label: "Clients", icon: Users, color: "from-pink-500 to-pink-600" },
    { href: "/pos", label: "POS", icon: ShoppingCart, color: "from-orange-500 to-orange-600" },
    { href: "/sales-history", label: "Sales", icon: FileText, color: "from-indigo-500 to-indigo-600" },
    { href: "/reports", label: "Reports", icon: BarChart3, color: "from-red-500 to-red-600" },
    { href: "/settings", label: "Settings", icon: Settings, color: "from-gray-500 to-gray-600" },
  ]

  return (
    <nav className="bg-white/95 backdrop-blur-sm border-b border-emerald-200 sticky top-0 z-50 shadow-lg">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-2 rounded-xl shadow-lg">
              <Pill className="h-7 w-7 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Al Shifa Medicose
              </span>
              <div className="text-xs text-gray-500">Pharmacy Management</div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    className={`flex items-center gap-2 transition-all duration-200 ${
                      isActive
                        ? `bg-gradient-to-r ${item.color} text-white shadow-md`
                        : "hover:bg-gradient-to-r hover:from-emerald-50 hover:to-teal-50 hover:text-emerald-700"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                </Link>
              )
            })}
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-3">
            {/* Backup Alert */}
            {showBackupAlert && (
              <Button
                onClick={handleBackupNow}
                variant="outline"
                size="sm"
                className="bg-gradient-to-r from-amber-50 to-orange-50 border-amber-300 text-amber-700 hover:from-amber-100 hover:to-orange-100 animate-pulse"
              >
                <Download className="h-4 w-4 mr-2" />
                Weekly Backup Due
              </Button>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200 hover:from-emerald-100 hover:to-teal-100"
                >
                  <div className="w-6 h-6 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full flex items-center justify-center mr-2">
                    <span className="text-white text-xs font-bold">A</span>
                  </div>
                  Admin
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="text-emerald-700">My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/settings" className="cursor-pointer">
                    <Settings className="h-4 w-4 mr-2" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleBackupNow} className="cursor-pointer">
                  <Download className="h-4 w-4 mr-2" />
                  Backup Now
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600">
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Menu Button */}
            <Button
              variant="outline"
              size="sm"
              className="md:hidden bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 pt-4 border-t border-emerald-200">
            <div className="grid grid-cols-2 gap-3">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant={isActive ? "default" : "ghost"}
                      size="sm"
                      className={`w-full justify-start gap-2 transition-all duration-200 ${
                        isActive
                          ? `bg-gradient-to-r ${item.color} text-white`
                          : "hover:bg-gradient-to-r hover:from-emerald-50 hover:to-teal-50"
                      }`}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Button>
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
