import { createContext, useContext, useState } from "react";

const DashboardContext = createContext(null);

export function DashboardProvider({ children }) {
  const [timeRange, setTimeRange]                 = useState("30d");     // "12m" | "30d" | "7d" | "24h"
  const [productsList, setProductsList]           = useState([]);         // global products array
  const [selectedProductId, setSelectedProductId] = useState(null);       // for cross-page nav
  const [logisticFilter, setLogisticFilter]       = useState("all");      // "all" | "delayed" | ...

  return (
    <DashboardContext.Provider
      value={{
        timeRange,          setTimeRange,
        productsList,       setProductsList,
        selectedProductId,  setSelectedProductId,
        logisticFilter,     setLogisticFilter,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export const useDashboard = () => {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used inside <DashboardProvider>");
  return ctx;
};
