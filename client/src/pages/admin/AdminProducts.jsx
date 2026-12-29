import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { getProducts } from '../../services/productService.js';
import { adminDeleteProduct, exportProductsCSV, adminBulkActionProducts } from '../../services/adminService.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import Modal from '../../components/ui/Modal.jsx';
import ProductForm from '../../components/admin/ProductForm.jsx';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [modal, setModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProducts = products.filter((p) => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;
    return (
      p.name?.toLowerCase().includes(term) ||
      p.sku?.toLowerCase().includes(term) ||
      (p.categories || []).some((c) => c.toLowerCase().includes(term))
    );
  });

  const load = () =>
    getProducts({ limit: 100, status: 'all' }).then(({ data }) => setProducts(data.products || []));

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    if (!confirm('Delete product?')) return;
    try {
      await adminDeleteProduct(id);
      toast.success('Deleted');
      load();
    } catch {
      toast.error('Failed');
    }
  };

  const handleBulkAction = async (action) => {
    if (!selectedIds.length) return;
    if (action === 'delete' && !confirm(`Delete ${selectedIds.length} products?`)) return;
    
    try {
      await adminBulkActionProducts(selectedIds, action);
      toast.success('Bulk action successful');
      setSelectedIds([]);
      load();
    } catch {
      toast.error('Bulk action failed');
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredProducts.length) setSelectedIds([]);
    else setSelectedIds(filteredProducts.map(p => p._id));
  };

  const handleOpenModal = (product = null) => {
    setEditingProduct(product);
    setModal(true);
  };

  const handleCloseModal = () => {
    setModal(false);
    setEditingProduct(null);
  };

  const handleSuccess = () => {
    load();
    handleCloseModal();
  };

  const handleExport = async () => {
    try {
      const { data } = await exportProductsCSV();
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `products-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Products exported successfully');
    } catch (err) {
      toast.error('Export failed');
    }
  };

  return (
    <>
      <Helmet>
        <title>Admin — Products</title>
      </Helmet>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <h1 style={{ margin: 0 }}>Botanical Collection</h1>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button onClick={handleExport} className="btn btn-outline" style={{ fontSize: '13px' }}>
            📥 Export CSV
          </button>
          <button onClick={() => handleOpenModal()} className="btn btn-primary" style={{ fontSize: '13px' }}>
            + Add Product
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search products by name, SKU, or category…"
          style={{
            width: '100%',
            maxWidth: 420,
            padding: '0.6rem 0.9rem',
            fontSize: '13px',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--border)',
          }}
        />
      </div>

      <div style={{ marginBottom: '1.5rem', minHeight: '40px' }}>
        {selectedIds.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--color-beige-light)', padding: '0.65rem 1rem', borderRadius: 'var(--radius)' }}>
            <span style={{ fontSize: '13px', fontWeight: 700 }}>{selectedIds.length} SELECTED</span>
            <select 
              onChange={(e) => handleBulkAction(e.target.value)}
              style={{ padding: '0.4rem', fontSize: '12px', borderRadius: '4px' }}
              value=""
            >
              <option value="" disabled>Bulk Actions</option>
              <option value="activate">Mark as Active</option>
              <option value="deactivate">Mark as Inactive (Draft)</option>
              <option value="feature">Mark as Featured</option>
              <option value="unfeature">Remove Featured</option>
              <option value="delete">Bulk Delete</option>
            </select>
          </div>
        )}
      </div>

      <div className="card-surface" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', minWidth: 560 }}>
          <thead>
            <tr style={{ textAlign: 'left', background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>
                <input type="checkbox" checked={selectedIds.length === filteredProducts.length && filteredProducts.length > 0} onChange={toggleSelectAll} />
              </th>
              <th>IMAGE</th>
              <th>NAME</th>
              <th>CATEGORY</th>
              <th>PRICE</th>
              <th>STOCK</th>
              <th>STATUS</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((p) => (
              <tr key={p._id} style={{ borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                <td style={{ padding: '1rem' }}>
                  <input type="checkbox" checked={selectedIds.includes(p._id)} onChange={() => toggleSelect(p._id)} />
                </td>
                <td style={{ padding: '0.5rem 0' }}>
                  <img src={p.images?.[0]?.url} alt="" style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }} />
                </td>
                <td style={{ fontWeight: 600 }}>
                  {p.name}
                  {p.isFeatured && <span style={{ marginLeft: '8px', fontSize: '10px', background: 'var(--color-accent)', color: '#fff', padding: '2px 6px', borderRadius: '4px' }}>FEATURED</span>}
                </td>
                <td>{(p.categories || []).join(', ')}</td>
                <td style={{ fontWeight: 700 }}>{formatCurrency(p.price)}</td>
                <td>{p.stock}</td>
                <td>
                  <span style={{ 
                    fontSize: '11px', 
                    fontWeight: 700, 
                    padding: '2px 8px', 
                    borderRadius: 'var(--radius-pill)',
                    background: p.status === 'active' ? '#f0fdf4' : '#f1f5f9',
                    color: p.status === 'active' ? '#166534' : '#64748b',
                    textTransform: 'uppercase'
                  }}>
                    {p.status}
                  </span>
                </td>
                <td style={{ paddingRight: '1rem', textAlign: 'right' }}>
                  <button onClick={() => handleOpenModal(p)} style={{ background: 'none', color: 'var(--color-primary)', fontWeight: 600, marginRight: '1rem' }}>Edit</button>
                  <button onClick={() => remove(p._id)} style={{ background: 'none', color: 'red' }}>🗑</button>
                </td>
              </tr>
            ))}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan={8} style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-muted, #64748b)' }}>
                  No products match "{searchTerm}"
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={modal} onClose={handleCloseModal} title={editingProduct ? 'Edit Product' : 'Add New Product'} wide>
        <ProductForm product={editingProduct} onSuccess={handleSuccess} onCancel={handleCloseModal} />
      </Modal>
    </>
  );
}
