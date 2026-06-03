import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CreateBlog from "./pages/CreateBlog";
import ProtectedRoute from "./routes/ProtectedRoute";
import BlogDetails from "./pages/BlogDetails";
import EditBlog from "./pages/EditBlog";
import BlogsPage from "./pages/BlogsPage";
import FeaturedPage from "./pages/Featuredpage";
import ContactPage from "./pages/ContactPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/CreateBlog" element={<CreateBlog />} />
      <Route path="/blogs/:slug" element={<BlogDetails />} />
      <Route path="/edit-blog/:id" element={<EditBlog />} />
      <Route path="/blogs" element={<BlogsPage />} />
      <Route path="/featured" element={<FeaturedPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
