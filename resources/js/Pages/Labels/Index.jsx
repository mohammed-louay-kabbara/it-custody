import AppLayout from '@/Layouts/AppLayout';
import { QRCodeSVG } from 'qrcode.react';
import { useMemo, useState } from 'react';
import { Btn, Card, Empty, inputCls, PageHeader } from '@/Components/ui';

export default function Index({ assets, categories, preselected, baseUrl, appName }) {
    const [sel, setSel] = useState(new Set(preselected));
    const [q, setQ] = useState('');
    const [cat, setCat] = useState('');
    const [base, setBase] = useState(baseUrl);

    const visible = useMemo(
        () => assets.filter((a) => (!cat || String(a.category_id) === cat) && (!q || `${a.tag} ${a.name}`.toLowerCase().includes(q.toLowerCase()))),
        [assets, q, cat]
    );
    const toggle = (id) => {
        const n = new Set(sel);
        n.has(id) ? n.delete(id) : n.add(id);
        setSel(n);
    };
    const selectVisible = () => setSel(new Set([...sel, ...visible.map((a) => a.id)]));
    const chosen = assets.filter((a) => sel.has(a.id));

    return (
        <AppLayout title="ملصقات QR">
            <PageHeader title="ملصقات QR">
                <Btn variant="secondary" onClick={() => setSel(new Set())}>مسح التحديد</Btn>
                <Btn onClick={() => window.print()}>🖨️ طباعة ({chosen.length})</Btn>
            </PageHeader>

            <Card className="no-print mb-4">
                <div className="grid gap-3 md:grid-cols-3">
                    <input className={inputCls} placeholder="بحث..." value={q} onChange={(e) => setQ(e.target.value)} />
                    <select className={inputCls} value={cat} onChange={(e) => setCat(e.target.value)}>
                        <option value="">كل الفئات</option>
                        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <label className="text-xs text-gray-500">
                        عنوان النظام داخل الرمز (يجب أن يفتح من هواتف الموظفين)
                        <input dir="ltr" className={`${inputCls} mt-1`} value={base} onChange={(e) => setBase(e.target.value.replace(/\/$/, ''))} />
                    </label>
                </div>
                <div className="mt-3"><Btn variant="ghost" onClick={selectVisible}>تحديد كل الظاهر ({visible.length})</Btn></div>

                {visible.length === 0 ? <Empty>لا توجد أجهزة.</Empty> : (
                    <div className="mt-2 grid max-h-64 grid-cols-1 gap-1 overflow-y-auto text-sm md:grid-cols-3">
                        {visible.slice(0, 300).map((a) => (
                            <label key={a.id} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 hover:bg-gray-50">
                                <input type="checkbox" checked={sel.has(a.id)} onChange={() => toggle(a.id)} />
                                <b>{a.tag}</b> <span className="truncate text-gray-600">{a.name}</span>
                            </label>
                        ))}
                    </div>
                )}
            </Card>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3mm' }}>
                {chosen.map((a) => (
                    <div key={a.id} style={{ width: '62mm', height: '30mm', border: '1px solid #888', display: 'flex', alignItems: 'center', gap: '3mm', padding: '2mm', boxSizing: 'border-box', breakInside: 'avoid', background: '#fff' }}>
                        <QRCodeSVG value={`${base}/a/${a.tag}`} size={96} style={{ width: '24mm', height: '24mm', flexShrink: 0 }} />
                        <div style={{ lineHeight: 1.35, overflow: 'hidden' }}>
                            <div style={{ fontWeight: 700, fontSize: '14px' }} dir="ltr">{a.tag}</div>
                            <div style={{ fontSize: '11px' }}>{a.name}</div>
                            <div style={{ fontSize: '9px', color: '#555' }}>{appName}</div>
                        </div>
                    </div>
                ))}
            </div>
        </AppLayout>
    );
}
