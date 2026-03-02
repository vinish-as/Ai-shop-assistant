import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { FaBoxes, FaComments, FaShoppingCart, FaChartLine, FaStore, FaUser } from 'react-icons/fa';

function ShopDashboard({ user }) {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCategories: 0,
    totalStock: 0,
    lowStockItems: 0
  });
  const [recentProducts, setRecentProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/products');
      const products = response.data;
      
      // Calculate stats
      const categories = [...new Set(products.map(p => p.category))];
      const totalStock = products.reduce((sum, p) => sum + (p.stock || 0), 0);
      const lowStock = products.filter(p => p.stock > 0 && p.stock < 10).length;
      
      setStats({
        totalProducts: products.length,
        totalCategories: categories.length,
        totalStock: totalStock,
        lowStockItems: lowStock
      });
      
      // Get recent products (last 5)
      setRecentProducts(products.slice(0, 5));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Welcome Banner */}
      <div className="welcome-banner">
        <div className="welcome-content">
          <h1>Welcome back, {user?.name}! 👋</h1>
          <p className="shop-name">
            <FaStore /> {user?.shopName}
          </p>
          <p className="welcome-text">
            Manage your shop inventory and assist customers with the AI chatbot
          </p>
        </div>
        <div className="welcome-illustration">
          <div className="floating-cart">🛒</div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon products-icon">
            <FaBoxes />
          </div>
          <div className="stat-details">
            <h3>{stats.totalProducts}</h3>
            <p>Total Products</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon categories-icon">
            <FaShoppingCart />
          </div>
          <div className="stat-details">
            <h3>{stats.totalCategories}</h3>
            <p>Categories</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stock-icon">
            <FaChartLine />
          </div>
          <div className="stat-details">
            <h3>{stats.totalStock}</h3>
            <p>Total Stock</p>
          </div>
        </div>

        <div className="stat-card">
          <div className={`stat-icon alert-icon ${stats.lowStockItems > 0 ? 'has-alert' : ''}`}>
            ⚠️
          </div>
          <div className="stat-details">
            <h3>{stats.lowStockItems}</h3>
            <p>Low Stock Items</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions-section">
        <h2>Quick Actions</h2>
        <div className="quick-actions-grid">
          <Link to="/admin" className="action-card">
            <div className="action-icon">📦</div>
            <h3>Manage Inventory</h3>
            <p>Add, edit or remove products</p>
          </Link>

          <Link to="/chatbot" className="action-card">
            <div className="action-icon">💬</div>
            <h3>Chat with Customers</h3>
            <p>Test the AI chatbot assistant</p>
          </Link>

          <div className="action-card" onClick={() => window.location.href = '/admin#add'}>
            <div className="action-icon">➕</div>
            <h3>Add New Product</h3>
            <p>Quickly add a product to inventory</p>
          </div>

          <div className="action-card">
            <div className="action-icon">📊</div>
            <h3>View Reports</h3>
            <p>Analyze your shop performance</p>
          </div>
        </div>
      </div>

      {/* Recent Products & Activity */}
      <div className="recent-activity-section">
        <div className="recent-products">
          <h2>Recent Products</h2>
          <div className="products-mini-list">
            {recentProducts.length > 0 ? (
              recentProducts.map(product => (
                <div key={product._id} className="mini-product-card">
                  <div className="mini-product-info">
                    <h4>{product.productName}</h4>
                    <span className="mini-category">{product.category}</span>
                  </div>
                  <div className="mini-product-prices">
                    {product.prices.slice(0, 2).map((price, idx) => (
                      <span key={idx} className="mini-price">
                        {price.quantity}: ₹{price.price}
                      </span>
                    ))}
                    {product.prices.length > 2 && <span className="more-prices">+{product.prices.length - 2} more</span>}
                  </div>
                  <span className={`mini-stock ${product.stock < 10 ? 'low-stock' : ''}`}>
                    Stock: {product.stock || 0}
                  </span>
                </div>
              ))
            ) : (
              <p className="no-products">No products yet. Start adding some!</p>
            )}
          </div>
          <Link to="/admin" className="view-all-link">
            View All Products →
          </Link>
        </div>

        <div className="shop-info-card">
          <h2>Shop Information</h2>
          <div className="shop-details">
            <div className="detail-item">
              <FaUser className="detail-icon" />
              <div>
                <label>Owner Name</label>
                <p>{user?.name}</p>
              </div>
            </div>
            <div className="detail-item">
              <FaStore className="detail-icon" />
              <div>
                <label>Shop Name</label>
                <p>{user?.shopName}</p>
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-icon">📧</div>
              <div>
                <label>Email</label>
                <p>{user?.email}</p>
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-icon">📅</div>
              <div>
                <label>Member Since</label>
                <p>{new Date().toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          <div className="tips-section">
            <h3>💡 Pro Tips</h3>
            <ul>
              <li>Keep your inventory updated for accurate chatbot responses</li>
              <li>Add multiple price options for different quantities</li>
              <li>Monitor low stock items to avoid running out</li>
              <li>Test the chatbot regularly with different queries</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ShopDashboard;