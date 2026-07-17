import UsersView from "@/features/users/components/UsersView";

export const metadata = {
  title: "Users Directory - Dexxigirl Admin",
  description: "Browse registered accounts and toggle suspension states.",
};

export default function UsersPage() {
  return <UsersView />;
}
