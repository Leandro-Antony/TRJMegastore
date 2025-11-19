import styles from "./Product.module.css";
import { useContext, useState } from "react";
import { CartContext } from "../context/CartContext";
import { EditProductModal } from "./EditProductModal";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { supabase } from "../utils/supabase";

import { Pencil, Trash } from "lucide-react";

export function AdminProduct({ product }) {
  if (!product) return null;

  const { deleteProduct, updateProduct, fetchProductsSupabase} = useContext(CartContext);
  const [open, setOpen] = useState(false);

  async function handleSave(id, data) {
    const { error } = await supabase.from("product_2v").update(data).eq("id", id);

    if (error) {
      console.error(error);
      return false;
    }

    await fetchProductsSupabase();

    return true;
  }

  async function handleRemove() {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you really want to delete "${product.title}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
    });

    // Se cancelou → sair
    if (!result.isConfirmed) return;

    const { success, error } = await deleteProduct(product.id);

    if (success) {
      toast.success(`"${product.title}" deleted successfully!`);
    } else {
      toast.error("Error deleting product: " + error);
    }
  }

  return (
    <div className={styles.productCard}>
      <img
        src={product.thumbnail}
        alt={product.title}
        className={styles.productImage}
      />
      <h2 className={styles.productTitle}>{product.title}</h2>
      <p className={styles.productDescription}>{product.description}</p>
      <p className={styles.productPrice}>${product.price}</p>

      <button className={styles.editButton} onClick={() => setOpen(true)}>
        <Pencil />
      </button>

      <button className={styles.editButton} id={styles.removeProduct} onClick={handleRemove}>
        <Trash />
      </button>

      {open && (
        <EditProductModal
          product={product}
          onClose={() => setOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
