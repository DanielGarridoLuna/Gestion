'use client';

import React, { useState } from 'react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '@/firebase/config'; // Ajusta la ruta según tu estructura
import './Add.css'; // Creamos este archivo CSS

const AddProduct = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    precioCompra: '',
    precioVenta: '',
    categoria: '',
    stock: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    // Validaciones
    if (!formData.nombre || !formData.precioCompra || !formData.precioVenta || !formData.categoria || !formData.stock) {
      setError('Por favor completa todos los campos');
      setLoading(false);
      return;
    }

    if (parseFloat(formData.precioCompra) <= 0 || parseFloat(formData.precioVenta) <= 0) {
      setError('Los precios deben ser mayores a 0');
      setLoading(false);
      return;
    }

    if (parseInt(formData.stock) < 0) {
      setError('El stock no puede ser negativo');
      setLoading(false);
      return;
    }

    if (parseFloat(formData.precioVenta) <= parseFloat(formData.precioCompra)) {
      setError('El precio de venta debe ser mayor al precio de compra');
      setLoading(false);
      return;
    }

    try {
      const docRef = await addDoc(collection(db, 'Productos'), {
        Producto: formData.nombre,
        Categoria: formData.categoria,
        PrecioCompra: parseFloat(formData.precioCompra),
        PrecioVenta: parseFloat(formData.precioVenta),
        Stock: parseInt(formData.stock),
        CreatedAt: new Date()
      });
      alert('Producto agregado con exito');
      setSuccess(true);
      
      // Limpiar formulario
      setFormData({
        nombre: '',
        precioCompra: '',
        precioVenta: '',
        categoria: '',
        stock: ''
      });
    } catch (error) {
      console.error('Error al agregar producto:', error);
      setError('Error al guardar el producto. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      nombre: '',
      precioCompra: '',
      precioVenta: '',
      categoria: '',
      stock: ''
    });
    setError('');
    setSuccess(false);
  };

  return (
    <div className="add-container">
      <div className="add-card">
        <div className="add-header">
          <h1 className="add-title">Agregar Nuevo Producto</h1>
          <p className="add-subtitle">
            Completa el formulario para registrar un nuevo producto en el inventario
          </p>
        </div>

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div className="success-message">
            ✅ ¡Producto agregado exitosamente!
          </div>
        )}

        <form className="add-form" onSubmit={handleSubmit}>
          {/* Nombre del producto */}
          <div className="form-group">
            <label htmlFor="nombre" className="form-label">
              Nombre del producto <span className="required">*</span>
            </label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Ej. Laptop HP Pavilion"
              required
              disabled={loading}
            />
          </div>

          {/* Precios - Grid de 2 columnas */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="precioCompra" className="form-label">
                Precio de compra <span className="required">*</span>
              </label>
              <div className="input-group">
                <span className="input-group-text">$</span>
                <input
                  type="number"
                  id="precioCompra"
                  name="precioCompra"
                  value={formData.precioCompra}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="0.00"
                  min="0.01"
                  step="0.01"
                  required
                  disabled={loading}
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
                  id="precioVenta"
                  name="precioVenta"
                  value={formData.precioVenta}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="0.00"
                  min="0.01"
                  step="0.01"
                  required
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Categoría y Stock - Grid de 2 columnas */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="categoria" className="form-label">
                Categoría <span className="required">*</span>
              </label>
              <select
                id="categoria"
                name="categoria"
                value={formData.categoria}
                onChange={handleInputChange}
                className="form-input form-select"
                required
                disabled={loading}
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
                id="stock"
                name="stock"
                value={formData.stock}
                onChange={handleInputChange}
                className="form-input"
                placeholder="0"
                min="0"
                step="1"
                required
                disabled={loading}
              />
            </div>
          </div>

          {/* Botones de acción */}
          <div className="form-actions">
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={handleCancel}
              disabled={loading}
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <span className="loading-spinner">Guardando...</span>
              ) : (
                'Guardar Producto'
              )}
            </button>
          </div>
        </form>

        {/* Información adicional */}
        <div className="info-box">
          <div className="info-icon">ℹ️</div>
          <div className="info-content">
            <strong>Nota:</strong> Los campos marcados con <span className="required">*</span> son obligatorios
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddProduct;