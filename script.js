// Global state
let meals = []
let loading = false

// DOM elements
const mealCountInput = document.getElementById("mealCount")
const generateBtn = document.getElementById("generateBtn")
const btnText = document.getElementById("btnText")
const loadingIcon = document.getElementById("loadingIcon")
const errorAlert = document.getElementById("errorAlert")
const errorText = document.getElementById("errorText")
const loadingGrid = document.getElementById("loadingGrid")
const mealsGrid = document.getElementById("mealsGrid")
const emptyState = document.getElementById("emptyState")
const modal = document.getElementById("modal")
const modalOverlay = document.getElementById("modalOverlay")
const closeModal = document.getElementById("closeModal")
const darkModeToggle = document.getElementById("darkModeToggle")
const sunIcon = document.getElementById("sunIcon")
const moonIcon = document.getElementById("moonIcon")

// Dark mode functionality
function initDarkMode() {
  const isDark =
    localStorage.getItem("darkMode") === "true" ||
    (!localStorage.getItem("darkMode") && window.matchMedia("(prefers-color-scheme: dark)").matches)

  if (isDark) {
    document.documentElement.classList.add("dark")
    sunIcon.classList.add("hidden")
    moonIcon.classList.remove("hidden")
  }
}

function toggleDarkMode() {
  const isDark = document.documentElement.classList.toggle("dark")
  localStorage.setItem("darkMode", isDark)

  if (isDark) {
    sunIcon.classList.add("hidden")
    moonIcon.classList.remove("hidden")
  } else {
    sunIcon.classList.remove("hidden")
    moonIcon.classList.add("hidden")
  }
}

// Error handling
function showError(message) {
  errorText.textContent = message
  errorAlert.classList.remove("hidden")
}

function hideError() {
  errorAlert.classList.add("hidden")
}

// Loading state
function setLoading(isLoading) {
  loading = isLoading
  generateBtn.disabled = isLoading

  if (isLoading) {
    btnText.textContent = "Generating..."
    loadingIcon.classList.remove("hidden")
    showLoadingSkeletons()
    emptyState.classList.add("hidden")
    mealsGrid.innerHTML = ""
  } else {
    btnText.textContent = "Generate Meals"
    loadingIcon.classList.add("hidden")
    loadingGrid.classList.add("hidden")
  }
}

// Create loading skeleton
function createSkeleton() {
  return `
        <div class="card overflow-hidden">
            <div class="aspect-square skeleton"></div>
            <div class="p-4">
                <div class="h-6 skeleton rounded mb-2"></div>
                <div class="flex gap-2">
                    <div class="h-5 w-16 skeleton rounded"></div>
                    <div class="h-5 w-20 skeleton rounded"></div>
                </div>
            </div>
        </div>
    `
}

function showLoadingSkeletons() {
  const count = Number.parseInt(mealCountInput.value) || 4
  loadingGrid.innerHTML = Array(count).fill(createSkeleton()).join("")
  loadingGrid.classList.remove("hidden")
}

// API functions
async function fetchRandomMeals() {
  const count = Number.parseInt(mealCountInput.value)

  if (!count || count < 1 || count > 20) {
    showError("Please enter a number between 1 and 20")
    return
  }

  setLoading(true)
  hideError()

  try {
    const promises = Array.from({ length: count }, () =>
      fetch("https://www.themealdb.com/api/json/v1/1/random.php")
        .then((res) => res.json())
        .then((data) => data.meals[0]),
    )

    const results = await Promise.all(promises)
    meals = results
    displayMeals()
  } catch (error) {
    showError("Failed to fetch meals. Please try again.")
    console.error("Error fetching meals:", error)
  } finally {
    setLoading(false)
  }
}

// Get meal ingredients
function getMealIngredients(meal) {
  const ingredients = []

  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`]
    const measure = meal[`strMeasure${i}`]

    if (ingredient && ingredient.trim()) {
      ingredients.push({
        ingredient: ingredient.trim(),
        measure: measure?.trim() || "",
      })
    }
  }

  return ingredients
}

// Display meals
function displayMeals() {
  if (meals.length === 0) {
    emptyState.classList.remove("hidden")
    return
  }

  emptyState.classList.add("hidden")

  mealsGrid.innerHTML = meals
    .map(
      (meal) => `
        <div class="card overflow-hidden group cursor-pointer" onclick="openModal('${meal.idMeal}')">
            <div class="aspect-square overflow-hidden">
                <img
                    src="${meal.strMealThumb || "/placeholder.svg"}"
                    alt="${meal.strMeal}"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgdmlld0JveD0iMCAwIDQwMCA0MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iNDAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xNzUgMTUwSDIyNVYyNTBIMTc1VjE1MFoiIGZpbGw9IiM5Q0EzQUYiLz4KPHBhdGggZD0iTTE1MCAyMDBIMjUwVjIyNUgxNTBWMjAwWiIgZmlsbD0iIzlDQTNBRiIvPgo8L3N2Zz4K'"
                />
            </div>
            <div class="p-4">
                <h3 class="text-lg font-semibold line-clamp-2 mb-2">${meal.strMeal}</h3>
                <div class="flex flex-wrap gap-2 mb-3">
                    <span class="badge badge-secondary">
                        <svg class="h-3 w-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
                            <line x1="7" y1="7" x2="7.01" y2="7"></line>
                        </svg>
                        ${meal.strCategory}
                    </span>
                    <span class="badge">
                        <svg class="h-3 w-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                            <circle cx="12" cy="10" r="3"></circle>
                        </svg>
                        ${meal.strArea}
                    </span>
                </div>
                <button class="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
                    View Details
                </button>
            </div>
        </div>
    `,
    )
    .join("")
}

// Modal functions
function openModal(mealId) {
  const meal = meals.find((m) => m.idMeal === mealId)
  if (!meal) return

  // Set modal content
  document.getElementById("modalTitle").textContent = meal.strMeal
  document.getElementById("modalMeta").innerHTML = `
        <span class="flex items-center gap-1">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
                <line x1="7" y1="7" x2="7.01" y2="7"></line>
            </svg>
            ${meal.strCategory}
        </span>
        <span class="flex items-center gap-1">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
            </svg>
            ${meal.strArea}
        </span>
    `

  document.getElementById("modalImage").src = meal.strMealThumb || "/placeholder.svg"
  document.getElementById("modalImage").alt = meal.strMeal
  document.getElementById("modalInstructions").textContent = meal.strInstructions

  // YouTube button
  const youtubeBtn = document.getElementById("youtubeBtn")
  if (meal.strYoutube) {
    youtubeBtn.classList.remove("hidden")
    youtubeBtn.onclick = () => window.open(meal.strYoutube, "_blank")
  } else {
    youtubeBtn.classList.add("hidden")
  }

  // Ingredients
  const ingredients = getMealIngredients(meal)
  document.getElementById("ingredientsList").innerHTML = ingredients
    .map(
      (item) => `
        <div class="ingredient-item">
            <span class="font-medium">${item.ingredient}</span>
            <span class="text-muted-foreground text-sm">${item.measure}</span>
        </div>
    `,
    )
    .join("")

  // Tags
  const tagsSection = document.getElementById("tagsSection")
  const tagsList = document.getElementById("tagsList")
  if (meal.strTags) {
    tagsSection.classList.remove("hidden")
    tagsList.innerHTML = meal.strTags
      .split(",")
      .map(
        (tag) => `
            <span class="badge">${tag.trim()}</span>
        `,
      )
      .join("")
  } else {
    tagsSection.classList.add("hidden")
  }

  modal.classList.remove("hidden")
  document.body.style.overflow = "hidden"
}

function closeModalHandler() {
  modal.classList.add("hidden")
  document.body.style.overflow = "auto"
}

// Event listeners
generateBtn.addEventListener("click", fetchRandomMeals)
mealCountInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") fetchRandomMeals()
})

closeModal.addEventListener("click", closeModalHandler)
modalOverlay.addEventListener("click", closeModalHandler)
darkModeToggle.addEventListener("click", toggleDarkMode)

// Escape key to close modal
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.classList.contains("hidden")) {
    closeModalHandler()
  }
})

// Initialize
initDarkMode()