
import { createContext, useContext, useState, useEffect } from "react";

const BudgetContext = createContext();

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

const defaultPreferences = {
  budget: 1000,
  limits: { Clothing: 5 },
  interests: ["Clothing", "Electronics"]
};

function loadLocalPreferences() {
  try {
    const saved = localStorage.getItem("shoppingPreferences");

    if (saved) {
      return {
        ...defaultPreferences,
        ...JSON.parse(saved)
      };
    }
  } catch (error) {
    console.log("Could not load saved preferences");
  }

  return defaultPreferences;
}

async function requestPreferences(path, token, options = {}) {
  const response = await fetch(`${API_URL}/api/users${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...options.headers
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

function normalizePreferences(budget, limits, interests) {
  const normalizedLimits = {};

  if (
    String(budget).trim() === "" ||
    !Number.isFinite(Number(budget)) ||
    Number(budget) < 0
  ) {
    throw new Error("Please enter a valid budget.");
  }

  for (const [category, value] of Object.entries(limits)) {
    if (value !== "" && value !== null && value !== undefined) {
      const number = Number(value);

      if (!Number.isInteger(number) || number < 0) {
        throw new Error("Purchase limits must be whole numbers.");
      }

      normalizedLimits[category] = number;
    }
  }

  return {
    budget: Number(budget),
    limits: normalizedLimits,
    interests
  };
}

export function BudgetProvider({ children, accessToken = null }) {
  const [localPreferences, setLocalPreferences] =
    useState(loadLocalPreferences);

  const [remote, setRemote] = useState({
    token: null,
    user: null,
    loading: false,
    error: ""
  });

  useEffect(() => {
    if (!accessToken) {
      setRemote({
        token: null,
        user: null,
        loading: false,
        error: ""
      });
      return;
    }

    const controller = new AbortController();

    setRemote({
      token: accessToken,
      user: null,
      loading: true,
      error: ""
    });

    async function loadPreferences() {
      try {
        const data = await requestPreferences(
          "/me",
          accessToken,
          { signal: controller.signal }
        );

        if (!controller.signal.aborted) {
          setRemote({
            token: accessToken,
            user: data,
            loading: false,
            error: ""
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setRemote({
            token: accessToken,
            user: null,
            loading: false,
            error: error.message
          });
        }
      }
    }

    loadPreferences();

    return () => controller.abort();
  }, [accessToken]);

  async function savePreferences(newBudget, newLimits, newInterests) {
    const preferences = normalizePreferences(
      newBudget,
      newLimits,
      newInterests
    );

    if (!accessToken) {
      localStorage.setItem(
        "shoppingPreferences",
        JSON.stringify(preferences)
      );

      setLocalPreferences(preferences);
      return preferences;
    }
    if (remote.token !== accessToken || !remote.user) {
      throw new Error("User preferences are not loaded.");
    }

    const data = await requestPreferences(
      "/me/preferences",
      accessToken,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(preferences)
      }
    );

    setRemote(previous => {
      if (previous.token !== accessToken) {
        return previous;
      }

      return {
        ...previous,
        user: data,
        error: ""
      };
    });

    return data;
  }

  const currentRemote = remote.token === accessToken;

  const user = accessToken && currentRemote
    ? remote.user
    : null;

  const preferences = accessToken
    ? (user || defaultPreferences)
    : localPreferences;

  return (
    <BudgetContext.Provider
      value={{
        budget: preferences.budget,
        limits: preferences.limits,
        interests: preferences.interests,
        username: user?.username || "Default Username",
        email: user?.email || "user@example.com",
        loading: Boolean(accessToken) &&
          (!currentRemote || remote.loading),
        error: accessToken && currentRemote
          ? remote.error
          : "",
        isAuthenticated: Boolean(accessToken && user),
        savePreferences
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
}

export function useBudget() {
  return useContext(BudgetContext);
}

