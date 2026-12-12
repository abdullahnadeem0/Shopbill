import { useRef } from 'react';
import { unitLabel } from '../utils/units';
import './ThermalPreview.css';

/**
 * ThermalPreview — A5/A4 sized preview with 3-column item grid.
 * Can export as PDF or PNG.
 */
export default function ThermalPreview({
  items = [],
  shop = {},
  title = '',
  language = 'en',
  currency = 'PKR',
  showActions = false,
  onDownloadPDF,
  onDownloadImage,
  onSave,
}) {
  const isUr = language === 'ur';
  const previewRef = useRef(null);

  const date = new Date().toLocaleDateString(isUr ? 'ur-PK' : 'en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  /* Split items into 3 columns */
  const total = items.length;
  const perCol = Math.ceil(total / 3);
  const col1 = items.slice(0, perCol);
  const col2 = items.slice(perCol, perCol * 2);
  const col3 = items.slice(perCol * 2);

  const renderCol = (colItems, startIndex) => (
    <ul className="tp-col">
      {colItems.map((item, i) => (
        <ItemRow
          key={item.id || i}
          index={startIndex + i + 1}
          item={item}
          language={language}
        />
      ))}
      {colItems.length === 0 && (
        <li className="tp-empty">—</li>
      )}
    </ul>
  );

  return (
    <div className="tp-wrapper">
      {/* ============ PREVIEW PAPER (A5-ish, big) ============ */}
      <div
        ref={previewRef}
        className="tp-paper"
        id="thermal-preview"
        dir={isUr ? 'rtl' : 'ltr'}
      >
        {/* ---------- HEADER ---------- */}
        <header className="tp-header">
          <div className="tp-header-right">
            {shop.logo && (
              <div className="tp-logo">
                <img src={shop.logo} alt="logo" crossOrigin="anonymous" />
              </div>
            )}
            <div className="tp-shop-block">
              <div className="tp-shop-name">{shop.name || 'My Store'}</div>
              {shop.owner && (
                <div className="tp-shop-owner">{shop.owner}</div>
              )}
            </div>
          </div>

          <div className="tp-header-left">
            {shop.phone && <div className="tp-detail">☎ {shop.phone}</div>}
            {shop.address && (
              <div className="tp-detail">📍 {shop.address}</div>
            )}
            {shop.city && <div className="tp-detail">{shop.city}</div>}
            <div className="tp-detail tp-date">{date}</div>
          </div>
        </header>

        <div className="tp-divider" />

        {title && (
          <div className="tp-title-row">
            <span className="tp-title-label">
              {isUr ? 'لسٹ' : 'LIST'}
            </span>
            <span className="tp-title-value">{title}</span>
          </div>
        )}

        {/* ---------- ITEMS (3 columns) ---------- */}
        <div className="tp-items">
          <div className="tp-col-headers">
            {[1, 2, 3].map((n) => (
              <div key={n} className="tp-col-header">
                <span className="tp-col-hash">#</span>
                <span className="tp-col-name">{isUr ? 'نام' : 'Item'}</span>
                <span className="tp-col-qty">
                  {isUr ? 'مقدار' : 'Qty'}
                </span>
              </div>
            ))}
          </div>

          <div className="tp-cols">
            {renderCol(col1, 0)}
            {renderCol(col2, perCol)}
            {renderCol(col3, perCol * 2)}
          </div>
        </div>

        <div className="tp-divider" />

        {/* ---------- FOOTER ---------- */}
        <footer className="tp-footer">
          <div className="tp-footer-row">
            <span>{isUr ? 'کل اشیاء' : 'Total Items'}</span>
            <span className="tp-footer-value">{items.length}</span>
          </div>
          <div className="tp-thanks">
            {isUr ? 'شکریہ!' : 'Thank you!'}
          </div>
          <div className="tp-brand">Smart Shopping List</div>
        </footer>
      </div>

      {/* ============ ACTIONS ============ */}
      {showActions && (
        <div className="tp-actions">
          {onSave && (
            <button className="tp-btn tp-btn-ghost" onClick={onSave}>
              💾 {isUr ? 'محفوظ' : 'Save'}
            </button>
          )}
          {onDownloadImage && (
            <button className="tp-btn tp-btn-ghost" onClick={onDownloadImage}>
              🖼️ {isUr ? 'تصویر' : 'Image'}
            </button>
          )}
          {onDownloadPDF && (
            <button className="tp-btn tp-btn-primary" onClick={onDownloadPDF}>
              📄 {isUr ? 'PDF' : 'PDF'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Single item row ---------- */
function ItemRow({ index, item, language }) {
  const qty = `${item.qty} ${unitLabel(item.unit, language)}`;
  return (
    <li className="tp-item">
      <span className="tp-item-index">{index}</span>
      <span className="tp-item-name" title={item.name}>
        {item.name}
      </span>
      <span className="tp-item-qty">{qty}</span>
    </li>
  );
}