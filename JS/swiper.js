const swiper = new Swiper('.swiper', {
  direction: 'horizontal',

  slidesPerView: 1,

  breakpoints: {
    640: {
      slidesPerView: 2,
    },
    1024: {
      slidesPerView: 3,
    }
  },


  pagination: {
    el: '.swiper-pagination',
    bulletClass: 'numeroPagination',
    bulletActiveClass: 'numero-active',
    renderBullet: (index, className) => {
    return  '<span class="' + className + '">' + (index + 1) + '</span>'
    },
    clickable: true,
  },

  navigation: {
    nextEl: '.swiper-button-next',
    prevEl: '.swiper-button-prev',
  },

  scrollbar: {
    el: '.swiper-scrollbar',
  },
});