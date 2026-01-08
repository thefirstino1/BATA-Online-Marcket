import React, { useState, useEffect, useContext, createContext, useMemo } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { 
  ShoppingCart, 
  Search, 
  Menu, 
  X, 
  Globe, 
  MessageCircle, 
  User, 
  Plus, 
  Trash2, 
  Phone,
  CreditCard,
  Truck,
  Info,
  Heart
} from 'lucide-react';

import { 
  Language, 
  Currency, 
  Product, 
} from './types';
import { 
  TRANSLATIONS, 
  EXCHANGE_RATES, 
  LANGUAGE_CURRENCY_MAP, 
  INITIAL_PRODUCTS,
  WHATSAPP_NUMBER,
  DELIVERY_FEE_FBU
} from './constants';
import { getChatResponse } from './services/geminiService';
import { Button } from './components/Button';

// --- CONTEXT ---
interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  currency: Currency;
  products: Product[];
  addProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  formatPrice: (fbuPrice: number) => string;
  t: (key: string) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used within AppProvider");
  return context;
};

// --- HELPER COMPONENTS ---

const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage } = useAppContext();
  
  return (
    <div className="relative group z-50">
      <button className="flex items-center space-x-1 text-slate-600 hover:text-indigo-600">
        <Globe size={18} />
        <span className="uppercase font-medium">{language}</span>
      </button>
      <div className="absolute right-0 mt-2 w-32 bg-white rounded-md shadow-lg py-1 hidden group-hover:block border border-slate-100">
        {Object.values(Language).map((lang) => (
          <button
            key={lang}
            onClick={() => setLanguage(lang)}
            className={`block w-full text-left px-4 py-2 text-sm hover:bg-slate-50 ${language === lang ? 'text-indigo-600 font-bold' : 'text-slate-700'}`}
          >
            {lang === Language.Kirundi ? 'Kirundi' : 
             lang === Language.Swahili ? 'Swahili' : 
             lang === Language.English ? 'English' :
             lang === Language.Kinyarwanda ? 'Kinyarwanda' :
             lang === Language.French ? 'Français' :
             lang === Language.Chinese ? '中文' : 'Hindi'}
          </button>
        ))}
      </div>
    </div>
  );
};

const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { formatPrice, t, toggleFavorite, favorites } = useAppContext();
  const navigate = useNavigate();
  const isFav = favorites.includes(product.id);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow group">
      <div className="relative h-48 bg-slate-100 overflow-hidden">
        <img 
          src={product.images[0]} 
          alt={product.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
        />
        <div className="absolute top-2 right-2">
          <button 
            onClick={(e) => { e.stopPropagation(); toggleFavorite(product.id); }}
            className={`p-2 rounded-full ${isFav ? 'bg-red-50 text-red-500' : 'bg-white/80 text-slate-500 hover:text-red-500'}`}
          >
            <Heart size={18} fill={isFav ? "currentColor" : "none"} />
          </button>
        </div>
        <div className="absolute top-2 left-2 bg-indigo-600 text-white text-xs px-2 py-1 rounded-md font-medium">
          {product.condition}
        </div>
      </div>
      <div className="p-4">
        <div className="text-xs text-indigo-500 font-medium mb-1">{product.subCategory}</div>
        <h3 className="font-semibold text-slate-900 mb-2 truncate">{product.name}</h3>
        <p className="text-lg font-bold text-slate-800 mb-3">{formatPrice(product.priceFbu)}</p>
        <div className="flex gap-2">
          <Button 
            variant="secondary" 
            className="w-full text-sm"
            onClick={() => navigate(`/product/${product.id}`)}
          >
            View Details
          </Button>
        </div>
      </div>
    </div>
  );
};

// --- PAGES ---

const HomePage: React.FC = () => {
  const { t, products } = useAppContext();
  const navigate = useNavigate();
  const featured = products.slice(0, 4);

  return (
    <div className="space-y-12 pb-10">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-3xl overflow-hidden shadow-xl mx-4 lg:mx-0 mt-6 relative">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative px-6 py-16 md:py-24 text-center">
          <h1 className="text-3xl md:text-5xl font-bold mb-4 tracking-tight">BATA Online Market</h1>
          <p className="text-xl md:text-2xl font-light italic opacity-90 mb-8 max-w-2xl mx-auto">
            "{t('slogan')}"
          </p>
          <div className="flex justify-center gap-4">
            <Button onClick={() => navigate('/market')} className="bg-white text-indigo-700 hover:bg-slate-100">
              Shop Now
            </Button>
            <Button variant="ghost" className="text-white hover:bg-white/20" onClick={() => navigate('/about')}>
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="px-4 lg:px-0">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-800">{t('categories')}</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['Electronics', 'Clothing', 'Household', 'Other'].map((cat, idx) => (
            <div 
              key={idx} 
              onClick={() => navigate(`/market?category=${cat}`)}
              className="bg-white p-6 rounded-xl border border-slate-100 hover:border-indigo-200 cursor-pointer transition-colors text-center shadow-sm hover:shadow-md"
            >
              <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-3 text-indigo-600">
                {idx === 0 ? <CreditCard size={24} /> : idx === 1 ? <User size={24} /> : idx === 2 ? <Truck size={24} /> : <Search size={24} />}
              </div>
              <h3 className="font-semibold text-slate-700">{cat}</h3>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="px-4 lg:px-0">
         <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Featured Items</h2>
          <Link to="/market" className="text-indigo-600 hover:text-indigo-700 font-medium text-sm">View All &rarr;</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
      
      {/* Delivery Banner */}
      <section className="bg-blue-50 border border-blue-100 rounded-2xl p-6 mx-4 lg:mx-0 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
           <div className="bg-white p-3 rounded-full shadow-sm text-blue-500">
             <Truck size={32} />
           </div>
           <div>
             <h3 className="text-lg font-bold text-slate-800">Nationwide Delivery</h3>
             <p className="text-slate-600">Fixed rate of 1,000 FBU anywhere in Burundi</p>
           </div>
        </div>
        <div className="flex gap-2 text-sm text-slate-500">
          <span>Supported by Lumicash & Banks</span>
        </div>
      </section>
    </div>
  );
};

const MarketPage: React.FC = () => {
  const { products, t } = useAppContext();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  
  const filtered = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCat = catFilter === 'All' || p.category.includes(catFilter) || p.subCategory.includes(catFilter);
    return matchesSearch && matchesCat;
  });

  return (
    <div className="px-4 lg:px-0 py-8">
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-8 gap-4">
        <div>
           <h1 className="text-3xl font-bold text-slate-900 mb-2">Marketplace</h1>
           <p className="text-slate-500">{filtered.length} items available</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder={t('searchPlaceholder')}
              className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none w-full sm:w-64"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select 
            className="px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
            value={catFilter}
            onChange={e => setCatFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="New Items">New Items</option>
            <option value="Used">Used Items</option>
            <option value="Electronics">Electronics</option>
            <option value="Phones">Phones</option>
            <option value="Bicycle">Bicycles</option>
            <option value="Motorcycle">Motorcycles</option>
            <option value="Spare Parts">Spare Parts</option>
            <option value="Clothing">Clothing</option>
          </select>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
          <Search size={48} className="mx-auto text-slate-300 mb-4" />
          <h3 className="text-lg font-medium text-slate-600">No products found</h3>
          <p className="text-slate-400">Try adjusting your search filters</p>
        </div>
      )}
    </div>
  );
};

const ProductDetailPage: React.FC = () => {
  const { id } = useParams();
  const { products, formatPrice, t, currency } = useAppContext();
  const product = products.find(p => p.id === id);

  if (!product) return <div className="text-center py-20">Product not found</div>;

  const handleWhatsApp = () => {
    const formattedPrice = formatPrice(product.priceFbu);
    const message = `Amahoro Murikimpano,
Nashaka iki gicuruzwa: ${product.name}
Igiciro: ${formattedPrice} 
Ndasavye mwombwira vyinshi kandi mumenyeshe uko nakibona. Murakoze.`;
    
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`, '_blank');
  };

  return (
    <div className="px-4 lg:px-0 py-8">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Image Section */}
          <div className="bg-slate-100 h-96 md:h-full p-4 flex items-center justify-center">
            <img 
              src={product.images[0]} 
              alt={product.name} 
              className="max-h-full max-w-full object-contain rounded-lg shadow-sm"
            />
          </div>

          {/* Info Section */}
          <div className="p-8 flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-4">
              <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold uppercase rounded-full tracking-wider">
                {product.condition}
              </span>
              <span className="text-slate-400 text-sm">{product.category}</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">{product.name}</h1>
            <p className="text-slate-600 mb-6 leading-relaxed">{product.description}</p>
            
            <div className="mb-8">
               <span className="text-sm text-slate-500 block mb-1">{t('price')}</span>
               <div className="flex items-baseline gap-2">
                 <span className="text-4xl font-bold text-slate-900">{formatPrice(product.priceFbu)}</span>
                 {currency !== Currency.FBU && (
                    <span className="text-slate-400 text-sm">
                      ({formatPrice(product.priceFbu).split(' ')[0]} FBU base)
                    </span>
                 )}
               </div>
               <div className="mt-2 text-sm text-slate-500 flex items-center gap-1">
                 <Truck size={14} /> +{formatPrice(DELIVERY_FEE_FBU)} delivery
               </div>
            </div>

            <div className="flex flex-col gap-3">
              <button 
                onClick={handleWhatsApp}
                className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-colors shadow-lg shadow-green-100"
              >
                {/* Simple WhatsApp Icon SVG */}
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                   <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.592 2.654-.696c1.001.572 2.135.882 3.322.882h.001c3.181 0 5.768-2.586 5.768-5.766.001-3.18-2.585-5.765-5.766-5.765zm9.263 11.711c-.01.325-.262.584-.593.584h-1.638c-.331 0-.616-.239-.646-.576-1.558-15.795-15.797-1.564-15.797-1.564-.037-.33.208-.621.539-.621h1.637c.331 0 .583.259.593.584.062 1.62 1.341 2.9 2.961 2.961.325.01.584.262.584.593v1.638c0 .331-.239.616-.576.646-15.795 1.558-1.564 15.797-1.564 15.797-.33.037-.621-.208-.621-.539v-1.637c0-.331.259-.583.584-.593 1.62-.062 2.9-1.341 2.961-2.961z" opacity="0"/>
                   <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                {t('contactSeller')}
              </button>
            </div>
            <p className="text-xs text-center text-slate-400 mt-4">
              Clicking connects you directly to BATA WhatsApp Support.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminPanel: React.FC = () => {
  const { products, deleteProduct, addProduct, formatPrice } = useAppContext();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  
  // Form State
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '', category: 'New Items', priceFbu: 0, condition: 'New'
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'thefirstino1' && password === '685194Gn.') {
      setIsAuthenticated(true);
    } else {
      alert('Invalid credentials');
    }
  };

  const handleAddProduct = () => {
    if (!newProduct.name || !newProduct.priceFbu) return;
    const p: Product = {
      id: Date.now().toString(),
      name: newProduct.name!,
      description: newProduct.description || '',
      category: newProduct.category || 'Other',
      subCategory: newProduct.subCategory || 'General',
      condition: newProduct.condition as 'New' | 'Used',
      priceFbu: Number(newProduct.priceFbu),
      images: ['https://picsum.photos/400/400'], // Mock image
      status: 'Available',
      dateAdded: new Date().toISOString()
    };
    addProduct(p);
    setIsAdding(false);
    setNewProduct({ name: '', category: 'New Items', priceFbu: 0, condition: 'New' });
  };

  if (!isAuthenticated) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <form onSubmit={handleLogin} className="bg-white p-8 rounded-xl shadow-lg border border-slate-100 w-full max-w-md">
           <h2 className="text-2xl font-bold mb-6 text-center text-slate-800">Admin Login</h2>
           <input 
             className="w-full mb-4 p-3 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" 
             placeholder="Username" 
             value={username} onChange={e => setUsername(e.target.value)} 
           />
           <input 
             className="w-full mb-6 p-3 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" 
             type="password" 
             placeholder="Password" 
             value={password} onChange={e => setPassword(e.target.value)} 
           />
           <Button type="submit" className="w-full">Login</Button>
        </form>
      </div>
    );
  }

  return (
    <div className="px-4 lg:px-0 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
        <Button onClick={() => setIsAdding(!isAdding)}>
          {isAdding ? 'Cancel' : 'Add New Product'}
        </Button>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-xl shadow-md mb-8 border border-slate-200">
           <h3 className="font-bold mb-4">Add Product</h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <input placeholder="Name" className="p-2 border rounded" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
             <input placeholder="Description" className="p-2 border rounded" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} />
             <input type="number" placeholder="Price (FBU)" className="p-2 border rounded" value={newProduct.priceFbu} onChange={e => setNewProduct({...newProduct, priceFbu: parseInt(e.target.value)})} />
             <select className="p-2 border rounded" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})}>
               <option>New Items</option><option>Used / Occasion Items</option><option>Other Productions</option>
             </select>
             <select className="p-2 border rounded" value={newProduct.condition} onChange={e => setNewProduct({...newProduct, condition: e.target.value as any})}>
               <option>New</option><option>Used</option>
             </select>
           </div>
           <Button className="mt-4" onClick={handleAddProduct}>Save Product</Button>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-4 text-sm font-semibold text-slate-600">Product</th>
              <th className="p-4 text-sm font-semibold text-slate-600">Price (FBU)</th>
              <th className="p-4 text-sm font-semibold text-slate-600">Status</th>
              <th className="p-4 text-sm font-semibold text-slate-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="p-4">
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-slate-500">{p.id}</div>
                </td>
                <td className="p-4 font-mono">{p.priceFbu.toLocaleString()}</td>
                <td className="p-4"><span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">{p.status}</span></td>
                <td className="p-4">
                  <button onClick={() => deleteProduct(p.id)} className="text-red-500 hover:text-red-700 p-2">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- CHATBOT ---

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'bot', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { language, t } = useAppContext();
  const location = useLocation();

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsLoading(true);

    const context = `User is currently on: ${location.pathname}`;
    const response = await getChatResponse(userMsg, language, context);
    
    setMessages(prev => [...prev, { role: 'bot', text: response }]);
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="bg-indigo-600 text-white p-4 rounded-full shadow-lg hover:bg-indigo-700 transition-all hover:scale-110"
        >
          <MessageCircle size={28} />
        </button>
      )}

      {isOpen && (
        <div className="bg-white w-80 sm:w-96 rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden max-h-[500px]">
          <div className="bg-indigo-600 p-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="font-bold">BATA Assistant</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-indigo-700 p-1 rounded"><X size={18} /></button>
          </div>
          
          <div className="flex-1 p-4 overflow-y-auto bg-slate-50 space-y-3 h-80">
            {messages.length === 0 && (
              <div className="text-center text-slate-400 text-sm mt-10">
                <p>{t('slogan')}</p>
                <p className="mt-2">Ask me anything!</p>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-lg text-sm ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'}`}>
                  {m.text}
                </div>
              </div>
            ))}
            {isLoading && <div className="text-xs text-slate-400 ml-2">Typing...</div>}
          </div>

          <div className="p-3 bg-white border-t border-slate-100 flex gap-2">
            <input 
              className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              placeholder="Type a message..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
            />
            <button onClick={handleSend} className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700">
              <MessageCircle size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// --- LAYOUT ---

const Navbar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { favorites } = useAppContext();
  const navigate = useNavigate();

  return (
    <nav className="bg-white border-b border-slate-100 sticky top-0 z-40">
      <div className="container mx-auto px-4 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">B</div>
          <span className="text-xl font-bold text-indigo-900 tracking-tight">BATA</span>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center space-x-8">
          <Link to="/" className="text-slate-600 hover:text-indigo-600 font-medium">Home</Link>
          <Link to="/market" className="text-slate-600 hover:text-indigo-600 font-medium">Marketplace</Link>
          <Link to="/admin" className="text-slate-600 hover:text-indigo-600 font-medium">Admin</Link>
        </div>

        <div className="flex items-center gap-4">
          <LanguageSwitcher />
          <button className="relative text-slate-600 hover:text-indigo-600">
             <Heart size={20} />
             {favorites.length > 0 && <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full">{favorites.length}</span>}
          </button>
          <button className="md:hidden text-slate-600" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 absolute w-full px-4 py-4 space-y-4 shadow-lg">
          <Link to="/" className="block text-slate-600 font-medium" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link to="/market" className="block text-slate-600 font-medium" onClick={() => setMenuOpen(false)}>Marketplace</Link>
          <Link to="/admin" className="block text-slate-600 font-medium" onClick={() => setMenuOpen(false)}>Admin Panel</Link>
        </div>
      )}
    </nav>
  );
};

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 py-12 mt-12">
      <div className="container mx-auto px-4 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="text-white text-lg font-bold mb-4">BATA Online Market</h3>
          <p className="text-sm opacity-80 mb-4">"Gurisha ivyo utagikoresha, uguremo ivyo ukeneye"</p>
          <div className="flex gap-4">
             {/* Social Icons Placeholder */}
             <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center hover:bg-indigo-600 transition-colors cursor-pointer"><Info size={16}/></div>
          </div>
        </div>
        <div>
          <h3 className="text-white text-lg font-bold mb-4">Payments & Delivery</h3>
          <ul className="space-y-2 text-sm">
             <li className="flex items-center gap-2"><CreditCard size={14}/> Lumicash: +25768519434</li>
             <li className="flex items-center gap-2"><CreditCard size={14}/> Bank Transfer (COOPEC/RNP)</li>
             <li className="flex items-center gap-2"><CreditCard size={14}/> PayPal / Crypto</li>
             <li className="flex items-center gap-2 text-indigo-400"><Truck size={14}/> Delivery: 1,000 FBU</li>
          </ul>
        </div>
        <div>
          <h3 className="text-white text-lg font-bold mb-4">Contact</h3>
          <ul className="space-y-2 text-sm">
             <li className="flex items-center gap-2"><Phone size={14}/> +257 65 702 755</li>
             <li className="flex items-center gap-2"><MessageCircle size={14}/> WhatsApp Support</li>
             <li className="flex items-center gap-2 text-xs text-slate-500 mt-4">© 2024 BATA Online Market. All rights reserved.</li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

// --- APP PROVIDER ---

const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(Language.Kirundi);
  const [currency, setCurrency] = useState<Currency>(Currency.FBU);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [favorites, setFavorites] = useState<string[]>([]);

  // Update currency when language changes
  useEffect(() => {
    setCurrency(LANGUAGE_CURRENCY_MAP[language]);
  }, [language]);

  const addProduct = (p: Product) => setProducts([...products, p]);
  const deleteProduct = (id: string) => setProducts(products.filter(p => p.id !== id));
  
  const toggleFavorite = (id: string) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  };

  const formatPrice = (fbuPrice: number): string => {
    // 1. Convert FBU to target currency
    // Exchange rates are "FBU per Unit". So we need "Units per FBU" for conversion?
    // Wait, defined as "Value of 1 Unit in FBU". 
    // e.g. USD: 2800. If price is 5600 FBU -> 5600 / 2800 = 2 USD.
    
    const rate = EXCHANGE_RATES[currency];
    const convertedValue = currency === Currency.FBU 
      ? fbuPrice 
      : (fbuPrice / rate);

    const formatter = new Intl.NumberFormat(language === Language.English ? 'en-US' : 'fr-FR', {
      style: 'currency',
      currency: currency,
      maximumFractionDigits: currency === Currency.FBU ? 0 : 2,
    });
    
    return formatter.format(convertedValue);
  };

  const t = (key: string): string => {
    return TRANSLATIONS[key]?.[language] || key;
  };

  return (
    <AppContext.Provider value={{
      language, setLanguage, currency, products, addProduct, deleteProduct, favorites, toggleFavorite, formatPrice, t
    }}>
      {children}
    </AppContext.Provider>
  );
};

// --- MAIN APP ---

const Main: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-900">
          <Navbar />
          <main className="flex-grow container mx-auto px-0 md:px-4">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/market" element={<MarketPage />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="/admin" element={<AdminPanel />} />
            </Routes>
          </main>
          <Footer />
          <Chatbot />
        </div>
      </HashRouter>
    </AppProvider>
  );
};

export default Main;