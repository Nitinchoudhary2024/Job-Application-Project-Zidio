import Header from "../components/Header";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex flex-col items-center justify-center flex-grow p-8">
        <h1 className="text-4xl font-bold mb-4">Welcome to Job Platform</h1>
        <p className="mb-6">Your one-stop solution for job seekers and recruiters.</p>
        <div className="space-x-4">
          <Link to="/login" className="bg-blue-600 text-white px-4 py-2 rounded">Login</Link>
          <Link to="/register" className="bg-green-600 text-white px-4 py-2 rounded">Register</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Home;
