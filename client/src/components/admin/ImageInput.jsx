import { useRef, useState } from 'react';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

export default function ImageInput({
  value = '',
  onChange,
  onUpload,
  label,
  placeholder = 'https://…',
  previewHeight = 160,
}) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  const compressImage = (file) =>
    new Promise((resolve) => {
      const MAX_PX = 1920;
      const QUALITY = 0.85;
      if (file.size <= 1024 * 1024) { resolve(file); return; }
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const scale = Math.min(1, MAX_PX / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width  = Math.round(img.width  * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => resolve(new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' })),
          'image/jpeg',
          QUALITY
        );
      };
      img.onerror = () => { URL.revokeObjectURL(objectUrl); resolve(file); };
      img.src = objectUrl;
    });

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const compressed = await compressImage(file);
    const fd = new FormData();
    fd.append('image', compressed);

    setUploading(true);
    const tid = toast.loading('Uploading image…');
    try {
      const { data } = await api.post('/api/admin/media/upload', fd);
      onChange(data.url);
      if (onUpload) onUpload(data);
      toast.success('Image uploaded', { id: tid });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed', { id: tid });
    } finally {
      setUploading(false);
      fileRef.current.value = '';
    }
  };

  return (
    <div>
      {label && (
        <label style={{ display: 'block', fontSize: '12px', marginBottom: '0.4rem', fontWeight: 600 }}>
          {label}
        </label>
      )}

      {value && (
        <img
          src={value}
          alt="Preview"
          style={{
            width: '100%',
            maxHeight: previewHeight,
            objectFit: 'cover',
            borderRadius: 8,
            marginBottom: '0.5rem',
            border: '1px solid var(--border-light)',
            display: 'block',
          }}
          onError={(e) => { e.target.style.display = 'none'; }}
        />
      )}

      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'stretch' }}>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={{
            flex: 1,
            padding: '0.5rem 0.75rem',
            borderRadius: 6,
            border: '1px solid var(--border)',
            fontSize: '13px',
            minWidth: 0,
          }}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current.click()}
          style={{
            padding: '0.5rem 0.9rem',
            background: 'var(--color-primary)',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            fontSize: '12px',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            cursor: uploading ? 'not-allowed' : 'pointer',
            opacity: uploading ? 0.65 : 1,
          }}
        >
          {uploading ? 'Uploading…' : '↑ Upload'}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          style={{ display: 'none' }}
        />
      </div>
    </div>
  );
}
