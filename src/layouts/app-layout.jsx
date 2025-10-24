import { Outlet } from "react-router-dom";
import Header from "@/components/ui/header";

const Applayout = () => {
  return (
    <div>
      <div className="grid-background"></div>
      <main className="min-h-screen ml-10">
        <Header />
        <Outlet />
      </main>
      <div className="p-10 text-center bg-gray-800 mt-10">made by jay</div>
    </div>
  );
};

export default Applayout;
