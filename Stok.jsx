import React, { useEffect, useState } from "react";

export default function App() { const [query, setQuery] = useState(""); const [items, setItems] = useState([]); // stock items const [history, setHistory] = useState([]); // sold items const [form, setForm] = useState({ name: "", buy: "", sell: "" });

// localStorage keys const STORAGE_STOCK = "stockItems_v1"; const STORAGE_HISTORY = "soldHistory_v1";

useEffect(() => { const stored = localStorage.getItem(STORAGE_STOCK); const hist = localStorage.getItem(STORAGE_HISTORY); if (stored) setItems(JSON.parse(stored)); if (hist) setHistory(JSON.parse(hist)); }, []);

useEffect(() => { localStorage.setItem(STORAGE_STOCK, JSON.stringify(items)); }, [items]);

useEffect(() => { localStorage.setItem(STORAGE_HISTORY, JSON.stringify(history)); }, [history]);

function addItem(e) { e.preventDefault(); if (!form.name.trim()) return alert("Nama item wajib diisi"); const buy = parseFloat(form.buy) || 0; const sell = parseFloat(form.sell) || 0; const newItem = { id: Date.now().toString(), name: form.name.trim(), buy, sell, note: "BELUM", }; setItems((s) => [newItem, ...s]); setForm({ name: "", buy: "", sell: "" }); }

function markSold(id) { const item = items.find((it) => it.id === id); if (!item) return; const profit = (item.sell || 0) - (item.buy || 0); const sold = { id: Date.now().toString(), date: new Date().toLocaleString(), name: item.name, buy: item.buy, sell: item.sell, profit, }; setHistory((h) => [sold, ...h]); setItems((s) => s.filter((it) => it.id !== id)); }

function printableNames() { // open new tab with only names to print const filtered = items .filter((it) => it.name.toLowerCase().includes(query.toLowerCase())) .map((it) => <div style="font-size:18px;margin:6px 0">${escapeHtml(it.name)}</div>) .join("\n"); const html = <!doctype html><html><head><title>Print - Item Names</title><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="font-family:Arial,Helvetica,sans-serif;padding:20px">${filtered}</body></html>; const w = window.open(); if (!w) return alert("Pop-up blocked. Izinkan pop-up untuk mencetak."); w.document.write(html); w.document.close(); w.focus(); w.print(); }

function escapeHtml(text) { return text .replace(/&/g, "&") .replace(/</g, "<") .replace(/>/g, ">") .replace(/"/g, """) .replace(/'/g, "'"); }

function clearAll() { if (!confirm("Hapus semua data stok? Tindakan ini tidak dapat dibatalkan.")) return; setItems([]); }

return ( <div className="min-h-screen bg-gray-50 p-4 md:p-8"> <div className="max-w-5xl mx-auto"> <header className="flex items-center justify-between mb-6"> <h1 className="text-2xl md:text-3xl font-semibold">Aplikasi Stok Sederhana</h1> <div className="text-sm text-gray-600">Data tersimpan otomatis di browser (localStorage)</div> </header>

{/* Search & Print */}
    <section className="bg-white p-4 rounded-lg shadow-sm mb-6">
      <div className="flex flex-col md:flex-row md:items-center md:gap-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search nama item..."
          className="flex-1 p-2 border rounded-md outline-none"
        />
        <div className="flex gap-2 mt-3 md:mt-0">
          <button onClick={printableNames} className="px-4 py-2 rounded-md border">Print Nama Item</button>
          <button onClick={clearAll} className="px-4 py-2 rounded-md border text-red-600">Hapus Semua</button>
        </div>
      </div>
      <div className="mt-3 text-xs text-gray-500">Catatan: Saat mencetak hanya akan tercetak <strong>nama item</strong> sesuai hasil pencarian.</div>
    </section>

    {/* Add Item Form */}
    <section className="bg-white p-4 rounded-lg shadow-sm mb-6">
      <h2 className="font-medium mb-3">Tambah Stock</h2>
      <form onSubmit={addItem} className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <input
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          placeholder="NAMA ITEM"
          className="p-2 border rounded-md md:col-span-2"
        />
        <input
          value={form.buy}
          onChange={(e) => setForm((f) => ({ ...f, buy: e.target.value }))}
          placeholder="HARGA BELI"
          inputMode="numeric"
          className="p-2 border rounded-md"
        />
        <input
          value={form.sell}
          onChange={(e) => setForm((f) => ({ ...f, sell: e.target.value }))}
          placeholder="HARGA JUAL"
          inputMode="numeric"
          className="p-2 border rounded-md"
        />
        <div className="md:col-span-4 mt-1">
          <button type="submit" className="px-4 py-2 rounded-md bg-blue-600 text-white">Tambah</button>
        </div>
      </form>
    </section>

    {/* Stock Table */}
    <section className="bg-white p-4 rounded-lg shadow-sm mb-6">
      <h2 className="font-medium mb-3">Daftar Stock ({items.length})</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-gray-500">
            <tr>
              <th className="py-2">Nama Item</th>
              <th className="py-2">Harga Beli</th>
              <th className="py-2">Harga Jual</th>
              <th className="py-2">Keterangan</th>
              <th className="py-2">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {items
              .filter((it) => it.name.toLowerCase().includes(query.toLowerCase()))
              .map((it) => (
                <tr key={it.id} className="border-t">
                  <td className="py-2">{it.name}</td>
                  <td className="py-2">{it.buy}</td>
                  <td className="py-2">{it.sell}</td>
                  <td className="py-2">{it.note}</td>
                  <td className="py-2">
                    <button
                      onClick={() => markSold(it.id)}
                      className="px-3 py-1 rounded-md bg-green-600 text-white"
                    >
                      TERJUAL
                    </button>
                  </td>
                </tr>
              ))}
            {items.filter((it) => it.name.toLowerCase().includes(query.toLowerCase())).length === 0 && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-gray-500">Tidak ada item sesuai pencarian.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>

    {/* History */}
    <section className="bg-white p-4 rounded-lg shadow-sm mb-6">
      <h2 className="font-medium mb-3">Riwayat Terjual ({history.length})</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-gray-500">
            <tr>
              <th className="py-2">Date</th>
              <th className="py-2">Nama Item</th>
              <th className="py-2">Harga Beli</th>
              <th className="py-2">Harga Jual</th>
              <th className="py-2">Keuntungan</th>
            </tr>
          </thead>
          <tbody>
            {history.map((h) => (
              <tr key={h.id} className="border-t">
                <td className="py-2">{h.date}</td>
                <td className="py-2">{h.name}</td>
                <td className="py-2">{h.buy}</td>
                <td className="py-2">{h.sell}</td>
                <td className="py-2">{h.profit}</td>
              </tr>
            ))}
            {history.length === 0 && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-gray-500">Belum ada riwayat penjualan.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>

    <footer className="text-center text-sm text-gray-500 mt-6">Tip: Aplikasi ini responsive dan dapat dibuka di Windows maupun Android melalui browser. Untuk pengalaman seperti aplikasi, gunakan opsi "Tambahkan ke layar utama" di browser.</footer>
  </div>
</div>

); }

            
