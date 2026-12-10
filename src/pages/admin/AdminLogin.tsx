import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

interface AdminLoginProps {
  onBackToSite: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onBackToSite }) => {
  const { login, resetPassword, error, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStatus, setForgotStatus] = useState<string | null>(null);
  const [forgotError, setForgotError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;

    setLoading(true);
    clearError();
    try {
      await login(email, password);
    } catch {
      // Handled in AuthContext
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setForgotStatus(null);
    setForgotError(null);
    try {
      await resetPassword(forgotEmail);
      setForgotStatus('Nếu email tồn tại trong hệ thống, hướng dẫn đặt lại mật khẩu sẽ được gửi.');
    } catch (err: any) {
      setForgotError(err?.message || 'Không thể xử lý yêu cầu đặt lại mật khẩu lúc này.');
    }
  };

  return (
    <div className="admin-login-wrapper">
      <div className="admin-login-box">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
          <div className="wordmark-mark" style={{ width: '34px', height: '34px', fontSize: '20px' }}>
            L.
          </div>
          <div>
            <div className="mono" style={{ fontSize: '10px', color: 'var(--accent)' }}>
              PRIVATE EDITORIAL WORKSPACE
            </div>
            <div style={{ fontWeight: 700, fontSize: '15px', letterSpacing: '-0.02em' }}>
              PORTFOLIO CMS
            </div>
          </div>
        </div>

        <h1 style={{ fontSize: '24px', letterSpacing: '-0.04em', margin: '0 0 6px' }}>
          Đăng nhập quản trị
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: '13px', margin: '0 0 22px', lineHeight: 1.5 }}>
          Vui lòng xác thực tài khoản quản trị viên để chỉnh sửa nội dung website và hồ sơ năng lực.
        </p>

        {/* Error message */}
        {error && (
          <div
            style={{
              background: '#f8e9e4',
              border: '1px solid #e58a6c',
              color: '#8b2b13',
              padding: '12px 14px',
              fontSize: '13px',
              marginBottom: '20px',
              lineHeight: 1.5,
            }}
          >
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          <div className="admin-input-group">
            <label htmlFor="admin-email">Email quản trị</label>
            <input
              id="admin-email"
              type="email"
              className="admin-input"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="admin-input-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label htmlFor="admin-password" style={{ margin: 0 }}>Mật khẩu</label>
              <button
                type="button"
                onClick={() => {
                  setForgotEmail(email);
                  setForgotStatus(null);
                  setForgotError(null);
                  setShowForgotModal(true);
                }}
                className="mono"
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--muted)',
                  cursor: 'pointer',
                  fontSize: '10px',
                  padding: 0,
                  textDecoration: 'underline',
                }}
              >
                Quên mật khẩu?
              </button>
            </div>
            <input
              id="admin-password"
              type="password"
              className="admin-input"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="admin-button"
            style={{ width: '100%', marginTop: '6px' }}
            disabled={loading}
          >
            {loading ? 'Đang xác thực...' : 'Đăng nhập CMS ↗'}
          </button>
        </form>

        {/* Footer info */}
        <div style={{ marginTop: '26px', paddingTop: '18px', borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            type="button"
            onClick={onBackToSite}
            className="text-link mono"
            style={{ fontSize: '11px', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
          >
            ← Về website công khai
          </button>
          <span className="mono" style={{ fontSize: '10px', color: 'var(--muted)' }}>
            PROTECTED ACCESS
          </span>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="admin-modal-backdrop" onClick={() => setShowForgotModal(false)}>
          <div
            className="admin-modal-card"
            style={{ maxWidth: '420px', padding: '30px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="eyebrow mono">KHÔI PHỤC MẬT KHẨU</div>
            <h3 style={{ fontSize: '20px', margin: '12px 0 10px' }}>
              Đặt lại mật khẩu quản trị
            </h3>
            <p style={{ color: 'var(--muted)', fontSize: '13px', margin: '0 0 20px', lineHeight: 1.5 }}>
              Nhập địa chỉ email quản trị của bạn để nhận liên kết đặt lại mật khẩu.
            </p>

            {forgotStatus && (
              <div
                style={{
                  background: '#edf3ed',
                  border: '1px solid #9bb59c',
                  color: '#2d5030',
                  padding: '10px 14px',
                  fontSize: '13px',
                  marginBottom: '16px',
                }}
              >
                {forgotStatus}
              </div>
            )}

            {forgotError && (
              <div
                style={{
                  background: '#f8e9e4',
                  border: '1px solid #e58a6c',
                  color: '#8b2b13',
                  padding: '10px 14px',
                  fontSize: '13px',
                  marginBottom: '16px',
                }}
              >
                {forgotError}
              </div>
            )}

            <form onSubmit={handleResetPassword}>
              <div className="admin-input-group">
                <label>Email tài khoản</label>
                <input
                  type="email"
                  className="admin-input"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="admin@example.com"
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button
                  type="button"
                  className="admin-button admin-button-secondary"
                  onClick={() => setShowForgotModal(false)}
                >
                  Đóng
                </button>
                <button type="submit" className="admin-button">
                  Gửi liên kết
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
