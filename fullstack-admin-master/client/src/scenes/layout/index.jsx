import React, { useState } from "react";
import { Box, useMediaQuery } from "@mui/material";
import { Outlet } from "react-router-dom";
import ModuleNavigation from "components/ModuleNavigation";
import Navbar from "components/Navbar";
import Sidebar from "components/Sidebar";

const Layout = ({ user }) => {
  const isNonMobile = useMediaQuery("(min-width: 600px)");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <Box
      display={isNonMobile ? "flex" : "block"}
      width="100%"
      minHeight="100vh"
      bgcolor="background.default"
    >
      <Sidebar
        user={user || {}}
        isNonMobile={isNonMobile}
        drawerWidth="320px"
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
      />
      <Box flexGrow={1} minWidth={0}>
        <Navbar
          user={user || {}}
          setIsSidebarOpen={setIsSidebarOpen}
        />
        <ModuleNavigation user={user || {}} />
        <Box pb={4}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default Layout;
