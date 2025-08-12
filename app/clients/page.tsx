"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import { Plus, Search, Edit, Trash2, Users, AlertCircle, Upload, FileText } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { useToast } from "@/hooks/use-toast"

interface Client {
  id: string
  name: string
  contact: string
  creditBalance: number
  totalPurchased: number
  lastPurchase: string
}

function parseCSV(csv: string): Client[] {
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
      name: obj.name || "",
      contact: obj.contact || "",
      creditBalance: Number(obj.creditBalance) || 0,
      totalPurchased: Number(obj.totalPurchased) || 0,
      lastPurchase: obj.lastPurchase || new Date().toISOString().split("T")[0],
    };
  });
}

export default function ClientsPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [clients, setClients] = useState<Client[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newClient, setNewClient] = useState<Partial<Client>>({
    name: "",
    contact: "",
    creditBalance: 0,
    totalPurchased: 0,
  })
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editClient, setEditClient] = useState<Client | null>(null);
  const [csvText, setCsvText] = useState("");
  const [showCsvDialog, setShowCsvDialog] = useState(false);
  const [showPurchaseHistoryDialog, setShowPurchaseHistoryDialog] = useState(false);
  const [selectedClientForHistory, setSelectedClientForHistory] = useState<Client | null>(null);
  const [purchaseHistory, setPurchaseHistory] = useState<any[]>([]);

  // Fetch clients from localStorage
  useEffect(() => {
    const isAuthenticated = localStorage.getItem("isAuthenticated")
    if (!isAuthenticated) {
      router.push("/")
    }
    const existingClients = JSON.parse(localStorage.getItem("clientsData") || "[]");
    setClients(existingClients);
  }, [router])

  // Ensure clients are saved to localStorage whenever they change
  useEffect(() => {
    if (clients.length > 0) {
      localStorage.setItem("clientsData", JSON.stringify(clients));
    }
  }, [clients]);

  // Add client via localStorage
  const addClient = () => {
    const name = (newClient.name ?? "").trim();
    const contact = (newClient.contact ?? "").trim();
    if (name && contact) {
      const existingClients = JSON.parse(localStorage.getItem("clientsData") || "[]");
      const newClientWithId = {
        ...newClient,
        id: Date.now().toString(),
        lastPurchase: new Date().toISOString().split('T')[0]
      };
      const updatedClients = [...existingClients, newClientWithId];
      localStorage.setItem("clientsData", JSON.stringify(updatedClients));
      setClients(updatedClients);
      
      setNewClient({
        name: "",
        contact: "",
        creditBalance: 0,
        totalPurchased: 0,
      });
      setIsAddDialogOpen(false);
    } else {
      alert("Please fill in both client name and contact number.");
    }
  }

  // Edit handler
  const handleEditClient = (client: Client) => {
    setEditClient(client);
    setIsEditDialogOpen(true);
  };

  const handleEditSave = () => {
    if (editClient) {
      const existingClients = JSON.parse(localStorage.getItem("clientsData") || "[]");
      const updatedClients = existingClients.map((client: any) => 
        client.id === editClient.id ? editClient : client
      );
      localStorage.setItem("clientsData", JSON.stringify(updatedClients));
      setClients(updatedClients);
      setIsEditDialogOpen(false);
      setEditClient(null);
    }
  };

  // Delete handler
  const deleteClient = (id: string) => {
    const existingClients = JSON.parse(localStorage.getItem("clientsData") || "[]");
    const updatedClients = existingClients.filter((client: any) => client.id !== id);
    localStorage.setItem("clientsData", JSON.stringify(updatedClients));
    setClients(updatedClients);
  }

  const showPurchaseHistory = (client: Client) => {
    console.log("Showing purchase history for client:", client);
    setSelectedClientForHistory(client);
    setShowPurchaseHistoryDialog(true);
    
    // Get purchase history from localStorage
    const existingSales = JSON.parse(localStorage.getItem("salesHistory") || "[]");
    console.log("All sales from localStorage:", existingSales);
    
    const clientSales = existingSales.filter((sale: any) => 
      sale.clientName === client.name && sale.clientType === "regular"
    );
    console.log("Filtered sales for client:", clientSales);
    setPurchaseHistory(clientSales);
  };

  const filteredClients = clients.filter((client) => {
    const matchesSearch =
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) || client.contact.includes(searchTerm)
    const matchesFilter =
      filterStatus === "all" ||
      (filterStatus === "due" && client.creditBalance > 0) ||
      (filterStatus === "clear" && client.creditBalance === 0)
    return matchesSearch && matchesFilter
  })

  const getBalanceStatus = (balance: number) => {
    if (balance === 0) return { label: "Clear", color: "default" }
    if (balance > 0) return { label: "Due", color: "destructive" }
    return { label: "Credit", color: "secondary" }
  }

  const totalDue = clients.reduce((sum, client) => sum + client.creditBalance, 0)
  const clientsWithDue = clients.filter((client) => client.creditBalance > 0).length

  // CSV Import
  const handleCsvImport = () => {
    try {
      const imported = parseCSV(csvText);
      setClients(imported);
      setShowCsvDialog(false);
      setCsvText("");
    } catch {
      alert("Invalid CSV format");
    }
  };

  // Create test sales for demonstration
  const createTestSales = () => {
    const testSales = [
      {
        id: Date.now().toString(),
        date: "2025-07-28",
        items: [
          { name: "Panadol", quantity: 2, price: 90.06 },
          { name: "erit", quantity: 1, price: 145.00 }
        ],
        total: 325.12,
        paymentMethod: "cash",
        clientType: "regular",
        clientName: "farhan",
        clientContact: "123",
        subtotal: 325.12,
        discountPercentage: 0,
        discountAmount: 0,
        amountPaid: 200.00,
        change: 0,
        timestamp: new Date().toISOString()
      },
      {
        id: (Date.now() + 1).toString(),
        date: "2025-07-27",
        items: [
          { name: "asdf", quantity: 3, price: 132.00 }
        ],
        total: 396.00,
        paymentMethod: "credit",
        clientType: "regular",
        clientName: "farhan",
        clientContact: "123",
        subtotal: 396.00,
        discountPercentage: 0,
        discountAmount: 0,
        amountPaid: 0,
        change: 0,
        timestamp: new Date(Date.now() - 86400000).toISOString()
      }
    ];

    const existingSales = JSON.parse(localStorage.getItem("salesHistory") || "[]");
    const updatedSales = [...testSales, ...existingSales];
    localStorage.setItem("salesHistory", JSON.stringify(updatedSales));
    
    toast({
      title: "Test Sales Created",
      description: "Sample sales have been added for client 'farhan'",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Clients</h1>
            <p className="text-gray-600">Manage your customers and their accounts</p>
          </div>
          <div className="flex gap-2">
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Client
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Client</DialogTitle>
                  <DialogDescription>Enter the client details</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Client Name</Label>
                    <Input
                      id="name"
                      value={newClient.name || ""}
                      onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                      placeholder="Enter client name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact">Contact Number</Label>
                    <Input
                      id="contact"
                      value={newClient.contact || ""}
                      onChange={(e) => setNewClient({ ...newClient, contact: e.target.value })}
                      placeholder="Enter contact number"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="credit">Initial Credit Balance (Rs)</Label>
                    <Input
                      id="credit"
                      type="number"
                      step="0.01"
                      value={newClient.creditBalance || ""}
                      onChange={(e) =>
                        setNewClient({ ...newClient, creditBalance: Number.parseFloat(e.target.value) || 0 })
                      }
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={addClient}>Add Client</Button>
                </div>
              </DialogContent>
            </Dialog>
            <Button variant="outline" onClick={() => setShowCsvDialog(true)}>
              <Upload className="h-4 w-4 mr-2" />
              Import CSV
            </Button>
            <Button variant="outline" onClick={createTestSales}>
              <FileText className="h-4 w-4 mr-2" />
              Create Test Sales
            </Button>
            <Dialog open={showCsvDialog} onOpenChange={setShowCsvDialog}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Import Clients from CSV</DialogTitle>
                  <DialogDescription>Paste your CSV data below. Columns: id,name,contact,creditBalance,totalPurchased,lastPurchase</DialogDescription>
                </DialogHeader>
                <textarea
                  className="w-full h-40 border rounded p-2 mt-2"
                  value={csvText}
                  onChange={e => setCsvText(e.target.value)}
                  placeholder="id,name,contact,creditBalance,totalPurchased,lastPurchase\n1,John Doe,+1-555-0101,0,100,2024-01-01"
                />
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => setShowCsvDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCsvImport}>
                    Import
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{clients.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clients with Due</CardTitle>
              <AlertCircle className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{clientsWithDue}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Due Amount</CardTitle>
              <AlertCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">Rs{totalDue.toFixed(2)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search clients by name or contact..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Clients</SelectItem>
                  <SelectItem value="due">With Due Balance</SelectItem>
                  <SelectItem value="clear">Clear Balance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Clients Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Clients ({filteredClients.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Credit Balance</TableHead>
                  <TableHead>Total Purchased</TableHead>
                  <TableHead>Last Purchase</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClients.map((client) => {
                  const balanceStatus = getBalanceStatus(client.creditBalance)
                  return (
                    <TableRow 
                      key={client.id} 
                      className="cursor-pointer hover:bg-blue-50 transition-colors group"
                      onClick={() => showPurchaseHistory(client)}
                    >
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {client.name}
                          <FileText className="h-3 w-3 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </TableCell>
                      <TableCell>{client.contact}</TableCell>
                      <TableCell>
                        <span className={client.creditBalance > 0 ? "text-red-600 font-medium" : ""}>
                          Rs{client.creditBalance.toFixed(2)}
                        </span>
                      </TableCell>
                      <TableCell>Rs{client.totalPurchased.toFixed(2)}</TableCell>
                      <TableCell>{client.lastPurchase}</TableCell>
                      <TableCell>
                        <Badge variant={balanceStatus.color as any}>{balanceStatus.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditClient(client);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={(e) => {
                              e.stopPropagation();
                              showPurchaseHistory(client);
                            }}
                          >
                            <FileText className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteClient(client.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Client</DialogTitle>
              <DialogDescription>Update the details for this client</DialogDescription>
            </DialogHeader>
            {editClient && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Client Name</Label>
                  <Input
                    id="edit-name"
                    value={editClient.name}
                    onChange={(e) => setEditClient({ ...editClient, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-contact">Contact Number</Label>
                  <Input
                    id="edit-contact"
                    value={editClient.contact}
                    onChange={(e) => setEditClient({ ...editClient, contact: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-credit">Credit Balance (Rs)</Label>
                  <Input
                    id="edit-credit"
                    type="number"
                    value={editClient.creditBalance}
                    onChange={(e) => setEditClient({ ...editClient, creditBalance: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-total-purchased">Total Purchased (Rs)</Label>
                  <Input
                    id="edit-total-purchased"
                    type="number"
                    value={editClient.totalPurchased}
                    onChange={(e) => setEditClient({ ...editClient, totalPurchased: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-last-purchase">Last Purchase</Label>
                  <Input
                    id="edit-last-purchase"
                    type="date"
                    value={editClient.lastPurchase}
                    onChange={(e) => setEditClient({ ...editClient, lastPurchase: e.target.value })}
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

        {/* Purchase History Dialog */}
        <Dialog open={showPurchaseHistoryDialog} onOpenChange={setShowPurchaseHistoryDialog}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Purchase History - {selectedClientForHistory?.name}
              </DialogTitle>
              <DialogDescription>
                View all purchases and payment history for this client
              </DialogDescription>
            </DialogHeader>
            {selectedClientForHistory && (
              <div className="space-y-4">
                {/* Client Summary */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <h3 className="font-semibold text-blue-800">{selectedClientForHistory.name}</h3>
                      <p className="text-sm text-blue-600">{selectedClientForHistory.contact}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Purchased</p>
                      <p className="font-semibold text-green-600">Rs{selectedClientForHistory.totalPurchased.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Current Due</p>
                      <p className={`font-semibold ${selectedClientForHistory.creditBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        Rs{selectedClientForHistory.creditBalance.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Purchase History Table */}
                {purchaseHistory.length > 0 ? (
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-800">Purchase History</h4>
                    <div className="border rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Items</TableHead>
                            <TableHead>Total</TableHead>
                            <TableHead>Amount Paid</TableHead>
                            <TableHead>Due</TableHead>
                            <TableHead>Payment Method</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {purchaseHistory.map((sale) => (
                            <TableRow key={sale.id}>
                              <TableCell>
                                <div>
                                  <div className="font-medium">{sale.date}</div>
                                  <div className="text-xs text-gray-500">
                                    {new Date(sale.timestamp).toLocaleTimeString()}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="space-y-1 max-w-xs">
                                  {sale.items.slice(0, 2).map((item: any, index: number) => (
                                    <div key={index} className="text-sm">
                                      {item.name} x{item.quantity}
                                    </div>
                                  ))}
                                  {sale.items.length > 2 && (
                                    <div className="text-xs text-gray-500">
                                      +{sale.items.length - 2} more items
                                    </div>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="font-medium">Rs{sale.total.toFixed(2)}</TableCell>
                              <TableCell>
                                <span className={sale.amountPaid > 0 ? 'text-green-600' : 'text-gray-500'}>
                                  Rs{sale.amountPaid.toFixed(2)}
                                </span>
                              </TableCell>
                              <TableCell>
                                <span className={sale.total - sale.amountPaid > 0 ? 'text-red-600 font-medium' : 'text-green-600'}>
                                  Rs{(sale.total - sale.amountPaid).toFixed(2)}
                                </span>
                              </TableCell>
                              <TableCell>
                                <Badge variant={sale.paymentMethod === 'cash' ? 'default' : 'secondary'}>
                                  {sale.paymentMethod}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No purchase history found for this client</p>
                    <p className="text-sm text-gray-400 mt-2">
                      This client hasn't made any purchases yet, or all purchases were as walk-in customers.
                    </p>
                  </div>
                )}
              </div>
            )}
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setShowPurchaseHistoryDialog(false)}>
                Close
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
