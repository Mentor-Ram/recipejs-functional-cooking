// =======================================================
// RecipeJS – Final Version (Part 4)
// Search • Favorites • localStorage • Debounce • Polish
// =======================================================

const RecipeApp = (function () {
    console.log("RecipeApp initializing...");
  
    // ------------------------------------
    // DATA
    // ------------------------------------
  
    const recipes = [
      {
        id: 1,
        title: "Classic Pasta",
        time: 25,
        difficulty: "easy",
        description: "Simple and delicious pasta.",
        ingredients: ["Pasta", "Salt", "Olive Oil", "Garlic", "Cheese"],
        steps: [
          "Boil water",
          "Add pasta",
          {
            text: "Prepare sauce",
            substeps: [
              "Heat oil",
              "Add garlic",
              {
                text: "Season sauce",
                substeps: ["Add salt", "Add pepper"]
              }
            ]
          },
          "Mix pasta and sauce",
          "Serve hot"
        ]
      },
      {
        id: 2,
        title: "Chicken Curry",
        time: 45,
        difficulty: "medium",
        description: "Spicy Indian-style curry.",
        ingredients: ["Chicken", "Onion", "Tomato", "Spices", "Oil"],
        steps: [
          "Heat oil",
          "Add onions",
          {
            text: "Cook chicken",
            substeps: ["Add chicken", "Cook until brown"]
          },
          "Add spices",
          "Simmer and serve"
        ]
      },
      {
        id: 3,
        title: "Grilled Cheese",
        time: 10,
        difficulty: "easy",
        description: "Cheesy and crispy sandwich.",
        ingredients: ["Bread", "Butter", "Cheese"],
        steps: ["Butter bread", "Add cheese", "Grill until golden"]
      },
      {
        id: 4,
        title: "Beef Steak",
        time: 60,
        difficulty: "hard",
        description: "Perfectly cooked steak.",
        ingredients: ["Beef", "Salt", "Pepper", "Butter", "Garlic"],
        steps: [
          "Season steak",
          {
            text: "Cook steak",
            substeps: ["Heat pan", "Add butter", "Cook both sides"]
          },
          "Rest meat",
          "Serve"
        ]
      },
      {
        id: 5,
        title: "Veg Salad",
        time: 15,
        difficulty: "easy",
        description: "Fresh and healthy salad.",
        ingredients: ["Lettuce", "Tomato", "Cucumber", "Olive oil", "Salt"],
        steps: ["Chop vegetables", "Mix dressing", "Toss and serve"]
      },
      {
        id: 6,
        title: "Fried Rice",
        time: 30,
        difficulty: "medium",
        description: "Quick Asian fried rice.",
        ingredients: ["Rice", "Vegetables", "Soy sauce", "Oil", "Egg"],
        steps: [
          "Cook rice",
          {
            text: "Stir fry",
            substeps: ["Heat oil", "Add vegetables", "Add rice"]
          },
          "Add sauce",
          "Serve hot"
        ]
      },
      {
        id: 7,
        title: "Chocolate Cake",
        time: 90,
        difficulty: "hard",
        description: "Rich chocolate dessert.",
        ingredients: ["Flour", "Cocoa", "Sugar", "Eggs", "Butter"],
        steps: [
          "Preheat oven",
          {
            text: "Prepare batter",
            substeps: ["Mix dry ingredients", "Add wet ingredients"]
          },
          "Bake",
          "Cool and serve"
        ]
      },
      {
        id: 8,
        title: "Omelette",
        time: 8,
        difficulty: "easy",
        description: "Fast breakfast omelette.",
        ingredients: ["Eggs", "Salt", "Butter", "Pepper"],
        steps: ["Beat eggs", "Heat pan", "Cook eggs", "Fold and serve"]
      }
    ];
  
    // ------------------------------------
    // STATE
    // ------------------------------------
  
    let currentFilter = "all";
    let currentSort = "none";
    let searchQuery = "";
    let debounceTimer = null;
  
    let favorites =
      JSON.parse(localStorage.getItem("recipeFavorites")) || [];
  
    // ------------------------------------
    // DOM REFERENCES
    // ------------------------------------
  
    const recipeContainer = document.querySelector("#recipe-container");
    const filterButtons = document.querySelectorAll("[data-filter]");
    const sortButtons = document.querySelectorAll("[data-sort]");
    const searchInput = document.querySelector("#search-input");
    const clearSearchBtn = document.querySelector("#clear-search");
    const recipeCounter = document.querySelector("#recipe-counter");
  
    // ------------------------------------
    // UTILITIES
    // ------------------------------------
  
    const saveFavorites = () => {
      localStorage.setItem(
        "recipeFavorites",
        JSON.stringify(favorites)
      );
    };
  
    const isFavorite = (id) => favorites.includes(id);
  
    const toggleFavorite = (id) => {
      id = Number(id);
      favorites = isFavorite(id)
        ? favorites.filter(f => f !== id)
        : [...favorites, id];
      saveFavorites();
      updateDisplay();
    };
  
    // ------------------------------------
    // RECURSIVE STEPS RENDERING
    // ------------------------------------
  
    const renderSteps = (steps, level = 0) => `
      <ul class="steps level-${level}">
        ${steps.map(step => {
          if (typeof step === "string") {
            return `<li>${step}</li>`;
          }
          return `
            <li>
              ${step.text}
              ${renderSteps(step.substeps, level + 1)}
            </li>
          `;
        }).join("")}
      </ul>
    `;
  
    // ------------------------------------
    // CARD CREATION
    // ------------------------------------
  
    const createRecipeCard = (recipe) => `
      <div class="recipe-card" data-id="${recipe.id}">
        <div class="card-header">
          <h3>${recipe.title}</h3>
          <button
            class="favorite-btn ${isFavorite(recipe.id) ? "active" : ""}"
            data-recipe-id="${recipe.id}"
          >❤</button>
        </div>
  
        <div class="recipe-meta">
          <span>⏱ ${recipe.time} min</span>
          <span class="difficulty ${recipe.difficulty}">
            ${recipe.difficulty}
          </span>
        </div>
  
        <p>${recipe.description}</p>
  
        <button class="toggle-btn" data-toggle="steps" data-recipe-id="${recipe.id}">
          Show Steps
        </button>
  
        <button class="toggle-btn" data-toggle="ingredients" data-recipe-id="${recipe.id}">
          Show Ingredients
        </button>
  
        <div class="ingredients-container">
          <ul>${recipe.ingredients.map(i => `<li>${i}</li>`).join("")}</ul>
        </div>
  
        <div class="steps-container">
          ${renderSteps(recipe.steps)}
        </div>
      </div>
    `;
  
    // ------------------------------------
    // FILTERS & SORTS (PURE)
    // ------------------------------------
  
    const applySearch = (list) => {
      if (!searchQuery) return list;
      const q = searchQuery.toLowerCase();
      return list.filter(r =>
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.ingredients.some(i => i.toLowerCase().includes(q))
      );
    };
  
    const applyFilter = (list) => {
      if (currentFilter === "favorites") {
        return list.filter(r => favorites.includes(r.id));
      }
      if (currentFilter === "quick") {
        return list.filter(r => r.time < 30);
      }
      if (["easy", "medium", "hard"].includes(currentFilter)) {
        return list.filter(r => r.difficulty === currentFilter);
      }
      return list;
    };
  
    const applySort = (list) => {
      if (currentSort === "name") {
        return [...list].sort((a, b) =>
          a.title.localeCompare(b.title)
        );
      }
      if (currentSort === "time") {
        return [...list].sort((a, b) => a.time - b.time);
      }
      return list;
    };
  
    // ------------------------------------
    // UI UPDATES
    // ------------------------------------
  
    const updateCounter = (count) => {
      recipeCounter.textContent =
        `Showing ${count} of ${recipes.length} recipes`;
    };
  
    const renderRecipes = (list) => {
      recipeContainer.innerHTML = list.map(createRecipeCard).join("");
      updateCounter(list.length);
    };
  
    const updateActiveButtons = () => {
      filterButtons.forEach(btn =>
        btn.classList.toggle(
          "active",
          btn.dataset.filter === currentFilter
        )
      );
      sortButtons.forEach(btn =>
        btn.classList.toggle(
          "active",
          btn.dataset.sort === currentSort
        )
      );
    };
  
    // ------------------------------------
    // MAIN DISPLAY FLOW
    // ------------------------------------
  
    const updateDisplay = () => {
      let result = recipes;
      result = applySearch(result);
      result = applyFilter(result);
      result = applySort(result);
      renderRecipes(result);
    };
  
    // ------------------------------------
    // EVENT HANDLERS
    // ------------------------------------
  
    const handleCardClick = (e) => {
      if (e.target.classList.contains("toggle-btn")) {
        const card = e.target.closest(".recipe-card");
        const type = e.target.dataset.toggle;
        const box = card.querySelector(`.${type}-container`);
        box.classList.toggle("visible");
        e.target.textContent =
          box.classList.contains("visible")
            ? `Hide ${type}`
            : `Show ${type}`;
      }
  
      if (e.target.classList.contains("favorite-btn")) {
        toggleFavorite(e.target.dataset.recipeId);
      }
    };
  
    const handleSearch = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        searchQuery = searchInput.value.trim();
        clearSearchBtn.style.display =
          searchQuery ? "inline" : "none";
        updateDisplay();
      }, 300);
    };
  
    const clearSearch = () => {
      searchQuery = "";
      searchInput.value = "";
      clearSearchBtn.style.display = "none";
      updateDisplay();
    };
  
    // ------------------------------------
    // SETUP
    // ------------------------------------
  
    const setupEventListeners = () => {
      recipeContainer.addEventListener("click", handleCardClick);
      searchInput.addEventListener("input", handleSearch);
      clearSearchBtn.addEventListener("click", clearSearch);
  
      filterButtons.forEach(btn =>
        btn.addEventListener("click", () => {
          currentFilter = btn.dataset.filter;
          updateActiveButtons();
          updateDisplay();
        })
      );
  
      sortButtons.forEach(btn =>
        btn.addEventListener("click", () => {
          currentSort = btn.dataset.sort;
          updateActiveButtons();
          updateDisplay();
        })
      );
  
      console.log("Event listeners attached");
    };
  
    // ------------------------------------
    // INIT
    // ------------------------------------
  
    const init = () => {
      setupEventListeners();
      updateActiveButtons();
      updateDisplay();
      console.log("RecipeApp ready 🚀");
    };
  
    return { init };
  })();
  
  RecipeApp.init();
  