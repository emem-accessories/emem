// The pieces shown in the shop. One line per product.
//   code   : the label code (also sent in the WhatsApp order)
//   cat    : "necklaces", "bangles", "earrings" or "bracelets"  (decides which page it appears on)
//   stone  : true  -> it also appears on the Stones page
//   price  : a number without the currency. Leave it as null to show "Ask for the price".
//   img    : the photo file inside the img folder
//   tag    : small label on the photo (optional), for example a collection name
//   sold   : true  -> shows "Sold out" instead of the order button
window.EMEM_PRODUCTS = [
  { code: "W01", name: "Ankh necklace",           cat: "necklaces", price: null, img: "img/ankh.jpg",            tag: "Pharaonic", note: "The key of life on a fine snake chain." },
  { code: "W02", name: "Eye of Horus necklace",   cat: "necklaces", price: null, img: "img/horus.jpg",           tag: "Pharaonic", note: "The eye that watches over you." },
  { code: "W03", name: "Winged Isis necklace",    cat: "necklaces", price: null, img: "img/isis.jpg",            tag: "Pharaonic", note: "Open wings, worn close to the heart." },
  { code: "W04", name: "Nefertiti necklace",      cat: "necklaces", price: null, img: "img/nefertiti.jpg",       tag: "Pharaonic", note: "The queen in profile." },
  { code: "W05", name: "Pharaonic coin necklace", cat: "necklaces", price: null, img: "img/coin.jpg",            tag: "Pharaonic", note: "A small round coin on a delicate chain." },
  { code: "W06", name: "Eye medallion necklace",  cat: "necklaces", price: null, img: "img/eye-coin.jpg",        tag: "Pharaonic", note: "An oval medallion with the eye." },
  { code: "W07", name: "Coin & pearl necklace",   cat: "necklaces", price: null, img: "img/coinpearl-hold.jpg",  tag: "",          note: "Spiral coins and pearls along a curb chain." },
  { code: "W08", name: "Snake chain necklace",    cat: "necklaces", price: null, img: "img/snake.jpg",           tag: "",          note: "A flat snake chain with a green bar. In gold or silver tone." },
  { code: "W09", name: "Coin & pearl bracelet",   cat: "bracelets", price: null, img: "img/coinpearl-beach.jpg", tag: "",          note: "The matching bracelet, with an adjustable clasp." },
  { code: "W10", name: "Aqua stone necklace",     cat: "necklaces", stone: true, price: null, img: "img/aqua.jpg",  tag: "Stones", note: "Aqua stones and pearls on a fine chain." },
  { code: "W11", name: "Jade & pearl bracelet",   cat: "bracelets", stone: true, price: null, img: "img/jade.jpg",  tag: "Stones", note: "Jade-green stones and pearls." },
  { code: "W12", name: "Colour bead necklace",    cat: "necklaces", stone: true, price: null, img: "img/beads.jpg", tag: "Stones", note: "Colour stones spaced along a fine chain." }
];
