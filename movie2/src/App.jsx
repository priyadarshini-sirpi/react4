import { useCallback, useEffect, useMemo, useState } from "react";
import { Routes, Route } from "react-router-dom";
import "./App.css";

import SearchControls from "./components/SearchControls";
import ProductCard from "./components/ProductCard";
import ProductDetails from "./pages/ProductDetails";
import useDebounce from "./hooks/useDebounce";

function Dashboard({ favorites, onToggleFavorite }) {
  const [products, setProducts] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortOrder, setSortOrder] = useState("default");
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const itemsPerPage = 6;
  const debouncedSearchText = useDebounce(searchText, 500);

  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch("https://fakestoreapi.com/products");

        if (!res.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await res.json();
        setProducts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    return [...new Set(products.map((product) => product.category))];
  }, [products]);

  const handleSearchChange = useCallback((e) => {
    setSearchText(e.target.value);
  }, []);

  const handleCategoryChange = useCallback((e) => {
    setSelectedCategory(e.target.value);
  }, []);

  const handleSortChange = useCallback((e) => {
    setSortOrder(e.target.value);
  }, []);

  const handleFavoritesOnlyChange = useCallback((e) => {
    setShowFavoritesOnly(e.target.checked);
  }, []);

  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      const matchesSearch = product.title
        .toLowerCase()
        .includes(debouncedSearchText.toLowerCase());

      const matchesCategory =
        selectedCategory === "all" || product.category === selectedCategory;

      const matchesFavorite =
        !showFavoritesOnly || favorites.includes(product.id);

      return matchesSearch && matchesCategory && matchesFavorite;
    });

    if (sortOrder === "low") {
      return [...result].sort((a, b) => a.price - b.price);
    }

    if (sortOrder === "high") {
      return [...result].sort((a, b) => b.price - a.price);
    }

    return result;
  }, [
    products,
    debouncedSearchText,
    selectedCategory,
    sortOrder,
    showFavoritesOnly,
    favorites,
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchText, selectedCategory, sortOrder, showFavoritesOnly]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;

    return filteredProducts.slice(start, end);
  }, [filteredProducts, currentPage]);

  if (loading) return <h2 className="status">Loading products...</h2>;
  if (error) return <h2 className="status error">Error: {error}</h2>;

  return (
    <main>
      <h1>Smart Search Dashboard</h1>

      <p className="favorite-count">Favorites: {favorites.length}</p>

      <div className="controls">
        <SearchControls
          searchText={searchText}
          selectedCategory={selectedCategory}
          categories={categories}
          sortOrder={sortOrder}
          onSearchChange={handleSearchChange}
          onCategoryChange={handleCategoryChange}
          onSortChange={handleSortChange}
        />
      </div>

      <label className="favorites-filter">
        <input
          type="checkbox"
          checked={showFavoritesOnly}
          onChange={handleFavoritesOnlyChange}
        />
        Show favorites only
      </label>

      <h2>Results ({filteredProducts.length})</h2>

      {filteredProducts.length === 0 ? (
        <p className="no-results">No products found.</p>
      ) : (
        <>
          <div className="results">
            {paginatedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isFavorite={favorites.includes(product.id)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setCurrentPage((prev) => prev - 1)}
                disabled={currentPage === 1}
              >
                Prev
              </button>

              <span>
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() => setCurrentPage((prev) => prev + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}

function App() {
  const [favorites, setFavorites] = useState(() => {
    const savedFavorites = localStorage.getItem("favorites");
    return savedFavorites ? JSON.parse(savedFavorites) : [];
  });

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  const handleToggleFavorite = useCallback((productId) => {
    setFavorites((prevFavorites) => {
      if (prevFavorites.includes(productId)) {
        return prevFavorites.filter((id) => id !== productId);
      }

      return [...prevFavorites, productId];
    });
  }, []);

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Dashboard
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        }
      />

      <Route
        path="/product/:id"
        element={
          <ProductDetails
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        }
      />
    </Routes>
  );
}

export default App;