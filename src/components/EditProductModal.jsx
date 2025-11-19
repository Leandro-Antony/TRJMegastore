import { useState } from "react";
import styles from "./EditProductModal.module.css";
import { toast } from "react-toastify";

import { Save, CircleX } from "lucide-react";

export function EditProductModal({ product, onClose, onSave }) {
  const [form, setForm] = useState({
    title: product.title,
    description: product.description,
    price: product.price,
    thumbnail: product.thumbnail,
  });

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const ok = await onSave(product.id, form);

    if (ok) {
      toast.success("Product updated!");
      onClose();
    } else {
      toast.error("Error updating product.");
    }
  }

  return (
    <div className={styles.backdrop}>
      <div className={styles.modal}>
        <h2>Edit Product</h2>

        <form onSubmit={handleSubmit} className={styles.form}>
          <label>Title</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            required
          />

          <label>Price</label>
          <input
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
            required
          />

          <label>Thumbnail URL</label>
          <input
            name="thumbnail"
            value={form.thumbnail}
            onChange={handleChange}
          />

          <div className={styles.actions}>
            <button type="button" onClick={onClose} className={styles.cancel}>
              <CircleX />
            </button>
            <button type="submit" className={styles.save}>
              <Save />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
