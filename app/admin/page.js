import Admin from "./workspace";
import { configured } from "../../lib/supabase";

export const metadata = { title: "Admin Portfolio", robots: { index: false, follow: false } };

export default function AdminPage() {
  return configured ? <Admin /> : <main className="admin-shell">
    <h1>Admin Portfolio</h1>
    <p>Hubungkan proyek Supabase portfolio untuk mengaktifkan login dan pengelolaan konten.</p>
    <a className="button" href="/">Kembali ke portfolio</a>
  </main>;
}
