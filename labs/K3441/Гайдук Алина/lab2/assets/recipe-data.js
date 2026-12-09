export const recipeData = (() => {
  const socialPrefix = "recipes.social:";
  const exampleUserId = 1;
  const exampleName = "Маша";
  const exampleSavedIds = [2, 3];

  function readLocalValue(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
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
    return user.id === exampleUserId && exampleSavedIds.includes(recipe.id);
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

  function getProfileLists(user, recipes) {
    const authors = [...new Set(recipes.map((recipe) => recipe.author))];
    return {
      saved: recipes.filter((recipe) => isSaved(recipe, user)),
      published: user.id === exampleUserId ? recipes.filter((recipe) => recipe.author === exampleName) : [],
      following: authors.filter((author) => isFollowing(author, user)),
    };
  }

  function onStorageChange(listener) {
    window.addEventListener("storage", (event) => {
      if (event.key === null || event.key.startsWith(socialPrefix)) {
        listener();
      }
    });
  }

  return {
    getRecipeActions, toggleLike, toggleSaved, toggleFollow, getRecipeComments, addComment,
    getProfileLists, onStorageChange,
  };
})();
