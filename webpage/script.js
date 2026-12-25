// JavaScript: สิ่งที่เกิดขึ้นตอนกด
const newItem = document.getElementById("new-item");
const addBtn = document.getElementById("add-btn");
const list = document.getElementById("items");

function makeItem(text) {
  const li = document.createElement("li");
  const label = document.createElement("span");
  label.className = "item-text";
  label.textContent = text;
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

function addItem() {
  const text = newItem.value.trim();
  if (!text) return;
  list.appendChild(makeItem(text));
  newItem.value = "";
}

function editItem(label) {
  if (label.querySelector("input")) return;
  const oldText = label.textContent;
  const input = document.createElement("input");
  input.type = "text";
  input.value = oldText;
  label.textContent = "";
  label.appendChild(input);
  input.focus();
  input.select();

  input.addEventListener("blur", () => {
    label.textContent = input.value.trim() || oldText;
  }, { once: true });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") input.blur();
    if (event.key === "Escape") {
      input.value = oldText;
      input.blur();
    }
  });
}

list.querySelectorAll("li").forEach((li) => {
  li.replaceWith(makeItem(li.textContent));
});

addBtn.addEventListener("click", addItem);
newItem.addEventListener("keydown", (event) => {
  if (event.key === "Enter") addItem();
});
list.addEventListener("click", (event) => {
  const del = event.target.closest(".delete-btn");
  if (del) {
    del.closest("li").remove();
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
