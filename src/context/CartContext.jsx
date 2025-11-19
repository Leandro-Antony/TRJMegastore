import { useState, useEffect, createContext, useContext } from "react";
import { supabase } from "../utils/supabase";
import { SessionContext } from "./SessionContext";

export const CartContext = createContext({
  products: [],
  loading: false,
  error: null,
  cart: [],
  addToCart: () => {},
  updateQtyCart: () => {},
  clearCart: () => {},
});

export function CartProvider({ children }) {
  const { session } = useContext(SessionContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [cart, setCart] = useState([]);

  // FETCH PRODUCTS — versão correta e única
  async function fetchProductsSupabase() {
    setLoading(true);

    const { data, error } = await supabase.from("product_2v").select("*");

    if (error) {
      setError(error);
    } else {
      setProducts(data);
    }

    setLoading(false);
  }

  // EXECUTA FETCH INICIAL
  useEffect(() => {
    fetchProductsSupabase();
  }, []);

  // LOAD CART WHEN USER LOGS IN
  useEffect(() => {
    async function loadCart() {
      if (!session) {
        setCart([]);
        return;
      }

      const { data, error } = await supabase
        .from("cart")
        .select("*")
        .eq("customer_id", session.user.id);

      if (!error && data) setCart(data);
    }

    loadCart();
  }, [session]);

  // ADD ITEM
  async function addToCart(product) {
    if (!session) {
      alert("You must be logged in to add items to the cart.");
      return;
    }

    const customer_id = session.user.id;

    const existing = cart.find((p) => p.product_id === product.id);

    if (existing) {
      updateQtyCart(product.id, existing.quantity + 1);
      return;
    }

    const { data, error } = await supabase
      .from("cart")
      .insert([
        {
          customer_id,
          product_id: product.id,
          title: product.title,
          description: product.description,
          price: product.price,
          thumbnail: product.thumbnail,
          quantity: 1,
        },
      ])
      .select();

    if (!error && data) {
      setCart((prev) => [...prev, data[0]]);
    }
  }

  // UPDATE QUANTITY
  async function updateQtyCart(productId, quantity) {
    if (!session) return;

    const { data, error } = await supabase
      .from("cart")
      .update({ quantity })
      .eq("customer_id", session.user.id)
      .eq("product_id", productId)
      .select();

    if (!error && data) {
      setCart((prev) =>
        prev.map((item) =>
          item.product_id === productId ? { ...item, quantity } : item
        )
      );
    }
  }

  // CLEAR CART
  async function clearCart() {
    if (!session) {
      setCart([]);
      return;
    }

    await supabase.from("cart").delete().eq("customer_id", session.user.id);

    setCart([]);
  }

  // REMOVE ITEM DO CARRINHO
async function removeFromCart(productId) {
  if (!session) {
    setCart((prev) => prev.filter((item) => item.product_id !== productId));
    return;
  }

  // Remove do banco
  const { error } = await supabase
    .from("cart")
    .delete()
    .eq("customer_id", session.user.id)
    .eq("product_id", productId);

  if (!error) {
    // Atualiza estado local
    setCart((prev) => prev.filter((item) => item.product_id !== productId));
  }
}


  async function addProduct(newProduct) {
    try {
      const { data, error } = await supabase
        .from("product_2v")
        .insert([newProduct])
        .select();

      if (error) throw error;

      setProducts((prev) => [...prev, data[0]]);

      return { success: true, product: data[0] };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  //DELETE PRODUCT
  async function deleteProduct(productId) {
    try {
      const { error } = await supabase
        .from("product_2v")
        .delete()
        .eq("id", productId);

      if (error) throw error;

      // Atualiza lista local
      setProducts((prev) => prev.filter((p) => p.id !== productId));

      setCart((prev) => prev.filter((item) => item.product_id !== productId));

      // REMOVE do carrinho no banco
      if (session) {
        await supabase
          .from("cart")
          .delete()
          .eq("customer_id", session.user.id)
          .eq("product_id", productId);
      }

      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  async function updateProduct(productId, updatedFields) {
    try {
      const { data, error } = await supabase
        .from("product_2v")
        .update(updatedFields)
        .eq("id", productId)
        .select();

      if (error) throw error;

      // Atualiza localmente
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? data[0] : p))
      );

      return { success: true, product: data[0] };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  return (
    <CartContext.Provider
      value={{
        products,
        loading,
        error,
        cart,
        fetchProductsSupabase,
        addProduct,
        removeFromCart,
        deleteProduct,
        updateProduct,
        addToCart,
        updateQtyCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
