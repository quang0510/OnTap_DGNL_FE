export default function ConfirmDialog({
  open,
  title = 'Xác nhận xoá',
  message,
  confirming = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="modal-backdrop">
      <div data-testid="confirm-dialog" className="confirm-dialog" role="dialog" aria-modal="true">
        <h2 className="confirm-title">{title}</h2>
        <p className="confirm-message">{message}</p>
        <div className="confirm-actions">
          <button
            type="button"
            data-testid="confirm-no"
            className="btn btn-secondary"
            disabled={confirming}
            onClick={onCancel}
          >
            Huỷ
          </button>
          <button
            type="button"
            data-testid="confirm-yes"
            className="btn btn-primary"
            disabled={confirming}
            onClick={onConfirm}
          >
            {confirming ? 'Đang xoá...' : 'Đồng ý'}
          </button>
        </div>
      </div>
    </div>
  );
}
