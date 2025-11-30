const ROOT = import.meta.env?.VITE_APP_URL || "http://localhost:3000";
const PRODUCTS_API = ROOT + "/products";

async function loadProducts() {
  const list = document.getElementById("productList");
  list.innerHTML = "";

  try {
    const res = await fetch(PRODUCTS_API);
    if (!res.ok) throw new Error("Failed to load products");
    const products = await res.json();

    if (!Array.isArray(products) || products.length === 0) {
      const li = document.createElement("li");
      li.textContent = "No products found";
      list.appendChild(li);
      return;
    }

    products.forEach((p) => {
      const li = document.createElement("li");
      li.textContent = `#${p.id} - ${p.title} (${p.price} THB)`;
      list.appendChild(li);
    });
  } catch (err) {
    const li = document.createElement("li");
    li.textContent = "Error loading products";
    list.appendChild(li);
    console.error(err);
  }
}

async function addProduct() {
  const titleInput = document.getElementById("newTitle");
  const priceInput = document.getElementById("newPrice");

  const title = titleInput.value.trim();
  const price = Number(priceInput.value);

  if (!title || isNaN(price)) {
    alert("Please provide title and price");
    return;
  }

  await fetch(PRODUCTS_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, price })
  });

  titleInput.value = "";
  priceInput.value = "";
  await loadProducts();
}

async function updateProduct() {
  const idInput = document.getElementById("editId");
  const titleInput = document.getElementById("editTitle");
  const priceInput = document.getElementById("editPrice");

  const id = idInput.value.trim();
  const title = titleInput.value.trim();
  const price = Number(priceInput.value);

  if (!id) {
    alert("Please provide product ID");
    return;
  }

  await fetch(`${PRODUCTS_API}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, price })
  });

  await loadProducts();
}

async function deleteProduct() {
  const idInput = document.getElementById("deleteId");
  const id = idInput.value.trim();

  if (!id) {
    alert("Please provide product ID");
    return;
  }

  await fetch(`${PRODUCTS_API}/${id}`, {
    method: "DELETE"
  });

  idInput.value = "";
  await loadProducts();
}

window.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btnGet").addEventListener("click", loadProducts);
  document.getElementById("btnPost").addEventListener("click", addProduct);
  document.getElementById("btnPut").addEventListener("click", updateProduct);
  document.getElementById("btnDelete").addEventListener("click", deleteProduct);
});
