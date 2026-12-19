// import {RouterProvider} from "react-router-dom";
// import {router} from "./app.routes.jsx";
// import { AuthProvider } from "./features/auth/auth.context.jsx";  
// import { InterviewProvider } from "./features/interview/interview.context.jsx";




// function App() {


//   return (
//     <AuthProvider>

//       <interviewProvider>
//       <RouterProvider router={router} />
//       </interviewProvider>

//     </AuthProvider>
//   )
// }

// export default App


import { RouterProvider } from "react-router-dom";
import { router } from "./app.routes.jsx";
import { AuthProvider } from "./features/auth/auth.context.jsx";
import { InterviewProvider } from "./features/interview/interview.context.jsx";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAuth } from "./features/auth/hooks/useAuth.js";

function Workspace() {
  const [client] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 60000, retry: false, refetchOnWindowFocus: false } },
  }));
  return (
    <QueryClientProvider client={client}>
      <InterviewProvider>
        <RouterProvider router={router} />
      </InterviewProvider>
    </QueryClientProvider>
  );
}

function SessionWorkspace() {
  const { user } = useAuth();
  return <Workspace key={user?.id ?? 'guest'} />;
}

function App() {
  return (
    <AuthProvider>
      <SessionWorkspace />
    </AuthProvider>
  );
}

export default App;
