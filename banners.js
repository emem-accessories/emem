// The banners on the home page. They change by themselves, one after the other.
//
// effect  : how one banner changes to the next: "wipe", "slide" or "fade"
// seconds : how long each banner stays
//
// Two kinds of banner:
//  1) A DESIGNED banner: a picture that already has its own text on it.
//       ready  : true
//       img    : the wide picture for laptops (about 2400 x 1000)
//       mobile : the tall picture for phones (about 1080 x 1500), optional
//       light  : true when the picture is light coloured (keeps the menu readable)
//       link   : the page that opens when someone taps the banner
//       alt    : one line that says what the banner shows
//  2) A PHOTO banner: a normal photo, and the site writes the text over it.
//       img, pos (which part of the photo to keep, e.g. "50% 30%"),
//       kicker (small line), text, link, label (the button)
window.EMEM_BANNERS = {
  effect: "wipe",
  seconds: 6.5,
  slides: [
    { ready: true, light: true, img: "img/banner-pharaonic.jpg", mobile: "img/banner-pharaonic-m.jpg", link: "necklaces.html", alt: "The new Pharaonic collection: Ankh, the Eye of Horus and Nefertiti necklaces. Shop the collection." },
    { img: "img/horus-model.jpg",     pos: "50% 34%", kicker: "The Pharaonic collection", text: "Ankh, the Eye of Horus, Nefertiti. Old symbols, made to be worn now.", link: "necklaces.html", label: "See the collection" },
    { img: "img/coinpearl-beach.jpg", pos: "50% 70%", kicker: "Coins & pearls",           text: "Light chains with spiral coins and pearls, for the wrist and the neck.", link: "bracelets.html", label: "See the bracelets" },
    { img: "img/snake-model.jpg",     pos: "50% 46%", kicker: "Everyday chains",          text: "Flat snake chains to layer, in gold and silver tone.",                  link: "necklaces.html", label: "See the necklaces" }
  ]
};
