
import { createContext, useContext, useState, useEffect } from "react";

const BudgetContext = createContext();

export function BudgetProvider({ children }) {
  const [budget, setBudget] = useState(1000);

  const [limits, setLimits] = useState({
    Clothing: 5
  });

  const [interests, setInterests] = useState([
    "Clothing",
    "Electronics"
  ]);

  useEffect(() => {
    const saved = localStorage.getItem("shoppingPreferences");

    if (saved) {
      try {
        const data = JSON.parse(saved);

        if (data.budget !== undefined) {
          setBudget(data.budget);
        }

        if (data.limits) {
          setLimits(data.limits);
        }

        if (data.interests) {
          setInterests(data.interests);
        }
      } catch (error) {
        console.log("Could not load saved preferences");
      }
    }
  }, []);

  function savePreferences(newBudget, newLimits, newInterests) {
    setBudget(newBudget);
    setLimits(newLimits);
    setInterests(newInterests);

    localStorage.setItem(
      "shoppingPreferences",
      JSON.stringify({
        budget: newBudget,
        limits: newLimits,
        interests: newInterests
      })
    );
  }

  return (
    <BudgetContext.Provider
      value={{
        budget,
        limits,
        interests,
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
