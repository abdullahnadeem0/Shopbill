import { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import VoiceInput from '../components/VoiceInput';
import ThermalPreview from '../components/ThermalPreview';
import { downloadPDF, downloadImage } from '../utils/pdf';
import { UNITS, unitLabel } from '../utils/units';
import './ListView.css';

export default function ListView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    lists,
    settings,
    updateList,
    deleteList,
    duplicateList,
    addItem,
    updateItem,
    removeItem,
    toggleItem,
  } = useApp();

  const isUr = settings.language === 'ur';
  const list = lists.find((l) => l.id === id);

  /* ---------- State ---------- */
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | pending | purchased
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [showEditList, setShowEditList] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  /* ---------- Derived ---------- */
  const filtered = useMemo(() => {
    if (!list) return [];
    return list.items.filter((i) => {
      if (filter === 'pending' && i.purchased) return false;
      if (filter === 'purchased' && !i.purchased) return false;
      if (search && !i.name.toLowerCase().includes(search.toLowerCase()))
        return false;
      return true;
    });
  }, [list, search, filter]);

  const progress = useMemo(() => {
    if (!list || list.items.length === 0)
      return { total: 0, purchased: 0, remaining: 0, percent: 0 };
    const total = list.items.length;
    const purchased = list.items.filter((i) => i.purchased).length;
    return {
      total,
      purchased,
      remaining: total - purchased,
      percent: Math.round((purchased / total) * 100),
    };
  }, [list]);

  if (!list) {
    return (
      <div className="lv-page lv-notfound">
        <p>{isUr ? 'لسٹ نہیں ملی۔' : 'List not found.'}</p>
        <button className="lv-btn lv-btn-primary" onClick={() => navigate('/')}>
          {isUr ? 'ہوم پر جائیں' : 'Go Home'}
        </button>
      </div>
    );
  }

  /* ---------- Actions ---------- */
  const openAddItem = () => {
    setEditingItem(null);
    setShowItemModal(true);
  };

  const openEditItem = (item) => {
    setEditingItem(item);
    setShowItemModal(true);
  };

  const saveItem = (data) => {
    if (editingItem) updateItem(list.id, editingItem.id, data);
    else addItem(list.id, data);
    setShowItemModal(false);
    setEditingItem(null);
  };

  const handleDeleteList = () => {
    const ok = window.confirm(
      isUr ? 'کیا آپ یہ لسٹ حذف کرنا چاہتے ہیں؟' : 'Delete this list?'
    );
    if (ok) {
      deleteList(list.id);
      navigate('/');
    }
  };

  const handleDuplicate = () => {
    duplicateList(list.id);
    navigate('/');
  };

  /* ---------- Download PDF ---------- */
  const handleDownloadPDF = async () => {
    if (!list.items.length) {
      alert(isUr ? 'لسٹ خالی ہے' : 'List is empty');
      return;
    }
    if (!showPreview) {
      setShowPreview(true);
      await new Promise((r) => setTimeout(r, 400));
    }
    await downloadPDF();
  };

  /* ---------- Download Image ---------- */
  const handleDownloadImage = async () => {
    if (!list.items.length) {
      alert(isUr ? 'لسٹ خالی ہے' : 'List is empty');
      return;
    }
    if (!showPreview) {
      setShowPreview(true);
      await new Promise((r) => setTimeout(r, 400));
    }
    await downloadImage();
  };

  const handleDeletePurchased = () => {
    if (!progress.purchased) return;
    const ok = window.confirm(
      isUr ? 'تمام خریدی گئی اشیاء حذف کریں؟' : 'Remove all purchased items?'
    );
    if (ok) {
      list.items
        .filter((i) => i.purchased)
        .forEach((i) => removeItem(list.id, i.id));
    }
  };

  /* ================================
     RENDER
     ================================ */
  return (
    <div className="lv-page">

      {/* ============ HEADER ============ */}
      <header className="lv-header">
        <button
          className="lv-back-btn"
          onClick={() => navigate('/')}
          aria-label="Back"
        >
          ←
        </button>

        <div className="lv-header-info">
          <h1 className="lv-title">{list.title}</h1>
          <p className="lv-subtitle">
            {new Date(list.createdAt).toLocaleDateString(
              isUr ? 'ur-PK' : 'en-GB',
              { day: 'numeric', month: 'short', year: 'numeric' }
            )}
            {list.description && ` • ${list.description}`}
          </p>
        </div>

        <div className="lv-header-actions">
          <button
            className="lv-icon-btn"
            onClick={() => setShowEditList(true)}
            aria-label="Edit list"
            title={isUr ? 'ترمیم' : 'Edit'}
          >
            ✏️
          </button>
          <button
            className="lv-icon-btn"
            onClick={handleDuplicate}
            aria-label="Duplicate"
            title={isUr ? 'نقل' : 'Duplicate'}
          >
            ⧉
          </button>
          <button
            className="lv-icon-btn lv-icon-danger"
            onClick={handleDeleteList}
            aria-label="Delete"
            title={isUr ? 'حذف' : 'Delete'}
          >
            🗑️
          </button>
        </div>
      </header>

      {/* ============ PROGRESS CARD ============ */}
      <section className="lv-progress-card">
        <div className="lv-progress-top">
          <div className="lv-progress-percent">{progress.percent}%</div>
          <div className="lv-progress-info">
            <span className="lv-progress-label">
              {isUr ? 'مکمل' : 'Completed'}
            </span>
            <span className="lv-progress-detail">
              {progress.purchased}/{progress.total}{' '}
              {isUr ? 'خریدی گئی' : 'purchased'}
            </span>
          </div>
        </div>

        <div className="lv-progress-bar">
          <div
            className="lv-progress-fill"
            style={{ width: `${progress.percent}%` }}
          />
        </div>

        <div className="lv-progress-chips">
          <span className="lv-chip lv-chip-blue">
            {progress.total} {isUr ? 'کل' : 'total'}
          </span>
          <span className="lv-chip lv-chip-green">
            {progress.purchased} {isUr ? 'خریدی' : 'done'}
          </span>
          <span className="lv-chip lv-chip-amber">
            {progress.remaining} {isUr ? 'باقی' : 'pending'}
          </span>
        </div>
      </section>

      {/* ============ SEARCH + FILTER ============ */}
      <div className="lv-toolbar">
        <div className="lv-search">
          <span className="lv-search-icon">🔍</span>
          <input
            className="lv-search-input"
            placeholder={isUr ? 'اشیاء تلاش کریں…' : 'Search items…'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="lv-filters">
          {[
            { key: 'all', en: 'All', ur: 'سب' },
            { key: 'pending', en: 'Pending', ur: 'باقی' },
            { key: 'purchased', en: 'Done', ur: 'خریدی' },
          ].map((f) => (
            <button
              key={f.key}
              className={`lv-filter-btn ${filter === f.key ? 'active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {isUr ? f.ur : f.en}
            </button>
          ))}
        </div>
      </div>

      {/* ============ ITEMS LIST ============ */}
      <section className="lv-items-section">
        {filtered.length === 0 ? (
          <div className="lv-empty">
            <div className="lv-empty-icon">🛒</div>
            <p>
              {list.items.length === 0
                ? isUr
                  ? 'ابھی کوئی شے نہیں۔ پہلی شے شامل کریں!'
                  : 'No items yet. Add your first one!'
                : isUr
                ? 'کوئی شے فلٹر سے نہیں ملی۔'
                : 'No items match your filter.'}
            </p>
          </div>
        ) : (
          <ul className="lv-items-list">
            {filtered.map((item) => (
              <li
                key={item.id}
                className={`lv-item ${item.purchased ? 'purchased' : ''}`}
              >
                <label className="lv-checkbox">
                  <input
                    type="checkbox"
                    checked={item.purchased}
                    onChange={() => toggleItem(list.id, item.id)}
                  />
                  <span className="lv-checkmark" />
                </label>

                <div
                  className="lv-item-body"
                  onClick={() => openEditItem(item)}
                >
                  <span className="lv-item-name">{item.name}</span>
                  <div className="lv-item-meta">
                    <span className="lv-item-qty">
                      {item.qty} {unitLabel(item.unit, settings.language)}
                    </span>
                    {item.price !== '' && item.price != null && (
                      <span className="lv-item-price">
                        {settings.currency} {item.price}
                      </span>
                    )}
                    {item.notes && (
                      <span className="lv-item-notes">📝 {item.notes}</span>
                    )}
                  </div>
                </div>

                <button
                  className="lv-item-remove"
                  onClick={() => removeItem(list.id, item.id)}
                  aria-label="Remove"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ============ PRINT PREVIEW OVERLAY ============ */}
      {showPreview && list.items.length > 0 && (
        <div
          className="lv-preview-overlay"
          onClick={() => setShowPreview(false)}
        >
          <div
            className="lv-preview-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="lv-preview-header">
              <h2 className="lv-preview-title">
                🖨️ {isUr ? 'پرنٹ پریویو' : 'Print Preview'}
              </h2>
              <button
                className="lv-preview-close"
                onClick={() => setShowPreview(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {/* Scrollable preview */}
            <div className="lv-preview-body">
              <ThermalPreview
                items={list.items}
                shop={settings.shop}
                title={list.title}
                language={settings.language}
                currency={settings.currency}
                showActions={false}
              />
            </div>

            {/* Footer actions */}
            <div className="lv-preview-actions">
              <button
                className="lv-btn lv-btn-ghost"
                onClick={handleDownloadImage}
              >
                🖼️ {isUr ? 'PNG ڈاؤن لوڈ' : 'Download PNG'}
              </button>
              <button
                className="lv-btn lv-btn-primary"
                onClick={handleDownloadPDF}
              >
                📄 {isUr ? 'PDF ڈاؤن لوڈ' : 'Download PDF'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ BOTTOM ACTIONS ============ */}
      <div className="lv-bottom-bar">
        {progress.purchased > 0 && (
          <button className="lv-btn lv-btn-ghost" onClick={handleDeletePurchased}>
            🧹 {isUr ? 'خریدی صاف' : 'Clear done'}
          </button>
        )}
        <button
          className="lv-btn lv-btn-ghost"
          onClick={() => setShowPreview(true)}
        >
          🖨️ {isUr ? 'پریویو' : 'Preview'}
        </button>
        <button className="lv-btn lv-btn-primary" onClick={openAddItem}>
          + {isUr ? 'شے شامل کریں' : 'Add Item'}
        </button>
      </div>

      {/* ============ ITEM MODAL ============ */}
      {showItemModal && (
        <ItemModal
          initial={editingItem}
          isUr={isUr}
          language={settings.language}
          onClose={() => {
            setShowItemModal(false);
            setEditingItem(null);
          }}
          onSave={saveItem}
        />
      )}

      {/* ============ EDIT LIST MODAL ============ */}
      {showEditList && (
        <EditListModal
          list={list}
          isUr={isUr}
          onClose={() => setShowEditList(false)}
          onSave={(patch) => {
            updateList(list.id, patch);
            setShowEditList(false);
          }}
        />
      )}
    </div>
  );
}

/* ================================
   ITEM MODAL
   ================================ */
function ItemModal({ initial, isUr, language, onClose, onSave }) {
  const [name, setName] = useState(initial?.name || '');
  const [qty, setQty] = useState(initial?.qty ?? 1);
  const [unit, setUnit] = useState(initial?.unit || 'pcs');
  const [price, setPrice] = useState(initial?.price ?? '');
  const [notes, setNotes] = useState(initial?.notes || '');

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      qty: Number(qty) || 1,
      unit,
      price: price === '' ? '' : Number(price),
      notes,
    });
  };

  return (
    <div className="lv-modal-overlay" onClick={onClose}>
      <div className="lv-modal" onClick={(e) => e.stopPropagation()}>
        <div className="lv-modal-head">
          <h3>
            {initial
              ? isUr
                ? 'شے میں ترمیم'
                : 'Edit Item'
              : isUr
              ? 'نئی شے شامل کریں'
              : 'Add Item'}
          </h3>
          <button className="lv-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={submit} className="lv-modal-form">
          <VoiceInput
            label={isUr ? 'نام' : 'Name'}
            value={name}
            onChange={setName}
            placeholder={isUr ? 'مثلاً: چینی' : 'e.g. Sugar'}
          />

          <div className="lv-modal-row">
            <div className="lv-modal-field">
              <label>{isUr ? 'مقدار' : 'Quantity'}</label>
              <input
                type="number"
                min="1"
                step="any"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
              />
            </div>
            <div className="lv-modal-field">
              <label>{isUr ? 'یونٹ' : 'Unit'}</label>
              <select value={unit} onChange={(e) => setUnit(e.target.value)}>
                {UNITS.map((u) => (
                  <option key={u.value} value={u.value}>
                    {language === 'ur' ? u.ur : u.en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="lv-modal-field">
            <label>
              {isUr ? 'قیمت' : 'Price'}{' '}
              <span className="lv-optional">
                ({isUr ? 'اختیاری' : 'optional'})
              </span>
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0"
            />
          </div>

          <div className="lv-modal-field">
            <label>
              {isUr ? 'نوٹ' : 'Notes'}{' '}
              <span className="lv-optional">
                ({isUr ? 'اختیاری' : 'optional'})
              </span>
            </label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isUr ? 'کوئی نوٹ' : 'Any note'}
            />
          </div>

          <div className="lv-modal-actions">
            <button type="button" className="lv-btn lv-btn-ghost" onClick={onClose}>
              {isUr ? 'منسوخ' : 'Cancel'}
            </button>
            <button type="submit" className="lv-btn lv-btn-primary">
              {initial
                ? isUr
                  ? 'محفوظ کریں'
                  : 'Save'
                : isUr
                ? 'شامل کریں'
                : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ================================
   EDIT LIST MODAL
   ================================ */
function EditListModal({ list, isUr, onClose, onSave }) {
  const [title, setTitle] = useState(list.title);
  const [description, setDescription] = useState(list.description || '');

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({ title: title.trim(), description: description.trim() });
  };

  return (
    <div className="lv-modal-overlay" onClick={onClose}>
      <div className="lv-modal" onClick={(e) => e.stopPropagation()}>
        <div className="lv-modal-head">
          <h3>{isUr ? 'لسٹ میں ترمیم' : 'Edit List'}</h3>
          <button className="lv-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={submit} className="lv-modal-form">
          <VoiceInput
            label={isUr ? 'عنوان' : 'Title'}
            value={title}
            onChange={setTitle}
            placeholder={isUr ? 'لسٹ کا عنوان' : 'List title'}
          />

          <div className="lv-modal-field">
            <label>
              {isUr ? 'تفصیل' : 'Description'}{' '}
              <span className="lv-optional">
                ({isUr ? 'اختیاری' : 'optional'})
              </span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="lv-modal-actions">
            <button type="button" className="lv-btn lv-btn-ghost" onClick={onClose}>
              {isUr ? 'منسوخ' : 'Cancel'}
            </button>
            <button type="submit" className="lv-btn lv-btn-primary">
              {isUr ? 'محفوظ کریں' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}