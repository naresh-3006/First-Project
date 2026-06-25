/* Simple recipe site JS: data, rendering, modal, filters, favorites (localStorage) */

/* ----- Sample recipe data ----- */
const RECIPES = [
  {
    id: 'r1',
    title: 'Creamy Tomato Pasta',
    category: 'dinner',
    image: 'photos/Creamy Tomato Pasta.jpg',
    time: '25 mins',
    price: '₹249',          // <-- new price field
    difficulty: 'Easy',
    description: 'Comforting pasta in a creamy tomato sauce.',
    ingredients: ['200g pasta','2 cups tomato sauce','1 tbsp olive oil','Salt & pepper'],
    steps: ['Boil pasta to al dente.','Heat sauce, mix with pasta.','Serve hot with basil.'],
  },
  {
    id: 'r2',
    title: 'Crunchy Garden Salad',
    category: 'salad',
    image: 'photos/salad.jpg',
    price: '₹149',          // <-- new price field
    time: '10 mins',
    difficulty: 'Very Easy',
    description: 'Fresh salad with crisp veggies and zesty dressing.',
    ingredients: ['Lettuce','Tomatoes','Cucumber','Dressing'],
    steps: ['Chop vegetables.','Toss with dressing.','Serve chilled.'],
  },
  {
    id: 'r3',
    title: 'Fluffy Pancakes',
    category: 'breakfast',
    image: 'photos/Fluffy Pancakes.jpg',
    price: '₹299',          // <-- new price field
    time: '20 mins',
    difficulty: 'Easy',
    description: 'Light pancakes perfect for weekend breakfast.',
    ingredients: ['1 cup flour','1 egg','1 cup milk','1 tbsp sugar','Baking powder'],
    steps: ['Mix batter.','Cook on skillet until golden.','Serve with syrup.'],
  },
  {
    id: 'r4',
    title: 'Baked Chocolate Brownie',
    category: 'dessert',
    image: 'photos/Baked Chocolate Browni.jpg',
    time: '35 mins',
    price: '₹199',          // <-- new price field
    difficulty: 'Medium',
    description: 'Rich chocolate brownies with a fudgy center.',
    ingredients: ['1 cup sugar','2 eggs','1 cup flour','1/2 cup cocoa powder'],
    steps: ['Mix ingredients.','Bake at 180°C for 20-25 min.','Cool and slice.'],
  },
  {
    id: 'r5',
    title: 'Grilled Cheese Sandwich',
    category: 'lunch',
    image: 'photos/Grilled Cheese Sandwich.jpg',
    time: '12 mins',
    difficulty: 'Very Easy',
    price: '₹99',          // <-- new price field
    description: 'Golden grilled sandwich with melted cheese.',
    ingredients: ['2 slices bread','Cheese slices','Butter'],
    steps: ['Butter bread, add cheese.','Grill until golden.','Serve warm.'],
  }
];

/* ----- State ----- */
let state = {
  query: '',
  category: 'all',
  showFavs: false,
  favorites: JSON.parse(localStorage.getItem('favs') || '[]'),
};

/* ----- Elements ----- */
const grid = document.getElementById('recipe-grid');
const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('category');
const showFavsBtn = document.getElementById('show-favs');
const clearFavsBtn = document.getElementById('clear-favs');
const modal = document.getElementById('recipe-modal');
const modalBody = document.getElementById('modal-body');
const modalClose = document.getElementById('modal-close');
const form = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
const yearSpan = document.getElementById('year');
const themeToggle = document.getElementById('theme-toggle');


/* ----- Utility ----- */
const saveFavs = () => localStorage.setItem('favs', JSON.stringify(state.favorites));
const isFav = id => state.favorites.includes(id);
const toggleFav = id => {
  if (isFav(id)) state.favorites = state.favorites.filter(x => x !== id);
  else state.favorites.push(id);
  saveFavs();
  render();
};

/* ----- Render a single card ----- */
function createCardHTML(recipe){
  const favClass = isFav(recipe.id) ? 'active' : '';
  return `
    <article class="card" role="article" aria-labelledby="${recipe.id}-title">
      <img src="${recipe.image}" alt="${recipe.title}" loading="lazy" />
      <div class="card-body">
        <h3 id="${recipe.id}-title" class="card-title">${recipe.title}</h3>
        <div class="card-meta">${recipe.time} • ${recipe.difficulty}</div>
        <p class="muted">${recipe.description}</p>
        <p class="price">Price: <strong>${recipe.price}</strong></p> <!-- new price line -->  
        <div class="card-actions">
          <div>
            <button class="btn" onclick="openRecipe('${recipe.id}')">View</button>
            <button class="btn ghost" onclick="orderRecipe('${recipe.id}')">Order</button> <!-- new Order button -->
          </div>
          <div>
            <button class="icon-btn" aria-label="Toggle favorite" onclick="toggleFav('${recipe.id}')">
              ${ isFav(recipe.id) ? '❤️' : '🤍'}
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function orderRecipe(id){
  const r = RECIPES.find(x => x.id === id);
  if(!r) return;
  alert(`✅ You have ordered "${r.title}" for ${r.price}. Thank you!`);
}


/* ----- Render grid based on filters ----- */
function render(){
  const q = state.query.trim().toLowerCase();
  let list = RECIPES.filter(r => {
    if(state.showFavs && !isFav(r.id)) return false;
    if(state.category !== 'all' && r.category !== state.category) return false;
    if(q && !(r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q))) return false;
    return true;
  });

  if(list.length === 0){
    grid.innerHTML = `<p class="muted">No recipes found. Try changing filters or search.</p>`;
    return;
  }

  grid.innerHTML = list.map(createCardHTML).join('');
}

/* ----- Modal ----- */
window.openRecipe = function(id){
  const r = RECIPES.find(x => x.id === id);
  if(!r) return;
  modalBody.innerHTML = `
    <div class="modal-body">
      <h2>${r.title}</h2>
      <img src="${r.image}" alt="${r.title}" />
      <p class="card-meta">${r.time} • ${r.difficulty} • ${capitalize(r.category)}</p>
      <p>${r.description}</p>
      <h4>Ingredients</h4>
      <ul>${r.ingredients.map(i => `<li>${i}</li>`).join('')}</ul>
      <h4>Method</h4>
      <ol>${r.steps.map(s => `<li>${s}</li>`).join('')}</ol>
      <div style="margin-top:12px;display:flex;gap:10px;align-items:center">
        <button class="btn" onclick="printRecipe('${id}')">Print</button>
        <button class="btn ghost" onclick="toggleFav('${id}')">${isFav(id) ? 'Remove Favorite' : 'Add Favorite'}</button>
      </div>
    </div>
  `;
  modal.setAttribute('aria-hidden','false');
  document.body.style.overflow = 'hidden';
}

modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', e => {
  if(e.target === modal) closeModal();
});
function closeModal(){
  modal.setAttribute('aria-hidden','true');
  document.body.style.overflow = '';
}

/* ----- Print (simple) ----- */
function printRecipe(id){
  const r = RECIPES.find(x => x.id === id);
  if(!r) return;
  const printWindow = window.open('', '_blank', 'width=800,height=600');
  printWindow.document.write(`<h1>${r.title}</h1><p>${r.description}</p><h3>Ingredients</h3><ul>${r.ingredients.map(i=>`<li>${i}</li>`).join('')}</ul><h3>Method</h3><ol>${r.steps.map(s=>`<li>${s}</li>`).join('')}</ol>`);
  printWindow.document.close();
  printWindow.print();
}

/* ----- helpers ----- */
function capitalize(s){ return s.charAt(0).toUpperCase()+s.slice(1) }

/* ----- Filters & events ----- */
searchInput.addEventListener('input', e => {
  state.query = e.target.value;
  render();
});
categorySelect.addEventListener('change', e => {
  state.category = e.target.value;
  render();
});
showFavsBtn.addEventListener('click', () => {
  state.showFavs = !state.showFavs;
  showFavsBtn.textContent = state.showFavs ? 'All Recipes' : 'Favorites ❤️';
  render();
});
clearFavsBtn.addEventListener('click', () => {
  if(confirm('Clear all favorites?')){
    state.favorites = [];
    saveFavs();
    render();
  }
});

/* ----- contact form (simulated) ----- */
form.addEventListener('submit', e => {
  e.preventDefault();
  const fd = new FormData(form);
  // simple validation
  if(!fd.get('name') || !fd.get('email') || !fd.get('message')){
    formStatus.textContent = 'Please fill all fields.';
    return;
  }
  formStatus.textContent = 'Sending...';
  // simulate a send
  setTimeout(() => {
    formStatus.textContent = 'Thanks! Your message was sent (simulated).';
    form.reset();
  }, 900);
});

/* ----- theme toggle ----- */
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  const pressed = document.body.classList.contains('dark');
  themeToggle.setAttribute('aria-pressed', String(pressed));
  themeToggle.textContent = pressed ? '☀️' : '🌙';
});

/* ----- misc ----- */
document.getElementById('year').textContent = new Date().getFullYear();

/* ----- initial render ----- */
render();

/* ----- keyboard accessibility: close modal with Esc ----- */
document.addEventListener('keydown', (e) => {
  if(e.key === 'Escape') closeModal();
});
