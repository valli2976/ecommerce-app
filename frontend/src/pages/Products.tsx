import { useEffect, useState } from 'react';
import { api } from '../api/axios';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import { Category, errMsg, Paginated, Product } from '../types';

type Sort = 'newest' | 'price_asc' | 'price_desc' | 'name';

export default function Products() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [result, setResult] = useState<Paginated<Product> | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState<Sort>('newest');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { api.get('/categories').then((r) => setCategories(r.data)); }, []);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      api
        .get('/products', {
          params: {
            search: search || undefined,
            category: category || undefined,
            minPrice: minPrice || undefined,
            maxPrice: maxPrice || undefined,
            sort,
            page,
            limit: 12,
          },
        })
        .then((r) => { setResult(r.data); setError(''); })
        .catch((e) => setError(errMsg(e)))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [search, category, minPrice, maxPrice, sort, page]);

  const reset = <T,>(fn: (v: T) => void) => (v: T) => { setPage(1); fn(v); };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Browse products</h1>
        <p className="mt-1 text-sm text-gray-500">Search, filter, and sort the catalog</p>
      </div>

      <div className="card mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input className="input lg:col-span-2" placeholder="Search products…" value={search} onChange={(e) => reset(setSearch)(e.target.value)} />
        <select className="input" value={category} onChange={(e) => reset(setCategory)(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="input" value={sort} onChange={(e) => reset(setSort)(e.target.value as Sort)}>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="name">Name A–Z</option>
        </select>
        <div className="flex gap-2">
          <input className="input" type="number" min="0" placeholder="Min $" value={minPrice} onChange={(e) => reset(setMinPrice)(e.target.value)} />
          <input className="input" type="number" min="0" placeholder="Max $" value={maxPrice} onChange={(e) => reset(setMaxPrice)(e.target.value)} />
        </div>
      </div>

      {error && <p className="mb-4 text-red-600">{error}</p>}
      {loading && !result ? (
        <p className="py-20 text-center text-gray-500">Loading…</p>
      ) : result && result.data.length === 0 ? (
        <div className="py-20 text-center text-gray-500">
          <p className="text-lg">No products found</p>
          <p className="mt-1 text-sm">Try clearing filters or searching something else.</p>
        </div>
      ) : (
        <div className={`grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 ${loading ? 'opacity-60' : ''}`}>
          {result?.data.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
      {result && <Pagination page={result.meta.page} totalPages={result.meta.totalPages} onChange={setPage} />}
    </div>
  );
}
