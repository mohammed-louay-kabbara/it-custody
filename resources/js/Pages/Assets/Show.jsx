import AppLayout from '@/Layouts/AppLayout';
import { Link, useForm } from '@inertiajs/react';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { Btn, Card, CONDITION, Empty, Field, inputCls, Modal, MOVE, PageHeader, party, StatusBadge, td, th } from '@/Components/ui';

const Row = ({ k, children }) => (
    <div className="flex justify-between gap-4 border-b border-gray-100 py-2 text-sm last:border-0">
        <span className="text-gray-500">{k}</span>
        <span className="text-end font-medium text-gray-800">{children || '—'}</span>
    </div>
);

export default function Show({ asset, movements, tagUrl, categories }) {
    const [edit, setEdit] = useState(false);
    const form = useForm({
        category_id: asset.category_id, name: asset.name, brand: asset.brand || '', model: asset.model || '',
        serial_no: asset.serial_no || '', specs: asset.specs || '', unit_price: asset.unit_price || '',
        warranty_until: asset.warranty_until || '', condition: asset.condition, notes: asset.notes || '',
    });
    const set = (k) => (e) => form.setData(k, e.target.value);
    const save = (e) => {
        e.preventDefault();
        form.put(`/assets/${asset.id}`, { onSuccess: () => setEdit(false) });
    };
    const p = asset.purchase;

    return (
        <AppLayout title={asset.tag}>
            <PageHeader title={`${asset.tag} — ${asset.name}`}>
                <Btn href={`/operations/create?asset=${asset.id}`}>🔁 حركة جديدة</Btn>
                <Btn variant="secondary" onClick={() => setEdit(true)}>✏️ تعديل</Btn>
                <Btn variant="secondary" href={`/labels?ids=${asset.id}`}>🔲 ملصق QR</Btn>
            </PageHeader>

            <div className="grid gap-5 lg:grid-cols-3">
                <Card title="بيانات الجهاز" className="lg:col-span-2">
                    <Row k="الوضع الحالي"><StatusBadge s={asset.status} /></Row>
                    <Row k="بعهدة">{asset.holder && <Link className="text-indigo-600" href={`/employees/${asset.holder.id}`}>{asset.holder.name}</Link>}</Row>
                    <Row k="الحالة">{CONDITION[asset.condition]}</Row>
                    <Row k="الفئة">{asset.category?.name}</Row>
                    <Row k="الماركة / الموديل">{[asset.brand, asset.model].filter(Boolean).join(' / ')}</Row>
                    <Row k="الرقم التسلسلي">{asset.serial_no}</Row>
                    <Row k="المواصفات">{asset.specs}</Row>
                    <Row k="نهاية الكفالة">{asset.warranty_until}</Row>
                    <Row k="سعر الشراء">{asset.unit_price}</Row>
                    <Row k="الفاتورة">
                        {p && (
                            <span>
                                {[p.supplier, p.invoice_no && `#${p.invoice_no}`, p.purchase_date].filter(Boolean).join(' · ')}{' '}
                                {p.file_url && <a className="text-indigo-600" href={p.file_url} target="_blank" rel="noreferrer">عرض الملف</a>}
                            </span>
                        )}
                    </Row>
                    <Row k="ملاحظات">{asset.notes}</Row>
                </Card>

                <Card title="رمز QR">
                    <div className="flex flex-col items-center gap-3">
                        <QRCodeSVG value={tagUrl} size={150} />
                        <div className="text-lg font-bold">{asset.tag}</div>
                        <div className="break-all text-center text-xs text-gray-400">{tagUrl}</div>
                    </div>
                </Card>
            </div>

            <Card title="سجل الحركات" className="mt-5">
                {movements.length === 0 ? <Empty>لا توجد حركات.</Empty> : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead><tr><th className={th}>التاريخ</th><th className={th}>الحركة</th><th className={th}>الموظف</th><th className={th}>الحالة</th><th className={th}>ملاحظات</th><th className={th}>المحضر</th></tr></thead>
                            <tbody>
                                {movements.map((m) => (
                                    <tr key={m.id}>
                                        <td className={td}>{m.moved_at}</td>
                                        <td className={td}>{MOVE[m.type]}</td>
                                        <td className={td}>{party(m)}</td>
                                        <td className={td}>{CONDITION[m.condition] || '—'}</td>
                                        <td className={td}>{m.notes || '—'}</td>
                                        <td className={td}>{m.voucher && <Link className="text-indigo-600" href={`/vouchers/${m.voucher.id}`}>{m.voucher.number}</Link>}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            <Modal open={edit} onClose={() => setEdit(false)} title="تعديل بيانات الجهاز">
                <form onSubmit={save} className="grid gap-3 md:grid-cols-2">
                    <Field label="الفئة" error={form.errors.category_id}>
                        <select className={inputCls} value={form.data.category_id} onChange={set('category_id')}>
                            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </Field>
                    <Field label="الحالة" error={form.errors.condition}>
                        <select className={inputCls} value={form.data.condition} onChange={set('condition')}>
                            {Object.entries(CONDITION).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                        </select>
                    </Field>
                    <Field label="الاسم *" error={form.errors.name} className="md:col-span-2"><input className={inputCls} value={form.data.name} onChange={set('name')} /></Field>
                    <Field label="الماركة" error={form.errors.brand}><input className={inputCls} value={form.data.brand} onChange={set('brand')} /></Field>
                    <Field label="الموديل" error={form.errors.model}><input className={inputCls} value={form.data.model} onChange={set('model')} /></Field>
                    <Field label="الرقم التسلسلي" error={form.errors.serial_no}><input className={inputCls} value={form.data.serial_no} onChange={set('serial_no')} /></Field>
                    <Field label="نهاية الكفالة" error={form.errors.warranty_until}><input type="date" className={inputCls} value={form.data.warranty_until} onChange={set('warranty_until')} /></Field>
                    <Field label="السعر" error={form.errors.unit_price}><input type="number" step="0.01" className={inputCls} value={form.data.unit_price} onChange={set('unit_price')} /></Field>
                    <Field label="المواصفات" error={form.errors.specs} className="md:col-span-2"><textarea rows={2} className={inputCls} value={form.data.specs} onChange={set('specs')} /></Field>
                    <Field label="ملاحظات" error={form.errors.notes} className="md:col-span-2"><textarea rows={2} className={inputCls} value={form.data.notes} onChange={set('notes')} /></Field>
                    <div className="md:col-span-2">
                        <button type="submit" disabled={form.processing} className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">حفظ</button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}
