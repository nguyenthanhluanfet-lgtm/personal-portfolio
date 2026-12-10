import React from 'react';

interface HeaderProps {
  onNavigateHome?: () => void;
  isDetailPage?: boolean;
  brandName?: string;
  monogram?: string;
}

export const Header: React.FC<HeaderProps> = ({
  onNavigateHome,
  isDetailPage,
  brandName,
  monogram,
}) => {
  return (
    <header className="page-shell topbar">
      <a
        className="wordmark"
        href="/"
        onClick={(e) => {
          if (onNavigateHome) {
            e.preventDefault();
            onNavigateHome();
          }
        }}
        aria-label="Về đầu trang"
      >
        <span className="wordmark-mark">{monogram?.trim() || 'L.'}</span>
        <span>{brandName?.trim() || 'NGUYỄN THÀNH LUÂN'}</span>
      </a>
      <nav className="nav" aria-label="Điều hướng chính">
        <a
          href={isDetailPage ? '/#work' : '#work'}
          onClick={(e) => {
            if (isDetailPage && onNavigateHome) {
              e.preventDefault();
              onNavigateHome();
              setTimeout(() => {
                document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }
          }}
        >
          Hồ sơ
        </a>
        <a
          href={isDetailPage ? '/#about' : '#about'}
          onClick={(e) => {
            if (isDetailPage && onNavigateHome) {
              e.preventDefault();
              onNavigateHome();
              setTimeout(() => {
                document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }
          }}
        >
          Giới thiệu
        </a>
        <a
          href={isDetailPage ? '/#skills' : '#skills'}
          onClick={(e) => {
            if (isDetailPage && onNavigateHome) {
              e.preventDefault();
              onNavigateHome();
              setTimeout(() => {
                document.getElementById('skills')?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }
          }}
        >
          Kỹ năng
        </a>
        <a
          className="nav-contact"
          href={isDetailPage ? '/#contact' : '#contact'}
          onClick={(e) => {
            if (isDetailPage && onNavigateHome) {
              e.preventDefault();
              onNavigateHome();
              setTimeout(() => {
                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }
          }}
        >
          Liên hệ ↗
        </a>
      </nav>
    </header>
  );
};
