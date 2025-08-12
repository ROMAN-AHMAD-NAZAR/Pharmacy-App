"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Search, Edit, Trash2, Truck, Upload } from "lucide-react"
import { Navbar } from "@/components/navbar"

interface Supplier {
  id: string
  name: string
  company: string
  contact: string
  email: string
  medicinesSupplied: string[]
}

function parseCSV(csv: string): Supplier[] {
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
      company: obj.company || "",
      contact: obj.contact || "",
      email: obj.email || "",
      medicinesSupplied: obj.medicinesSupplied ? obj.medicinesSupplied.split(";").map((m: string) => m.trim()) : [],
    };
  });
}

export default function SuppliersPage() {
  const router = useRouter()
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newSupplier, setNewSupplier] = useState<Partial<Supplier>>({
    name: "",
    company: "",
    contact: "",
    email: "",
    medicinesSupplied: [],
  })
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editSupplier, setEditSupplier] = useState<Supplier | null>(null);
  const [csvText, setCsvText] = useState("");
  const [showCsvDialog, setShowCsvDialog] = useState(false);

  // Fetch suppliers from backend API
  useEffect(() => {
    const isAuthenticated = localStorage.getItem("isAuthenticated")
    if (!isAuthenticated) {
      router.push("/")
    }
    fetch("http://localhost:4000/api/suppliers")
      .then(res => res.json())
      .then(data => setSuppliers(data.map((s: any) => ({ ...s, medicinesSupplied: s.medicinesSupplied ? s.medicinesSupplied.split(';').map((m: string) => m.trim()) : [] }))) )
      .catch(() => setSuppliers([]))
  }, [router])

  // Add supplier via API
  const addSupplier = () => {
    const name = (newSupplier.name ?? "").trim();
    const company = (newSupplier.company ?? "").trim();
    if (name && company) {
      fetch("http://localhost:4000/api/suppliers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newSupplier, medicinesSupplied: (newSupplier.medicinesSupplied || []).join(';') })
      })
        .then(res => res.json())
        .then(() => {
          fetch("http://localhost:4000/api/suppliers")
            .then(res => res.json())
            .then(data => setSuppliers(data.map((s: any) => ({ ...s, medicinesSupplied: s.medicinesSupplied ? s.medicinesSupplied.split(';').map((m: string) => m.trim()) : [] }))) )
        })
        .catch(error => {
          console.error('Error adding supplier:', error);
          alert("Failed to add supplier. Please try again.");
        });
      setNewSupplier({
        name: "",
        company: "",
        contact: "",
        email: "",
        medicinesSupplied: [],
      });
      setIsAddDialogOpen(false);
    } else {
      alert("Please fill in both contact person name and company name.");
    }
  }

  // Edit handler
  const handleEditSupplier = (supplier: Supplier) => {
    setEditSupplier(supplier);
    setIsEditDialogOpen(true);
  };

  const handleEditSave = () => {
    if (editSupplier) {
      fetch(`http://localhost:4000/api/suppliers/${editSupplier.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editSupplier, medicinesSupplied: (editSupplier.medicinesSupplied || []).join(';') })
      })
        .then(res => res.json())
        .then(() => {
          fetch("http://localhost:4000/api/suppliers")
            .then(res => res.json())
            .then(data => setSuppliers(data.map((s: any) => ({ ...s, medicinesSupplied: s.medicinesSupplied ? s.medicinesSupplied.split(';').map((m: string) => m.trim()) : [] }))) )
        })
      setIsEditDialogOpen(false);
      setEditSupplier(null);
    }
  };

  // Delete handler
  const deleteSupplier = (id: string) => {
    fetch(`http://localhost:4000/api/suppliers/${id}`, {
      method: "DELETE"
    })
      .then(res => res.json())
      .then(() => {
        fetch("http://localhost:4000/api/suppliers")
          .then(res => res.json())
          .then(data => setSuppliers(data.map((s: any) => ({ ...s, medicinesSupplied: s.medicinesSupplied ? s.medicinesSupplied.split(';').map((m: string) => m.trim()) : [] }))) )
      })
  }

  // CSV Import
  const handleCsvImport = () => {
    try {
      const imported = parseCSV(csvText);
      setSuppliers(imported);
      setShowCsvDialog(false);
      setCsvText("");
    } catch {
      alert("Invalid CSV format");
    }
  };

  const filteredSuppliers = suppliers.filter(
    (supplier) =>
      supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.email.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Suppliers</h1>
            <p className="text-gray-600">Manage your medicine suppliers</p>
          </div>
          <div className="flex gap-2">
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Supplier
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Supplier</DialogTitle>
                  <DialogDescription>Enter the supplier details</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Contact Person Name</Label>
                    <Input
                      id="name"
                      value={newSupplier.name || ""}
                      onChange={(e) => setNewSupplier({ ...newSupplier, name: e.target.value })}
                      placeholder="Enter contact person name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company">Company Name</Label>
                    <Input
                      id="company"
                      value={newSupplier.company || ""}
                      onChange={(e) => setNewSupplier({ ...newSupplier, company: e.target.value })}
                      placeholder="Enter company name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact">Contact Number</Label>
                    <Input
                      id="contact"
                      value={newSupplier.contact || ""}
                      onChange={(e) => setNewSupplier({ ...newSupplier, contact: e.target.value })}
                      placeholder="Enter contact number"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newSupplier.email || ""}
                      onChange={(e) => setNewSupplier({ ...newSupplier, email: e.target.value })}
                      placeholder="Enter email address"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={addSupplier}>Add Supplier</Button>
                </div>
              </DialogContent>
            </Dialog>
            <Button variant="outline" onClick={() => setShowCsvDialog(true)}>
              <Upload className="h-4 w-4 mr-2" />
              Import CSV
            </Button>
            <Dialog open={showCsvDialog} onOpenChange={setShowCsvDialog}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Import Suppliers from CSV</DialogTitle>
                  <DialogDescription>Paste your CSV data below. Columns: id,name,company,contact,email,medicinesSupplied (semicolon separated)</DialogDescription>
                </DialogHeader>
                <textarea
                  className="w-full h-40 border rounded p-2 mt-2"
                  value={csvText}
                  onChange={e => setCsvText(e.target.value)}
                  placeholder="id,name,company,contact,email,medicinesSupplied\n1,John Smith,MedSupply Co.,+1-555-0123,john@medsupply.com,Paracetamol;Aspirin"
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

        {/* Search */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search suppliers by name, company, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </CardContent>
        </Card>

        {/* Suppliers Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5" />
              Suppliers ({filteredSuppliers.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Contact Person</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Contact Number</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Medicines Supplied</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSuppliers.map((supplier) => (
                  <TableRow key={supplier.id}>
                    <TableCell className="font-medium">{supplier.name}</TableCell>
                    <TableCell>{supplier.company}</TableCell>
                    <TableCell>{supplier.contact}</TableCell>
                    <TableCell>{supplier.email}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {supplier.medicinesSupplied.map((medicine, index) => (
                          <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                            {medicine}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEditSupplier(supplier)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => deleteSupplier(supplier.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Supplier</DialogTitle>
            <DialogDescription>Update the details for this supplier</DialogDescription>
          </DialogHeader>
          {editSupplier && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Contact Person Name</Label>
                <Input
                  id="edit-name"
                  value={editSupplier.name}
                  onChange={(e) => setEditSupplier({ ...editSupplier, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-company">Company Name</Label>
                <Input
                  id="edit-company"
                  value={editSupplier.company}
                  onChange={(e) => setEditSupplier({ ...editSupplier, company: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-contact">Contact Number</Label>
                <Input
                  id="edit-contact"
                  value={editSupplier.contact}
                  onChange={(e) => setEditSupplier({ ...editSupplier, contact: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  value={editSupplier.email}
                  onChange={(e) => setEditSupplier({ ...editSupplier, email: e.target.value })}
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
    </div>
  )
}
