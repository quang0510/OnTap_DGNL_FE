import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import { useToast } from '../context/ToastContext.jsx';
import { validateProduct } from '../utils/validateProduct.js';

const INITIAL_FORM = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState(INITIAL_FORM);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) {
      setForm(INITIAL_FORM);
      setLoading(false);
      setLoadError('');
      return;
    }

    setLoading(true);
    setLoadError('');
    api
      .get(`/products/${id}`)
      .then((res) => {
        const p = res.data;
        setForm({
          name: p.name ?? '',
          sku: p.sku ?? '',
          category: p.category ?? '',
          price: p.price ?? '',
          stock: p.stock ?? '',
          status: p.status ?? 'active',
        });
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setLoadError('Không tìm thấy sản phẩm');
        } else {
          setLoadError(
            err.response?.data?.message || 'Không thể tải thông tin sản phẩm',
          );
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) {
      setSubmitError('');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validateProduct(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    const payload = {
      name: form.name.trim(),
      sku: form.sku,
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status,
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if ((status === 400 || status === 409) && data?.field) {
        setErrors((prev) => ({ ...prev, [data.field]: data.message }));
      } else if (status === 404) {
        setSubmitError('Không tìm thấy sản phẩm');
      } else {
        setSubmitError(data?.message || 'Có lỗi xảy ra, vui lòng thử lại');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="form-page">
      <div className="page-toolbar">
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate('/products')}
        >
          Quay lại
        </button>
      </div>

      {loading && (
        <div data-testid="loading" className="state-box">
          Đang tải thông tin sản phẩm...
        </div>
      )}

      {!loading && loadError && (
        <div className="state-box error-box">
          <p data-testid="error-message" className="error-text">
            {loadError}
          </p>
        </div>
      )}

      {!loading && !loadError && (
        <form
          data-testid="product-form"
          className="product-form"
          onSubmit={handleSubmit}
          noValidate
        >
          {submitError && (
            <div data-testid="error-message" className="form-alert">
              {submitError}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="name">Tên sản phẩm</label>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Ví dụ: Bàn phím cơ K87"
            />
            {errors.name && (
              <p data-testid="field-error-name" className="field-error">
                {errors.name}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="sku">SKU</label>
            <input
              id="sku"
              name="sku"
              type="text"
              value={form.sku}
              onChange={handleChange}
              placeholder="Ví dụ: KEY-0001"
            />
            {errors.sku && (
              <p data-testid="field-error-sku" className="field-error">
                {errors.sku}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="category">Danh mục</label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <p data-testid="field-error-category" className="field-error">
                {errors.category}
              </p>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">Giá (VNĐ)</label>
              <input
                id="price"
                name="price"
                type="number"
                value={form.price}
                onChange={handleChange}
                placeholder="Ví dụ: 1290000"
              />
              {errors.price && (
                <p data-testid="field-error-price" className="field-error">
                  {errors.price}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="stock">Tồn kho</label>
              <input
                id="stock"
                name="stock"
                type="number"
                value={form.stock}
                onChange={handleChange}
                placeholder="Ví dụ: 10"
              />
              {errors.stock && (
                <p data-testid="field-error-stock" className="field-error">
                  {errors.stock}
                </p>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="status">Trạng thái</label>
            <select
              id="status"
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="active">Đang bán</option>
              <option value="inactive">Ngừng bán</option>
            </select>
            {errors.status && (
              <p data-testid="field-error-status" className="field-error">
                {errors.status}
              </p>
            )}
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={submitting}
              onClick={() => navigate('/products')}
            >
              Huỷ
            </button>
            <button
              type="submit"
              data-testid="submit-button"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
