import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { updateSearchSettings } from '../../services/adminService.js';
import { getSearchSettings } from '../../services/searchService.js';

const INPUT = { width: '100%', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-light)' };

const TABS = [
  { id: 'popular', label: 'Popular Searches' },
  { id: 'trending', label: 'Trending Searches' },
  { id: 'synonyms', label: 'Synonyms' },
  { id: 'redirects', label: 'Redirects' },
];

const DEFAULTS = { popularSearches: [], trendingSearches: [], synonyms: [], redirects: [] };

function moveItem(arr, index, dir) {
  const next = [...arr];
  const target = index + dir;
  if (target < 0 || target >= next.length) return arr;
  [next[index], next[target]] = [next[target], next[index]];
  return next.map((item, i) => ({ ...item, order: i }));
}

function TermList({ items, setItems, label }) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const term = draft.trim();
    if (!term) return;
    setItems([...(items || []), { term, order: items?.length || 0 }]);
    setDraft('');
  };

  const edit = (index, value) => {
    const next = [...items];
    next[index] = { ...next[index], term: value };
    setItems(next);
  };

  const remove = (index) => setItems(items.filter((_, i) => i !== index));
  const reorder = (index, dir) => setItems(moveItem(items, index, dir));

  return (
    <div>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <input
          style={INPUT}
          placeholder={`Add a ${label.toLowerCase()} term...`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
        />
        <button type="button" className="btn btn-primary" onClick={add}>Add</button>
      </div>
      <div style={{ display: 'grid', gap: '0.5rem' }}>
        {(items || []).length === 0 && (
          <p className="text-muted" style={{ fontSize: '0.85rem' }}>No {label.toLowerCase()} terms yet.</p>
        )}
        {(items || []).map((item, index) => (
          <div key={index} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <button type="button" onClick={() => reorder(index, -1)} disabled={index === 0} style={{ border: 'none', background: 'none', cursor: 'pointer', lineHeight: 1 }}>▲</button>
              <button type="button" onClick={() => reorder(index, 1)} disabled={index === items.length - 1} style={{ border: 'none', background: 'none', cursor: 'pointer', lineHeight: 1 }}>▼</button>
            </div>
            <input style={{ ...INPUT, flex: 1 }} value={item.term} onChange={(e) => edit(index, e.target.value)} />
            <button type="button" onClick={() => remove(index)} style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function SynonymList({ items, setItems }) {
  const add = () => setItems([...(items || []), { term: '', synonyms: [] }]);
  const remove = (index) => setItems(items.filter((_, i) => i !== index));
  const editTerm = (index, value) => {
    const next = [...items];
    next[index] = { ...next[index], term: value };
    setItems(next);
  };
  const editSynonyms = (index, value) => {
    const next = [...items];
    next[index] = { ...next[index], synonyms: value.split(',').map((s) => s.trim()).filter(Boolean) };
    setItems(next);
  };

  return (
    <div>
      <button type="button" className="btn btn-primary" onClick={add} style={{ marginBottom: '1rem' }}>Add Synonym Group</button>
      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {(items || []).length === 0 && (
          <p className="text-muted" style={{ fontSize: '0.85rem' }}>No synonym groups yet.</p>
        )}
        {(items || []).map((item, index) => (
          <div key={index} className="card-surface" style={{ padding: '1rem', display: 'grid', gap: '0.5rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <input style={{ ...INPUT, flex: 1 }} placeholder="Main term (e.g. ashwagandha)" value={item.term} onChange={(e) => editTerm(index, e.target.value)} />
              <button type="button" onClick={() => remove(index)} style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}>Delete</button>
            </div>
            <input
              style={INPUT}
              placeholder="Synonyms, comma-separated (e.g. winter cherry, indian ginseng)"
              value={(item.synonyms || []).join(', ')}
              onChange={(e) => editSynonyms(index, e.target.value)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function RedirectList({ items, setItems }) {
  const add = () => setItems([...(items || []), { query: '', redirectUrl: '' }]);
  const remove = (index) => setItems(items.filter((_, i) => i !== index));
  const editField = (index, field, value) => {
    const next = [...items];
    next[index] = { ...next[index], [field]: value };
    setItems(next);
  };

  return (
    <div>
      <button type="button" className="btn btn-primary" onClick={add} style={{ marginBottom: '1rem' }}>Add Redirect</button>
      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {(items || []).length === 0 && (
          <p className="text-muted" style={{ fontSize: '0.85rem' }}>No redirect rules yet.</p>
        )}
        {(items || []).map((item, index) => (
          <div key={index} className="card-surface" style={{ padding: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <input style={{ ...INPUT, flex: 1 }} placeholder="Search query (e.g. sale)" value={item.query} onChange={(e) => editField(index, 'query', e.target.value)} />
            <span style={{ color: 'var(--color-text-muted)' }}>→</span>
            <input style={{ ...INPUT, flex: 1 }} placeholder="Redirect URL (e.g. /shop?category=best-sellers)" value={item.redirectUrl} onChange={(e) => editField(index, 'redirectUrl', e.target.value)} />
            <button type="button" onClick={() => remove(index)} style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminSearchManagement() {
  const [activeTab, setActiveTab] = useState('popular');
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState(DEFAULTS);

  useEffect(() => {
    getSearchSettings()
      .then(({ data }) => setSettings({ ...DEFAULTS, ...data }))
      .catch(() => setSettings(DEFAULTS))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    try {
      await updateSearchSettings(settings);
      toast.success('Search settings updated');
    } catch {
      toast.error('Failed to update search settings');
    }
  };

  if (loading) return <p>Loading…</p>;

  return (
    <>
      <Helmet><title>Admin — Search Management</title></Helmet>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ margin: 0 }}>Search Management</h1>
        <button className="btn btn-primary" onClick={save}>Save Changes</button>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap', borderBottom: '1px solid var(--border-light)' }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '0.6rem 1rem',
              border: 'none',
              background: 'none',
              borderBottom: activeTab === tab.id ? '2px solid var(--color-primary)' : '2px solid transparent',
              fontWeight: activeTab === tab.id ? 700 : 500,
              color: activeTab === tab.id ? 'var(--color-primary)' : 'var(--color-text)',
              cursor: 'pointer',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="card-surface" style={{ padding: '1.5rem' }}>
        {activeTab === 'popular' && (
          <TermList
            label="Popular"
            items={settings.popularSearches}
            setItems={(v) => setSettings((s) => ({ ...s, popularSearches: v }))}
          />
        )}
        {activeTab === 'trending' && (
          <TermList
            label="Trending"
            items={settings.trendingSearches}
            setItems={(v) => setSettings((s) => ({ ...s, trendingSearches: v }))}
          />
        )}
        {activeTab === 'synonyms' && (
          <SynonymList
            items={settings.synonyms}
            setItems={(v) => setSettings((s) => ({ ...s, synonyms: v }))}
          />
        )}
        {activeTab === 'redirects' && (
          <RedirectList
            items={settings.redirects}
            setItems={(v) => setSettings((s) => ({ ...s, redirects: v }))}
          />
        )}
      </div>
    </>
  );
}
