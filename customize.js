"use strict";
const customization = {
  replaceId: "",
  quantity: 1,
  flowers: { 2: 6 },
  wrapping: 0,
  color: -1,
  ribbon: "",
  addons: {
    0: {
      productId: "addon-0",
      name: addons[0].name,
      image: addons[0].image,
      unitPrice: 250,
      quantity: 1,
      options: { flavor: SHOP_SETTINGS.chocolateFlavors[0], pieces: 5 },
      details: "Flavor: " + SHOP_SETTINGS.chocolateFlavors[0] + " · 5 pieces per pack",
    },
  },
};
function selectedFlowerItems() {
  return Object.entries(customization.flowers).map(function ([index, quantity]) {
    const flower = PetalStore.productDetails(PetalStore.customStem(Number(index)));
    return { index: Number(index), name: flower.name, quantity: quantity, unitPrice: flower.price };
  });
}
function selectedAddons() {
  return Object.values(customization.addons).map(line => {
    const index = Number(line.productId.slice(6));
    const product = { ...addons[index], id: line.productId, group: "addon" };
    return { ...line, name: PetalStore.productDetails(product).name, unitPrice: PetalStore.productPrice(product, line.options) };
  });
}
function customBouquetTotal() {
  const flowers = selectedFlowerItems().reduce(function (sum, flower) {
    return sum + flower.quantity * flower.unitPrice;
  }, 0);
  const extras = selectedAddons().reduce(function (sum, addon) {
    return sum + addon.quantity * addon.unitPrice;
  }, 0);
  return PetalStore.round(flowers + wrappings[customization.wrapping].price + extras);
}
function setCustomizationAddon(index, line) {
  customization.addons[index] = line;
  updateCustomization();
}
function updateCustomization() {
  if (page !== "customize") return;
  document.getElementById("builder-ribbon").value = customization.ribbon;
  for (const swatch of document.querySelectorAll("[data-ribbon]"))
    swatch.setAttribute("aria-pressed", swatch.dataset.ribbon === customization.ribbon);
  document.getElementById("ribbon-choice-note").textContent = customization.ribbon
    ? "Selected: " + customization.ribbon + " ribbon."
    : "Choose a ribbon color to continue (required).";
  for (const button of document.querySelectorAll('[data-choice="flower"],[data-choice="addon"]')) {
    const index = Number(button.dataset.index);
    const flower = button.dataset.choice === "flower";
    const product = flower ? PetalStore.customStem(index) : { ...addons[index], id: "addon-" + index };
    const details = PetalStore.productDetails(product);
    const caption = button.querySelector(".choice-caption");
    caption.replaceChildren();
    const title = document.createElement("strong");
    title.textContent = details.name;
    caption.append(title, "₱" + money(details.price));
    showStock(caption, product.id);
    button.querySelector("img").alt = details.name;
    const selected = Object.hasOwn(flower ? customization.flowers : customization.addons, index);
    button.setAttribute("aria-pressed", String(selected));
    button.setAttribute("aria-label", details.name + ", ₱" + money(details.price) + ", " + stockLabel(product.id));
    button.disabled = !PetalStore.available(product.id) && (!flower || !selected);
  }
  for (const button of document.querySelectorAll('[data-choice="wrapping"]'))
    button.setAttribute("aria-pressed", Number(button.dataset.index) === customization.wrapping);
  for (const button of document.querySelectorAll("[data-color]"))
    button.setAttribute("aria-pressed", Number(button.dataset.color) === customization.color);
  for (const input of document.querySelectorAll(".stem-quantity input")) input.value = customization.flowers[input.dataset.flowerQuantity] || "";
  const flowers = selectedFlowerItems();
  document.getElementById("selected-flowers").innerHTML =
    flowers
      .map(function (flower) {
        return (
          '<div class="selected-flower-row"><strong>' +
          escapeHTML(flower.name) +
          '</strong><div class="small-quantity"><button type="button" data-flower-adjust="-1" data-flower-index="' +
          flower.index +
          '" aria-label="Remove one ' +
          escapeHTML(flower.name) +
          ' stem">−</button><label class="sr-only" for="flower-quantity-' +
          flower.index +
          '">' +
          escapeHTML(flower.name) +
          ' stem quantity</label><input id="flower-quantity-' +
          flower.index +
          '" data-flower-quantity="' +
          flower.index +
          '" type="number" min="1" max="99" value="' +
          flower.quantity +
          '"><button type="button" data-flower-adjust="1" data-flower-index="' +
          flower.index +
          '" aria-label="Add one ' +
          escapeHTML(flower.name) +
          ' stem">+</button></div><span>₱' +
          money(flower.unitPrice * flower.quantity) +
          "</span></div>"
        );
      })
      .join("") || "<p>Choose one or more flowers above.</p>";
  document.getElementById("selected-addons").innerHTML =
    selectedAddons()
      .map(function (addon) {
        const index = Number(addon.productId.slice(6));
        return (
          '<div class="selected-addon-row"><div><strong>' +
          addon.quantity +
          " × " +
          escapeHTML(addon.name) +
          "</strong><p>" +
          escapeHTML(addon.details) +
          "</p></div><span>₱" +
          money(addon.unitPrice * addon.quantity) +
          '</span><div class="selected-addon-actions"><button type="button" data-edit-addon="' +
          index + '">EDIT</button><button type="button" data-remove-addon="' +
          index +
          '">REMOVE</button></div></div>'
        );
      })
      .join("") || "<p>No add-ons selected.</p>";
  const wrapping = wrappings[customization.wrapping];
  const wrappingColor = colors[customization.color]?.[0];
  document.getElementById("wrapping-choice-note").textContent = wrappingColor
    ? "Selected: " + wrappingColor + "."
    : "Choose a plain color for your wrapping (required).";
  let rows = flowers
    .map(function (flower) {
      return (
        "<tr><td>" +
        escapeHTML(flower.name) +
        "</td><td>" +
        flower.quantity +
        " stems</td><td>₱" +
        money(flower.quantity * flower.unitPrice) +
        "</td></tr>"
      );
    })
    .join("");
  rows +=
    "<tr><td>Wrapping</td><td>" +
    wrapping.name +
    (wrappingColor ? " · " + wrappingColor : "") +
    "</td><td>₱" +
    money(wrapping.price) +
    "</td></tr>";
  rows += "<tr><td>Ribbon</td><td>" + customization.ribbon + "</td><td>Included</td></tr>";
  for (const addon of selectedAddons())
    rows +=
      "<tr><td>" +
      escapeHTML(addon.name) +
      "</td><td>" +
      addon.quantity +
      " × " +
      escapeHTML(addon.details) +
      "</td><td>₱" +
      money(addon.quantity * addon.unitPrice) +
      "</td></tr>";
  document.getElementById("custom-summary-rows").innerHTML = rows;
  document.getElementById("summary-total").textContent = "₱" + money(customBouquetTotal());
  document.querySelector("[data-add-custom]").disabled = !flowers.length;
}
function addCustomizedBouquet() {
  const flowers = selectedFlowerItems();
  if (!flowers.length) {
    toast("Choose at least one flower.");
    return;
  }
  const wrappingColor = colors[customization.color]?.[0];
  if (!wrappingColor) {
    toast("Choose a plain wrapping color in Step 3 before continuing.");
    document.getElementById("edit-color").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  if (!colors.some(color => color[0] === customization.ribbon)) {
    toast("Choose a ribbon color in Step 4 before continuing.");
    document.getElementById("select-ribbon").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  const line = {
    productId: "custom-bouquet",
    quantity: customization.quantity,
    options: {
      flowers,
      wrapping: wrappings[customization.wrapping],
      wrappingColor,
      ribbon: customization.ribbon,
      addons: selectedAddons(),
    },
  };
  try { PetalStore.addLine(line, customization.replaceId); }
  catch (error) { toast(error.message); return; }
  refreshCartUI();
  showSuccess(customization.replaceId ? "Successfully updated your flowers!" : "Successfully added to cart!", "cart.html", "MY CART");
  customization.replaceId = "";
  customization.quantity = 1;
  document.querySelector("[data-add-custom]").textContent = "ADD TO CART";
  history.replaceState(null, "", "customize.html");
}
function initializeCustomization() {
  if (page !== "customize") return;
  const editId = new URLSearchParams(location.search).get("edit");
  const line = editId && PetalStore.getCart().find(item => item.lineId === editId && item.productId === "custom-bouquet");
  if (line) {
    customization.replaceId = line.lineId;
    customization.quantity = line.quantity;
    customization.flowers = Object.fromEntries(line.options.flowers.map(flower => [flower.index, flower.quantity]));
    customization.ribbon = line.options.ribbon || "Pink";
    const { wrapping, wrappingMode, wrappingColor } = line.options;
    if (wrappingMode === "color") {
      customization.color = colors.findIndex(([name]) => name + " plain wrapping" === wrapping.name);
    } else {
      customization.wrapping = wrappings.findIndex(wrapper => wrapper.name === wrapping.name);
      customization.color = colors.findIndex(([name]) => name === wrappingColor);
    }
    customization.addons = Object.fromEntries(line.options.addons.map(addon => [Number(addon.productId.split("-")[1]), addon]));
    document.querySelector("[data-add-custom]").textContent = "SAVE CHANGES";
  }
  updateCustomization();
}
document.addEventListener("click", function (event) {
  if (page !== "customize") return;
  const button = event.target.closest("button");
  if (!button) return;
  const index = Number(button.dataset.index);
  if (button.dataset.choice === "flower") {
    if (Object.hasOwn(customization.flowers, index)) delete customization.flowers[index];
    else customization.flowers[index] = 1;
    updateCustomization();
  } else if (button.dataset.choice === "wrapping") {
    customization.wrapping = index;
    updateCustomization();
  } else if (button.hasAttribute("data-color")) {
    customization.color = Number(button.dataset.color);
    updateCustomization();
  } else if (button.dataset.ribbon) {
    customization.ribbon = button.dataset.ribbon;
    updateCustomization();
  } else if (button.dataset.choice === "addon") {
    const product = { ...addons[index], id: "addon-" + index, addonIndex: index, group: "addon" };
    if (productKind(product) === "letter" && customization.addons[index]) {
      const existing = customization.addons[index];
      const letters = existing.options.letters || [existing.options.letter];
      if (letters.length >= 10) { toast("You can add up to 10 letters. Use EDIT to change your messages."); return; }
      openProductOptions(product, "addon", { ...existing, options: { ...existing.options, letters: [...letters, ""] } });
      const input = document.querySelector(".letter-field:last-child textarea");
      input.focus();
    } else openProductOptions(product, "addon", customization.addons[index]);
  } else if (button.hasAttribute("data-flower-adjust")) {
    const flowerIndex = Number(button.dataset.flowerIndex);
    customization.flowers[flowerIndex] = boundedQuantity(
      (customization.flowers[flowerIndex] || 0) + Number(button.dataset.flowerAdjust),
      0,
      Math.min(99, PetalStore.stockLeft(PetalStore.customStem(flowerIndex).id)),
    );
    if (!customization.flowers[flowerIndex]) delete customization.flowers[flowerIndex];
    updateCustomization();
  } else if (button.hasAttribute("data-edit-addon")) {
    const addonIndex = Number(button.dataset.editAddon);
    openProductOptions({ ...addons[addonIndex], id: "addon-" + addonIndex, addonIndex, group: "addon" }, "addon", customization.addons[addonIndex]);
  } else if (button.hasAttribute("data-remove-addon")) {
    delete customization.addons[button.dataset.removeAddon];
    updateCustomization();
  } else if (button.hasAttribute("data-add-custom")) addCustomizedBouquet();
});
document.addEventListener("change", function (event) {
  if (page !== "customize") return;
  if (event.target.id === "builder-ribbon") {
    customization.ribbon = event.target.value;
    updateCustomization();
  } else if (event.target.hasAttribute("data-flower-quantity")) {
    customization.flowers[event.target.dataset.flowerQuantity] = boundedQuantity(
      event.target.value,
      0,
      Math.min(99, PetalStore.stockLeft(PetalStore.customStem(Number(event.target.dataset.flowerQuantity)).id)),
    );
    if (!customization.flowers[event.target.dataset.flowerQuantity]) delete customization.flowers[event.target.dataset.flowerQuantity];
    updateCustomization();
  }
});
