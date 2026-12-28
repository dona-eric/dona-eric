import AdminLoader from "@/components/AdminLoader";
import "./admin.css";

export const metadata = {
  title: "Admin MLAcademy",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminLoader />;
}
