/**
 * @module enhance
 * Progressive enhancement for the operators manual — the only client js.
 * The search box filters section cards in place; without js the full
 * server-rendered index simply stands. Nothing here fetches data: cards
 * carry their own data-search text from the server render.
 */
(function () {
  'use strict';
  var input = document.getElementById('section-search');
  if (!input) return;
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-search]'));
  input.addEventListener('input', function () {
    var q = input.value.trim().toLowerCase();
    cards.forEach(function (card) {
      card.hidden = q !== '' && card.getAttribute('data-search').indexOf(q) === -1;
    });
  });
})();
