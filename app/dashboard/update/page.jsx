'use client';

import React, { useState } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/firebase/config';
import './Update.css';

const UpdateProduct = () => {
  const [productId, setProductId] = useState('');
  const [formData, setFormData] = useState({
    Producto: '',
    PrecioCompra: '',
    PrecioVenta: '',
    Categoria: '',
    Stock: ''
  });
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const categorias = [
    'Electrónica',
    'Ropa',
    'Hogar',
    'Deportes',
    'Juguetes',
    'Alimentos',
    'Belleza',
    'Herramientas',
    'Mascotas',
    'Otros'
  ];

  // Buscar producto por ID
  const handleSearch = async () => {
    if (!productId.trim()) {
      setError('Por favor ingresa el ID del producto');
      return;
    }

    setSearchLoading(true);
    setError('');
    setSuccess(false);

    try {
      const productRef = doc(db, 'Productos', productId);
      const productSnap = await getDoc(productRef);

      if (productSnap.exists()) {
        const productData = productSnap.data();
        setFormData({
          Producto: productData.Producto || '',
          PrecioCompra: productData.PrecioCompra?.toString() || '',
          PrecioVenta: productData.PrecioVenta?.toString() || '',
          Categoria: productData.Categoria || '',
          Stock: productData.Stock?.toString() || ''
        });
        setIsEditing(true);
        setError('');
      } else {
        setError('No se encontró ningún producto con ese ID');
        resetForm();
      }
    } catch (error) {
      console.error('Error al buscar producto:', error);
      setError('Error al buscar el producto. Verifica el ID e intenta nuevamente.');
      resetForm();
    } finally {
      setSearchLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      Producto: '',
      PrecioCompra: '',
      PrecioVenta: '',
      Categoria: '',
      Stock: ''
    });
    setIsEditing(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
    setSuccess(false);
  };

  const validateForm = () => {
    if (!productId.trim()) {
      setError('Por favor ingresa el ID del producto');
      return false;
    }

    if (!formData.Producto || !formData.PrecioCompra || !formData.PrecioVenta || !formData.Categoria || !formData.Stock) {
      setError('Por favor completa todos los campos');
      return false;
    }

    if (parseFloat(formData.PrecioCompra) <= 0 || parseFloat(formData.PrecioVenta) <= 0) {
      setError('Los precios deben ser mayores a 0');
      return false;
    }

    if (parseInt(formData.Stock) < 0) {
      setError('El stock no puede ser negativo');
      return false;
    }

    if (parseFloat(formData.PrecioVenta) <= parseFloat(formData.PrecioCompra)) {
      setError('El precio de venta debe ser mayor al precio de compra');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const productRef = doc(db, 'Productos', productId);
      
      await updateDoc(productRef, {
        Producto: formData.Producto,
        PrecioCompra: parseFloat(formData.PrecioCompra),
        PrecioVenta: parseFloat(formData.PrecioVenta),
        Categoria: formData.Categoria,
        Stock: parseInt(formData.Stock),
        updatedAt: new Date()
      });

      setSuccess(true);
      
      setTimeout(() => {
        setProductId('');
        resetForm();
        setSuccess(false);
      }, 2000);

    } catch (error) {
      console.error('Error al actualizar producto:', error);
      setError('Error al actualizar el producto. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setProductId('');
    resetForm();
    setError('');
    setSuccess(false);
  };

  return (
    <div className="update-container">
      <div className="update-card">
        <div className="update-header">
          <h1 className="update-title">Actualizar Producto</h1>
          <p className="update-subtitle">
            Ingresa el ID del producto y modifica los campos que necesites
          </p>
        </div>

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div className="success-message">
            ✅ ¡Producto actualizado exitosamente!
          </div>
        )}

        <form className="update-form" onSubmit={handleSubmit}>
          {/* Campo ID siempre visible */}
          <div className="form-group id-group">
            <label htmlFor="productId" className="form-label">
              ID del Producto <span className="required">*</span>
            </label>
            <div className="id-input-group">
              <input
                type="text"
                id="productId"
                className="form-input id-input"
                placeholder="Ej: abc123def456..."
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                disabled={searchLoading || loading}
              />
              <button 
                type="button" 
                className="search-btn"
                onClick={handleSearch}
                disabled={searchLoading || loading || !productId.trim()}
              >
                {searchLoading ? 'Buscando...' : 'Cargar Datos'}
              </button>
              {isEditing && (
                <button 
                  type="button" 
                  className="clear-btn"
                  onClick={handleClear}
                  disabled={loading}
                >
                  ✕
                </button>
              )}
            </div>
            {isEditing && (
              <p className="success-hint">
                ✓ Producto cargado correctamente
              </p>
            )}
          </div>

          {/* Formulario siempre visible, habilitado solo cuando hay un producto cargado */}
          <div className={`form-fields ${!isEditing ? 'disabled' : ''}`}>
            <div className="form-group">
              <label htmlFor="nombre" className="form-label">
                Nombre del producto <span className="required">*</span>
              </label>
              <input
                type="text"
                id="Producto"
                name="Producto"
                value={formData.Producto}
                onChange={handleInputChange}
                className="form-input"
                placeholder="Ej. Laptop HP Pavilion"
                required
                disabled={!isEditing || loading}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="precioCompra" className="form-label">
                  Precio de compra <span className="required">*</span>
                </label>
                <div className="input-group">
                  <span className="input-group-text">$</span>
                  <input
                    type="number"
                    id="PrecioCompra"
                    name="PrecioCompra"
                    value={formData.PrecioCompra}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="0.00"
                    min="0.01"
                    step="0.01"
                    required
                    disabled={!isEditing || loading}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="precioVenta" className="form-label">
                  Precio de venta <span className="required">*</span>
                </label>
                <div className="input-group">
                  <span className="input-group-text">$</span>
                  <input
                    type="number"
                    id="PrecioVenta"
                    name="PrecioVenta"
                    value={formData.PrecioVenta}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="0.00"
                    min="0.01"
                    step="0.01"
                    required
                    disabled={!isEditing || loading}
                  />
                </div>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="categoria" className="form-label">
                  Categoría <span className="required">*</span>
                </label>
                <select
                  id="Categoria"
                  name="Categoria"
                  value={formData.Categoria}
                  onChange={handleInputChange}
                  className="form-input form-select"
                  required
                  disabled={!isEditing || loading}
                >
                  <option value="" disabled>Selecciona una categoría</option>
                  {categorias.map((cat, index) => (
                    <option key={index} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="stock" className="form-label">
                  Stock disponible <span className="required">*</span>
                </label>
                <input
                  type="number"
                  id="Stock"
                  name="Stock"
                  value={formData.Stock}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="0"
                  min="0"
                  step="1"
                  required
                  disabled={!isEditing || loading}
                />
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={handleClear}
              disabled={loading}
            >
              Limpiar
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={!isEditing || loading}
            >
              {loading ? (
                <span className="loading-spinner">Actualizando...</span>
              ) : (
                'Actualizar Producto'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateProduct;