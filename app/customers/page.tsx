"use client"

import { useState, useEffect } from "react"
import { CustomerTable } from "@/components/customers/customer-table"
import { CustomerForm } from "@/components/customers/customer-form"
import { CustomerDetailsModal } from "@/components/customers/customer-details-modal"
import { PosTopBar } from "@/components/pos/pos-top-bar"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { Users } from "lucide-react"
import type { Customer } from "@/lib/sales"

export default function CustomersPage() {
  const { user } = useAuth()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    try {
      const response = await fetch("/api/customers")
      const data = await response.json()
      setCustomers(data)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch customers",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddCustomer = () => {
    setSelectedCustomer(null)
    setIsFormOpen(true)
  }

  const handleEditCustomer = (customer: Customer) => {
    setSelectedCustomer(customer)
    setIsFormOpen(true)
  }

  const handleViewCustomer = (customer: Customer) => {
    setViewingCustomer(customer)
    setIsDetailsOpen(true)
  }

  const handleDeleteCustomer = async (customerId: string) => {
    if (!confirm("Are you sure you want to delete this customer?")) return

    try {
      const response = await fetch(`/api/customers/${customerId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setCustomers(customers.filter((c) => c.id !== customerId))
        toast({
          title: "Success",
          description: "Customer deleted successfully",
        })
      } else {
        throw new Error("Failed to delete customer")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete customer",
        variant: "destructive",
      })
    }
  }

  const handleSaveCustomer = async (customerData: Omit<Customer, "id" | "totalPurchases" | "createdAt">) => {
    try {
      if (selectedCustomer) {
        // Update existing customer
        const response = await fetch(`/api/customers/${selectedCustomer.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(customerData),
        })

        if (response.ok) {
          const updatedCustomer = await response.json()
          setCustomers(customers.map((c) => (c.id === selectedCustomer.id ? updatedCustomer : c)))
          toast({
            title: "Success",
            description: "Customer updated successfully",
          })
        } else {
          throw new Error("Failed to update customer")
        }
      } else {
        // Create new customer
        const response = await fetch("/api/customers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(customerData),
        })

        if (response.ok) {
          const newCustomer = await response.json()
          setCustomers([...customers, newCustomer])
          toast({
            title: "Success",
            description: "Customer added successfully",
          })
        } else {
          throw new Error("Failed to create customer")
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: selectedCustomer ? "Failed to update customer" : "Failed to add customer",
        variant: "destructive",
      })
    }
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <PosTopBar
        leftContent={
          <>
            <Users className="h-5 w-5 text-blue-600" />
            <div>
              <h1 className="text-xl font-bold">Customer Management</h1>
              <p className="text-sm text-muted-foreground">Manage your customer database and track relationships</p>
            </div>
          </>
        }
        user={user}
      />
      <div className="flex-1 p-6 space-y-6">

      <CustomerTable
        customers={customers}
        onAdd={handleAddCustomer}
        onEdit={handleEditCustomer}
        onDelete={handleDeleteCustomer}
        onView={handleViewCustomer}
      />

      <CustomerForm
        customer={selectedCustomer}
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveCustomer}
      />

      <CustomerDetailsModal customer={viewingCustomer} isOpen={isDetailsOpen} onClose={() => setIsDetailsOpen(false)} />
      </div>
    </div>
  )
}
