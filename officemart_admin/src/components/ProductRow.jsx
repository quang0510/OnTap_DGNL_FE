import { categoryNames } from '../data/sample.js';
import { formatPrice } from '../utils/format.js';

export default function ProductRow({ product, categoryMap, onEdit, onDelete }) {
  const isActive = product.status === 'active';
  const categoryLabel =
    categoryMap?.[product.category] ?? categoryNames[product.category] ?? product.category;

  return (
    <tr data-testid="product-row" className="product-row">
      <td data-label="Tên" className="cell-name">
        {product.name}
      </td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryLabel}</td>
      <td data-label="Giá">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? (
          <span className="out-of-stock">Hết hàng</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}
        >
          {isActive ? 'Đang bán' : 'Ngừng bán'}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="action-buttons">
          <button
            type="button"
            data-testid="edit-button"
            className="btn btn-edit"
            onClick={() => onEdit?.(product)}
          >
            Sửa
          </button>
          <button
            type="button"
            data-testid="delete-button"
            className="btn btn-delete"
            onClick={() => onDelete?.(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
