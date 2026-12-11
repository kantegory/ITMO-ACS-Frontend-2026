const recipeData = (() => {
  const sessionKey = "recipes.demo-session";
  const profilePrefix = "recipes.demo-profile:";
  const socialPrefix = "recipes.social:";
  const exampleName = "Маша";
  const exampleSavedIds = [2, 3];

  function getRecipes() {
    return recipes;
  }

  function findRecipe(id) {
    return recipes.find((recipe) => String(recipe.id) === String(id));
  }

  function readLocalValue(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function demoProfileKey(email) {
    return profilePrefix + encodeURIComponent(email);
  }

  function readDemoSession() {
    try {
      const session = JSON.parse(sessionStorage.getItem(sessionKey));
      if (typeof session?.activeEmail === "string") {
        return session;
      }
    } catch {
      return { activeEmail: "" };
    }

    return { activeEmail: "" };
  }

  function migrateDemoProfiles() {
    const { activeEmail, names } = readDemoSession();
    if (!names || typeof names !== "object") {
      return;
    }

    try {
      for (const [email, name] of Object.entries(names)) {
        const key = demoProfileKey(email);
        if (typeof name === "string" && name.trim() && localStorage.getItem(key) === null) {
          localStorage.setItem(key, name);
        }
      }
      sessionStorage.setItem(sessionKey, JSON.stringify({ activeEmail }));
    } catch {
      // Keep the old names in the session so a later visit can retry the migration.
    }
  }

  function getDemoUser() {
    const { activeEmail, names } = readDemoSession();
    if (!activeEmail) {
      return null;
    }

    const name = readLocalValue(demoProfileKey(activeEmail)) || names?.[activeEmail];
    return { email: activeEmail, name: name || exampleName, hasExampleRecipes: !name };
  }

  function startDemoSession(email, name) {
    const previousSession = sessionStorage.getItem(sessionKey);
    const activeEmail = email.trim().toLowerCase();
    const profileName = name?.trim();
    sessionStorage.setItem(sessionKey, JSON.stringify({ ...readDemoSession(), activeEmail }));

    if (profileName) {
      try {
        localStorage.setItem(demoProfileKey(activeEmail), profileName);
      } catch (error) {
        if (previousSession === null) {
          sessionStorage.removeItem(sessionKey);
        } else {
          sessionStorage.setItem(sessionKey, previousSession);
        }
        throw error;
      }
    }
  }

  function endDemoSession() {
    sessionStorage.setItem(sessionKey, JSON.stringify({ ...readDemoSession(), activeEmail: "" }));
  }

  function socialKey(kind, target, owner = "") {
    return socialPrefix + kind + ":" + encodeURIComponent(target) + ":" + encodeURIComponent(owner);
  }

  function readSocialFlag(key, fallback = false) {
    const value = readLocalValue(key);
    return value === null ? fallback : value === "1";
  }

  function readSocialEntries(kind, target) {
    const prefix = socialKey(kind, target);
    const entries = [];

    try {
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (key?.startsWith(prefix)) {
          entries.push([key, localStorage.getItem(key)]);
        }
      }
    } catch {
      return [];
    }

    return entries;
  }

  function isExampleSaved(recipe, user) {
    return user.hasExampleRecipes && exampleSavedIds.includes(recipe.id);
  }

  function isSaved(recipe, user) {
    return readSocialFlag(socialKey("saved", recipe.id, user.email), isExampleSaved(recipe, user));
  }

  function isFollowing(author, user) {
    return readSocialFlag(socialKey("follow", author, user.email));
  }

  function getRecipeActions(recipe, user) {
    const likes = readSocialEntries("like", recipe.id).filter(([, value]) => value === "1").length;
    if (!user) {
      return { likes, liked: false, saved: false, following: false };
    }

    return {
      likes,
      liked: readSocialFlag(socialKey("like", recipe.id, user.email)),
      saved: isSaved(recipe, user),
      following: isFollowing(recipe.author, user),
    };
  }

  function toggleSocialFlag(key, fallback) {
    const value = readSocialFlag(key, fallback);
    localStorage.setItem(key, value ? "0" : "1");
  }

  function toggleLike(recipe, user) {
    toggleSocialFlag(socialKey("like", recipe.id, user.email));
  }

  function toggleSaved(recipe, user) {
    toggleSocialFlag(socialKey("saved", recipe.id, user.email), isExampleSaved(recipe, user));
  }

  function toggleFollow(recipe, user) {
    toggleSocialFlag(socialKey("follow", recipe.author, user.email));
  }

  function getRecipeComments(recipe) {
    return readSocialEntries("comment", recipe.id)
      .sort(([left], [right]) => left.localeCompare(right))
      .flatMap(([, value]) => {
        try {
          const comment = JSON.parse(value);
          return typeof comment?.author === "string" && typeof comment.text === "string" ? [comment] : [];
        } catch {
          return [];
        }
      });
  }

  function addComment(recipe, user, text) {
    const id = Date.now() + "-" + crypto.getRandomValues(new Uint32Array(2)).join("-");
    localStorage.setItem(socialKey("comment", recipe.id, id), JSON.stringify({ author: user.name, text }));
  }

  function getProfileLists(user) {
    const authors = [...new Set(recipes.map((recipe) => recipe.author))];
    return {
      saved: recipes.filter((recipe) => isSaved(recipe, user)),
      published: user.hasExampleRecipes ? recipes.filter((recipe) => recipe.author === exampleName) : [],
      following: authors.filter((author) => isFollowing(author, user)),
    };
  }

  function onStorageChange(listener) {
    window.addEventListener("storage", (event) => {
      if (event.key === null || event.key.startsWith(socialPrefix) || event.key.startsWith(profilePrefix)) {
        listener();
      }
    });
  }

  migrateDemoProfiles();

  return {
    getRecipes, findRecipe, getDemoUser, startDemoSession, endDemoSession,
    getRecipeActions, toggleLike, toggleSaved, toggleFollow, getRecipeComments, addComment,
    getProfileLists, onStorageChange,
  };
})();
