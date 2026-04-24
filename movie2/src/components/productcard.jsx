import React from "react";
import { Link } from "react-router-dom";

const ProductCard = React.memo(function ProductCard({
  product,
  isFavorite,
  onToggleFavorite,
}) {
  function handleFavoriteClick(e) {
    e.preventDefault();
    onToggleFavorite(product.id);
  }

  return (
    <Link to={`/product/${product.id}`} className="card-link">
      <div className="card">
        <button className="favorite-button" onClick={handleFavoriteClick}>
          {isFavorite ? "❤️" : "🤍"}
        </button>

        <img
          src={product.image}
          alt={product.title}
          className="product-image"
        />

        <h3>{product.title}</h3>
        <p>{product.category}</p>
        <p>${product.price}</p>
      </div>
    </Link>
  );
});

export default ProductCard;