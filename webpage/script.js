// JavaScript: สิ่งที่เกิดขึ้นตอนกด
const newItem = document.getElementById("new-item");
const addBtn = document.getElementById("add-btn");
const list = document.getElementById("items");

function makeItem(item) {
  const li = document.createElement("li");
  li.dataset.id = item.id;
  const label = document.createElement("span");
  label.className = "item-text";
  label.textContent = item.title;
  const edit = document.createElement("button");
  edit.type = "button";
  edit.className = "edit-btn";
  edit.textContent = "แก้ไข";
  const del = document.createElement("button");
  del.type = "button";
  del.className = "delete-btn";
  del.textContent = "ลบ";
  li.append(label, edit, del);
  return li;
}

async function addItem() {
  const title = newItem.value.trim();
  if (!title) return;
  const response = await fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title })
  });
  if (!response.ok) return;
  newItem.value = "";
  await loadItems();
}

async function editItem(label) {
  if (label.querySelector("input")) return;
  const oldText = label.textContent;
  const id = label.closest("li").dataset.id;
  let save = true;
  const input = document.createElement("input");
  input.type = "text";
  input.value = oldText;
  label.textContent = "";
  label.appendChild(input);
  input.focus();
  input.select();

  input.addEventListener("blur", async () => {
    const title = input.value.trim();
    if (save && title && title !== oldText) {
      const response = await fetch(`/api/items/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title })
      });
      if (response.ok) await loadItems();
    } else {
      label.textContent = oldText;
    }
  }, { once: true });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") input.blur();
    if (event.key === "Escape") {
      save = false;
      input.value = oldText;
      input.blur();
    }
  });
}

async function loadItems() {
  const response = await fetch("/api/items");
  const data = await response.json();
  list.replaceChildren(...data.map(makeItem));
}

loadItems();

addBtn.addEventListener("click", addItem);
newItem.addEventListener("keydown", (event) => {
  if (event.key === "Enter") addItem();
});
list.addEventListener("click", async (event) => {
  const del = event.target.closest(".delete-btn");
  if (del) {
    const response = await fetch(`/api/items/${del.closest("li").dataset.id}`, {
      method: "DELETE"
    });
    if (response.ok) await loadItems();
    return;
  }
  const edit = event.target.closest(".edit-btn");
  if (edit) {
    editItem(edit.closest("li").querySelector(".item-text"));
    return;
  }
  const label = event.target.closest(".item-text");
  if (label) editItem(label);
});
