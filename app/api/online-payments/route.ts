import { NextResponse } from "next/server";

const mockOnlinePayments = [
  {
    id: "PAY-001",
    customer: "John Smith",
    amount: 125.5,
    method: "Credit Card",
    status: "completed",
    date: "2024-01-15 14:30",
    transactionId: "txn_1234567890",
  },
  {
    id: "PAY-002",
    customer: "Sarah Johnson",
    amount: 89.99,
    method: "PayPal",
    status: "pending",
    date: "2024-01-15 14:25",
    transactionId: "txn_0987654321",
  },
  {
    id: "PAY-003",
    customer: "Mike Wilson",
    amount: 245.0,
    method: "Apple Pay",
    status: "failed",
    date: "2024-01-15 14:20",
    transactionId: "txn_1122334455",
  },
  {
    id: "PAY-004",
    customer: "Alice Brown",
    amount: 50.0,
    method: "Credit Card",
    status: "completed",
    date: "2024-01-14 10:00",
    transactionId: "txn_6789012345",
  },
  {
    id: "PAY-005",
    customer: "Bob White",
    amount: 300.0,
    method: "Stripe",
    status: "completed",
    date: "2024-01-13 11:15",
    transactionId: "txn_5432109876",
  },
];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  let filteredPayments = mockOnlinePayments;

  if (startDate && endDate) {
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    filteredPayments = mockOnlinePayments.filter(payment => {
      const paymentDate = new Date(payment.date).getTime();
      return paymentDate >= start && paymentDate <= end;
    });
  }

  return NextResponse.json(filteredPayments);
}