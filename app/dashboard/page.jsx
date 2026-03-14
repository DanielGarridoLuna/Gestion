'use client';

import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/firebase/config';
import './Dashboard.css';

const DashboardPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [filter, setFilter] = useState('todos');
  const [sortBy, setSortBy] = useState('producto');
  const [searchBy, setSearchBy] = useState('producto'); // 'producto' o 'id'
  const [categorias, setCategorias] = useState([]);
  const [selectedCategoria, setSelectedCategoria] = useState('todas');

  // Cargar categorías disponibles desde los productos
  useEffect(() => {
    const cargarCategorias = async () => {
      try {
        const productosRef = collection(db, 'Productos');
        const querySnapshot = await getDocs(productosRef);
        const categoriasSet = new Set();
        
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          if (data.Categoria) {
            categoriasSet.add(data.Categoria);
          }
        });
        
        setCategorias(Array.from(categoriasSet).sort());
      } catch (error) {
        console.error('Error al cargar categorías:', error);
      }
    };

    cargarCategorias();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!searchTerm.trim() && selectedCategoria === 'todas') {
      setSearchResults([]);
      setSearchPerformed(false);
      return;
    }

    setLoading(true);
    setSearchPerformed(true);

    try {
      const productosRef = collection(db, 'Productos');
      let results = [];

      // Búsqueda por ID (búsqueda parcial en ID)
      if (searchBy === 'id' && searchTerm.trim()) {
        const querySnapshot = await getDocs(productosRef);
        querySnapshot.forEach((doc) => {
          if (doc.id.toLowerCase().includes(searchTerm.trim().toLowerCase())) {
            results.push({
              id: doc.id,
              ...doc.data()
            });
          }
        });
      } 
      // Búsqueda por nombre de producto
      else if (searchBy === 'producto' && searchTerm.trim()) {
        // Firestore no soporta búsqueda case-insensitive directamente
        // Usamos búsqueda por rango para nombres que comiencen con el término
        const q = query(
          productosRef,
          where('Producto', '>=', searchTerm),
          where('Producto', '<=', searchTerm + '\uf8ff')
        );
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach((doc) => {
          results.push({
            id: doc.id,
            ...doc.data()
          });
        });
      } 
      // Si solo hay filtro por categoría sin término de búsqueda
      else if (!searchTerm.trim() && selectedCategoria !== 'todas') {
        const q = query(
          productosRef,
          where('Categoria', '==', selectedCategoria)
        );
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach((doc) => {
          results.push({
            id: doc.id,
            ...doc.data()
          });
        });
      }

      // Aplicar filtro por categoría si hay resultados y no es "todas"
      if (selectedCategoria !== 'todas') {
        results = results.filter(product => product.Categoria === selectedCategoria);
      }

      // Aplicar filtros de stock
      let filteredResults = results;
      
      if (filter === 'bajo-stock') {
        filteredResults = results.filter(product => (product.Stock || 0) < 10);
      } else if (filter === 'sin-stock') {
        filteredResults = results.filter(product => (product.Stock || 0) === 0);
      } else if (filter === 'con-stock') {
        filteredResults = results.filter(product => (product.Stock || 0) > 0);
      }

      // Ordenar resultados
      filteredResults.sort((a, b) => {
        switch (sortBy) {
          case 'producto':
            return (a.Producto || '').localeCompare(b.Producto || '');
          case 'producto-desc':
            return (b.Producto || '').localeCompare(a.Producto || '');
          case 'precio':
            return (a.Precio || 0) - (b.Precio || 0);
          case 'precio-desc':
            return (b.Precio || 0) - (a.Precio || 0);
          case 'stock':
            return (a.Stock || 0) - (b.Stock || 0);
          case 'stock-desc':
            return (b.Stock || 0) - (a.Stock || 0);
          case 'categoria':
            return (a.Categoria || '').localeCompare(b.Categoria || '');
          default:
            return 0;
        }
      });

      setSearchResults(filteredResults);
    } catch (error) {
      console.error('Error al buscar productos:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value || 0);
  };

  return (
    <div className="search-container">
      <div className="search-header">
        <h2>Buscar Productos</h2>
        <p>Encuentra productos por ID, nombre, categoría o precio</p>
      </div>

      <form className="search-form" onSubmit={handleSearch}>
        <div className="search-type-selector">
          <label className="radio-label">
            <input
              type="radio"
              value="producto"
              checked={searchBy === 'producto'}
              onChange={(e) => setSearchBy(e.target.value)}
            />
            <span>Buscar por Nombre</span>
          </label>
          <label className="radio-label">
            <input
              type="radio"
              value="id"
              checked={searchBy === 'id'}
              onChange={(e) => setSearchBy(e.target.value)}
            />
            <span>Buscar por ID</span>
          </label>
        </div>

        <div className="search-input-group">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder={searchBy === 'producto' 
              ? "Buscar por nombre del producto..." 
              : "Buscar por ID del producto..."
            }
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="search-button" disabled={loading}>
            {loading ? 'Buscando...' : 'Buscar'}
          </button>
        </div>

        <div className="search-filters">
          <div className="filter-group">
            <label>Categoría:</label>
            <select 
              className="filter-select"
              value={selectedCategoria}
              onChange={(e) => setSelectedCategoria(e.target.value)}
            >
              <option value="todas">Todas las categorías</option>
              {categorias.map((cat, index) => (
                <option key={index} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Filtrar por stock:</label>
            <select 
              className="filter-select"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="todos">Todos los productos</option>
              <option value="con-stock">Con stock</option>
              <option value="bajo-stock">Bajo stock (&lt;10)</option>
              <option value="sin-stock">Sin stock</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Ordenar por:</label>
            <select 
              className="filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="producto">Producto (A-Z)</option>
              <option value="producto-desc">Producto (Z-A)</option>
              <option value="categoria">Categoría</option>
              <option value="precio">Precio (menor a mayor)</option>
              <option value="precio-desc">Precio (mayor a menor)</option>
              <option value="stock">Stock (menor a mayor)</option>
              <option value="stock-desc">Stock (mayor a menor)</option>
            </select>
          </div>
        </div>
      </form>

      <div className="search-results">
        {searchPerformed && (
          <div className="results-header">
            <h3>Resultados de búsqueda</h3>
            <span className="results-count">
              {searchResults.length} producto{searchResults.length !== 1 ? 's' : ''} encontrado{searchResults.length !== 1 ? 's' : ''}
            </span>
          </div>
        )}

        {loading ? (
          <div className="loading-results">
            <div className="loading-spinner"></div>
            <p>Buscando productos...</p>
          </div>
        ) : (
          <>
            {searchPerformed && searchResults.length === 0 ? (
              <div className="no-results">
                <svg className="no-results-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <h3>No se encontraron productos</h3>
                <p>Intenta con otro término de búsqueda</p>
              </div>
            ) : (
              <div className="products-grid">
                {searchResults.map((product) => (
                  <div key={product.id} className="product-card">
                    {product.Imagen && (
                      <div className="product-image-container">
                        <img 
                          src={product.Imagen} 
                          alt={product.Producto || 'Producto'} 
                          className="product-image"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                    
                    <div className="product-header">
                      <h4 className="product-name">{product.Producto || 'Sin nombre'}</h4>
                      <span className={`stock-badge ${product.Stock === 0 ? 'out-of-stock' : product.Stock < 10 ? 'low-stock' : 'in-stock'}`}>
                        Stock: {product.Stock || 0}
                      </span>
                    </div>
                    
                    <div className="product-details">
                      <div className="product-price">
                        <span className="price-label">Precio:</span>
                        <span className="price-value">{formatCurrency(product.Precio)}</span>
                      </div>
                      
                      <div className="product-category">
                        <span className="category-tag">{product.Categoria || 'Sin categoría'}</span>
                      </div>
                      
                      <div className="product-meta">
                        <span className="product-id">ID: {product.id}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;