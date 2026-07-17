import TransactionView from "@/features/transaction/components/TransactionView";

export const metadata = {
  title: "Transactions Ledger - Dexxigirl Admin",
  description: "View financial logs and purchase invoices.",
};

export default function TransactionPage() {
  return <TransactionView />;
}
