import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { FaEdit, FaTrash } from 'react-icons/fa';

function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    productName: '',
    category: '',
    prices: [{ quantity: '1kg', price: '' }],
    stock: ''
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePriceChange = (index, field, value) => {
    const updatedPrices = [...formData.prices];
    updatedPrices[index][field] = value;
    setFormData({
      ...formData,
      prices: updatedPrices
    });
  };

  const addPriceField = () => {
    setFormData({
      ...formData,
      prices: [...formData.prices, { quantity: '', price: '' }]
    });
  };

  const removePriceField = (index) => {
    const updatedPrices = formData.prices.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      prices: updatedPrices
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, formData);
        alert('Product updated successfully!');
      } else {
        await api.post('/products', formData);
        alert('Product added successfully!');
      }
      
      // Reset form
      setFormData({
        productName: '',
        category: '',
        prices: [{ quantity: '1kg', price: '' }],
        stock: ''
      });
      setEditingProduct(null);
      fetchProducts();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving product');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      productName: product.productName,
      category: product.category,
      prices: product.prices,
      stock: product.stock
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/products/${id}`);
        alert('Product deleted successfully!');
        fetchProducts();
      } catch (error) {
        alert('Error deleting product');
      }
    }
  };

  const getStockBadgeClass = (stock) => {
    if (stock === 0) return 'stock-out';
    if (stock < 10) return 'stock-low';
    return '';
  };

  return (
    <div className="admin-dashboard">
      <h2>Admin Dashboard</h2>
      
      <div className="add-product-form">
        <h3>{editingProduct ? '✏️ Edit Product' : '➕ Add New Product'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Product Name:</label>
            <input
              type="text"
              name="productName"
              value={formData.productName}
              onChange={handleInputChange}
              placeholder="e.g., Sugar, Rice, Oil"
              required
            />
          </div>

          <div className="form-group">
            <label>Category:</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              required
            >
              <option value="">Select Category</option>
              <option value="Groceries">🥘 Groceries</option>
              <option value="Dairy">🥛 Dairy</option>
              <option value="Beverages">☕ Beverages</option>
              <option value="Snacks">🍪 Snacks</option>
              <option value="Household">🧹 Household</option>
              <option value="Personal Care">🧴 Personal Care</option>
            </select>
          </div>

          <div className="form-group">
            <label>Prices:</label>
            {formData.prices.map((price, index) => (
              <div key={index} className="price-inputs">
                <input
                  type="text"
                  placeholder="Quantity (e.g., 1kg, 500g, 1 litre)"
                  value={price.quantity}
                  onChange={(e) => handlePriceChange(index, 'quantity', e.target.value)}
                  required
                />
                <input
                  type="number"
                  placeholder="Price in ₹"
                  value={price.price}
                  onChange={(e) => handlePriceChange(index, 'price', e.target.value)}
                  required
                  min="0"
                  step="0.01"
                />
                {formData.prices.length > 1 && (
                  <button
                    type="button"
                    className="remove-price-btn"
                    onClick={() => removePriceField(index)}
                    title="Remove price option"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
            <button type="button" className="add-price-btn" onClick={addPriceField}>
              + Add Another Price Option
            </button>
          </div>

          <div className="form-group">
            <label>Stock Quantity (optional):</label>
            <input
              type="number"
              name="stock"
              value={formData.stock}
              onChange={handleInputChange}
              min="0"
              placeholder="Enter stock quantity"
            />
          </div>

          <button type="submit" className="submit-btn">
            {editingProduct ? '✏️ Update Product' : '➕ Add Product'}
          </button>
          
          {editingProduct && (
            <button
              type="button"
              className="submit-btn"
              style={{
                background: 'linear-gradient(135deg, #718096 0%, #4a5568 100%)',
                marginTop: '10px'
              }}
              onClick={() => {
                setEditingProduct(null);
                setFormData({
                  productName: '',
                  category: '',
                  prices: [{ quantity: '1kg', price: '' }],
                  stock: ''
                });
              }}
            >
              ❌ Cancel Edit
            </button>
          )}
        </form>
      </div>

      <div className="products-list">
        <h3>📦 Products List ({products.length} items)</h3>
        {products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#718096' }}>
            <p style={{ fontSize: '1.2rem' }}>No products yet. Add your first product above! 👆</p>
          </div>
        ) : (
          <div className="products-grid">
            {products.map(product => (
              <div key={product._id} className="product-card">
                <div className="product-info">
                  <h3>{product.productName}</h3>
                  <p>
                    {product.category === 'Groceries' && '🥘'}
                    {product.category === 'Dairy' && '🥛'}
                    {product.category === 'Beverages' && '☕'}
                    {product.category === 'Snacks' && '🍪'}
                    {product.category === 'Household' && '🧹'}
                    {product.category === 'Personal Care' && '🧴'} {product.category}
                  </p>
                  <div className="product-prices">
                    {product.prices.map((price, index) => (
                      <span key={index} className="price-tag">
                        {price.quantity}: ₹{price.price}
                      </span>
                    ))}
                  </div>
                  {product.stock !== undefined && product.stock !== null && (
                    <span className={`stock-badge ${getStockBadgeClass(product.stock)}`}>
                      📊 Stock: {product.stock} units
                      {product.stock === 0 && ' (Out of Stock)'}
                      {product.stock < 10 && product.stock > 0 && ' (Low Stock)'}
                    </span>
                  )}
                </div>
                <div className="product-actions">
                  <button className="edit-btn" onClick={() => handleEdit(product)}>
                    <FaEdit /> Edit
                  </button>
                  <button className="delete-btn" onClick={() => handleDelete(product._id)}>
                    <FaTrash /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;