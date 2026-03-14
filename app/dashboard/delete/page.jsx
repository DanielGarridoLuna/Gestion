'use client';

import React, { useState } from 'react';
import { doc, getDoc, deleteDoc } from 'firebase/firestore';
import { db } from '@/firebase/config';
import './Delete.css';

const DeleteProduct = () => {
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
  const [isLoaded, setIsLoaded] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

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
    setIsLoaded(false);
    setSuccess(false);
    setConfirmDelete(false);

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
        setIsLoaded(true);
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
    setIsLoaded(false);
  };

  // Eliminar producto
  const handleDelete = async () => {
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const productRef = doc(db, 'Productos', productId);
      await deleteDoc(productRef);
      
      setSuccess(true);
      setConfirmDelete(false);
      
      setTimeout(() => {
        setProductId('');
        resetForm();
        setSuccess(false);
      }, 2000);

    } catch (error) {
      console.error('Error al eliminar producto:', error);
      setError('Error al eliminar el producto. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setProductId('');
    resetForm();
    setError('');
    setSuccess(false);
    setConfirmDelete(false);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="delete-container">
      <div className="delete-card">
        <div className="delete-header">
          <h1 className="delete-title">Eliminar Producto</h1>
          <p className="delete-subtitle">
            Ingresa el ID del producto para cargar sus datos
          </p>
        </div>

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div className="success-message">
            ✅ ¡Producto eliminado exitosamente!
          </div>
        )}

        <div className="delete-form">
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
                {searchLoading ? 'Buscando...' : 'Cargar Producto'}
              </button>
              {isLoaded && (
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
            {isLoaded && (
              <p className="success-hint">
                ✓ Producto cargado - Revisa los datos antes de eliminar
              </p>
            )}
          </div>

          {/* ATRIBUTOS DEL PRODUCTO - SIEMPRE VISIBLES CUANDO ESTÁN CARGADOS */}
          <div className={`product-attributes ${!isLoaded ? 'empty' : ''}`}>
            <div className="attributes-header">
              <h3>Datos del Producto</h3>
              {!isLoaded && (
                <span className="attributes-empty-message">
                  Ingresa un ID y presiona "Cargar Producto"
                </span>
              )}
            </div>

            <div className="attributes-grid">
              {/* Nombre */}
              <div className="attribute-item">
                <span className="attribute-label">Nombre:</span>
                <span className={`attribute-value ${!isLoaded ? 'placeholder' : ''}`}>
                  {isLoaded ? formData.Producto : '---'}
                </span>
              </div>

              {/* ID (siempre visible cuando está cargado) */}
              {isLoaded && (
                <div className="attribute-item full-width">
                  <span className="attribute-label">ID:</span>
                  <span className="attribute-value id-value">
                    {productId}
                  </span>
                </div>
              )}

              {/* Precios en fila */}
              <div className="attribute-item">
                <span className="attribute-label">Precio Compra:</span>
                <span className={`attribute-value ${!isLoaded ? 'placeholder' : 'purchase'}`}>
                  {isLoaded ? formatCurrency(formData.PrecioCompra) : '$ ---'}
                </span>
              </div>

              <div className="attribute-item">
                <span className="attribute-label">Precio Venta:</span>
                <span className={`attribute-value ${!isLoaded ? 'placeholder' : 'sale'}`}>
                  {isLoaded ? formatCurrency(formData.PrecioVenta) : '$ ---'}
                </span>
              </div>

              {/* Categoría */}
              <div className="attribute-item">
                <span className="attribute-label">Categoría:</span>
                <span className={`attribute-value ${!isLoaded ? 'placeholder' : ''}`}>
                  {isLoaded ? formData.Categoria : '---'}
                </span>
              </div>

              {/* Stock */}
              <div className="attribute-item">
                <span className="attribute-label">Stock:</span>
                <span className={`attribute-value ${!isLoaded ? 'placeholder' : ''}`}>
                  {isLoaded ? formData.Stock : '---'}
                </span>
              </div>

              {/* Fecha (placeholder) */}
              <div className="attribute-item full-width">
                <span className="attribute-label">Última actualización:</span>
                <span className={`attribute-value ${!isLoaded ? 'placeholder' : ''}`}>
                  {isLoaded ? new Date().toLocaleDateString() : '---'}
                </span>
              </div>
            </div>
          </div>

          {/* Botones de acción - SOLO VISIBLES CUANDO HAY PRODUCTO CARGADO */}
          {isLoaded && (
            <div className="delete-section">
              {!confirmDelete ? (
                <div className="delete-actions">
                  <button 
                    type="button" 
                    className="btn btn-secondary"
                    onClick={handleClear}
                    disabled={loading}
                  >
                    Cancelar
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-danger"
                    onClick={() => setConfirmDelete(true)}
                    disabled={loading}
                  >
                    Eliminar Producto
                  </button>
                </div>
              ) : (
                <div className="confirm-delete-section">
                  <div className="warning-message">
                    ⚠️ ¿Estás seguro de eliminar este producto?
                  </div>
                  <p className="warning-text">
                    Esta acción no se puede deshacer. El producto será eliminado permanentemente.
                  </p>
                  <div className="delete-actions">
                    <button 
                      type="button" 
                      className="btn btn-secondary"
                      onClick={() => setConfirmDelete(false)}
                      disabled={loading}
                    >
                      Volver
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-danger"
                      onClick={handleDelete}
                      disabled={loading}
                    >
                      {loading ? (
                        <span className="loading-spinner">Eliminando...</span>
                      ) : (
                        'Sí, eliminar producto'
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeleteProduct;