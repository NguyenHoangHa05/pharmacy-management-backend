import { Link, NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import "./Header.css";
import { useAuth } from "../../context/AuthContext/AuthContext.jsx";
import { setAuthToken, getCart } from "../../api";

const CATEGORIES_MENU = [
  { 
    id: 1, 
    name: "Thuốc Điều Trị & Hạ Sốt", 
    icon: "💊", 
    key: "thuoc",
    desc: "Giảm đau, hạ sốt, đặc trị cảm cúm, kháng sinh & tiêu hóa"
  },
  { 
    id: 2, 
    name: "Vitamin & Thực Phẩm Chức Năng", 
    icon: "🌿", 
    key: "vitamin",
    desc: "Bổ sung vi chất, Omega-3, Canxi, Collagen & tăng đề kháng"
  },
  { 
    id: 3, 
    name: "Chăm Sóc Sức Khỏe & Vệ Sinh", 
    icon: "🧴", 
    key: "cham-soc",
    desc: "Khẩu trang y tế, nước súc miệng, xịt mũi & gel kháng khuẩn"
  },
  { 
    id: 4, 
    name: "Thiết Bị Y Tế & Máy Đo Sức Khỏe", 
    icon: "🩺", 
    key: "thiet-bi",
    desc: "Máy đo huyết áp, đo đường huyết, nhiệt kế & máy xông mũi"
  },
];

const HEALTH_FUNCTIONS_MENU = [
  { name: "Hạ sốt & Cảm cúm", keyword: "Panadol", icon: "🌡️", desc: "Giảm nhanh cơn sốt & triệu chứng cảm" },
  { name: "Tiêu hóa & Dạ dày", keyword: "Berberin", icon: "🧪", desc: "Hỗ trợ men vi sinh, tiêu hóa êm bụng" },
  { name: "Bổ mắt & Trí não", keyword: "Omega", icon: "👁️", desc: "Tăng cường thị lực & minh mẫn trí não" },
  { name: "Xương khớp & Canxi", keyword: "Canxi", icon: "🦴", desc: "Giúp chắc khỏe xương & khớp dẻo dai" },
  { name: "Đo Huyết áp & Nhiệt độ", keyword: "Omron", icon: "🩺", desc: "Theo dõi chỉ số sinh hiệu chính xác" },
  { name: "Kháng khuẩn & Khẩu trang", keyword: "Khẩu trang", icon: "😷", desc: "Bảo vệ đường hô hấp & vệ sinh y tế" }
];

export default function Header() {
  const { logout, user } = useAuth() ?? {};
  const nav = useNavigate();
  const [cartCount, setCartCount] = useState(0);

  // State quản lý Mega Menu Dropdown cho Sản Phẩm
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("category"); // 'category' hoặc 'function'
  const menuRef = useRef(null);

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const data = await getCart();
        const totalQty = Array.isArray(data.cartItems)
          ? data.cartItems.reduce((s, it) => s + (Number(it.Qty) || 0), 0)
          : 0;
        setCartCount(totalQty);
      } catch {
        setCartCount(0);
      }
    };
    fetchCount();

    const handler = () => fetchCount();
    window.addEventListener('cart:updated', handler);
    return () => window.removeEventListener('cart:updated', handler);
  }, []);

  // Xử lý sự kiện click ngoài menu (Click Outside Event)
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    setAuthToken(null);
    logout();
    nav("/login");
  };

  const handleSelectCategory = (key) => {
    setIsMenuOpen(false);
    nav(`/shop?category=${key}`);
  };

  const handleSelectFunction = (keyword) => {
    setIsMenuOpen(false);
    nav(`/shop?search=${encodeURIComponent(keyword)}`);
  };

  const handleShowAllProducts = () => {
    setIsMenuOpen(false);
    nav("/shop");
  };

  // --- BỘ ICON SVG ---
  const IconProduct = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
  );
  const IconStore = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
  );
  const IconOrder = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
  );
  const IconProfile = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
  );
  const IconDisease = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>
  );
  const IconCart = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
  );
  const IconLogo = () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.5 20.5l10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7z"></path><path d="M8.5 8.5l7 7"></path></svg>
  );
  const IconChevronDown = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'transform 0.25s ease', transform: isMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}><polyline points="6 9 12 15 18 9"></polyline></svg>
  );

  return (
    <header className="site-header">
      <div className="header-container bar">
        
        {/* LOGO & BRAND */}
        <Link to="/shop" className="brand">
          <IconLogo /> 
          <span>Pharmacy</span>
        </Link>

        {/* MENU CHÍNH: Nút Sản Phẩm biến thành Mega Menu Dropdown */}
        <nav className="nav">
          <div className="nav-dropdown-wrapper" ref={menuRef}>
            <button 
              className={`nav-dropdown-trigger ${isMenuOpen ? "active" : ""}`}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <IconProduct /> <span>Sản phẩm</span> <IconChevronDown />
            </button>

            {/* MEGA MENU POPOVER HIỆU ỨNG THỦY TINH VỚI 2 TAB LỌC */}
            {isMenuOpen && (
              <div className="mega-menu-popover">
                {/* THANH CHUYỂN TAB TRONG POPUP */}
                <div className="mega-menu-tabs">
                  <button
                    className={`mega-tab-btn ${activeTab === "category" ? "active" : ""}`}
                    onClick={() => setActiveTab("category")}
                  >
                    📁 Tìm theo Chuyên Mục
                  </button>
                  <button
                    className={`mega-tab-btn ${activeTab === "function" ? "active" : ""}`}
                    onClick={() => setActiveTab("function")}
                  >
                    ⚡ Tìm theo Chức Năng
                  </button>
                </div>

                {/* NỘI DUNG TAB 1: CHUYÊN MỤC */}
                {activeTab === "category" && (
                  <div className="mega-menu-grid">
                    {CATEGORIES_MENU.map(cat => (
                      <div
                        key={cat.id}
                        className="mega-menu-item"
                        onClick={() => handleSelectCategory(cat.key)}
                      >
                        <span className="mega-item-icon">{cat.icon}</span>
                        <div className="mega-item-info">
                          <div className="mega-item-title">{cat.name}</div>
                          <div className="mega-item-desc">{cat.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* NỘI DUNG TAB 2: CHỨC NĂNG SỨC KHỎE */}
                {activeTab === "function" && (
                  <div className="mega-menu-grid two-cols">
                    {HEALTH_FUNCTIONS_MENU.map((fn, idx) => (
                      <div
                        key={idx}
                        className="mega-menu-item"
                        onClick={() => handleSelectFunction(fn.keyword)}
                      >
                        <span className="mega-item-icon">{fn.icon}</span>
                        <div className="mega-item-info">
                          <div className="mega-item-title">{fn.name}</div>
                          <div className="mega-item-desc">{fn.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* CHÂN MEGA MENU */}
                <div className="mega-menu-footer">
                  <button className="btn-show-all" onClick={handleShowAllProducts}>
                    🏠 Xem tất cả sản phẩm
                  </button>
                  <span className="footer-hint">Tích chọn hoặc bấm chọn danh mục để lọc nhanh</span>
                </div>
              </div>
            )}
          </div>

          <NavLink to="/he-thong-cua-hang" className={({ isActive }) => (isActive ? "active" : "")}>
            <IconStore /> <span>Hệ thống cửa hàng</span>
          </NavLink>
          
          <NavLink to="/orders" className={({ isActive }) => (isActive ? "active" : "")}>
            <IconOrder /> <span>Đơn hàng</span>
          </NavLink>
          
          <NavLink to="/diseases" className={({ isActive }) => (isActive ? "active" : "")}>
            <IconDisease /> <span>Tra cứu bệnh</span>
          </NavLink>
        </nav>

        {/* RIGHT ACTIONS */}
        <div className="right">
          <button id="cart-icon-button" className="btn ghost" onClick={() => nav("/cart")}>
            <IconCart /> Giỏ hàng
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
          
          {user ? (
            <>
              {(user?.Role === "pharmacist" || user?.role === "pharmacist" || user?.Role === "admin" || user?.role === "admin") && (
                <button className="btn ghost pharmacist-portal-btn" onClick={() => nav("/admin/chat")}>
                  🩺 Kênh Dược Sĩ
                </button>
              )}
              <span 
                className="user-name" 
                onClick={() => nav("/profile")} 
                style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}
              >
                <IconProfile /> 
                {user?.name || user?.email}
              </span>
              <button className="btn ghost logout-btn" onClick={handleLogout}>Đăng xuất</button>
            </>
          ) : (
            <button className="btn ghost" onClick={() => nav("/login")}>
              Đăng nhập
            </button>
          )}
        </div>
      </div>
    </header>
  );
}