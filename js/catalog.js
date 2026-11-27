/**
 * ============================================================================
 * CATÁLOGO DO MAGNO'S BURGUER
 * ============================================================================
 * - Todos os tópicos, nomes, descrições, preços e descontos seguem os anexos.
 * - Produtos que apareceram sem preço fixo nos prints estão com `price: null`
 *   e com `variants` configuráveis (você só precisa preencher os valores reais).
 * - Para adicionar fotos reais, salve os arquivos na pasta `img/` com os nomes
 *   definidos em `image` abaixo. Se o arquivo não existir, o layout exibe um
 *   card escuro com o nome do produto automaticamente (sem ícone quebrado).
 */

window.MAGNOS_CONFIG_DEFAULT = {
  storeName: "Magno's Burguer",
  whatsapp: "5521999999999", // Troque pelo número real (DDI + DDD + Número)
  heroModelGlb: ""           // Ex: "models/artesanal-magnion.glb"
};

/**
 * Categorias na mesma ordem da barra superior dos prints
 */
window.MAGNOS_CATEGORIES = [
  { id: "artesanais", label: "Artesanais exclusivos do Magno's" },
  { id: "entradinhas", label: "Entradinhas 🍟" },
  { id: "acai-copo", label: "Açai Copo" },
  { id: "bebidas", label: "Bebidas" },
  { id: "molhos", label: "Molhos" }
];

/**
 * Adicionais opcionais exibidos ao personalizar hambúrgueres (puxa molhos da casa)
 */
window.MAGNOS_BURGER_ADDONS = [
  { id: "addon-maionese-30ml", name: "maionese de alho 30ml", price: 3.00 },
  { id: "addon-pote-maionese", name: "Pote de Maionese Temperada (200ml)", price: 9.00 },
  { id: "addon-onion-8un", name: "Cebola Onion 8 Unidades", price: 12.90 }
];

/**
 * Lista completa de produtos
 * - `highlightOrder`: define a ordem exata no carrossel "Destaques da Black November"
 * - `originalPrice` e `discountPercent`: exibem o preço riscado + selo amarelo (ex: 12%)
 * - `variants`: usado em itens cujo preço varia por tamanho/sabor (preços zerados para você preencher)
 */
window.MAGNOS_PRODUCTS = [
  // ================= ARTESANAIS EXCLUSIVOS DO MAGNO'S =================
  {
    id: "artesanal-magnion",
    categoryId: "artesanais",
    name: "Artesanal Magnion",
    description: "Pão de Brioche, 2 blend de 120g, Dose Dupla de Queijo Mussarela Derretido no Maçarico, Bacon, 2 Cebolas Onions Rings e Maionese de Alho da casa.",
    price: 43.99,
    originalPrice: 50.00,
    discountPercent: 12,
    image: "img/artesanal-magnion.jpg",
    model3d: "", // Ex: "models/artesanal-magnion.glb"
    highlightOrder: 1,
    allowBurgerAddons: true
  },
  {
    id: "artesanal-magnitude",
    categoryId: "artesanais",
    name: "Artesanal Magnitude",
    description: "Pão de brioche, blend de 180g, queijo mussarela, cheddar cremoso, bacon, picles, maionese de alho, molho especial, alho torrado e salada",
    price: 39.97,
    originalPrice: null,
    discountPercent: null,
    image: "img/artesanal-magnitude.jpg",
    model3d: "",
    highlightOrder: null,
    allowBurgerAddons: true
  },
  {
    id: "artesanal-magnum",
    categoryId: "artesanais",
    name: "Artesanal Magnum",
    description: "Pão, Australiano, blend de 180G, cheddar fatiado duplo, bacon, cebola caramelizada, maionese temperada, molho barbecue, alho torrada e salada.",
    price: 38.97,
    originalPrice: null,
    discountPercent: null,
    image: "img/artesanal-magnum.jpg",
    model3d: "",
    highlightOrder: null,
    allowBurgerAddons: true
  },
  {
    id: "artesanal-magneirinho",
    categoryId: "artesanais",
    name: "Artesanal Magneirinho",
    description: "Pão de brioche, blend 180G, queijo coalho, calabresa a cebolada, alho torrado, mostarda e maiones de alho.",
    price: 40.90,
    originalPrice: null,
    discountPercent: null,
    image: "img/artesanal-magneirinho.jpg",
    model3d: "",
    highlightOrder: null,
    allowBurgerAddons: true
  },
  {
    id: "magnetico",
    categoryId: "artesanais",
    name: "magnético",
    description: "Este burguer foi criado para os amantes de churrasco e preparado com um sabor INIGUALÁVEL! 180g de blend coberto com catupiry original e alho frito com bacon cortados em cubos, cheddar fatiado derretido e nosso pão de brioche selado na manteiga",
    price: 39.90,
    originalPrice: null,
    discountPercent: null,
    image: "img/magnetico.jpg",
    model3d: "",
    highlightOrder: null,
    allowBurgerAddons: true
  },

  // ================= ENTRADINHAS =================
  {
    id: "cebola-onion-8-unidades",
    categoryId: "entradinhas",
    name: "Cebola Onion 8 Unidades",
    description: "",
    price: 12.90,
    originalPrice: null,
    discountPercent: null,
    image: "img/cebola-onion-8-unidades.jpg",
    model3d: "",
    highlightOrder: null,
    allowBurgerAddons: false
  },

  // ================= AÇAI COPO =================
  {
    id: "acai",
    categoryId: "acai-copo",
    name: "Açai",
    description: "",
    price: null, // Sem preço no print — ajuste os valores nas opções abaixo
    originalPrice: null,
    discountPercent: null,
    image: "img/acai.jpg",
    model3d: "",
    highlightOrder: 2,
    allowBurgerAddons: false,
    variantLabel: "Escolha o tamanho",
    variants: [
      { id: "acai-300", name: "Copo 300ml (consultar/definir valor)", price: 0 },
      { id: "acai-500", name: "Copo 500ml (consultar/definir valor)", price: 0 }
    ]
  },

  // ================= BEBIDAS =================
  {
    id: "guaracamp",
    categoryId: "bebidas",
    name: "Guaracamp",
    description: "",
    price: null, // Sem preço no print
    originalPrice: null,
    discountPercent: null,
    image: "img/guaracamp.jpg",
    model3d: "",
    highlightOrder: 4,
    allowBurgerAddons: false,
    variantLabel: "Escolha a opção",
    variants: [
      { id: "guaracamp-trad", name: "Guaracamp 285ml (definir valor)", price: 0 }
    ]
  },
  {
    id: "refrigerante-600ml",
    categoryId: "bebidas",
    name: "Refrigerante 600ml",
    description: "",
    price: null, // Sem preço no print
    originalPrice: null,
    discountPercent: null,
    image: "img/refrigerante-600ml.jpg",
    model3d: "",
    highlightOrder: 5,
    allowBurgerAddons: false,
    variantLabel: "Escolha o sabor",
    variants: [
      { id: "refri600-coca", name: "Coca-Cola 600ml", price: 0 },
      { id: "refri600-coca-zero", name: "Coca-Cola Zero 600ml", price: 0 },
      { id: "refri600-fanta", name: "Fanta Laranja 600ml", price: 0 },
      { id: "refri600-guarana", name: "Guaraná 600ml", price: 0 }
    ]
  },
  {
    id: "refrigerante-lata-350ml",
    categoryId: "bebidas",
    name: "Refrigerante Lata 350ml",
    // No 1º print aparece sem foto nos destaques; no topo do 4º print há uma linha cortada com ❄️
    description: "❄️",
    price: null, // Sem preço no print
    originalPrice: null,
    discountPercent: null,
    image: "", // Sem foto, igual ao print 1 (usa o card tipográfico automaticamente)
    model3d: "",
    highlightOrder: 6,
    allowBurgerAddons: false,
    variantLabel: "Escolha o sabor",
    variants: [
      { id: "lata-coca", name: "Coca-Cola Lata 350ml", price: 0 },
      { id: "lata-guarana", name: "Guaraná Lata 350ml", price: 0 },
      { id: "lata-fanta", name: "Fanta Laranja Lata 350ml", price: 0 }
    ]
  },
  {
    id: "refrigerante-2l",
    categoryId: "bebidas",
    name: "Refrigerante 2L",
    description: "",
    price: null, // Sem preço no print
    originalPrice: null,
    discountPercent: null,
    image: "img/refrigerante-2l.jpg",
    model3d: "",
    highlightOrder: 3,
    allowBurgerAddons: false,
    variantLabel: "Escolha o sabor",
    variants: [
      { id: "refri2l-coca", name: "Coca-Cola 2L", price: 0 },
      { id: "refri2l-fanta", name: "Fanta Laranja 2L", price: 0 },
      { id: "refri2l-sprite", name: "Sprite 2L", price: 0 },
      { id: "refri2l-guarana", name: "Guaraná 2L", price: 0 }
    ]
  },
  {
    id: "agua",
    categoryId: "bebidas",
    name: "Água",
    description: "Garrafa de Água 500ml",
    price: 3.00,
    originalPrice: null,
    discountPercent: null,
    image: "img/agua.jpg",
    model3d: "",
    highlightOrder: null,
    allowBurgerAddons: false
  },
  {
    id: "h2oh-500ml",
    categoryId: "bebidas",
    name: "H2oh 500ml",
    description: "",
    price: null, // Sem preço no print
    originalPrice: null,
    discountPercent: null,
    image: "img/h2oh-500ml.jpg",
    model3d: "",
    highlightOrder: null,
    allowBurgerAddons: false,
    variantLabel: "Escolha o sabor",
    variants: [
      { id: "h2oh-limao", name: "H2OH! Limão 500ml", price: 0 },
      { id: "h2oh-limoneto", name: "H2OH! Limoneto 500ml", price: 0 }
    ]
  },

  // ================= MOLHOS =================
  {
    id: "pote-maionese-temperada",
    categoryId: "molhos",
    name: "Pote de Maionese Temperada",
    description: "pote de 200 ml da nossa deliciosa maionese.",
    price: 9.00,
    originalPrice: null,
    discountPercent: null,
    image: "img/pote-maionese-temperada.jpg",
    model3d: "",
    highlightOrder: null,
    allowBurgerAddons: false
  },
  {
    id: "maionese-de-alho-30ml",
    categoryId: "molhos",
    name: "maionese de alho 30ml",
    description: "",
    price: 3.00,
    originalPrice: null,
    discountPercent: null,
    image: "img/maionese-de-alho-30ml.jpg",
    model3d: "",
    highlightOrder: null,
    allowBurgerAddons: false
  }
];
