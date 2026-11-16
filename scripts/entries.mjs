export const css = {
  core: ['tokens', 'reset', 'layout', 'typography'].map(name => `src/css/${name}.css`),
  buttons: ['src/css/components/buttons.css'],
  navigation: ['src/css/components/navigation.css'],
  drawer: ['src/css/components/drawer.css'],
  cards: ['src/css/components/products.css'],
  sections: ['src/css/components/sections.css'],
  'product-carousel': ['src/css/components/product-carousel.css'],
  'scroll-slider': ['src/css/components/scroll-slider.css'],
};
export const js = {
  'deep-ui': 'src/js/index.js',
  ...Object.fromEntries(['disclosure', 'dropdown', 'drawer', 'scroll-slider'].map(name => [name, `src/js/components/${name}.js`])),
};
