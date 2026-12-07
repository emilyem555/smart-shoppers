
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from "react";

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

function loadSession() {
  try {
    const saved = JSON.parse(
      sessionStorage.getItem("shoppingSession")
    );

    if (
      typeof saved?.user?._id === "string" &&
      typeof saved?.accessToken === "string"
    ) {
      return saved;
    }
  } catch (error) {
    console.log("Could not restore user session");
  }

  return null;
}

async function requestPreferences(
  userId,
  token,
  options = {},
  onUnauthorized
) {
  const response = await fetch(
    `${API_URL}/api/users/${encodeURIComponent(userId)}/preferences`,
    {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...options.headers
      }
    }
  );

  if (response.status === 401) {
    onUnauthorized?.(token);
    throw new Error("Please sign in again");
  }

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Request failed");
  }

  return result.data;
}

function normalizePreferences(budget, limits, interests) {
  const normalizedLimits = {};

  if (
    budget === null ||
    budget === undefined ||
    String(budget).trim() === "" ||
    !Number.isFinite(Number(budget)) ||
    Number(budget) < 0
  ) {
    throw new Error("Please enter a valid budget.");
  }

  for (const [category, value] of Object.entries(limits)) {
    if (
      value !== "" &&
      value !== null &&
      value !== undefined
    ) {
      const number = Number(value);

      if (!Number.isInteger(number) || number < 0) {
        throw new Error(
          "Purchase limits must be whole numbers."
        );
      }

      normalizedLimits[category] = number;
    }
  }

  return {
    budget: Number(budget),
    limits: normalizedLimits,
    interests: [...new Set(interests)]
  };
}

export function BudgetProvider({ children }) {

  const [session, setSession] = useState(loadSession);

  const [sessionExpired, setSessionExpired] =
    useState(false);

  const [localPreferences, setLocalPreferences] =
    useState(loadLocalPreferences);

  const [remote, setRemote] = useState({
    session: null,
    user: null,
    loading: false,
    error: ""
  });

  function setAuthSession(result) {
    if (!result?.data?._id || !result?.accessToken) {
      throw new Error("Missing user information");
    }

    const newSession = {
      user: result.data,
      accessToken: result.accessToken
    };

    sessionStorage.setItem(
      "shoppingSession",
      JSON.stringify(newSession)
    );

    setSessionExpired(false);
    setSession(newSession);
  }

  function logout() {
    if (session?.accessToken) {
      fetch(`${API_URL}/api/users/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.accessToken}`
        }
      }).catch(console.error);
    }

    sessionStorage.removeItem("shoppingSession");

    setSession(null);
    setSessionExpired(false);

    setRemote({
      session: null,
      user: null,
      loading: false,
      error: ""
    });
  }

  const handleUnauthorized = useCallback((token) => {
    if (!token || loadSession()?.accessToken !== token) {
      return;
    }

    sessionStorage.removeItem("shoppingSession");

    setSession(null);

    setRemote({
      session: null,
      user: null,
      loading: false,
      error: ""
    });

    setSessionExpired(true);
  }, []);

  useEffect(() => {

    if (!session) {
      setRemote({
        session: null,
        user: null,
        loading: false,
        error: ""
      });

      return;
    }

    const controller = new AbortController();

    setRemote({
      session,
      user: null,
      loading: true,
      error: ""
    });

    async function loadPreferences() {
      try {
        const user = await requestPreferences(
          session.user._id,
          session.accessToken,
          {
            signal: controller.signal
          },
          handleUnauthorized
        );

        if (
          !controller.signal.aborted &&
          loadSession()?.accessToken === session.accessToken
        ) {
          setRemote({
            session,
            user,
            loading: false,
            error: ""
          });
        }

      } catch (error) {
        if (
          !controller.signal.aborted &&
          loadSession()?.accessToken === session.accessToken
        ) {
          setRemote({
            session,
            user: null,
            loading: false,
            error: error.message
          });
        }
      }
    }

    loadPreferences();

    return () => controller.abort();

  }, [session, handleUnauthorized]);

  async function savePreferences(
    newBudget,
    newLimits,
    newInterests
  ) {
    const preferences = normalizePreferences(
      newBudget,
      newLimits,
      newInterests
    );

    if (!session) {
      localStorage.setItem(
        "shoppingPreferences",
        JSON.stringify(preferences)
      );

      setLocalPreferences(preferences);

      return preferences;
    }

    if (remote.session !== session || !remote.user) {
      throw new Error(
        "User preferences are not loaded. Please sign in again if necessary."
      );
    }

    const user = await requestPreferences(
      session.user._id,
      session.accessToken,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(preferences)
      },
      handleUnauthorized
    );

    setRemote(previous => {
      if (previous.session !== session) {
        return previous;
      }

      return {
        ...previous,
        user,
        error: ""
      };
    });

    return user;
  }

  const currentRemote = remote.session === session;

  const user = session && currentRemote
    ? remote.user
    : null;

  const preferences = session
    ? {
        ...defaultPreferences,
        ...session.user,
        ...(user || {})
      }
    : localPreferences;

  return (
    <BudgetContext.Provider
      value={{
        userId: session?.user?._id || null,

        accessToken: session?.accessToken || null,

        currentUser: user,

        budget: preferences.budget,

        limits: preferences.limits,

        interests: preferences.interests,

        username:
          user?.username ||
          session?.user?.username ||
          "Default Username",

        email:
          user?.email ||
          session?.user?.email ||
          "user@example.com",

        loading:
          Boolean(session) &&
          (!currentRemote || remote.loading),

        error:
          session && currentRemote
            ? remote.error
            : "",

        isAuthenticated: Boolean(session && user),

        setAuthSession,

        logout,

        savePreferences,

        sessionExpired,

        setSessionExpired,

        handleUnauthorized
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
}

export function useBudget() {
  return useContext(BudgetContext);
}