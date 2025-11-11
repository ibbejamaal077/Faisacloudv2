"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, User, X } from "lucide-react"
import type { Customer } from "@/lib/sales"

interface CustomerSelectProps {
  selectedCustomer: Customer | null
  onCustomerSelect: (customer: Customer | null) => void
}

export function CustomerSelect({ selectedCustomer, onCustomerSelect }: CustomerSelectProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Customer[]>([])
  const [isSearching, setIsSearching] = useState(false)

  useEffect(() => {
    const searchCustomers = async () => {
      if (searchQuery.length < 2) {
        setSearchResults([])
        return
      }

      setIsSearching(true)
      try {
        const response = await fetch(`/api/customers?search=${encodeURIComponent(searchQuery)}`)
        const customers = await response.json()
        setSearchResults(customers.slice(0, 5))
      } catch (error) {
        console.error("Error searching customers:", error)
      } finally {
        setIsSearching(false)
      }
    }

    const debounceTimer = setTimeout(searchCustomers, 300)
    return () => clearTimeout(debounceTimer)
  }, [searchQuery])

  const handleCustomerSelect = (customer: Customer) => {
    onCustomerSelect(customer)
    setSearchQuery("")
    setSearchResults([])
  }

  const handleClearCustomer = () => {
    onCustomerSelect(null)
    setSearchQuery("")
    setSearchResults([])
  }

  if (selectedCustomer) {
    return (
      <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4 flex-1">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <User className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-lg text-foreground truncate">{selectedCustomer.name}</h3>
                  <Badge variant="secondary" className="text-xs font-medium">
                    ${selectedCustomer.totalPurchases.toFixed(2)} spent
                  </Badge>
                </div>
                <div className="space-y-1">
                  {selectedCustomer.email && (
                    <p className="text-sm text-muted-foreground flex items-center gap-2">
                      <span className="font-medium">Email:</span>
                      {selectedCustomer.email}
                    </p>
                  )}
                  {selectedCustomer.phone && (
                    <p className="text-sm text-muted-foreground flex items-center gap-2">
                      <span className="font-medium">Phone:</span>
                      {selectedCustomer.phone}
                    </p>
                  )}
                  {!selectedCustomer.email && !selectedCustomer.phone && (
                    <p className="text-sm text-muted-foreground italic">No contact information</p>
                  )}
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearCustomer}
              className="flex-shrink-0 ml-4 hover:bg-destructive/10 hover:text-destructive"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search customers (optional)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {searchResults.length > 0 && (
        <Card className="border shadow-sm">
          <CardContent className="p-0">
            <div className="max-h-64 overflow-y-auto">
              {searchResults.map((customer) => (
                <div
                  key={customer.id}
                  className="flex items-center justify-between p-4 border-b last:border-b-0 hover:bg-primary/5 hover:border-primary/20 cursor-pointer transition-colors duration-150"
                  onClick={() => handleCustomerSelect(customer)}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                        <User className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{customer.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {customer.email || customer.phone || "No contact info"}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs font-medium flex-shrink-0 ml-2">
                    ${customer.totalPurchases.toFixed(2)}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
