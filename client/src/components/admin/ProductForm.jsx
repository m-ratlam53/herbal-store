import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../../services/api.js';
import { adminCreateProduct, adminUpdateProduct, adminDeleteProduct, adminUploadImages } from '../../services/adminService.js';

const PRESET_SIZES = ['20g', '50g', '100g', '250g', '500g', '1000g'];

const fieldStyle = {
  width: '100%',
  padding: '0.75rem',
  borderRadius: 8,
  border: '1px solid rgba(0,0,0,0.1)',
  fontSize: '0.95rem',
  fontFamily: 'inherit',
};

const labelStyle = {
  fontSize: '0.7rem',
  letterSpacing: '0.08em',
  marginBottom: '0.35rem',
  color: 'var(--color-muted)',
  textTransform: 'uppercase',
};

const readOnlyFieldStyle = {
  background: 'var(--color-beige)',
  color: 'var(--color-muted)',
  cursor: 'not-allowed',
};

const pillStyle = {
  background: 'var(--color-beige)',
  padding: '0.35rem 0.75rem',
  borderRadius: 16,
  fontSize: '0.85rem',
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
};

function FormSection({ title, children }) {
  return (
    <section style={{ border: '1px solid var(--color-beige)', borderRadius: 12, padding: '1.5rem' }}>
      <h4 style={{ margin: '0 0 1.25rem', fontSize: '1rem', fontFamily: 'var(--font-display)', color: 'var(--color-primary)' }}>
        {title}
      </h4>
      <div style={{ display: 'grid', gap: '1.25rem' }}>{children}</div>
    </section>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        style={{
          width: 42, height: 24, borderRadius: 999, border: 'none', padding: 0, position: 'relative',
          background: checked ? 'var(--color-primary)' : '#d8d3c7', cursor: 'pointer', flexShrink: 0,
          transition: 'background 0.2s',
        }}
      >
        <span
          style={{
            position: 'absolute', top: 3, left: checked ? 21 : 3, width: 18, height: 18, borderRadius: '50%',
            background: '#fff', transition: 'left 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.3)',
          }}
        />
      </button>
      <span style={{ fontSize: '0.9rem' }}>{label}</span>
    </div>
  );
}

export default function ProductForm({ product, onSuccess, onCancel }) {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await api.get('/api/categories');
        setCategories(data);
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };
    fetchCategories();
  }, []);

  const { register, handleSubmit, reset, watch, setValue, control, formState: { errors } } = useForm({
    defaultValues: product || {
      status: 'active',
      categories: [],
      isFeatured: false,
      isBestseller: false,
      displayPriority: 0,
      stock: 0,
      variants: [],
      ingredients: [],
      benefits: [],
      tags: [],
    },
  });

  const { fields: variantFields, append: appendVariant, remove: removeVariant } = useFieldArray({
    control,
    name: 'variants',
  });
  const variantsWatch = watch('variants') || [];
  const hasVariants = variantsWatch.length > 0;

  useEffect(() => {
    const priced = variantsWatch.filter((v) => Number(v?.price) > 0);
    if (priced.length === 0) return;
    const cheapest = priced.reduce((min, v) => (Number(v.price) < Number(min.price) ? v : min));
    const totalStock = variantsWatch.reduce((sum, v) => sum + (Number(v?.stock) || 0), 0);
    setValue('price', Number(cheapest.price));
    setValue('mrp', Number(cheapest.price));
    setValue('discount', 0);
    setValue('stock', totalStock);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(variantsWatch)]);

  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState(product?.images || []);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [pendingFiles, setPendingFiles] = useState([]);
  const [ingredientInput, setIngredientInput] = useState('');
  const [benefitInput, setBenefitInput] = useState('');
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    if (product) reset(product);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?._id]);

  useEffect(() => {
    if (product?.categories?.length && categories.length > 0) {
      setValue('categories', product.categories);
    }
  }, [categories, product?.categories, setValue]);

  const onSubmit = async (rawData) => {
    const data = { ...rawData };
    if (data.name && data.name.length > 15 && data.name === data.name.toUpperCase() && data.name !== data.name.toLowerCase()) {
      data.name = data.name.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
    }
    if (images.length === 0 && pendingFiles.length === 0 && !window.isE2E) {
      toast.error('Please upload at least one image');
      return;
    }
    if ((data.categories || []).length === 0) {
      toast.error('Select at least one category');
      return;
    }
    try {
      setLoading(true);
      if (product?._id) {
        await adminUpdateProduct(product._id, { ...data, images });
        toast.success('Product updated!');
        onSuccess?.();
      } else {
        const { data: created } = await adminCreateProduct({ ...data, images });
        if (pendingFiles.length > 0) {
          const formData = new FormData();
          pendingFiles.forEach(({ file }) => formData.append('images', file));
          try {
            await adminUploadImages(created._id, formData);
          } catch (uploadErr) {
            await adminDeleteProduct(created._id).catch(() => {});
            throw uploadErr;
          }
          pendingFiles.forEach(({ previewUrl }) => URL.revokeObjectURL(previewUrl));
        }
        toast.success('Product created!');
        onSuccess?.();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error saving product');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    for (const file of files) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name} exceeds 10MB limit`);
        return;
      }
    }

    if (product?._id) {
      try {
        setUploadingImages(true);
        const formData = new FormData();
        files.forEach((file) => formData.append('images', file));
        const response = await adminUploadImages(product._id, formData);
        setImages(response.data.images || []);
        toast.success('Images uploaded!');
      } catch {
        toast.error('Failed to upload images');
      } finally {
        setUploadingImages(false);
      }
    } else {
      const newPending = files.map((file) => ({
        file,
        previewUrl: URL.createObjectURL(file),
      }));
      setPendingFiles((prev) => [...prev, ...newPending]);
    }
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const removePendingFile = (index) => {
    setPendingFiles((prev) => {
      URL.revokeObjectURL(prev[index].previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  const addIngredient = () => {
    if (!ingredientInput.trim()) return;
    const current = watch('ingredients') || [];
    reset({ ...watch(), ingredients: [...current, ingredientInput] });
    setIngredientInput('');
  };

  const removeIngredient = (index) => {
    const current = watch('ingredients') || [];
    reset({ ...watch(), ingredients: current.filter((_, i) => i !== index) });
  };

  const addBenefit = () => {
    if (!benefitInput.trim()) return;
    const current = watch('benefits') || [];
    reset({ ...watch(), benefits: [...current, benefitInput] });
    setBenefitInput('');
  };

  const removeBenefit = (index) => {
    const current = watch('benefits') || [];
    reset({ ...watch(), benefits: current.filter((_, i) => i !== index) });
  };

  const addTag = () => {
    if (!tagInput.trim()) return;
    const current = watch('tags') || [];
    reset({ ...watch(), tags: [...current, tagInput] });
    setTagInput('');
  };

  const removeTag = (index) => {
    const current = watch('tags') || [];
    reset({ ...watch(), tags: current.filter((_, i) => i !== index) });
  };

  const addCategory = (slug) => {
    if (!slug) return;
    const current = watch('categories') || [];
    if (current.includes(slug)) return;
    reset({ ...watch(), categories: [...current, slug] });
  };

  const removeCategory = (slug) => {
    const current = watch('categories') || [];
    reset({ ...watch(), categories: current.filter((c) => c !== slug) });
  };

  const adjustStock = (delta) => {
    const next = Math.max(0, (Number(watch('stock')) || 0) + delta);
    setValue('stock', next);
  };

  const stepperBtnStyle = {
    width: 40,
    border: 'none',
    background: 'var(--color-beige)',
    color: 'var(--color-primary)',
    fontSize: '1.1rem',
    fontWeight: 700,
    cursor: 'pointer',
    flexShrink: 0,
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'grid', gap: '1.5rem', maxHeight: '70vh', overflowY: 'auto', paddingRight: '1rem' }}>

      <FormSection title="General Information">
        <label style={{ display: 'grid', gap: '0.35rem' }}>
          <div style={labelStyle}>Product Name *</div>
          <input {...register('name', { required: 'Required' })} placeholder="e.g., Green Tea Premium" style={fieldStyle} />
          {errors.name && <span style={{ color: '#a94442', fontSize: '0.85rem' }}>{errors.name.message}</span>}
        </label>

        <label style={{ display: 'grid', gap: '0.35rem' }}>
          <div style={labelStyle}>Short Description</div>
          <input {...register('shortDescription')} placeholder="Brief one-liner" style={fieldStyle} />
        </label>

        <label style={{ display: 'grid', gap: '0.35rem' }}>
          <div style={labelStyle}>Full Description *</div>
          <textarea
            {...register('description', { required: 'Required' })}
            placeholder="Write a detailed description"
            style={{ ...fieldStyle, minHeight: 100, resize: 'vertical' }}
          />
          {errors.description && <span style={{ color: '#a94442', fontSize: '0.85rem' }}>{errors.description.message}</span>}
        </label>

        <label style={{ display: 'grid', gap: '0.35rem' }}>
          <div style={labelStyle}>How to Use</div>
          <textarea {...register('howToUse')} placeholder="Usage instructions" style={{ ...fieldStyle, minHeight: 80, resize: 'vertical' }} />
        </label>
      </FormSection>

      <FormSection title="Pricing & Inventory">
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <label style={{ display: 'grid', gap: '0.35rem' }}>
                <div style={labelStyle}>MRP (Original) *{hasVariants && ' (auto)'}</div>
                <input
                  type="number"
                  readOnly={hasVariants}
                  {...register('mrp', { required: 'Required', min: 0 })}
                  style={{ ...fieldStyle, ...(hasVariants ? readOnlyFieldStyle : {}) }}
                />
                {errors.mrp && <span style={{ color: '#a94442', fontSize: '0.85rem' }}>{errors.mrp.message}</span>}
              </label>
              <label style={{ display: 'grid', gap: '0.35rem' }}>
                <div style={labelStyle}>Sale Price *{hasVariants && ' (auto)'}</div>
                <input
                  type="number"
                  readOnly={hasVariants}
                  {...register('price', { required: 'Required', min: 0 })}
                  style={{ ...fieldStyle, ...(hasVariants ? readOnlyFieldStyle : {}) }}
                />
                {errors.price && <span style={{ color: '#a94442', fontSize: '0.85rem' }}>{errors.price.message}</span>}
              </label>
            </div>

            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <div style={labelStyle}>Discount %{hasVariants && ' (n/a)'}</div>
              <input
                type="number"
                readOnly={hasVariants}
                {...register('discount', { min: 0, max: 100 })}
                style={{ ...fieldStyle, ...(hasVariants ? readOnlyFieldStyle : {}) }}
              />
            </label>
          </div>

          <div style={{ border: '1px solid var(--color-beige)', borderRadius: 10, padding: '1rem', display: 'grid', gap: '1.25rem' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-primary)' }}>Inventory</div>

            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <div style={labelStyle}>Stock Quantity *{hasVariants && ' (auto)'}</div>
              <div style={{ display: 'flex', alignItems: 'stretch', border: '1px solid rgba(0,0,0,0.1)', borderRadius: 8, overflow: 'hidden' }}>
                <button type="button" disabled={hasVariants} onClick={() => adjustStock(-1)} style={stepperBtnStyle} aria-label="Decrease stock">−</button>
                <input
                  type="number"
                  readOnly={hasVariants}
                  {...register('stock', { required: 'Required', min: 0 })}
                  style={{ ...fieldStyle, border: 'none', borderRadius: 0, textAlign: 'center', ...(hasVariants ? readOnlyFieldStyle : {}) }}
                />
                <button type="button" disabled={hasVariants} onClick={() => adjustStock(1)} style={stepperBtnStyle} aria-label="Increase stock">+</button>
              </div>
              {errors.stock && <span style={{ color: '#a94442', fontSize: '0.85rem' }}>{errors.stock.message}</span>}
            </label>

            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <div style={labelStyle}>Display Priority (Higher = first)</div>
              <input type="number" {...register('displayPriority')} style={fieldStyle} />
            </label>
          </div>
        </div>

        <div>
          <div style={labelStyle}>Size / Weight Variants</div>
          <p style={{ fontSize: '0.8rem', color: 'var(--color-muted)', margin: '0 0 0.75rem' }}>
            Leave empty to sell at a single price/stock.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
            {PRESET_SIZES.filter((size) => !variantsWatch.some((v) => v?.weight === size)).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => appendVariant({ weight: size, price: '', stock: 0 })}
                className="btn btn-outline"
                style={{ padding: '0.4rem 0.9rem', fontSize: '0.8rem' }}
              >
                + {size}
              </button>
            ))}
          </div>

          {variantFields.length > 0 && (
            <div style={{ display: 'grid', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '0.5rem' }}>
                <div style={labelStyle}>Size</div>
                <div style={labelStyle}>Price (₹)</div>
                <div style={labelStyle}>Stock</div>
                <div />
              </div>
              {variantFields.map((field, index) => (
                <div key={field.id} data-testid={`variant-row-${index}`} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '0.5rem', alignItems: 'start' }}>
                  <input
                    data-testid={`variant-weight-${index}`}
                    {...register(`variants.${index}.weight`, { required: 'Required' })}
                    placeholder="e.g. 250g"
                    style={fieldStyle}
                  />
                  <input
                    type="number"
                    step="0.01"
                    data-testid={`variant-price-${index}`}
                    {...register(`variants.${index}.price`, { required: 'Required', valueAsNumber: true, min: 0 })}
                    placeholder="Price"
                    style={fieldStyle}
                  />
                  <input
                    type="number"
                    data-testid={`variant-stock-${index}`}
                    {...register(`variants.${index}.stock`, { required: 'Required', valueAsNumber: true, min: 0 })}
                    placeholder="Stock"
                    style={fieldStyle}
                  />
                  <button
                    type="button"
                    onClick={() => removeVariant(index)}
                    aria-label={`Remove ${variantsWatch[index]?.weight || 'variant'}`}
                    style={{ background: 'none', border: 'none', color: '#a94442', cursor: 'pointer', fontSize: '1.2rem', padding: '0 0.5rem' }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => appendVariant({ weight: '', price: '', stock: 0 })}
            className="btn btn-outline"
            style={{ padding: '0.6rem 1.25rem', fontSize: '0.85rem' }}
          >
            + Add Custom Variant
          </button>
        </div>
      </FormSection>

      <FormSection title="Product Details & Classification">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div>
            <div style={labelStyle}>Categories *</div>
            <select
              value=""
              onChange={(e) => addCategory(e.target.value)}
              style={fieldStyle}
            >
              <option value="" disabled>+ Add a category…</option>
              {categories
                .filter((cat) => !(watch('categories') || []).includes(cat.slug))
                .map((cat) => (
                  <option key={cat._id} value={cat.slug}>{cat.name}</option>
                ))}
            </select>
            {(watch('categories') || []).length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.6rem' }}>
                {(watch('categories') || []).map((slug) => (
                  <span key={slug} style={pillStyle}>
                    {categories.find((cat) => cat.slug === slug)?.name || slug}
                    <button type="button" onClick={() => removeCategory(slug)} style={{ background: 'none', border: 'none', color: '#a94442', cursor: 'pointer' }}>
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gap: '1.25rem' }}>
            <label style={{ display: 'grid', gap: '0.35rem' }}>
              <div style={labelStyle}>Status</div>
              <select {...register('status')} style={fieldStyle}>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
              </select>
            </label>

            <div>
              <div style={labelStyle}>Product Badges</div>
              <div style={{ display: 'grid', gap: '0.75rem', marginTop: '0.5rem' }}>
                <Toggle checked={!!watch('isFeatured')} onChange={(v) => setValue('isFeatured', v)} label="Featured Product" />
                <Toggle checked={!!watch('isBestseller')} onChange={(v) => setValue('isBestseller', v)} label="Bestseller" />
              </div>
            </div>
          </div>
        </div>
      </FormSection>

      <FormSection title="Ingredients, Benefits & Tags">
        <div>
          <div style={labelStyle}>Ingredients</div>
          <div style={{ display: 'flex', gap: '0.5rem', margin: '0.35rem 0 0.5rem' }}>
            <input
              type="text"
              value={ingredientInput}
              onChange={(e) => setIngredientInput(e.target.value)}
              placeholder="Add ingredient"
              style={fieldStyle}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addIngredient())}
            />
            <button type="button" onClick={addIngredient} className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
              Add
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {(watch('ingredients') || []).map((ing, i) => (
              <span key={i} style={pillStyle}>
                {ing}
                <button type="button" onClick={() => removeIngredient(i)} style={{ background: 'none', border: 'none', color: '#a94442', cursor: 'pointer' }}>
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <div>
          <div style={labelStyle}>Benefits</div>
          <div style={{ display: 'flex', gap: '0.5rem', margin: '0.35rem 0 0.5rem' }}>
            <input
              type="text"
              value={benefitInput}
              onChange={(e) => setBenefitInput(e.target.value)}
              placeholder="Add benefit"
              style={fieldStyle}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addBenefit())}
            />
            <button type="button" onClick={addBenefit} className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
              Add
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {(watch('benefits') || []).map((ben, i) => (
              <span key={i} style={pillStyle}>
                {ben}
                <button type="button" onClick={() => removeBenefit(i)} style={{ background: 'none', border: 'none', color: '#a94442', cursor: 'pointer' }}>
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <div>
          <div style={labelStyle}>Tags</div>
          <div style={{ display: 'flex', gap: '0.5rem', margin: '0.35rem 0 0.5rem' }}>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="Add tag"
              style={fieldStyle}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
            />
            <button type="button" onClick={addTag} className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
              Add
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {(watch('tags') || []).map((tag, i) => (
              <span key={i} style={pillStyle}>
                {tag}
                <button type="button" onClick={() => removeTag(i)} style={{ background: 'none', border: 'none', color: '#a94442', cursor: 'pointer' }}>
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      </FormSection>

      <FormSection title="Product Images">
        <div>
          <div style={labelStyle}>Product Images *</div>
          <div style={{ border: '2px dashed rgba(0,0,0,0.1)', borderRadius: 8, padding: '1.5rem', textAlign: 'center', background: 'var(--color-beige)', margin: '0.5rem 0 1rem' }}>
            <input type="file" multiple accept="image/*" onChange={handleImageUpload} disabled={uploadingImages} style={{ display: 'none' }} id="image-upload" />
            <label htmlFor="image-upload" style={{ cursor: uploadingImages ? 'not-allowed' : 'pointer', display: 'block' }}>
              <div style={{ fontSize: '2rem' }}>📸</div>
              <div style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
                {uploadingImages ? 'Uploading...' : 'Click to upload or drag images'}
              </div>
              {!product?._id && (
                <div style={{ fontSize: '0.8rem', color: 'var(--color-muted)', marginTop: '0.35rem' }}>
                  Images will be uploaded when you save the product
                </div>
              )}
            </label>
          </div>

          {images.length > 0 && (
            <div style={{ marginBottom: '0.75rem' }}>
              <div style={{ ...labelStyle, marginBottom: '0.5rem' }}>Current Images ({images.length})</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '0.75rem' }}>
                {images.map((img, i) => (
                  <div key={i} style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', background: '#f0f0f0' }}>
                    <img src={img.url} alt="Product" style={{ width: '100%', height: 80, objectFit: 'cover' }} />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      style={{ position: 'absolute', top: 0, right: 0, background: 'rgba(0,0,0,0.7)', color: 'white', border: 'none', borderRadius: '0 0 0 8px', width: 24, height: 24, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {pendingFiles.length > 0 && (
            <div>
              <div style={{ ...labelStyle, marginBottom: '0.5rem' }}>Selected ({pendingFiles.length}) — will upload on save</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '0.75rem' }}>
                {pendingFiles.map(({ previewUrl }, i) => (
                  <div key={i} style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', background: '#f0f0f0' }}>
                    <img src={previewUrl} alt="Preview" style={{ width: '100%', height: 80, objectFit: 'cover' }} />
                    <button
                      type="button"
                      onClick={() => removePendingFile(i)}
                      style={{ position: 'absolute', top: 0, right: 0, background: 'rgba(0,0,0,0.7)', color: 'white', border: 'none', borderRadius: '0 0 0 8px', width: 24, height: 24, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </FormSection>

      <FormSection title="SEO Settings">
        <label style={{ display: 'grid', gap: '0.35rem' }}>
          <div style={labelStyle}>Meta Title</div>
          <input {...register('seo.metaTitle')} placeholder="SEO title (60 chars)" style={fieldStyle} />
        </label>
        <label style={{ display: 'grid', gap: '0.35rem' }}>
          <div style={labelStyle}>Meta Description</div>
          <textarea
            {...register('seo.metaDescription')}
            placeholder="SEO description (160 chars)"
            style={{ ...fieldStyle, minHeight: 60, resize: 'vertical' }}
          />
        </label>
      </FormSection>

      <div style={{ display: 'flex', gap: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(0,0,0,0.1)' }}>
        <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
          {loading ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
        </button>
        <button type="button" className="btn btn-outline" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
      </div>
    </form>
  );
}
