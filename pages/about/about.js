// pages/about/about.js
Page({
  data: {
    activeIndex: 0 // Default open the first section
  },

  toggleSection(e) {
    const index = parseInt(e.currentTarget.dataset.index);
    this.setData({
      activeIndex: this.data.activeIndex === index ? -1 : index
    });
  }
})
