import AppLayout from '@/Layouts/AppLayout';
import { Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Btn, Card, CONDITION, Empty, inputCls, PageHeader, Pagination, STATUS, StatusBadge, td, th } from '@/Components/ui';

export default function Index({ assets, filters, categories, employees }) {
    const [f, setF] = useState({ search: '', category_id: '', status: '', holder_id: '', purchase_id: '', ...filters });

    const go = (next) => {
        const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== '' && v != null));
        router.get('/assets', clean, { preserveState: true, replace: true });
    };
    const set = (k, v, now = true) => {
        const n = { ...f, [k]: v };
        setF(n);
        if (now) go(n);
    };

    return (
        <AppLayout title="الأجهزة">
            <PageHeader title="الأجهزة">
                <Btn href="/assets/create">➕ استلام أجهزة جديدة</Btn>
            </PageHeader>

            <Card className="mb-4">
                <div className="grid gap-3 md:grid-cols-5">
                    <input
                        className={`${inputCls} md:col-span-2`}
                        placeholder="بحث: رقم العهدة، الاسم، الرقم التسلسلي..."
                        value={f.search}
                        onChange={(e) => set('search', e.target.value, false)}
                        onKeyDown={(e) => e.key === 'Enter' && go(f)}
                    />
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
                </div>
            </Card>

            <Card>
                {assets.data.length === 0 ? <Empty>لا توجد أجهزة مطابقة.</Empty> : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr>
                                    <th className={th}>رقم العهدة</th><th className={th}>الجهاز</th><th className={th}>الفئة</th>
                                    <th className={th}>الرقم التسلسلي</th><th className={th}>الوضع</th><th className={th}>بعهدة</th><th className={th}>الحالة</th>
                                </tr>
                            </thead>
                            <tbody>
                                {assets.data.map((a) => (
                                    <tr key={a.id} className="hover:bg-gray-50">
                                        <td className={td}><Link className="font-semibold text-indigo-600" href={`/assets/${a.id}`}>{a.tag}</Link></td>
                                        <td className={td}>{a.name}{(a.brand || a.model) && <div className="text-xs text-gray-500">{[a.brand, a.model].filter(Boolean).join(' ')}</div>}</td>
                                        <td className={td}>{a.category?.name}</td>
                                        <td className={td}>{a.serial_no || '—'}</td>
                                        <td className={td}><StatusBadge s={a.status} /></td>
                                        <td className={td}>{a.holder?.name || '—'}</td>
                                        <td className={td}>{CONDITION[a.condition]}</td>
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
