import { Link } from 'react-router-dom';
import { money, Product } from '../types';

export default function ProductCard({ product }: { product: Product }) {
  const lowStock = product.stock > 0 && product.stock <= 5;
  return (
    <Link to={`/products/${product.id}`} className="card overflow-hidden transition hover:shadow-md">
      <div className="relative">
        <img
          src={product.image || 'https://placehold.co/600x400?text=No+image'}
          alt={product.name}
          className="h-48 w-full bg-white object-contain p-3"
        />
        {product.stock === 0 && (
          <span className="absolute left-2 top-2 rounded bg-red-600 px-2 py-0.5 text-xs font-medium text-white">
            Out of stock
          </span>
        )}
        {lowStock && (
          <span className="absolute left-2 top-2 rounded bg-amber-500 px-2 py-0.5 text-xs font-medium text-white">
            Only {product.stock} left
          </span>
        )}
      </div>
      <div className="space-y-1 p-3">
        <p className="text-xs text-gray-500">{product.category?.name}</p>
        <h3 className="truncate font-medium">{product.name}</h3>
        <div className="flex items-center justify-between">
          <span className="font-semibold text-indigo-600">{money(product.price)}</span>
        </div>
      </div>
    </Link>
  );
}
