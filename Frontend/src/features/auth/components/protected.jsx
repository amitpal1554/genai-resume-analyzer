import {useAuth} from "../hooks/useAuth.js";
import {Navigate} from "react-router-dom";
import WorkspacePreview from "../../dashboard/components/WorkspacePreview";

const Protected = ({children}) => {
    const {loading,user}=useAuth();






    if (loading) {
        return <WorkspacePreview />;
      }

    if(!user){ 
        return <Navigate to="/login" replace />;
    }

    return children;
}   
    

export default Protected;
