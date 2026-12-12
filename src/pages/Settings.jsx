import { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import VoiceInput from '../components/VoiceInput';
import './Settings.css';

const CURRENCIES = ['PKR', 'USD', 'EUR', 'GBP', 'SAR', 'AED', 'INR'];

export default function Settings() {
  const {
    settings,
    updateSettings,
    updateShop,
    clearAllData,
    exportBackup,
    importBackup,
  } = useApp();

  const isUr = settings.language === 'ur';
  const fileRef = useRef(null);
  const [importing, setImporting] = useState(false);

  const handleLogo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateShop({ logo: reader.result });
    reader.readAsDataURL(file);
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      await importBackup(file);
      alert(isUr ? 'بیک اپ بحال ہو گیا!' : 'Backup restored!');
    } catch (err) {
      alert((isUr ? 'خرابی: ' : 'Error: ') + err.message);
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleClear = () => {
    const ok = window.confirm(
      isUr
        ? 'کیا آپ واقعی تمام ڈیٹا حذف کرنا چاہتے ہیں؟ یہ عمل واپس نہیں ہو سکتا۔'
        : 'Are you sure you want to clear all data? This cannot be undone.'
    );
    if (ok) {
      clearAllData();
      alert(isUr ? 'تمام ڈیٹا حذف ہو گیا' : 'All data cleared');
    }
  };

  const t = {
    title: isUr ? 'ترتیبات' : 'Settings',
    subtitle: isUr
      ? 'اپنی دکان اور ایپلیکیشن کو حسب ضرورت بنائیں'
      : 'Customize your shop and app preferences',

    shopProfile: isUr ? 'دکان / کاروبار کی پروفائل' : 'Shop / Business Profile',
    shopProfileHint: isUr
      ? 'یہ معلومات آپ کی لسٹوں میں استعمال ہوں گی'
      : 'This info appears on your lists',

    appSettings: isUr ? 'ایپلیکیشن کی ترتیبات' : 'Application Settings',
    appSettingsHint: isUr ? 'تھیم، زبان اور کرنسی' : 'Theme, language and currency',

    backup: isUr ? 'بیک اپ اور بحالی' : 'Backup & Restore',
    backupHint: isUr
      ? 'اپنا ڈیٹا محفوظ رکھیں یا بحال کریں'
      : 'Save or restore your data',

    danger: isUr ? 'خطرناک زون' : 'Danger Zone',
    dangerHint: isUr ? 'یہ عمل واپس نہیں ہو سکتا' : 'This action cannot be undone',

    shopName: isUr ? 'دکان کا نام' : 'Shop Name',
    owner: isUr ? 'مالک کا نام' : 'Owner Name',
    phone: isUr ? 'فون نمبر' : 'Phone Number',
    whatsapp: isUr ? 'واٹس ایپ نمبر' : 'WhatsApp Number',
    address: isUr ? 'دکان کا پتہ' : 'Shop Address',
    city: isUr ? 'شہر' : 'City',
    email: isUr ? 'ای میل ایڈریس' : 'Email Address',
    logo: isUr ? 'دکان کا لوگو' : 'Shop Logo',
    uploadLogo: isUr ? 'لوگو اپ لوڈ کریں' : 'Upload Logo',
    removeLogo: isUr ? 'لوگو ہٹائیں' : 'Remove Logo',

    theme: isUr ? 'تھیم' : 'Theme',
    light: isUr ? 'لائٹ' : 'Light',
    dark: isUr ? 'ڈارک' : 'Dark',
    language: isUr ? 'زبان' : 'Language',
    currency: isUr ? 'کرنسی' : 'Currency',

    export: isUr ? 'بیک اپ ایکسپورٹ کریں' : 'Export Backup',
    import: isUr ? 'بیک اپ امپورٹ کریں' : 'Import Backup',
    clear: isUr ? 'تمام ڈیٹا صاف کریں' : 'Clear All Data',
    optional: isUr ? 'اختیاری' : 'optional',
  };

  return (
    <div className="page settings">
      {/* Page heading */}
      <header className="settings-head">
        <h1>{t.title}</h1>
        <p>{t.subtitle}</p>
      </header>

      {/* ============ SHOP PROFILE ============ */}
      <section className="settings-card">
        <div className="card-head">
          <span className="card-icon">🏪</span>
          <div>
            <h2>{t.shopProfile}</h2>
            <p className="card-hint">{t.shopProfileHint}</p>
          </div>
        </div>

        {/* Logo */}
        <div className="logo-row">
          <div className="logo-preview">
            {settings.shop.logo ? (
              <img src={settings.shop.logo} alt="Shop logo" />
            ) : (
              <span>🏪</span>
            )}
          </div>
          <div className="logo-actions">
            <label className="btn btn-ghost">
              {t.uploadLogo}
              <input type="file" accept="image/*" onChange={handleLogo} hidden />
            </label>
            {settings.shop.logo && (
              <button
                className="btn btn-ghost"
                onClick={() => updateShop({ logo: '' })}
              >
                {t.removeLogo}
              </button>
            )}
          </div>
        </div>

        <VoiceInput
          label={t.shopName}
          value={settings.shop.name}
          onChange={(v) => updateShop({ name: v })}
          placeholder={isUr ? 'مثلاً: علی جنرل اسٹور' : 'e.g. Ali General Store'}
        />
        <VoiceInput
          label={t.owner}
          value={settings.shop.owner}
          onChange={(v) => updateShop({ owner: v })}
          placeholder={isUr ? 'مالک کا نام' : 'Owner name'}
        />
        <VoiceInput
          label={t.phone}
          value={settings.shop.phone}
          onChange={(v) => updateShop({ phone: v })}
          type="tel"
          placeholder="03001234567"
        />
        <VoiceInput
          label={`${t.whatsapp} (${t.optional})`}
          value={settings.shop.whatsapp}
          onChange={(v) => updateShop({ whatsapp: v })}
          type="tel"
          placeholder="03001234567"
        />
        <VoiceInput
          label={t.address}
          value={settings.shop.address}
          onChange={(v) => updateShop({ address: v })}
          multiline
          placeholder={isUr ? 'مکمل پتہ' : 'Full address'}
        />
        <VoiceInput
          label={`${t.city} (${t.optional})`}
          value={settings.shop.city}
          onChange={(v) => updateShop({ city: v })}
          placeholder={isUr ? 'شہر' : 'City'}
        />
        <VoiceInput
          label={`${t.email} (${t.optional})`}
          value={settings.shop.email}
          onChange={(v) => updateShop({ email: v })}
          type="email"
          placeholder="you@example.com"
        />
      </section>

      {/* ============ APP SETTINGS ============ */}
      <section className="settings-card">
        <div className="card-head">
          <span className="card-icon">⚙️</span>
          <div>
            <h2>{t.appSettings}</h2>
            <p className="card-hint">{t.appSettingsHint}</p>
          </div>
        </div>

        {/* Theme */}
        <div className="setting-row">
          <span className="setting-label">{t.theme}</span>
          <div className="segmented">
            <button
              className={settings.theme === 'light' ? 'active' : ''}
              onClick={() => updateSettings({ theme: 'light' })}
            >
              ☀️ {t.light}
            </button>
            <button
              className={settings.theme === 'dark' ? 'active' : ''}
              onClick={() => updateSettings({ theme: 'dark' })}
            >
              🌙 {t.dark}
            </button>
          </div>
        </div>

        {/* Language */}
        <div className="setting-row">
          <span className="setting-label">{t.language}</span>
          <div className="segmented">
            <button
              className={settings.language === 'en' ? 'active' : ''}
              onClick={() => updateSettings({ language: 'en' })}
            >
              English
            </button>
            <button
              className={settings.language === 'ur' ? 'active' : ''}
              onClick={() => updateSettings({ language: 'ur' })}
            >
              اردو
            </button>
          </div>
        </div>

        {/* Currency */}
        <div className="setting-row">
          <span className="setting-label">{t.currency}</span>
          <select
            value={settings.currency}
            onChange={(e) => updateSettings({ currency: e.target.value })}
            className="setting-select"
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* ============ BACKUP ============ */}
      <section className="settings-card">
        <div className="card-head">
          <span className="card-icon">💾</span>
          <div>
            <h2>{t.backup}</h2>
            <p className="card-hint">{t.backupHint}</p>
          </div>
        </div>

        <div className="btn-row">
          <button className="btn btn-ghost" onClick={exportBackup}>
            ⬇️ {t.export}
          </button>
          <label className="btn btn-ghost">
            ⬆️ {importing ? '...' : t.import}
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              hidden
            />
          </label>
        </div>
      </section>

      {/* ============ DANGER ============ */}
      <section className="settings-card danger">
        <div className="card-head">
          <span className="card-icon">⚠️</span>
          <div>
            <h2>{t.danger}</h2>
            <p className="card-hint">{t.dangerHint}</p>
          </div>
        </div>

        <button className="btn btn-danger" onClick={handleClear}>
          🗑️ {t.clear}
        </button>
      </section>

      <p className="settings-footer">
        {isUr
          ? '🔒 تمام ڈیٹا آپ کے ڈیوائس پر محفوظ ہے'
          : '🔒 All data is stored locally on your device'}
      </p>
    </div>
  );
}