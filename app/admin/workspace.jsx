"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import Portfolio from "../portfolio";
import { makeClient, mediaBucket } from "../../lib/supabase";
import { safeUrl } from "../../lib/urls";
import { englishText, translateDocument, translatableFields } from "../../lib/translations";

const tabs = {
  profile: "Profil", settings: "Pengaturan situs", sections: "Bagian halaman",
  projects: "Proyek", education: "Pendidikan", categories: "Kategori skill",
  skills: "Skill", certificateCategories: "Kategori sertifikat", certificates: "Sertifikat", contacts: "Kontak",
};
const fields = {
  profile: [["name", "Nama", "required"], ["role", "Peran"], ["intro", "Ringkasan", "textarea"], ["bio", "Tentang", "textarea"], ["image", "Foto profil", "media"], ["alt", "Teks alternatif foto"], ["primaryLabel", "Label tombol proyek"], ["secondaryLabel", "Label tombol kontak"]],
  settings: [["brand", "Teks logo", "required"], ["title", "Judul halaman", "required"], ["description", "Deskripsi SEO", "textarea"], ["favicon", "Favicon", "media"], ["footer", "Teks footer"], ["contactIntro", "Pengantar kontak", "textarea"]],
  sections: [["title", "Judul", "required"]],
  projects: [["title", "Nama proyek", "required"], ["description", "Deskripsi", "textarea"], ["problem", "Masalah", "textarea"], ["solution", "Solusi", "textarea"], ["result", "Hasil", "textarea"], ["detail", "Teknologi (pisahkan dengan koma)"], ["url", "Tautan demo", "link"], ["secondaryUrl", "Tautan repositori", "link"], ["image", "Gambar", "media"], ["alt", "Teks alternatif gambar"]],
  education: [["title", "Institusi", "required"], ["description", "Program"], ["detail", "Periode"]],
  categories: [["title", "Nama kategori", "required"]],
  skills: [["title", "Nama skill", "required"], ["category", "Kategori", "category"], ["image", "Ikon", "media"], ["alt", "Teks alternatif ikon"]],
  certificateCategories: [["title", "Nama kategori", "required"]],
  certificates: [["title", "Judul sertifikat", "required"], ["category", "Kategori", "category"], ["detail", "Penerbit"], ["image", "Gambar sertifikat", "media"], ["alt", "Teks alternatif gambar"], ["url", "Tautan verifikasi", "link"]],
  contacts: [["title", "Label", "required"], ["detail", "Teks tautan"], ["url", "Alamat (https:// atau mailto:)", "requiredLink"], ["icon", "Ikon", "icon"]],
};
const extensions = { "image/jpeg": "jpeg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };
const icons = { email: "Email", github: "GitHub", instagram: "Instagram", linkedin: "LinkedIn", link: "Tautan" };
const mediaName = (value) => value?.startsWith("/media/") ? value.slice(7) : "";

function Field({ field, value = "", onChange, categories, upload, resolveMedia }) {
  const [, label, type] = field;
  let control;
  if (type === "textarea") control = <textarea rows={4} value={value} onChange={(event) => onChange(event.target.value)} />;
  else if (type === "category" || type === "icon") {
    const options = type === "category" ? categories.map(({ id, title }) => [id, title]) : Object.entries(icons);
    control = <select value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="">{type === "category" ? "Tanpa kategori" : "Otomatis"}</option>
      {options.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
    </select>;
  } else control = <input type="text" value={value} onChange={(event) => onChange(event.target.value)} maxLength={type === "media" || type?.toLowerCase().includes("link") ? 2048 : 250} />;

  return <div className="admin-field">
    <label><span>{label}</span>{control}</label>
    {type === "media" && <div className="media-field">
      {safeUrl(resolveMedia(value), true) && <img src={safeUrl(resolveMedia(value), true)} alt="" />}
      <label>Unggah gambar <input type="file" accept={Object.keys(extensions).join(",")} onChange={(event) => {
        const file = event.target.files[0];
        if (file) upload(file, onChange);
        event.target.value = "";
      }} /></label>
      {value && <button type="button" className="button" onClick={() => onChange("")}>Lepas gambar</button>}
    </div>}
  </div>;
}

export default function Admin() {
  const [client] = useState(() => makeClient());
  const [session, setSession] = useState(undefined);
  const [recovery, setRecovery] = useState(false);
  const [draft, setDraft] = useState(null);
  const [tab, setTab] = useState("profile");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const [previewLanguage, setPreviewLanguage] = useState("id");
  const [signed, setSigned] = useState({});
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [loadKey, setLoadKey] = useState(0);
  const userId = session?.user.id;

  useEffect(() => {
    const { data } = client.auth.onAuthStateChange((event, active) => {
      setSession(active);
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
    });
    return () => data.subscription.unsubscribe();
  }, [client]);

  useEffect(() => {
    let active = true;
    if (!userId) return;
    async function load() {
      setLoadingDraft(true);
      const membership = await client.rpc("is_portfolio_admin");
      if (!active) return;
      if (membership.error || !membership.data) {
        setMessage("Akun ini belum memiliki akses admin atau Supabase sedang tidak tersedia.");
        setLoadingDraft(false);
        return;
      }
      const result = await client.from("portfolio").select("content,revision").eq("stage", "draft").single();
      if (!active) return;
      setDraft(result.data && { ...result.data, content: { certificateCategories: [], ...result.data.content } });
      if (result.error) setMessage("Draf tidak dapat dimuat. Periksa koneksi dan migrasi Supabase.");
      else {
        const { content } = result.data;
        const values = [content.profile.image, content.settings.favicon,
          ...["projects", "skills", "certificates"].flatMap((group) => content[group].map((item) => item.image))];
        const names = [...new Set(values.map(mediaName).filter(Boolean))];
        if (names.length) {
          const { data } = await client.storage.from(mediaBucket).createSignedUrls(names, 3600);
          if (active) setSigned(Object.fromEntries((data ?? []).filter((entry) => entry.signedUrl).map((entry) => [entry.path, entry.signedUrl])));
        }
      }
      if (active) setLoadingDraft(false);
    }
    load();
    return () => { active = false; };
  }, [client, userId, loadKey]);

  function changeContent(update) {
    setDraft((current) => ({ ...current, content: update(current.content) }));
  }

  async function login(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const data = new FormData(event.currentTarget);
    const { error } = await client.auth.signInWithPassword({ email: data.get("email"), password: data.get("password") });
    if (error) setMessage("Gagal masuk. Periksa email dan kata sandi, lalu coba lagi.");
    setBusy(false);
  }

  async function resetPassword(event) {
    const form = event.currentTarget.form;
    const email = form.elements.email;
    if (!email.reportValidity()) return;
    setBusy(true);
    const { error } = await client.auth.resetPasswordForEmail(email.value, {
      redirectTo: new URL("/admin", window.location.origin).href,
    });
    setMessage(error ? "Pengaturan ulang belum dapat dikirim. Tunggu sebentar lalu coba lagi."
      : "Jika email terdaftar, instruksi pengaturan kata sandi akan dikirim.");
    setBusy(false);
  }

  async function updatePassword(event) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    setBusy(true);
    const { error } = await client.auth.updateUser({ password });
    if (error) setMessage("Kata sandi gagal diperbarui. Coba gunakan kata sandi yang lebih panjang.");
    else {
      setRecovery(false);
      setMessage("Kata sandi diperbarui.");
    }
    setBusy(false);
  }

  async function logout() {
    setBusy(true);
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) setMessage("Gagal keluar. Silakan coba lagi.");
    else {
      setDraft(null);
      setMessage("");
      setSigned({});
      setPreview(false);
    }
    setBusy(false);
  }

  async function save(publish) {
    const invalid = Object.entries(fields).find(([group, definitions]) => {
      const list = Array.isArray(draft.content[group]) ? draft.content[group] : [draft.content[group]];
      return list.some((item) => definitions.some(([key, , type]) => {
        const value = (item[key] ?? "").trim();
        const required = type === "required" || type === "requiredLink";
        const link = type === "link" || type === "requiredLink";
        return (required && !value)
          || (value && link && !safeUrl(value))
          || (value && type === "media" && !safeUrl(value, true));
      }));
    });
    if (invalid) {
      setMessage(`Lengkapi judul dan periksa alamat tautan atau gambar di bagian ${tabs[invalid[0]]}.`);
      setTab(invalid[0]);
      setPreview(false);
      return;
    }
    setBusy(true);
    setMessage("");
    let result;
    try {
      if (publish) {
        const response = await fetch("/api/publish", {
          method: "POST",
          headers: { Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ document: draft.content, revision: draft.revision }),
        });
        const payload = await response.json();
        result = response.ok ? { data: payload.revision } : { error: payload };
      } else {
        result = await client.rpc("save_portfolio", { document: draft.content, expected_revision: draft.revision, publish: false });
      }
    } catch {
      result = { error: {} };
    }
    const { data, error } = result;
    if (error) setMessage(error.code === "40001"
      ? "Draf sudah berubah di tab lain. Muat ulang halaman sebelum menyimpan lagi."
      : "Konten gagal disimpan. Coba lagi setelah memeriksa koneksi.");
    else {
      setDraft((current) => ({ ...current, revision: data }));
      setMessage(publish ? "Perubahan dipublikasikan. Buka halaman publik untuk melihat hasilnya." : "Draf tersimpan.");
    }
    setBusy(false);
  }

  async function upload(file, onChange) {
    const extension = extensions[file.type];
    if (!extension || file.size > 5 * 1024 * 1024) {
      setMessage("Pilih gambar JPEG, PNG, WebP, atau AVIF dengan ukuran maksimal 5 MB.");
      return;
    }
    setBusy(true);
    setMessage("");
    const name = `${crypto.randomUUID()}.${extension}`;
    const bucket = client.storage.from(mediaBucket);
    const { error } = await bucket.upload(name, file, { contentType: file.type });
    if (error) setMessage("Gambar gagal diunggah.");
    else {
      const { data } = await bucket.createSignedUrl(name, 3600);
      if (data) setSigned((current) => ({ ...current, [name]: data.signedUrl }));
      onChange(`/media/${name}`);
      setMessage("Gambar diunggah. Simpan draf atau publikasikan untuk menerapkan pilihan ini.");
    }
    setBusy(false);
  }

  const resolveMedia = (value) => signed[mediaName(value)] ?? value;
  const status = <p className="admin-status" role="status">{message}</p>;

  if (session === undefined) return <main className="admin-shell"><p role="status">Memeriksa sesi...</p></main>;
  if (recovery && session) return <main className="admin-shell login">
    <h1>Atur kata sandi admin</h1>
    <form onSubmit={updatePassword}>
      <label>Kata sandi baru<input name="password" type="password" autoComplete="new-password" minLength={12} required /></label>
      <button className="button primary" disabled={busy}>Simpan kata sandi</button>
    </form>{status}
  </main>;
  if (!session) return <main className="admin-shell login">
    <a href="/">← Portfolio</a><h1>Admin Portfolio</h1>
    <form onSubmit={login}>
      <label>Email<input type="email" name="email" autoComplete="username" required /></label>
      <label>Kata sandi<input type="password" name="password" autoComplete="current-password" required /></label>
      <div className="admin-actions">
        <button className="button primary" disabled={busy}>Masuk</button>
        <button className="button" type="button" disabled={busy} onClick={resetPassword}>Atur ulang kata sandi</button>
      </div>
    </form>{status}
  </main>;

  if (!draft) return <main className="admin-shell">
    <h1>Admin Portfolio</h1>{loadingDraft ? <p role="status">Memuat draf...</p> : status}
    <div className="admin-actions">
      <button className="button" disabled={loadingDraft} onClick={() => setLoadKey((key) => key + 1)}>Coba lagi</button>
      <button className="button" disabled={busy} onClick={logout}>Keluar</button>
    </div>
  </main>;

  const { content } = draft;
  const group = content[tab];
  const collection = Array.isArray(group);
  const sortableOnly = tab === "sections";

  function changeItem(index, update) {
    changeContent((current) => ({
      ...current, [tab]: collection ? current[tab].map((item, position) => position === index ? update(item) : item) : update(current[tab]),
    }));
  }

  function move(index, offset) {
    changeContent((current) => {
      const entries = [...current[tab]];
      [entries[index], entries[index + offset]] = [entries[index + offset], entries[index]];
      return { ...current, [tab]: entries };
    });
  }

  function remove(item) {
    if (!window.confirm(`Hapus "${item.title || "entri ini"}" dari draf?`)) return;
    changeContent((current) => ({
      ...current,
      [tab]: current[tab].filter((entry) => entry.id !== item.id),
      ...(tab === "certificateCategories" ? { certificates: current.certificates.map((cert) => cert.category === item.id ? { ...cert, category: "" } : cert) } : {}),
      ...(tab === "categories" ? { skills: current.skills.map((skill) => skill.category === item.id ? { ...skill, category: "" } : skill) } : {}),
    }));
  }

  return <main className="admin-shell">
    <header className="admin-heading">
      <div><a href="/">← Portfolio publik</a><h1>Admin Portfolio</h1></div>
      <button className="button" onClick={logout} disabled={busy}>Keluar</button>
    </header>
    <div className="admin-actions">
      <button className="button" disabled={busy} onClick={() => setPreview(!preview)}>{preview ? "Kembali ke editor" : "Pratinjau draf"}</button>
      {preview && <label className="preview-language">Bahasa pratinjau
        <select value={previewLanguage} onChange={(event) => setPreviewLanguage(event.target.value)}>
          <option value="id">Indonesia</option>
          <option value="en">English</option>
        </select>
      </label>}
      <button className="button" disabled={busy} onClick={() => save(false)}>Simpan draf</button>
      <button className="button primary" disabled={busy} onClick={() => save(true)}>Publikasikan</button>
    </div>
    {status}
    {preview ? <div className="preview">
      <Portfolio document={translateDocument(content, previewLanguage)} language={previewLanguage} resolveMedia={resolveMedia} preview />
    </div> :
      <div className="admin-layout">
        <nav aria-label="Modul admin">{Object.entries(tabs).map(([id, title]) => <button key={id} className="button" aria-current={tab === id ? "page" : undefined} onClick={() => setTab(id)}>{title}</button>)}</nav>
        <fieldset className="admin-editor" disabled={busy}>
          <legend>{tabs[tab]}</legend>
          {(collection ? group : [group]).map((item, index) => <div className="edit-card" key={item.id ?? tab}>
            {collection && <div className="entry-controls">
              <strong>{item.title || "Entri baru"}</strong>
              <button className="button icon-button" aria-label="Geser ke atas" disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={17} /></button>
              <button className="button icon-button" aria-label="Geser ke bawah" disabled={index === group.length - 1} onClick={() => move(index, 1)}><ArrowDown size={17} /></button>
              {!sortableOnly && <button className="button icon-button" aria-label="Hapus entri" onClick={() => remove(item)}><Trash2 size={17} /></button>}
            </div>}
            {"visible" in item && <label className="visibility"><input type="checkbox" checked={item.visible} onChange={(event) => changeItem(index, (entry) => ({ ...entry, visible: event.target.checked }))} /> Tampilkan di halaman publik</label>}
            {fields[tab].map((field) => {
              const [key, label, type] = field;
              const translate = translatableFields[tab].includes(key);
              const translationProps = {
                value: item.en?.[key] ?? "",
                placeholder: englishText(tab, { ...item, en: {} }, key) || "Ikuti teks Indonesia",
                onChange: (event) => {
                  const value = event.target.value;
                  changeItem(index, (entry) => ({ ...entry, en: { ...entry.en, [key]: value } }));
                },
              };
              return <div key={key}>
                <Field field={field} value={item[key]} categories={tab === "certificates" ? content.certificateCategories : content.categories} upload={upload} resolveMedia={resolveMedia}
                  onChange={(value) => changeItem(index, (entry) => ({ ...entry, [key]: value }))} />
                {translate && <div className="admin-field admin-translation"><label>
                  <span>{label} (English)</span>
                  {type === "textarea" ? <textarea rows={3} {...translationProps} /> : <input type="text" maxLength={250} {...translationProps} />}
                </label></div>}
              </div>;
            })}
          </div>)}
          {collection && !sortableOnly && <button className="button" onClick={() => changeContent((current) => ({
            ...current, [tab]: [...current[tab], { id: crypto.randomUUID(), title: "", ...(tab.endsWith("ategories") ? {} : { visible: true }) }],
          }))}><Plus size={17} /> Tambah entri</button>}
        </fieldset>
      </div>}
  </main>;
}
