import { Outlet } from "react-router";

import NavigationBar from "../components/NavigationBar";
import Footer from "../components/Footer";

function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <NavigationBar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default MainLayout;

// import { Outlet } from "react-router";

// import NavigationBar from "../components/NavigationBar";
// import Footer from "../components/Footer";
// import { lowPolyBg } from "../assets";

// function MainLayout() {
//   return (
//     <div
//       className="relative flex min-h-screen flex-col bg-cover bg-center bg-fixed"
//       style={{
//         backgroundImage: `url(${lowPolyBg})`,
//       }}
//     >
//       <div className="absolute inset-0 bg-white/50" />
//       <div className="relative flex min-h-screen flex-col">
//         <NavigationBar />
//         <main className="flex-1">
//           <Outlet />
//         </main>
//         <Footer />
//       </div>
//     </div>
//   );
// }

// export default MainLayout;
