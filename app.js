// =======================================================
// RecipeJS App – Part 3
// IIFE + Recursion + Expandable Steps & Ingredients
// =======================================================

const RecipeApp = (function () {
    console.log("RecipeApp initializing...");
  
    // ------------------------------------
    // RECIPE DATA (with steps & ingredients)
    // ------------------------------------
  
    const recipes = [
      {
        id: 1,
        title: "Classic Pasta",
        time: 25,
        difficulty: "easy",
        description: "Simple and delicious pasta.",
        ingredients: [
          "Pasta",
          "Salt",
          "Olive Oil",
          "Garlic",
          "Cheese"
        ],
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
        ingredients: [
          "Chicken",
          "Onion",
          "Tomato",
          "Spices",
          "Oil"
        ],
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
        steps: [
          "Butter bread",
          "Add cheese",
          "Grill until golden"
        ]
      },
      {
        id: 4,
        title: "Beef Steak",
        time: 60,
        difficulty: "hard",
        description: "Perfectly cooked steak.",
        ingredients: [
          "Beef steak",
          "Salt",
          "Pepper",
          "Butter",
          "Garlic"
        ],
        steps: [
          "Season steak",
          {
            text: "Cook steak",
            substeps: [
              "Heat pan",
              "Add butter",
              "Cook each side"
            ]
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
        ingredients: [
          "Lettuce",
          "Tomato",
          "Cucumber",
          "Olive oil",
          "Salt"
        ],
        steps: [
          "Chop vegetables",
          "Mix dressing",
          "Toss and serve"
        ]
      },
      {
        id: 6,
        title: "Fried Rice",
        time: 30,
        difficulty: "medium",
        description: "Quick Asian fried rice.",
        ingredients: [
          "Rice",
          "Vegetables",
          "Soy sauce",
          "Oil",
          "Egg"
        ],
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
        description: "Rich and moist cake.",
        ingredients: [
          "Flour",
          "Cocoa powder",
          "Sugar",
          "Eggs",
          "Butter"
        ],
        steps: [
          "Preheat oven",
          {
            text: "Prepare batter",
            substeps: [
              "Mix dry ingredients",
              "Add wet ingredients"
            ]
          },
          "Bake cake",
          "Cool and serve"
        ]
      },
      {
        id: 8,
        title: "Omelette",
        time: 8,
        difficulty: "easy",
        description: "Fast breakfast omelette.",
        ingredients: [
          "Eggs",
          "Salt",
          "Butter",
          "Pepper"
        ],
        steps: [
          "Beat eggs",
          "Heat pan",
          "Cook eggs",
          "Fold and serve"
        ]
      }
    ];
  
    // ------------------------------------
    // STATE
    // ------------------------------------
  
    let currentFilter = "all";
    let currentSort = "none";
  
    // ------------------------------------
    // DOM SELECTION
    // ------------------------------------
  
    const recipeContainer = document.querySelector("#recipe-container");
    const filterButtons = document.querySelectorAll("[data-filter]");
    const sortButtons = document.querySelectorAll("[data-sort]");
  
    // ------------------------------------
    // RECURSIVE STEP RENDERING
    // ------------------------------------
  
    const renderSteps = (steps, level = 0) => {
      return `
        <ul class="steps level-${level}">
          ${steps.map(step => {
            if (typeof step === "string") {
              return `<li>${step}</li>`;
            } else {
              return `
                <li>
                  ${step.text}
                  ${renderSteps(step.substeps, level + 1)}
                </li>
              `;
            }
          }).join("")}
        </ul>
      `;
    };
  
    const createStepsHTML = (steps) => {
      return `<div class="steps-container">${renderSteps(steps)}</div>`;
    };
  
    // ------------------------------------
    // CREATE RECIPE CARD
    // ------------------------------------
  
    const createRecipeCard = (recipe) => {
      return `
        <div class="recipe-card" data-id="${recipe.id}">
          <h3>${recipe.title}</h3>
  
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
            <ul>
              ${recipe.ingredients.map(i => `<li>${i}</li>`).join("")}
            </ul>
          </div>
  
          ${createStepsHTML(recipe.steps)}
        </div>
      `;
    };
  
    // ------------------------------------
    // RENDER
    // ------------------------------------
  
    const renderRecipes = (recipesToRender) => {
      recipeContainer.innerHTML = recipesToRender
        .map(createRecipeCard)
        .join("");
    };
  
    // ------------------------------------
    // FILTER & SORT (PURE FUNCTIONS)
    // ------------------------------------
  
    const applyFilter = (recipes, filter) => {
      if (filter === "quick") return recipes.filter(r => r.time < 30);
      if (["easy", "medium", "hard"].includes(filter)) {
        return recipes.filter(r => r.difficulty === filter);
      }
      return recipes;
    };
  
    const applySort = (recipes, sort) => {
      if (sort === "name") {
        return [...recipes].sort((a, b) =>
          a.title.localeCompare(b.title)
        );
      }
      if (sort === "time") {
        return [...recipes].sort((a, b) =>
          a.time - b.time
        );
      }
      return recipes;
    };
  
    // ------------------------------------
    // UPDATE DISPLAY
    // ------------------------------------
  
    const updateDisplay = () => {
      let result = recipes;
      result = applyFilter(result, currentFilter);
      result = applySort(result, currentSort);
      renderRecipes(result);
    };
  
    // ------------------------------------
    // ACTIVE BUTTON UI
    // ------------------------------------
  
    const updateActiveButtons = () => {
      filterButtons.forEach(btn =>
        btn.classList.toggle("active", btn.dataset.filter === currentFilter)
      );
  
      sortButtons.forEach(btn =>
        btn.classList.toggle("active", btn.dataset.sort === currentSort)
      );
    };
  
    // ------------------------------------
    // EVENT DELEGATION (TOGGLES)
    // ------------------------------------
  
    const handleToggleClick = (event) => {
      if (!event.target.classList.contains("toggle-btn")) return;
  
      const recipeId = event.target.dataset.recipeId;
      const toggleType = event.target.dataset.toggle;
      const card = document.querySelector(
        `.recipe-card[data-id="${recipeId}"]`
      );
  
      const container = card.querySelector(
        `.${toggleType}-container`
      );
  
      container.classList.toggle("visible");
  
      event.target.textContent =
        container.classList.contains("visible")
          ? `Hide ${toggleType}`
          : `Show ${toggleType}`;
    };
  
    // ------------------------------------
    // SETUP EVENTS
    // ------------------------------------
  
    const setupEventListeners = () => {
      recipeContainer.addEventListener("click", handleToggleClick);
  
      filterButtons.forEach(btn =>
        btn.addEventListener("click", (e) => {
          currentFilter = e.target.dataset.filter;
          updateActiveButtons();
          updateDisplay();
        })
      );
  
      sortButtons.forEach(btn =>
        btn.addEventListener("click", (e) => {
          currentSort = e.target.dataset.sort;
          updateActiveButtons();
          updateDisplay();
        })
      );
  
      console.log("Event listeners attached!");
    };
  
    // ------------------------------------
    // INIT
    // ------------------------------------
  
    const init = () => {
      setupEventListeners();
      updateDisplay();
      console.log("RecipeApp ready!");
    };
  
    return {
      init,
      updateDisplay
    };
  })();
  
  // Start app
  RecipeApp.init();
  