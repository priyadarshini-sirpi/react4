import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

function ProductDetails({ favorites, onToggleFavorite }) {
  const { id } = useParams();
  const productId = Number(id);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isFavorite = favorites.includes(productId);

  useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`https://fakestoreapi.com/products/${id}`);

        if (!res.ok) {
          throw new Error("Failed to fetch product");
        }

        const data = await res.json();
        setProduct(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [id]);

  if (loading) return <h2 className="status">Loading product...</h2>;
  if (error) return <h2 className="status error">Error: {error}</h2>;

  return (
    <main>
      <Link to="/" className="back-link">
        ← Back to products
      </Link>

      <div className="details-card">
        <img
          src={product.image}
          alt={product.title}
          className="details-image"
        />

        <div>
          <button
            className="details-favorite-button"
            onClick={() => onToggleFavorite(product.id)}
          >
            {isFavorite ? "❤️ Remove Favorite" : "🤍 Add Favorite"}
          </button>

          <h1>{product.title}</h1>

          <p>
            <strong>Category:</strong> {product.category}
          </p>

          <p>
            <strong>Price:</strong> ${product.price}
          </p>

          <p>{product.description}</p>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;