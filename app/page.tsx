"use client";

import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { 
  ShoppingBag, 
  Trash2, 
  Store, 
  Search, 
  Plus, 
  Minus, 
  Barcode 
} from "lucide-react";

type Product = {
  id: string;
  name: string;
  price: number;
  stock: number;
  is_quick_add: boolean;
};

type CartItem = Product & { quantity: number };

export default function POSPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("name");
    
    if (error) console.error("Error fetching products:", error);
    else setProducts(data || []);
  }

  const addToCart = (product: Product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((prevCart) => 
      prevCart.map((item) => {
        if (item.id === id) {
          const newQuantity = item.quantity + delta;
          return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
        }
        return item;
      })
    );
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="min-h-screen bg-slate-50 p-6 flex gap-6 font-sans">
      
      {/* ฝั่งซ้าย: สินค้าและค้นหา */}
      <div className="w-2/3 flex flex-col gap-4">
        
        {/* Header แถบบน */}
        <header className="bg-white px-6 py-4 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2.5 rounded-xl text-white shadow-md shadow-blue-200">
              <Store size={24} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-800">ระบบขายหน้าร้าน</h1>
              <p className="text-sm text-slate-500 font-medium">จัดการการขายและสต็อกสินค้า</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-500 font-medium">วันที่: {new Date().toLocaleDateString('th-TH')}</p>
          </div>
        </header>

        {/* ช่อง Search / Barcode */}
        <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-2">
          <div className="bg-slate-100 p-3 rounded-xl text-slate-500">
            <Search size={20} />
          </div>
          <input 
            type="text" 
            placeholder="ค้นหาสินค้า หรือ สแกนบาร์โค้ด..." 
            className="flex-1 bg-transparent text-lg outline-none px-2 text-slate-700 placeholder:text-slate-400"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button className="bg-blue-50 text-blue-600 px-4 py-3 rounded-xl font-semibold flex items-center gap-2 hover:bg-blue-100 transition-colors">
            <Barcode size={20} />
            สแกน
          </button>
        </div>

        {/* Grid สินค้า */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex-1 overflow-y-auto">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            ✨ สินค้าขายดี / กดด่วน
          </h2>
          <div className="grid grid-cols-3 xl:grid-cols-4 gap-4">
            {products
              .filter((p) => p.is_quick_add && p.name.includes(searchQuery))
              .map((product) => (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className="relative group bg-white p-5 rounded-2xl border-2 border-slate-100 hover:border-blue-500 hover:shadow-lg hover:-translate-y-1 transition-all text-left flex flex-col justify-between h-36 overflow-hidden active:scale-95"
                >
                  <div className="z-10">
                    <h3 className="font-bold text-slate-700 text-lg leading-tight group-hover:text-blue-700 transition-colors">
                      {product.name}
                    </h3>
                    <span className="text-xs text-slate-400 font-medium mt-1 inline-block">
                      คงเหลือ: {product.stock}
                    </span>
                  </div>
                  <div className="z-10 text-right w-full">
                    <span className="text-2xl font-black text-blue-600">
                      ฿{product.price.toFixed(2)}
                    </span>
                  </div>
                  {/* แถบสีตกแต่งด้านล่าง */}
                  <div className="absolute bottom-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-400 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </button>
              ))}
          </div>
        </div>
      </div>

      {/* ฝั่งขวา: ตะกร้าสินค้า */}
      <div className="w-1/3 bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col h-[calc(100vh-3rem)]">
        
        {/* หัวตะกร้า */}
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 rounded-t-2xl">
          <div className="flex items-center gap-3 text-slate-800">
            <ShoppingBag size={24} className="text-blue-600" />
            <h2 className="text-xl font-extrabold">ตะกร้าสินค้า</h2>
          </div>
          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-bold shadow-sm">
            {cart.length} รายการ
          </span>
        </div>

        {/* รายการสินค้าในตะกร้า */}
        <div className="flex-1 overflow-y-auto p-2">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-3">
              <ShoppingBag size={48} className="opacity-20" />
              <p className="font-medium">ยังไม่มีสินค้าในตะกร้า</p>
            </div>
          ) : (
            <div className="space-y-2 p-2">
              {cart.map((item) => (
                <div key={item.id} className="flex flex-col gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-slate-800">{item.name}</h4>
                      <p className="text-sm text-slate-500 font-medium">฿{item.price.toFixed(2)} / ชิ้น</p>
                    </div>
                    <div className="font-black text-lg text-slate-800">
                      ฿{(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                  
                  {/* ปุ่มจัดการจำนวน */}
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3 bg-white rounded-lg border border-slate-200 p-1 shadow-sm">
                      <button 
                        onClick={() => updateQuantity(item.id, -1)}
                        className="p-1.5 hover:bg-slate-100 rounded-md text-slate-600 transition-colors"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="w-6 text-center font-bold text-slate-800">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, 1)}
                        className="p-1.5 hover:bg-slate-100 rounded-md text-slate-600 transition-colors"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-400 hover:text-white hover:bg-red-500 p-2 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ส่วนสรุปยอดและชำระเงิน */}
        <div className="p-6 bg-white border-t border-slate-100 rounded-b-2xl shadow-[0_-10px_30px_-15px_rgba(0,0,0,0.05)]">
          <div className="flex justify-between items-end mb-6">
            <span className="text-slate-500 font-bold text-lg">ยอดชำระสุทธิ</span>
            <div className="text-right">
              <span className="text-4xl font-black text-blue-600 tracking-tight">
                ฿{totalAmount.toFixed(2)}
              </span>
            </div>
          </div>
          <button 
            disabled={cart.length === 0}
            className="w-full relative overflow-hidden group bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:from-slate-200 disabled:to-slate-300 disabled:text-slate-400 text-white font-extrabold py-5 rounded-2xl text-2xl transition-all shadow-lg shadow-emerald-200 disabled:shadow-none active:scale-[0.98]"
          >
            <span className="relative z-10">ชำระเงิน (Pay)</span>
          </button>
        </div>

      </div>
    </div>
  );
}