
import { useEffect, useState } from 'react';
import api from '../services/api';

const emptyForm = {
    product_code: '',
    product_name: '',
    category_id: '',
    price: '',
    unit: ''
};

export default function Products() {
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState('');
    const [modal, setModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    const role = JSON.parse(
        localStorage.getItem('user') || '{}'
    ).role;

    const canEdit = ['admin', 'manager'].includes(role);
    const canDelete = role === 'admin';

    // โหลดข้อมูลสินค้าทั้งหมด
    async function load() {
        setLoading(true);

        try {
            const { data } = await api.get('/products');

            setItems(Array.isArray(data) ? data : []);
            setError('');

        } catch (e) {
            setError(
                e.response?.data?.message ||
                'Unable to load products.'
            );

        } finally {
            setLoading(false);
        }
    }

    // โหลดประเภทสินค้าทั้งหมด
    async function loadCategories() {
        try {
            const { data } = await api.get('/categories');

            setCategories(
                Array.isArray(data) ? data : []
            );

        } catch (error) {
            console.error(
                'Failed to load categories',
                error
            );
        }
    }

    // โหลดข้อมูลเมื่อเปิดหน้า Products
    useEffect(() => {
        load();
        loadCategories();
    }, []);

    // เปิด Modal เพิ่มสินค้า
    function openCreate() {
        setEditing(null);
        setForm(emptyForm);
        setError('');
        setModal(true);
    }

    // เปิด Modal แก้ไขสินค้า
    function openEdit(item) {
        setEditing(item);

        setForm({
            product_code: item.product_code || '',
            product_name: item.product_name || '',
            category_id: item.category_id ?? '',
            price: item.price ?? '',
            unit: item.unit || ''
        });

        setError('');
        setModal(true);
    }

    // อัปเดตข้อมูลใน Form
    function change(key, value) {
        setForm(old => ({
            ...old,
            [key]: value
        }));
    }

    // บันทึกข้อมูลสินค้า
    async function save(e) {
        e.preventDefault();
        setError('');

        const payload = {
            ...form,
            category_id: form.category_id === ''
                ? null
                : Number(form.category_id),
            price: Number(form.price || 0)
        };

        try {
            if (editing) {
                await api.put(
                    `/products/${editing.product_id}`,
                    payload
                );
            } else {
                await api.post('/products', payload);
            }

            setModal(false);
            await load();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to save product.'
            );
        }
    }

    // ลบสินค้า
    async function remove(item) {
        if (!window.confirm(
            `Delete ${item.product_name}?`
        )) {
            return;
        }

        try {
            await api.delete(
                `/products/${item.product_id}`
            );

            await load();

        } catch (e) {
            setError(
                e.response?.data?.message ||
                'Unable to delete product.'
            );
        }
    }

    // ค้นหาสินค้า
    const filtered = items.filter(item =>
        `${item.product_code} ${item.product_name} ${item.category_name || ''}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div>
            {/* Page Heading */}
            <div className="page-heading">
                <div>
                    <span className="eyebrow">
                        CATALOGUE
                    </span>

                    <h1>Products</h1>

                    <p>
                        Manage the products registered in your system.
                    </p>
                </div>

                {canEdit && (
                    <button
                        className="primary-button"
                        onClick={openCreate}
                    >
                        ＋ Add product
                    </button>
                )}
            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                </div>
            )}

            {/* Product Table */}
            <section className="panel">
                <div className="toolbar">
                    <div className="search-box">
                        <span>⌕</span>

                        <input
                            value={search}
                            onChange={e =>
                                setSearch(e.target.value)
                            }
                            placeholder="Search by code, name or category…"
                        />
                    </div>

                    <span className="result-count">
                        {filtered.length} products
                    </span>
                </div>

                {loading ? (
                    <div className="empty-state">
                        Loading products…
                    </div>
                ) : (
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Product code</th>
                                    <th>Product name</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Unit</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filtered.map(item => (
                                    <tr key={item.product_id}>
                                        <td>
                                            <span className="code-text">
                                                {item.product_code}
                                            </span>
                                        </td>

                                        <td>
                                            <strong>
                                                {item.product_name}
                                            </strong>
                                        </td>

                                        <td>
                                            {item.category_name ||
                                                'Uncategorized'}
                                        </td>

                                        <td className="numeric">
                                            {Number(
                                                item.price || 0
                                            ).toLocaleString(
                                                undefined,
                                                {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2
                                                }
                                            )}
                                        </td>

                                        <td>
                                            {item.unit}
                                        </td>

                                        <td>
                                            <div className="table-actions">
                                                {canEdit && (
                                                    <button
                                                        className="icon-button"
                                                        title="Edit"
                                                        onClick={() =>
                                                            openEdit(item)
                                                        }
                                                    >
                                                        ✎
                                                    </button>
                                                )}

                                                {canDelete && (
                                                    <button
                                                        className="icon-button danger"
                                                        title="Delete"
                                                        onClick={() =>
                                                            remove(item)
                                                        }
                                                    >
                                                        ×
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {!filtered.length && (
                            <div className="empty-state">
                                No products found.
                            </div>
                        )}
                    </div>
                )}
            </section>

            {/* Add / Edit Product Modal */}
            {modal && (
                <div
                    className="modal-backdrop"
                    onMouseDown={e => {
                        if (e.target === e.currentTarget) {
                            setModal(false);
                        }
                    }}
                >
                    <form
                        className="modal"
                        onSubmit={save}
                    >
                        <div className="modal-heading">
                            <div>
                                <h2>
                                    {editing
                                        ? 'Edit product'
                                        : 'Add product'}
                                </h2>

                                <p>
                                    Enter the product information below.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="icon-button"
                                onClick={() => setModal(false)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="form-grid">
                            <Field
                                label="Product code"
                                value={form.product_code}
                                onChange={v =>
                                    change('product_code', v)
                                }
                                required
                            />

                            <Field
                                label="Product name"
                                value={form.product_name}
                                onChange={v =>
                                    change('product_name', v)
                                }
                                required
                            />

                            {/* Category Dropdown */}
                            <label className="field">
                                <span>Category</span>

                                <select
                                    value={form.category_id}
                                    onChange={e =>
                                        change(
                                            'category_id',
                                            e.target.value
                                        )
                                    }
                                >
                                    <option value="">
                                        Select Category
                                    </option>

                                    {categories.map(category => (
                                        <option
                                            key={category.category_id}
                                            value={category.category_id}
                                        >
                                            {category.category_id} - {category.category_name}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <Field
                                label="Price"
                                type="number"
                                value={form.price}
                                onChange={v =>
                                    change('price', v)
                                }
                                required
                            />

                            <Field
                                label="Unit"
                                value={form.unit}
                                onChange={v =>
                                    change('unit', v)
                                }
                                placeholder="e.g. Piece"
                                required
                            />
                        </div>

                        {error && (
                            <div className="form-error">
                                {error}
                            </div>
                        )}

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="secondary-button"
                                onClick={() => setModal(false)}
                            >
                                Cancel
                            </button>

                            <button className="primary-button">
                                {editing
                                    ? 'Save changes'
                                    : 'Create product'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

// Reusable Form Field
function Field({
    label,
    value,
    onChange,
    type = 'text',
    required,
    placeholder
}) {
    return (
        <label className="field">
            <span>{label}</span>

            <input
                type={type}
                min={type === 'number' ? 0 : undefined}
                step={type === 'number' ? 'any' : undefined}
                value={value}
                onChange={e =>
                    onChange(e.target.value)
                }
                required={required}
                placeholder={
                    placeholder ||
                    `Enter ${label.toLowerCase()}`
                }
            />
        </label>
    );
}
