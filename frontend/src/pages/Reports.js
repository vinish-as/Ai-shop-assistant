import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  FaDownload, FaCalendarAlt, FaFilter, FaChartLine, 
  FaChartBar, FaChartPie, FaBoxes, FaShoppingCart,
  FaArrowUp, FaArrowDown, FaFileExport, FaPrint
} from 'react-icons/fa';

function Reports() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('week');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [reportType, setReportType] = useState('overview');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
      
      // Extract unique categories
      const uniqueCategories = [...new Set(response.data.map(p => p.category))];
      setCategories(uniqueCategories);
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  // Calculate Statistics
  const totalProducts = products.length;
  const totalCategories = categories.length;
  const totalStock = products.reduce((sum, p) => sum + (p.stock || 0), 0);
  const totalValue = products.reduce((sum, p) => {
    const avgPrice = p.prices.reduce((acc, curr) => acc + curr.price, 0) / p.prices.length;
    return sum + (avgPrice * (p.stock || 0));
  }, 0);

  const lowStockItems = products.filter(p => p.stock > 0 && p.stock < 10).length;
  const outOfStockItems = products.filter(p => p.stock === 0).length;
  const inStockItems = products.filter(p => p.stock > 10).length;

  // Category-wise distribution
  const categoryDistribution = categories.map(category => {
    const categoryProducts = products.filter(p => p.category === category);
    const totalValue = categoryProducts.reduce((sum, p) => {
      const avgPrice = p.prices.reduce((acc, curr) => acc + curr.price, 0) / p.prices.length;
      return sum + (avgPrice * (p.stock || 0));
    }, 0);
    
    return {
      category,
      count: categoryProducts.length,
      stock: categoryProducts.reduce((sum, p) => sum + (p.stock || 0), 0),
      value: totalValue
    };
  }).sort((a, b) => b.value - a.value);

  // Top products by value
  const topProducts = [...products]
    .map(p => ({
      name: p.productName,
      category: p.category,
      avgPrice: p.prices.reduce((acc, curr) => acc + curr.price, 0) / p.prices.length,
      stock: p.stock || 0,
      value: (p.prices.reduce((acc, curr) => acc + curr.price, 0) / p.prices.length) * (p.stock || 0)
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // Price range distribution
  const priceRanges = {
    low: products.filter(p => {
      const avgPrice = p.prices.reduce((acc, curr) => acc + curr.price, 0) / p.prices.length;
      return avgPrice < 50;
    }).length,
    medium: products.filter(p => {
      const avgPrice = p.prices.reduce((acc, curr) => acc + curr.price, 0) / p.prices.length;
      return avgPrice >= 50 && avgPrice < 200;
    }).length,
    high: products.filter(p => {
      const avgPrice = p.prices.reduce((acc, curr) => acc + curr.price, 0) / p.prices.length;
      return avgPrice >= 200;
    }).length
  };

  const handleExport = (format) => {
    alert(`Exporting as ${format}...`);
    // Implement actual export functionality
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading reports...</p>
      </div>
    );
  }

  return (
    <div className="reports-container">
      {/* Header */}
      <div className="reports-header">
        <div className="header-left">
          <h1>📊 Reports & Analytics</h1>
          <p>Get insights into your inventory and sales performance</p>
        </div>
        <div className="header-actions">
          <button className="btn-export" onClick={() => handleExport('PDF')}>
            <FaFileExport /> Export PDF
          </button>
          <button className="btn-print" onClick={() => window.print()}>
            <FaPrint /> Print
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="reports-filters">
        <div className="filter-group">
          <FaCalendarAlt className="filter-icon" />
          <select value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>

        <div className="filter-group">
          <FaFilter className="filter-icon" />
          <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <FaChartLine className="filter-icon" />
          <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
            <option value="overview">Overview</option>
            <option value="inventory">Inventory Report</option>
            <option value="sales">Sales Report</option>
            <option value="categories">Category Analysis</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon blue">
            <FaBoxes />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Total Products</span>
            <span className="kpi-value">{totalProducts}</span>
            <span className="kpi-trend positive">
              <FaArrowUp /> +12% from last month
            </span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon purple">
            <FaShoppingCart />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Categories</span>
            <span className="kpi-value">{totalCategories}</span>
            <span className="kpi-trend neutral">Stable</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon green">
            <FaChartLine />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Total Stock</span>
            <span className="kpi-value">{totalStock} units</span>
            <span className="kpi-trend positive">
              <FaArrowUp /> +5% from last month
            </span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon orange">
            <FaChartBar />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Inventory Value</span>
            <span className="kpi-value">₹{totalValue.toLocaleString()}</span>
            <span className="kpi-trend positive">
              <FaArrowUp /> +8% from last month
            </span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Stock Status Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>Stock Status</h3>
            <span className="chart-date">{new Date().toLocaleDateString()}</span>
          </div>
          <div className="stock-status">
            <div className="status-item">
              <div className="status-bar">
                <div className="status-fill in-stock" style={{ width: `${(inStockItems / totalProducts) * 100}%` }}></div>
              </div>
              <div className="status-info">
                <span className="status-label">In Stock ({inStockItems})</span>
                <span className="status-value">{((inStockItems / totalProducts) * 100).toFixed(1)}%</span>
              </div>
            </div>
            <div className="status-item">
              <div className="status-bar">
                <div className="status-fill low-stock" style={{ width: `${(lowStockItems / totalProducts) * 100}%` }}></div>
              </div>
              <div className="status-info">
                <span className="status-label">Low Stock ({lowStockItems})</span>
                <span className="status-value">{((lowStockItems / totalProducts) * 100).toFixed(1)}%</span>
              </div>
            </div>
            <div className="status-item">
              <div className="status-bar">
                <div className="status-fill out-stock" style={{ width: `${(outOfStockItems / totalProducts) * 100}%` }}></div>
              </div>
              <div className="status-info">
                <span className="status-label">Out of Stock ({outOfStockItems})</span>
                <span className="status-value">{((outOfStockItems / totalProducts) * 100).toFixed(1)}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Category Distribution */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>Category Distribution</h3>
            <FaChartPie className="chart-icon" />
          </div>
          <div className="category-distribution">
            {categoryDistribution.slice(0, 5).map((cat, index) => (
              <div key={cat.category} className="category-item">
                <div className="category-info">
                  <span className="category-name">{cat.category}</span>
                  <span className="category-count">{cat.count} items</span>
                </div>
                <div className="category-bar">
                  <div 
                    className="category-fill" 
                    style={{ 
                      width: `${(cat.count / totalProducts) * 100}%`,
                      background: `hsl(${index * 45}, 70%, 60%)`
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Price Range Distribution */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>Price Range Distribution</h3>
          </div>
          <div className="price-distribution">
            <div className="price-item">
              <span className="price-label">Low (Under ₹50)</span>
              <div className="price-bar">
                <div className="price-fill low" style={{ width: `${(priceRanges.low / totalProducts) * 100}%` }}></div>
              </div>
              <span className="price-value">{priceRanges.low} items</span>
            </div>
            <div className="price-item">
              <span className="price-label">Medium (₹50 - ₹200)</span>
              <div className="price-bar">
                <div className="price-fill medium" style={{ width: `${(priceRanges.medium / totalProducts) * 100}%` }}></div>
              </div>
              <span className="price-value">{priceRanges.medium} items</span>
            </div>
            <div className="price-item">
              <span className="price-label">High (Above ₹200)</span>
              <div className="price-bar">
                <div className="price-fill high" style={{ width: `${(priceRanges.high / totalProducts) * 100}%` }}></div>
              </div>
              <span className="price-value">{priceRanges.high} items</span>
            </div>
          </div>
        </div>

        {/* Top Products */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>Top Products by Value</h3>
          </div>
          <div className="top-products-list">
            {topProducts.map((product, index) => (
              <div key={index} className="top-product-item">
                <div className="rank">{index + 1}</div>
                <div className="product-details">
                  <h4>{product.name}</h4>
                  <span className="product-category">{product.category}</span>
                </div>
                <div className="product-stats">
                  <span className="product-value">₹{product.value.toLocaleString()}</span>
                  <span className="product-stock">{product.stock} units</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Table */}
      <div className="detailed-report">
        <h3>Category-wise Breakdown</h3>
        <div className="table-responsive">
          <table className="report-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Products</th>
                <th>Total Stock</th>
                <th>Avg Price</th>
                <th>Total Value</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {categoryDistribution.map((cat, index) => (
                <tr key={cat.category}>
                  <td>
                    <span className="category-badge" style={{ background: `hsl(${index * 45}, 70%, 60%)` }}>
                      {cat.category}
                    </span>
                  </td>
                  <td>{cat.count}</td>
                  <td>{cat.stock} units</td>
                  <td>
                    ₹{products
                      .filter(p => p.category === cat.category)
                      .reduce((acc, p) => acc + (p.prices.reduce((a, c) => a + c.price, 0) / p.prices.length), 0) / cat.count
                      .toFixed(2)}
                  </td>
                  <td>₹{cat.value.toLocaleString()}</td>
                  <td>
                    <span className={`status-badge ${cat.stock === 0 ? 'danger' : cat.stock < 50 ? 'warning' : 'success'}`}>
                      {cat.stock === 0 ? 'Critical' : cat.stock < 50 ? 'Low' : 'Healthy'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Download Section */}
      <div className="download-section">
        <h3>Download Reports</h3>
        <div className="download-options">
          <button className="download-btn" onClick={() => handleExport('CSV')}>
            <FaDownload /> Download as CSV
          </button>
          <button className="download-btn" onClick={() => handleExport('Excel')}>
            <FaDownload /> Download as Excel
          </button>
          <button className="download-btn" onClick={() => handleExport('PDF')}>
            <FaDownload /> Download as PDF
          </button>
        </div>
      </div>
    </div>
  );
}

export default Reports;