import AppLayout from '@/Layouts/AppLayout';
import { Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Btn, Card, CONDITION, Empty, inputCls, PageHeader, Pagination, STATUS, StatusBadge, td, th } from '@/Components/ui';

export default function Inventory({ assets, summary, filters, categories, employees }) {
    const [f, setF] = useState({ category_id: '', status: '', holder_id: '', search: '', ...filters });

    const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v != null));
    const go = (n = f) => router.get('/reports/inventory', clean(n), { preserveState: true, replace: true });
    const set = (k, v, now = true) => {
        const n = { ...f, [k]: v };
        setF(n);
        if (now) go(n);
    };
    const exportUrl = '/reports/inventory?' + new URLSearchParams({ ...clean(f), export: 1 }).toString();
    const total = Object.values(summary).reduce((a, b) => a + Number(b), 0);

    return (
        <AppLayout title="تقرير الجرد">
            <PageHeader title="تقرير الجرد">
                <Btn external href={exportUrl} variant="secondary">⬇️ تصدير CSV</Btn>
                <Btn variant="secondary" onClick={() => window.print()}>🖨️ طباعة</Btn>
            </PageHeader>

            <Card className="no-print mb-4">
                <div className="grid gap-3 md:grid-cols-4">
                    <select className={inputCls} value={f.category_id} onChange={(e) => set('category_id', e.target.value)}>
                        <option value="">كل الفئات</option>
                        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <select className={inputCls} value={f.status} onChange={(e) => set('status', e.target.value)}>
                        <option value="">كل الأوضاع</option>
                        {Object.entries(STATUS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
                    </select>
                    <select className={inputCls} value={f.holder_id} onChange={(e) => set('holder_id', e.target.value)}>
                        <option value="">كل الموظفين</option>
                        {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                    </select>
                    <input className={inputCls} placeholder="بحث..." value={f.search} onChange={(e) => set('search', e.target.value, false)} onKeyDown={(e) => e.key === 'Enter' && go()} />
                </div>
            </Card>

            <div className="mb-4 flex flex-wrap gap-2 text-sm">
                <span className="rounded-full bg-indigo-600 px-3 py-1 text-white">الإجمالي: <b>{total}</b></span>
                {Object.entries(summary).map(([k, v]) => (
                    <span key={k} className="rounded-full bg-white px-3 py-1 ring-1 ring-gray-200">{STATUS[k]?.[0] || k}: <b>{v}</b></span>
                ))}
            </div>

            <Card>
                {assets.data.length === 0 ? <Empty>لا توجد أجهزة مطابقة.</Empty> : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead><tr><th className={th}>رقم العهدة</th><th className={th}>الجهاز</th><th className={th}>الفئة</th><th className={th}>الرقم التسلسلي</th><th className={th}>الوضع</th><th className={th}>بعهدة</th><th className={th}>الحالة</th><th className={th}>الفاتورة</th></tr></thead>
                            <tbody>
                                {assets.data.map((a) => (
                                    <tr key={a.id}>
                                        <td className={td}><Link className="font-semibold text-indigo-600" href={`/assets/${a.id}`}>{a.tag}</Link></td>
                                        <td className={td}>{a.name}</td>
                                        <td className={td}>{a.category?.name}</td>
                                        <td className={td}>{a.serial_no || '—'}</td>
                                        <td className={td}><StatusBadge s={a.status} /></td>
                                        <td className={td}>{a.holder?.name || '—'}</td>
                                        <td className={td}>{CONDITION[a.condition]}</td>
                                        <td className={td}>{[a.purchase?.supplier, a.purchase?.invoice_no].filter(Boolean).join(' / ') || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <Pagination links={assets.links} />
            </Card>
        </AppLayout>
    );
}
