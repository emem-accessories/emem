// em.em website settings. Change the values between the quotes.
window.EMEM_SITE = {
  // WhatsApp number that receives the orders: country code + number, digits only.
  // Example for an Egyptian number 0100 123 4567  ->  "201001234567"
  whatsapp: "",

  // Instagram username without the @ sign. Leave empty to hide the icon.
  instagram: "emem.accessories",

  // The full link of the Facebook page. Leave empty to hide the icon.
  facebook: "https://www.facebook.com/share/19uGVBtxfC/",

  currency: "EGP",

  // The stock system this website reads its pieces from. Only pieces switched on with
  // "Show this piece on the website" appear. Remove this line to use products.js instead.
  firebase: { projectId: "emem-stock" },

  // The next bazaar. Leave the name empty to hide the card.
  nextBazaar: { name: "", date: "", place: "" }
};
