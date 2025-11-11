"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { CreditCard, Smartphone, DollarSign, Loader2 } from "lucide-react"
import type { PaymentDetails } from "@/lib/sales"

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  onPayment: (paymentDetails: PaymentDetails) => void
  total: number
}

export function PaymentModal({ isOpen, onClose, onPayment, total }: PaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card" | "mobile">("cash")
  const [amountPaid, setAmountPaid] = useState(total.toString())
  const [isProcessing, setIsProcessing] = useState(false)

  const changeGiven = Number(amountPaid) - total

  const handlePayment = async () => {
    setIsProcessing(true)

    try {
      const paymentDetails: PaymentDetails = {
        method: paymentMethod,
        amountPaid: Number(amountPaid),
      }

      if (paymentMethod === "cash") {
        paymentDetails.changeGiven = changeGiven
      } else if (paymentMethod === "card") {
        paymentDetails.cardLast4 = "1234" // Mock card data
        paymentDetails.transactionId = `TXN-${Date.now()}`
      } else if (paymentMethod === "mobile") {
        paymentDetails.transactionId = `MOB-${Date.now()}`
      }

      // Simulate payment processing delay
      await new Promise((resolve) => setTimeout(resolve, 1500))

      onPayment(paymentDetails)
    } catch (error) {
      console.error("Payment error:", error)
    } finally {
      setIsProcessing(false)
    }
  }

  const isValidPayment = () => {
    if (paymentMethod === "cash") {
      return Number(amountPaid) >= total
    }
    return true // Card and mobile payments are always valid in this demo
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Process Payment</DialogTitle>
          <DialogDescription>Total amount: ${total.toFixed(2)}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <Label className="text-base font-medium">Payment Method</Label>
            <RadioGroup
              value={paymentMethod}
              onValueChange={(value) => setPaymentMethod(value as any)}
              className="mt-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="cash" id="cash" />
                <Label htmlFor="cash" className="flex items-center gap-2 cursor-pointer">
                  <DollarSign className="h-4 w-4" />
                  Cash
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="card" id="card" />
                <Label htmlFor="card" className="flex items-center gap-2 cursor-pointer">
                  <CreditCard className="h-4 w-4" />
                  Credit/Debit Card
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="mobile" id="mobile" />
                <Label htmlFor="mobile" className="flex items-center gap-2 cursor-pointer">
                  <Smartphone className="h-4 w-4" />
                  Mobile Payment
                </Label>
              </div>
            </RadioGroup>
          </div>

          {paymentMethod === "cash" && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="amountPaid">Amount Paid</Label>
                <Input
                  id="amountPaid"
                  type="number"
                  step="0.01"
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  className="mt-1"
                />
              </div>

              {changeGiven >= 0 && (
                <div className="p-3 bg-muted rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Change to give:</span>
                    <span className="text-lg font-bold text-primary">${changeGiven.toFixed(2)}</span>
                  </div>
                </div>
              )}

              {changeGiven < 0 && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <p className="text-destructive text-sm">
                    Insufficient payment. Need ${Math.abs(changeGiven).toFixed(2)} more.
                  </p>
                </div>
              )}
            </div>
          )}

          {paymentMethod === "card" && (
            <div className="p-4 bg-muted rounded-lg text-center">
              <CreditCard className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Insert or swipe card to process payment</p>
            </div>
          )}

          {paymentMethod === "mobile" && (
            <div className="p-4 bg-muted rounded-lg text-center">
              <Smartphone className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Present QR code or NFC device to customer</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isProcessing}>
            Cancel
          </Button>
          <Button onClick={handlePayment} disabled={!isValidPayment() || isProcessing} className="gap-2">
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              `Process Payment $${total.toFixed(2)}`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
