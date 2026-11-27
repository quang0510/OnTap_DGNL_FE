import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import ProductTable from '../components/ProductTable.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useProductSearch from '../hooks/useProductSearch.js';

const PAGE_LIMIT = 10;

export default function ProductsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const q = (searchParams.get('q') ?? '').trim();
  const category = searchParams.get('category') ?? '';
  const status = searchParams.get('status') ?? '';
  const rawPage = Number(searchParams.get('page') || 1);
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [searchText, setSearchText] = useState(q);
  const [categories, setCategories] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const {
    data: products,
    total,
    loading,
    error,
    reload,
  } = useProductSearch({
    q,
    category,
    status,
    page,
    limit: PAGE_LIMIT,
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  function updateParams(changes, replace = false) {
    const next = {
      q: changes.q !== undefined ? changes.q : q,
      category: changes.category !== undefined ? changes.category : category,
      status: changes.status !== undefined ? changes.status : status,
      page: changes.page !== undefined ? changes.page : page,
    };
    const params = {};
    if (next.q) params.q = next.q;
    if (next.category) params.category = next.category;
    if (next.status) params.status = next.status;
    if (next.page > 1) params.page = String(next.page);
    setSearchParams(params, { replace });
  }

  useEffect(() => {
    setSearchText(q);
  }, [q]);

  useEffect(() => {
    const trimmed = searchText.trim();
    if (trimmed === q) return undefined;
    const timer = setTimeout(() => {
      updateParams({ q: trimmed, page: 1 });
    }, 400);
    return () => clearTimeout(timer);
  }, [searchText, q]);

  useEffect(() => {
    if (!loading && !error && total > 0 && page > totalPages) {
      updateParams({ page: totalPages }, true);
    }
  }, [loading, error, total, page, totalPages]);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => {
        const list = res.data ?? [];
        setCategories(list);
        const map = {};
        for (const cat of list) {
          map[cat.id] = cat.name;
        }
        setCategoryMap(map);
      })
      .catch(() => {});
  }, []);

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      showToast('Đã xoá sản phẩm');
      reload();
    } catch (err) {
      setDeleteTarget(null);
      setDeleteError(err.response?.data?.message || 'Không thể xoá sản phẩm');
    } finally {
      setDeleting(false);
    }
  }

  const displayError = error || deleteError;

  return (
    <section className="products-page">
      <div className="page-toolbar">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          data-testid="add-button"
          className="btn btn-primary"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      <div className="filter-bar">
        <input
          type="text"
          data-testid="search-input"
          className="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <select
          data-testid="category-filter"
          className="filter-select"
          value={category}
          onChange={(e) => updateParams({ category: e.target.value, page: 1 })}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <select
          data-testid="status-filter"
          className="filter-select"
          value={status}
          onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
      </div>

      {loading && (
        <div data-testid="loading" className="state-box">
          Đang tải danh sách sản phẩm...
        </div>
      )}

      {!loading && displayError && (
        <div className="state-box error-box">
          <p data-testid="error-message" className="error-text">
            {displayError}
          </p>
          <button
            type="button"
            data-testid="retry-button"
            className="btn btn-secondary"
            onClick={() => {
              setDeleteError('');
              reload();
            }}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !displayError && products.length === 0 && (
        <div data-testid="empty-state" className="state-box">
          Chưa có sản phẩm nào.
        </div>
      )}

      {!loading && !displayError && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            categoryMap={categoryMap}
            onEdit={(product) => navigate(`/products/${product.id}/edit`)}
            onDelete={(product) => setDeleteTarget(product)}
          />
          <div data-testid="pagination" className="pagination">
            <button
              type="button"
              data-testid="page-prev"
              className="btn btn-secondary"
              disabled={page <= 1}
              onClick={() => updateParams({ page: page - 1 })}
            >
              Trước
            </button>
            <span data-testid="page-current" className="page-current">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              data-testid="page-next"
              className="btn btn-secondary"
              disabled={page >= totalPages}
              onClick={() => updateParams({ page: page + 1 })}
            >
              Sau
            </button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        message={
          deleteTarget
            ? `Bạn có chắc muốn xoá sản phẩm "${deleteTarget.name}"?`
            : ''
        }
        confirming={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
