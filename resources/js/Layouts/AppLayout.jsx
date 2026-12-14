import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

const NAV = [
    ['/', 'لوحة التحكم', '🏠'],
    ['/assets', 'الأجهزة', '💻'],
    ['/assets/create', 'استلام أجهزة جديدة', '➕'],
    ['/operations/create', 'تسليم / إرجاع / صيانة', '🔁'],
    ['/employees', 'الموظفون', '👤'],
    ['/purchases', 'الفواتير', '🧾'],
    ['/reports/movements', 'سجل الحركات', '📜'],
    ['/reports/inventory', 'تقرير الجرد', '📊'],
    ['/labels', 'ملصقات QR', '🔲'],
    ['/categories', 'الفئات', '🗂️'],
];

const PRINT_CSS = `
@media print {
  .no-print { display: none !important; }
  .print-wrap { padding: 0 !important; }
  body { background: #fff !important; }
}`;

export default function AppLayout({ title, children }) {
    const { url, props } = usePage();
    const { auth, flash } = props;
    const [open, setOpen] = useState(false);

    const path = url.split('?')[0];
    const match = (h) => (h === '/' ? path === '/' : path === h || path.startsWith(h + '/'));
    const current = NAV.filter(([h]) => match(h)).sort((a, b) => b[0].length - a[0].length)[0]?.[0];

    return (
        <div className="min-h-screen md:flex">
            <Head title={title} />
            <style>{PRINT_CSS}</style>

            <aside className={`no-print bg-slate-900 text-slate-100 md:block md:min-h-screen md:w-60 md:shrink-0 ${open ? 'block' : 'hidden'}`}>
                <div className="border-b border-slate-700 px-4 py-4 text-lg font-bold">🖥️ عُهَد تقنية المعلومات</div>
                <nav className="space-y-1 p-2">
                    {NAV.map(([href, label, icon]) => (
                        <Link
                            key={href}
                            href={href}
                            onClick={() => setOpen(false)}
                            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${current === href ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
                        >
                            <span>{icon}</span>
                            {label}
                        </Link>
                    ))}
                </nav>
            </aside>

            <div className="min-w-0 flex-1">
                <header className="no-print flex items-center justify-between bg-white px-4 py-3 shadow-sm">
                    <button type="button" className="text-xl md:hidden" onClick={() => setOpen(!open)}>☰</button>
                    <span className="text-sm text-gray-500">{auth?.user?.name}</span>
                    <div className="flex gap-4 text-sm">
                        <Link href="/profile" className="text-gray-600 hover:text-indigo-600">كلمة المرور</Link>
                        <button type="button" onClick={() => router.post('/logout')} className="text-gray-600 hover:text-red-600">خروج</button>
                    </div>
                </header>

                <main className="print-wrap p-4 md:p-6">
                    {flash?.success && (
                        <div className="no-print mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800 ring-1 ring-green-200">{flash.success}</div>
                    )}
                    {flash?.error && (
                        <div className="no-print mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">{flash.error}</div>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}
