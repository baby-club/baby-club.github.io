/* Общие мелочи для обеих страниц */
document.querySelectorAll('[data-year]').forEach(function (el) {
  el.textContent = new Date().getFullYear();
});

/* Листающийся блок отзывов: кнопки «назад / вперёд» */
document.querySelectorAll('[data-slide]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var slider = document.querySelector('[data-slider]');
    var step = slider.firstElementChild.offsetWidth + 20; // 20 = gap
    slider.scrollBy({ left: step * Number(btn.dataset.slide) });
  });
});
