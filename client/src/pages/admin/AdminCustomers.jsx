import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { getCustomers, exportCustomersCSV } from '../../services/adminService.js';

export default function AdminCustomers() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    getCustomers().then(({ data }) => setUsers(data.users || data)).catch(() => setUsers([]));
  }, []);

  const handleExport = async () => {
    try {
      const { data } = await exportCustomersCSV();
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `customers-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Customers exported successfully');
    } catch (err) {
      toast.error('Export failed');
    }
  };

  return (
    <>
      <Helmet>
        <title>Admin — Customers</title>
      </Helmet>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={{ margin: 0 }}>Customers</h1>
        <button type="button" className="btn btn-primary" onClick={handleExport} style={{ padding: '0.5rem 1rem' }}>
          📥 Export CSV
        </button>
      </div>
      <div className="card-surface" style={{ padding: '1rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--color-muted)' }}>
              <th>Name</th>
              <th>Email</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} style={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}>
                <td style={{ padding: '0.5rem 0' }}>{u.name}</td>
                <td>{u.email}</td>
                <td>{new Date(u.createdAt).toDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
