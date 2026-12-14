import AppLayout from '@/Layouts/AppLayout';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Btn, Card, CONDITION, Field, inputCls, PageHeader, today } from '@/Components/ui';

export default function Create({ categories }) {
    const { data, setData, post, processing, errors } = useForm({
        category_id: '', name: '', brand: '', model: '', quantity: 1, serials: '', condition: 'new',
        moved_at: today(), supplier: '', invoice_no: '', purchase_date: '', invoice_file: null,
        unit_price: '', warranty_until: '', specs: '', notes: '',
    });
    const [more, setMore] = useState(false);
    const set = (k) => (e) => setData(k, e.target.value);

    const submit = (e) => {
        e.preventDefault();
        post('/assets', { forceFormData: true });
    };

    return (
        <AppLayout title="استلام أجهزة جديدة">
            <PageHeader title="استلام أجهزة جديدة" />
            <form onSubmit={submit} className="space-y-5">
                <Card title="بيانات الجهاز">
                    <div className="grid gap-4 md:grid-cols-3">
                        <Field label="الفئة *" error={errors.category_id}>
                            <select className={inputCls} value={data.category_id} onChange={set('category_id')} autoFocus>
                                <option value="">اختر الفئة</option>
                                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </Field>
                        <Field label="اسم / وصف الجهاز *" error={errors.name} className="md:col-span-2">
                            <input className={inputCls} placeholder="مثال: لابتوب Dell Latitude 5420" value={data.name} onChange={set('name')} />
                        </Field>
                        <Field label="الماركة" error={errors.brand}><input className={inputCls} value={data.brand} onChange={set('brand')} /></Field>
                        <Field label="الموديل" error={errors.model}><input className={inputCls} value={data.model} onChange={set('model')} /></Field>
                        <Field label="العدد *" error={errors.quantity} hint="يُنشأ لكل قطعة رقم عهدة مستقل">
                            <input type="number" min="1" max="200" className={inputCls} value={data.quantity} onChange={set('quantity')} />
                        </Field>
                        <Field label="الحالة عند الاستلام *" error={errors.condition}>
                            <select className={inputCls} value={data.condition} onChange={set('condition')}>
                                {Object.entries(CONDITION).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                            </select>
                        </Field>
                        <Field label="تاريخ الاستلام *" error={errors.moved_at}>
                            <input type="date" className={inputCls} value={data.moved_at} onChange={set('moved_at')} />
                        </Field>
                        <Field label="الأرقام التسلسلية (اختياري)" error={errors.serials} hint="رقم في كل سطر، بنفس ترتيب القطع" className="md:col-span-3">
                            <textarea rows={Math.min(Math.max(Number(data.quantity) || 1, 2), 6)} className={inputCls} value={data.serials} onChange={set('serials')} />
                        </Field>
                        <Field label="ملاحظات" error={errors.notes} className="md:col-span-3">
                            <textarea rows={2} className={inputCls} value={data.notes} onChange={set('notes')} />
                        </Field>
                    </div>
                </Card>

                <Card
                    title="الفاتورة والكفالة (اختياري)"
                    right={<button type="button" className="text-sm text-indigo-600" onClick={() => setMore(!more)}>{more ? 'إخفاء' : 'إظهار'}</button>}
                >
                    {!more ? (
                        <p className="text-sm text-gray-500">يمكنك تجاهل هذا القسم إن لم تتوفر فاتورة.</p>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-3">
                            <Field label="المورّد" error={errors.supplier}><input className={inputCls} value={data.supplier} onChange={set('supplier')} /></Field>
                            <Field label="رقم الفاتورة" error={errors.invoice_no}><input className={inputCls} value={data.invoice_no} onChange={set('invoice_no')} /></Field>
                            <Field label="تاريخ الشراء" error={errors.purchase_date}><input type="date" className={inputCls} value={data.purchase_date} onChange={set('purchase_date')} /></Field>
                            <Field label="سعر القطعة" error={errors.unit_price}><input type="number" step="0.01" className={inputCls} value={data.unit_price} onChange={set('unit_price')} /></Field>
                            <Field label="نهاية الكفالة" error={errors.warranty_until}><input type="date" className={inputCls} value={data.warranty_until} onChange={set('warranty_until')} /></Field>
                            <Field label="صورة / ملف الفاتورة" error={errors.invoice_file} hint="PDF أو صورة، حتى 10MB">
                                <input type="file" accept=".pdf,image/*" className="block w-full text-sm" onChange={(e) => setData('invoice_file', e.target.files[0] ?? null)} />
                            </Field>
                            <Field label="المواصفات" error={errors.specs} className="md:col-span-3">
                                <textarea rows={2} className={inputCls} value={data.specs} onChange={set('specs')} />
                            </Field>
                        </div>
                    )}
                </Card>

                <div className="flex gap-2">
                    <button type="submit" disabled={processing} className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
                        حفظ وإضافة للمخزن
                    </button>
                    <Btn href="/assets" variant="secondary">إلغاء</Btn>
                </div>
            </form>
        </AppLayout>
    );
}
