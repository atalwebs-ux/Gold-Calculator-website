import AdminSuite from "@/components/admin/AdminSuite";

export const metadata = {
  title: "Admin Panel — Scrap Gold Calculator",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
  alternates: {
    canonical: "/admin",
  },
};

export default function AdminPage() {
  return <AdminSuite />;
}
