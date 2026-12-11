import { useEffect, useState } from 'react';
import api from '../services/api';

const number = value => Number(value || 0).toLocaleString();

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/products'), api.get('/inventory')])
      .then(([p, i]) => { setProducts(Array.isArray(p.data) ? p.data : []); setInventory(Array.isArray(i.data) ? i.data : []); })
      .catch(err => setError(err.response?.data?.message || 'Could not load dashboard data.'))
      .finally(() => setLoading(false));
  }, []);

  const totalUnits = inventory.reduce((sum, row) => sum + Number(row.quantity || 0), 0);
  const lowStock = inventory.filter(row => Number(row.quantity) <= Number(row.minimum_stock ?? 5)).length;

  return <div>
    <div className="page-heading"><div><span className="eyebrow">OVERVIEW</span><h1>Dashboard</h1><p>Here’s what’s happening across your inventory.</p></div><div className="date-chip">◷ &nbsp;Live data</div></div>
    {error && <div className="alert alert-error">{error} Make sure the backend and database are running.</div>}
    <div className="stats-grid">
      <Stat label="Total products" value={number(products.length)} icon="□" note="Registered products" />
      <Stat label="Stock on hand" value={number(totalUnits)} icon="▤" note="Units across warehouses" />
      <Stat label="Inventory records" value={number(inventory.length)} icon="▦" note="Product / warehouse pairs" />
      <Stat label="Low stock items" value={number(lowStock)} icon="!" note="At or below minimum level" accent />
    </div>
    <div className="content-grid">
      <section className="panel"><div className="panel-heading"><div><h2>Inventory snapshot</h2><p>Latest stock levels by product and warehouse</p></div><a href="/inventory" className="text-link">View inventory →</a></div>
        {loading ? <div className="empty-state">Loading inventory…</div> : inventory.length ? <div className="table-wrap"><table><thead><tr><th>Product</th><th>Warehouse</th><th>Quantity</th><th>Status</th></tr></thead><tbody>{inventory.slice(0,6).map((row,i)=><tr key={row.inventory_id || `${row.product_id}-${row.warehouse_id}-${i}`}><td><strong>{row.product_name || `Product #${row.product_id}`}</strong><small>{row.product_code || '—'}</small></td><td>{row.warehouse_name || `Warehouse #${row.warehouse_id}`}</td><td className="numeric">{number(row.quantity)}</td><td><span className={`status ${Number(row.quantity)<=Number(row.minimum_stock??5)?'status-low':'status-good'}`}>{Number(row.quantity)<=Number(row.minimum_stock??5)?'Low stock':'In stock'}</span></td></tr>)}</tbody></table></div> : <div className="empty-state">No inventory records yet.</div>}
      </section>
      <section className="panel quick-panel"><div className="panel-heading"><div><h2>Quick actions</h2><p>Common inventory tasks</p></div></div><a className="quick-action" href="/products"><span className="quick-icon">＋</span><span><strong>Add a product</strong><small>Create a product record</small></span><b>→</b></a><a className="quick-action" href="/movements"><span className="quick-icon">⇄</span><span><strong>Record stock movement</strong><small>Stock in or stock out</small></span><b>→</b></a><a className="quick-action" href="/inventory"><span className="quick-icon">▤</span><span><strong>Check inventory</strong><small>Review stock by warehouse</small></span><b>→</b></a></section>
    </div>
    <div className="data-note">Dashboard values are calculated from the current database records.</div>
  </div>;
}
function Stat({label,value,icon,note,accent}) { return <section className={`stat-card ${accent?'stat-warn':''}`}><div className="stat-top"><span>{label}</span><i>{icon}</i></div><strong>{value}</strong><small>{note}</small></section>; }
