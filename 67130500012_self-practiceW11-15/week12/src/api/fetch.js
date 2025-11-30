const API_URL = import.meta.env.VITE_APP_URL || "http://localhost:3000";

async function getAllData() {
  const res = await fetch(API_URL + "/db");
  if (!res.ok) {
    throw new Error("Failed to fetch data");
  }
  return await res.json();
}

async function handleLoadUser() {
  const data = await getAllData();
  const user = data.users?.[0];

  const nameEl = document.getElementById("userName");
  const emailEl = document.getElementById("userEmail");

  if (!user) {
    nameEl.textContent = "No user found";
    emailEl.textContent = "";
    return;
  }

  nameEl.textContent = "Name: " + user.name;
  emailEl.textContent = "Email: " + user.email;
}

async function handleLoadPosts() {
  const data = await getAllData();
  const posts = data.posts || [];

  const list = document.getElementById("postList");
  list.innerHTML = "";

  posts.forEach((post) => {
    const li = document.createElement("li");
    li.textContent = post.title;
    list.appendChild(li);
  });
}

async function handleLoadProducts() {
  const data = await getAllData();
  const products = data.products || [];

  const box = document.getElementById("productBox");
  box.textContent = "";

  products.forEach((product) => {
    box.textContent += `Product: ${product.title}\nPrice: ${product.price} THB\n-----------------\n`;
  });
}

window.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btnUser")?.addEventListener("click", handleLoadUser);
  document.getElementById("btnPosts")?.addEventListener("click", handleLoadPosts);
  document.getElementById("btnProducts")?.addEventListener("click", handleLoadProducts);
});
