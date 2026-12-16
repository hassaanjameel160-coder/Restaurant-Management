import { ShieldCheck, CreditCard, Lock, CheckCircle2, AlertTriangle } from 'lucide-react';

export const SANDBOX_PRESETS = [
  {
    id: 'VISA_4242',
    label: 'Demo Visa •••• 4242',
    brand: 'VISA (Sandbox)',
    maskedNumber: '••••  ••••  ••••  4242',
    expiry: '12/28',
    outcomeText: 'Simulates an instant approved payment',
    success: true,
  },
  {
    id: 'MASTERCARD_5555',
    label: 'Demo Mastercard •••• 5555',
    brand: 'MASTERCARD (Sandbox)',
    maskedNumber: '••••  ••••  ••••  5555',
    expiry: '08/29',
    outcomeText: 'Simulates an instant approved payment',
    success: true,
  },
  {
    id: 'DECLINED_0002',
    label: 'Demo Declined Card •••• 0002',
    brand: 'TEST DECLINE (Sandbox)',
    maskedNumber: '••••  ••••  ••••  0002',
    expiry: '01/27',
    outcomeText: 'Simulates a declined gateway response (for testing error handling)',
    success: false,
  },
];

export default function MockPaymentBox({ selectedPreset, onSelectPreset, customerName, amount }) {
  const active = SANDBOX_PRESETS.find((p) => p.id === selectedPreset) || SANDBOX_PRESETS[0];

  return (
    <div className="mock-gateway-box">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#9c4b00' }}>
          <Lock size={16} />
          <span>SpicePay Sandbox Gateway</span>
        </div>
        <span className="badge badge-pending">Demo Mode Only</span>
      </div>

      <p style={{ fontSize: '0.84rem', color: '#7c4a12', marginTop: 8 }}>
        This is a simulated online checkout for demonstration. <strong>Do not enter real card numbers</strong> — choose a pre-configured sandbox test card below.
      </p>

      <div className="mock-card-preview">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="mock-card-chip" />
          <span style={{ fontSize: '0.78rem', fontWeight: 700, opacity: 0.9, letterSpacing: '0.06em' }}>
            {active.brand}
          </span>
        </div>
        <div style={{ fontSize: '1.15rem', letterSpacing: '0.14em', fontWeight: 600, marginBottom: 14 }}>
          {active.maskedNumber}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', opacity: 0.88 }}>
          <div>
            <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', opacity: 0.7 }}>Cardholder</div>
            <div>{(customerName || 'DEMO CUSTOMER').toUpperCase()}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', opacity: 0.7 }}>Expires</div>
            <div>{active.expiry}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', opacity: 0.7 }}>Charge</div>
            <div>${Number(amount || 0).toFixed(2)}</div>
          </div>
        </div>
      </div>

      <div className="form-group" style={{ marginBottom: 8 }}>
        <label className="form-label">Select Sandbox Test Card</label>
        <div style={{ display: 'grid', gap: 8 }}>
          {SANDBOX_PRESETS.map((preset) => (
            <label
              key={preset.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 8,
                border: selectedPreset === preset.id ? '1.5px solid var(--primary)' : '1px solid var(--border)',
                background: selectedPreset === preset.id ? '#fff' : 'rgba(255,255,255,0.7)',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="radio"
                  name="mockCardPreset"
                  value={preset.id}
                  checked={selectedPreset === preset.id}
                  onChange={() => onSelectPreset(preset.id)}
                />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <CreditCard size={15} /> {preset.label}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{preset.outcomeText}</div>
                </div>
              </div>
              {preset.success ? (
                <CheckCircle2 size={17} color="#2b8a3e" />
              ) : (
                <AlertTriangle size={17} color="#c92a2a" />
              )}
            </label>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 6 }}>
        <ShieldCheck size={14} color="#2b8a3e" />
        <span>Zero real PAN or CVV data is collected, transmitted, or stored.</span>
      </div>
    </div>
  );
}
