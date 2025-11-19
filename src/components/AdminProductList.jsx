import styles from "./ProductList.module.css";
import { CircularProgress } from "@mui/material";
import { AdminProduct } from "./AdminProduct";
import { useState, useContext, useEffect, useRef } from "react";
import { CartContext } from "../context/CartContext";
import { toast } from "react-toastify";

import { CirclePlus } from "lucide-react";

export function AdminProductList() {
  const { products, loading, error, addProduct } = useContext(CartContext);

  const [filteredProducts, setFilteredProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newProduct, setNewProduct] = useState({
    title: "",
    description: "",
    price: "",
    thumbnail: "",
  });

  function openModal() {
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
  }

  async function handleSave() {
  if (!newProduct.title || !newProduct.price) {
    toast.error("Título e preço são obrigatórios.");
    return;
  }

  const result = await addProduct({
    title: newProduct.title,
    description: newProduct.description,
    price: Number(newProduct.price),
    thumbnail: newProduct.thumbnail,
  });

  if (result.success) {
    closeModal();
    setNewProduct({ title: "", description: "", price: "", thumbnail: "" });
    toast.success("Produto adicionado com sucesso!");
  } else {
    toast.error("Erro ao adicionar produto: " + result.error);
  }
}


  const searchInput = useRef(null);

  useEffect(() => {
    if (products) {
      setFilteredProducts(products);
    }
  }, [products]);

  function handleSearch() {
    const query = searchInput.current.value.toLowerCase();
    setFilteredProducts(
      products.filter(
        (product) =>
          product.title.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query)
      )
    );
  }

  function handleClear() {
    searchInput.current.value = "";
    setFilteredProducts(products);
  }

  return (
    <div className={styles.containerAdmin}>
      <div className={styles.searchContainer}>
        <input
          ref={searchInput}
          type="text"
          placeholder="Search products..."
          className={styles.searchInput}
          onChange={handleSearch}
        />
        <button className={styles.searchButton} onClick={handleClear}>
          CLEAR
        </button>
      </div>
      <button className={styles.addP} onClick={openModal}>
        <CirclePlus /> Add Product
      </button>

      {isModalOpen && (
        <div className={styles.modalBackdrop}>
          <div className={styles.modal}>
            <h2>Add new product</h2>
            <input
              type="text"
              placeholder="Title"
              value={newProduct.title}
              onChange={(e) =>
                setNewProduct({ ...newProduct, title: e.target.value })
              }
            />

            <textarea
              placeholder="Description"
              value={newProduct.description}
              onChange={(e) =>
                setNewProduct({ ...newProduct, description: e.target.value })
              }
            />

            <input
              type="number"
              placeholder="Price"
              value={newProduct.price}
              onChange={(e) =>
                setNewProduct({ ...newProduct, price: e.target.value })
              }
            />

            <input
              type="text"
              placeholder="Thumbnail URL"
              value={newProduct.thumbnail}
              onChange={(e) =>
                setNewProduct({ ...newProduct, thumbnail: e.target.value })
              }
            />

            <div className={styles.actions}>
            <button className={styles.actionbtn} onClick={handleSave}>Save product</button>

            <button className={styles.actionbtn} id={styles.cancel} onClick={closeModal}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className={styles.productList}>
        {filteredProducts.map((product) => (
          <AdminProduct key={product.id} product={product} />
        ))}
      </div>
      {loading && (
        <div>
          <CircularProgress
            thickness={5}
            style={{ margin: "2rem auto", display: "block" }}
            sx={{ color: "#001111" }}
          />
          <p>Loading products...</p>
        </div>
      )}
      {error && <p>Error loading products: {error.message} ❌</p>}
    </div>
  );
}
