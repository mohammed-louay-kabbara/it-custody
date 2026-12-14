import AppLayout from '@/Layouts/AppLayout';
import { Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Btn, Card, Empty, Field, inputCls, Modal, PageHeader, Pagination, td, th } from '@/Components/ui';

export default function Index({ purchases }) {
    const form = useForm({ _method: 'put', supplier: '', invoice_no: '', purchase_date: '', notes: '', file: null });
    const [editing, setEditing] = useState(null);

    const open = (p) => {
        form.setData({ _method: 'put', supplier: p.supplier || '', invoice_no: p.invoice_no || '', purchase_date: p.purchase_date || '', notes: p.notes || '', file: null });
        form.clearErrors();
        setEditing(p);
    };
    const set = (k) => (e) => form.setData(k, e.target.value);

    return (
        <AppLayout title="الفواتير">
            <PageHeader title="الفواتير والمشتريات" />
            <p className="mb-4 text-sm text-gray-500">تُنشأ الفاتورة تلقائياً عند استلام أجهزة مع بيانات الفاتورة. من هنا يمكنك إرفاق أو استبدال ملف الفاتورة لاحقاً.</p>

            <Card>
                {purchases.data.length === 0 ? <Empty>لا توجد فواتير بعد.</Empty> : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead><tr><th className={th}>التاريخ</th><th className={th}>المورّد</th><th className={th}>رقم الفاتورة</th><th className={th}>الأجهزة</th><th className={th}>الملف</th><th className={th}></th></tr></thead>
                            <tbody>
                                {purchases.data.map((p) => (
                                    <tr key={p.id}>
                                        <td className={td}>{p.purchase_date || '—'}</td>
                                        <td className={td}>{p.supplier || '—'}</td>
                                        <td className={td}>{p.invoice_no || '—'}</td>
                                        <td className={td}><Link className="text-indigo-600" href={`/assets?purchase_id=${p.id}`}>{p.assets_count}</Link></td>
                                        <td className={td}>{p.file_url ? <a className="text-indigo-600" href={p.file_url} target="_blank" rel="noreferrer">عرض</a> : <span className="text-gray-400">لا يوجد</span>}</td>
                                        <td className={td}><Btn variant="ghost" onClick={() => open(p)}>تعديل / إرفاق</Btn></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <Pagination links={purchases.links} />
            </Card>

            <Modal open={!!editing} onClose={() => setEditing(null)} title="بيانات الفاتورة">
                <form
                    className="space-y-3"
                    onSubmit={(e) => { e.preventDefault(); form.post(`/purchases/${editing.id}`, { forceFormData: true, preserveScroll: true, onSuccess: () => setEditing(null) }); }}
                >
                    <Field label="المورّد" error={form.errors.supplier}><input className={inputCls} value={form.data.supplier} onChange={set('supplier')} /></Field>
                    <Field label="رقم الفاتورة" error={form.errors.invoice_no}><input className={inputCls} value={form.data.invoice_no} onChange={set('invoice_no')} /></Field>
                    <Field label="تاريخ الشراء" error={form.errors.purchase_date}><input type="date" className={inputCls} value={form.data.purchase_date} onChange={set('purchase_date')} /></Field>
                    <Field label="ملاحظات" error={form.errors.notes}><textarea rows={2} className={inputCls} value={form.data.notes} onChange={set('notes')} /></Field>
                    <Field label="ملف الفاتورة (PDF أو صورة)" error={form.errors.file} hint={editing?.file_url ? 'رفع ملف جديد يستبدل القديم.' : ''}>
                        <input type="file" accept=".pdf,image/*" className="block w-full text-sm" onChange={(e) => form.setData('file', e.target.files[0] ?? null)} />
                    </Field>
                    <button type="submit" disabled={form.processing} className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">حفظ</button>
                </form>
            </Modal>
        </AppLayout>
    );
}
