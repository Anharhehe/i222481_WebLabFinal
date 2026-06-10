import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { DashboardProvider } from "./context/DashboardContext";
import Navbar      from "./components/Navbar";
import Analytics  from "./pages/Analytics";
import Products   from "./pages/Products";
import AddProduct from "./pages/AddProduct";
import Ecommerce  from "./pages/Ecommerce";
import Logistics  from "./pages/Logistics";

export default function App() {
  return (
    <DashboardProvider>
      <BrowserRouter>
        <div className="app-layout">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/"                  element={<Navigate to="/analytics" replace />} />
              <Route path="/analytics"         element={<Analytics />} />
              <Route path="/products"          element={<Products />} />
              <Route path="/products/:id/edit" element={<Products />} />
              <Route path="/add-product"       element={<AddProduct />} />
              <Route path="/ecommerce"         element={<Ecommerce />} />
              <Route path="/logistics"         element={<Logistics />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </DashboardProvider>
  );
}
