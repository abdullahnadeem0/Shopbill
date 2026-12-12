import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import VoiceInput from '../components/VoiceInput';
import ThermalPreview from '../components/ThermalPreview';
import { generateThermalPDF } from '../utils/pdf';
import { UNITS, unitLabel } from '../utils/units';
import './Dashboard.css';

export default function Dashboard() {
  const { lists, settings, createList, addItem } = useApp();
  const navigate = useNavigate();
  const isUr = settings.language === 'ur';

  /* ---------- State ---------- */
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('pcs');
  const [qty, setQty] = useState(1);
  const [quickItems, setQuickItems] = useState([]);
  const [listTitle, setListTitle] = useState('');

  /* ---------- Stats ---------- */
  const stats = useMemo(() => {
    const items = lists.flatMap((l) => l.items);
    const purchased = items.filter((i) => i.purchased).length;
    return {
      lists: lists.length,
      items: items.length,
      purchased,
      pending: items.length - purchased,
    };
  }, [lists]);

  /* ---------- Actions ---------- */
  const addQuickItem = (e) => {
    e?.preventDefault();
    if (!name.trim()) return;
    setQuickItems((prev) => [
      ...prev,
      {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name: name.trim(),
        unit,
        qty: Number(qty) || 1,
      },
    ]);
    setName('');
    setQty(1);
    setUnit('pcs');
  };

  const removeQuickItem = (id) =>
    setQuickItems((prev) => prev.filter((i) => i.id !== id));

  const clearQuick = () => {
    if (!quickItems.length) return;
    const ok = window.confirm(
      isUr ? 'تمام اشیاء ہٹا دیں؟' : 'Clear all items?'
    );
    if (ok) setQuickItems([]);
  };

  const saveAsList = () => {
    if (!quickItems.length) return;
    const id = createList({
      title: listTitle.trim() || (isUr ? 'شاپنگ لسٹ' : 'Shopping List'),
      description: '',
    });
    quickItems.forEach((it) =>
      addItem(id, { name: it.name, qty: it.qty, unit: it.unit })
    );
    setQuickItems([]);
    setListTitle('');
    navigate(`/list/${id}`);
  };

  const downloadPDF = async () => {
    if (!quickItems.length) {
      alert(isUr ? 'پہلے اشیاء شامل کریں' : 'Add items first');
      return;
    }
    await generateThermalPDF();
  };

  /* ================================
     RENDER
     ================================ */
  return (
    <div className="dashboard-page">

      {/* ============ HERO HEADER ============ */}
      <header className="dash-hero">
        <div className="dash-logo">
          {settings.shop.logo ? (
            <img src={settings.shop.logo} alt="Logo" />
          ) : (
            <span className="dash-logo-emoji">🛒</span>
          )}
        </div>

        <div className="dash-shop-info">
          <h1 className="dash-shop-name">
            {settings.shop.name || (isUr ? 'میرا اسٹور' : 'My Store')}
          </h1>

          {settings.shop.owner && (
            <p className="dash-shop-owner">{settings.shop.owner}</p>
          )}

          <div className="dash-shop-meta">
            {settings.shop.phone && (
              <span className="dash-meta-chip">
                <i>📞</i> {settings.shop.phone}
              </span>
            )}
            {settings.shop.address && (
              <span className="dash-meta-chip">
                <i>📍</i> {settings.shop.address}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* ============ QUICK ADD CARD ============ */}
      <section className="dash-card">
        <div className="dash-card-head">
          <div className="dash-card-icon">🛍️</div>
          <div>
            <h2>{isUr ? 'نئی شاپنگ لسٹ' : 'New Shopping List'}</h2>
            <p>
              {isUr
                ? 'اشیاء شامل کریں، پھر محفوظ یا PDF بنائیں'
                : 'Add items, then save or export PDF'}
            </p>
          </div>
        </div>

        {/* Optional list title */}
        <div className="dash-field">
          <label className="dash-label">
            {isUr ? 'لسٹ کا عنوان' : 'List title'}{' '}
            <span className="dash-optional">
              ({isUr ? 'اختیاری' : 'optional'})
            </span>
          </label>
          <input
            className="dash-input"
            placeholder={
              isUr ? 'مثلاً: ماہانہ گروسری' : 'e.g. Monthly Grocery'
            }
            value={listTitle}
            onChange={(e) => setListTitle(e.target.value)}
          />
        </div>

        {/* Item form */}
        <form onSubmit={addQuickItem} className="dash-form">
          <VoiceInput
            label={isUr ? 'آئٹم کا نام' : 'Item name'}
            value={name}
            onChange={setName}
            placeholder={isUr ? 'مثلاً: چینی' : 'e.g. Sugar'}
          />

          <div className="dash-form-row">
            <div className="dash-field">
              <label className="dash-label">
                {isUr ? 'مقدار' : 'Quantity'}
              </label>
              <input
                className="dash-input"
                type="number"
                min="1"
                step="any"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
              />
            </div>

            <div className="dash-field">
              <label className="dash-label">{isUr ? 'یونٹ' : 'Unit'}</label>
              <select
                className="dash-input"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              >
                {UNITS.map((u) => (
                  <option key={u.value} value={u.value}>
                    {isUr ? u.ur : u.en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" className="dash-add-btn">
            <span className="dash-add-plus">+</span>
            {isUr ? 'آئٹم شامل کریں' : 'Add Item'}
          </button>
        </form>
      </section>

      {/* ============ QUICK ITEMS LIST ============ */}
      {quickItems.length > 0 && (
        <section className="dash-card dash-items-card">
          <div className="dash-items-head">
            <div className="dash-items-title">
              <span className="dash-count">{quickItems.length}</span>
              {isUr ? 'اشیاء شامل کی گئیں' : 'items added'}
            </div>
            <button className="dash-clear-btn" onClick={clearQuick}>
              {isUr ? 'صاف کریں' : 'Clear all'}
            </button>
          </div>

          <ul className="dash-items-list">
            {quickItems.map((it, index) => (
              <li key={it.id} className="dash-item">
                <span className="dash-item-index">{index + 1}</span>
                <div className="dash-item-main">
                  <span className="dash-item-name">{it.name}</span>
                  <span className="dash-item-qty">
                    {it.qty} {unitLabel(it.unit, settings.language)}
                  </span>
                </div>
                <button
                  className="dash-item-remove"
                  onClick={() => removeQuickItem(it.id)}
                  aria-label="Remove"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ============ THERMAL PRINT PREVIEW ============ */}
      {quickItems.length > 0 && (
        <section className="dash-card dash-preview-card">
          <div className="dash-card-head">
            <div className="dash-card-icon">🖨️</div>
            <div>
              <h2>{isUr ? 'پرنٹ پریویو' : 'Print Preview'}</h2>
              <p>
                {isUr
                  ? 'یہ آپ کی تھرمل پرنٹر پر یوں چھپے گا'
                  : 'This is how it will print on thermal paper'}
              </p>
            </div>
          </div>

          <ThermalPreview
            items={quickItems}
            shop={settings.shop}
            title={
              listTitle.trim() || (isUr ? 'شاپنگ لسٹ' : 'Shopping List')
            }
            language={settings.language}
            currency={settings.currency}
            showActions={true}
            onSave={saveAsList}
            onDownload={downloadPDF}
          />
        </section>
      )}

      {/* ============ STATS ============ */}
      <section className="dash-stats">
        <StatCard
          icon="📋"
          label={isUr ? 'کل لسٹیں' : 'Total Lists'}
          value={stats.lists}
          color="blue"
        />
        <StatCard
          icon="🛒"
          label={isUr ? 'کل اشیاء' : 'Total Items'}
          value={stats.items}
          color="slate"
        />
        <StatCard
          icon="✅"
          label={isUr ? 'خریدی گئی' : 'Purchased'}
          value={stats.purchased}
          color="green"
        />
        <StatCard
          icon="⏳"
          label={isUr ? 'باقی' : 'Pending'}
          value={stats.pending}
          color="amber"
        />
      </section>

      {/* ============ RECENT LISTS ============ */}
      <section className="dash-recent">
        <div className="dash-recent-head">
          <h2>{isUr ? 'حالیہ لسٹیں' : 'Recent Lists'}</h2>
          {lists.length > 0 && (
            <span className="dash-recent-count">{lists.length}</span>
          )}
        </div>

        {lists.length === 0 ? (
          <div className="dash-empty">
            <div className="dash-empty-icon">🗒️</div>
            <p>
              {isUr
                ? 'ابھی کوئی لسٹ نہیں۔ اوپر سے اشیاء شامل کریں!'
                : 'No lists yet. Add items above!'}
            </p>
          </div>
        ) : (
          <div className="dash-list-grid">
            {lists.slice(0, 5).map((l) => (
              <ListCard
                key={l.id}
                list={l}
                isUr={isUr}
                onClick={() => navigate(`/list/${l.id}`)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ================================
   SUBCOMPONENTS
   ================================ */

function StatCard({ icon, label, value, color }) {
  return (
    <div className={`dash-stat dash-stat-${color}`}>
      <span className="dash-stat-icon">{icon}</span>
      <div className="dash-stat-body">
        <span className="dash-stat-value">{value}</span>
        <span className="dash-stat-label">{label}</span>
      </div>
    </div>
  );
}

function ListCard({ list, isUr, onClick }) {
  const total = list.items.length;
  const purchased = list.items.filter((i) => i.purchased).length;
  const percent = total ? Math.round((purchased / total) * 100) : 0;
  const complete = total > 0 && purchased === total;

  return (
    <button className="dash-list-card" onClick={onClick}>
      <div className="dash-list-card-top">
        <div className="dash-list-card-title">
          <span className="dash-list-icon">{complete ? '✅' : '📝'}</span>
          <h3>{list.title}</h3>
        </div>
        <span className="dash-list-date">
          {new Date(list.createdAt).toLocaleDateString(
            isUr ? 'ur-PK' : 'en-GB',
            { day: 'numeric', month: 'short' }
          )}
        </span>
      </div>

      {list.description && (
        <p className="dash-list-desc">{list.description}</p>
      )}

      <div className="dash-list-progress">
        <div className="dash-progress-bar">
          <div
            className="dash-progress-fill"
            style={{ width: `${percent}%` }}
          />
        </div>
        <span className="dash-progress-text">
          {purchased}/{total}
        </span>
      </div>
    </button>
  );
}