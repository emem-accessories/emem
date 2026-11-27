// The built-in banners on the home page. They change by themselves, one after the other.
// If you add banners from the stock system (Website tab), those are shown INSTEAD of these.
//
// effect  : how one banner changes to the next: "wipe", "slide" or "fade"
// seconds : how long each banner stays
//
// Two kinds of banner:
//  1) A PHOTO banner: a normal photo, and the site writes the text over it.
//       img, pos (which part of the photo to keep, e.g. "50% 30%"),
//       kicker (small line), text, link, label (the button)
//  2) A DESIGNED banner: a picture that already has its own text on it.
//       ready: true, img (wide, about 2400 x 1000), mobile (tall, about 1080 x 1500, optional),
//       light: true when the picture is light coloured, link, alt
window.EMEM_BANNERS = {
  effect: "wipe",
  seconds: 6.5,
  slides: [
    { img: "img/coinpearl-beach.jpg", pos: "50% 70%", kicker: "Stainless steel & handmade jewelry", text: "Pieces chosen by two friends, made to be worn every day.", link: "story.html", label: "Our story" },
    { img: "img/snake-model.jpg",     pos: "50% 46%", kicker: "Everyday chains",                    text: "Flat snake chains to layer, in gold and silver tone.",     link: "necklaces.html", label: "See the necklaces" },
    { img: "img/horus-model.jpg",     pos: "50% 34%", kicker: "New collection",                     text: "Old symbols, made to be worn now.",                         link: "necklaces.html", label: "See the collection" },
    { ready: true, light: true, img: "img/banner-pharaonic.jpg", mobile: "img/banner-pharaonic-m.jpg", link: "necklaces.html", alt: "The new Pharaonic collection: Ankh, the Eye of Horus and Nefertiti necklaces. Shop the collection." }
  ]
};
