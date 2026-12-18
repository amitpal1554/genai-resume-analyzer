import {createContext,useRef,useState} from "react";


export const InterviewContext=createContext()


export const InterviewProvider=({children}) =>{
    const [loading,setLoading]=useState(false)
    const [generating,setGenerating]=useState(false)
    const generationLock=useRef(false)
    const [reports,setReports]=useState([])

    return (
        <InterviewContext.Provider value={{loading,setLoading,generating,setGenerating,generationLock,reports,setReports}}>
            {children}

        </InterviewContext.Provider>
    )
}

