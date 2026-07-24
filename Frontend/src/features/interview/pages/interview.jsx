import React, { useState,useEffect } from "react";
import "../style/interview.scss";
import { useInterview } from "../hooks/useInterview";
import {useNavigate,useParams} from 'react-router-dom'



// ---------------- Navigation ----------------

const NAV_ITEMS = [
  {
    id: "technical",
    label: "Technical Questions",
  },
  {
    id: "behavioral",
    label: "Behavioral Questions",
  },
  {
    id: "roadmap",
    label: "Road Map",
  },
];

// ---------------- Question Card ----------------

const QuestionCard = ({ item, index }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="q-card">
      <div
        className="q-card__header"
        onClick={() => setOpen(!open)}
      >
        <span>Q{index + 1}</span>

        <p>{item.question}</p>
      </div>

      {open && (
        <div className="q-card__body">
          <h4>Intention</h4>
          <p>{item.intention}</p>

          <h4>Model Answer</h4>
          <p>{item.answer}</p>
        </div>
      )}
    </div>
  );
};

// ---------------- RoadMap ----------------

const RoadMapDay = ({ day }) => {
  return (
    <div className="roadmap-day">
      <h3>
        Day {day.day} - {day.focus}
      </h3>

      <ul>
        {day.tasks.map((task, index) => (
          <li key={index}>{task}</li>
        ))}
      </ul>
    </div>
  );
};


const Interview = () => {
  console.log("🔵 INTERVIEW COMPONENT RENDERED");
  const [activeNav, setActiveNav] = useState("technical");
  const {report,getReportById,loading,getResumePdf}=useInterview()



  const {interviewId} = useParams()

  useEffect(  () =>{
    if(interviewId){
      getReportById(interviewId)
    }
  },[interviewId])






      if(loading ||!report){
        return (
          <main className="loading-screen">
            <h1>Loading your interview Plan...</h1>
          </main>

        )
      }
      console.log(report)

        const scoreColor =
    report.matchScore >= 80
      ? "score--high"
      : report.matchScore >= 60
      ? "score--mid"
      : "score--low";

console.log("INTERVIEW COMPONENT RENDERED");  

  return (
    <div className="interview-page">
      <div className="interview-layout">

        {/* Left Sidebar */}
        <nav className="interview-nav">

          <div className="nav-content">

            <p className="interview-nav__label">
              Sections
            </p>

            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                className={`interview-nav__item ${
                  activeNav === item.id
                    ? "interview-nav__item--active"
                    : ""
                }`}
                onClick={() => setActiveNav(item.id)}
              >
                {item.label}
              </button>
            ))}

          </div>

          <button
          onClick={() =>{getResumePdf(interviewId)}}
           className="button primary-button">
            Download Resume
          </button>

        </nav>

        <div className="interview-divider" />

        {/* Center */}
        <main className="interview-content">

          {activeNav === "technical" && (
            <section>

              <div className="content-header">
                <h2>Technical Questions</h2>

                <span className="content-header__count">
                  {report.technicalQuestions.length} Questions
                </span>
              </div>

              <div className="q-list">
                {report.technicalQuestions.map((q, index) => (
                  <QuestionCard
                    key={index}
                    item={q}
                    index={index}
                  />
                ))}
              </div>

            </section>
          )}

          {activeNav === "behavioral" && (
            <section>

              <div className="content-header">
                <h2>Behavioral Questions</h2>

                <span className="content-header__count">
                  {report.behavioralQuestions.length} Questions
                </span>
              </div>

              <div className="q-list">
                {report.behavioralQuestions.map((q, index) => (
                  <QuestionCard
                    key={index}
                    item={q}
                    index={index}
                  />
                ))}
              </div>

            </section>
          )}

          {activeNav === "roadmap" && (
            <section>

              <div className="content-header">
                <h2>Preparation Road Map</h2>

                <span className="content-header__count">
                  {report.preparationPlan.length} Days
                </span>
              </div>

              <div className="roadmap-list">
                {report.preparationPlan.map((day) => (
                  <RoadMapDay
                    key={day.day}
                    day={day}
                  />
                ))}
              </div>

            </section>
          )}

        </main>

        <div className="interview-divider" />

        {/* Right Sidebar */}

        <aside className="interview-sidebar">

          <div className="match-score">

            <p className="match-score__label">
              Match Score
            </p>

            <div className={`match-score__ring ${scoreColor}`}>
              <span className="match-score__value">
                {report.matchScore}
              </span>

              <span className="match-score__pct">%</span>
            </div>

          </div>

          <div className="sidebar-divider" />

          <div className="skill-gaps">

            <p className="skill-gaps__label">
              Skill Gaps
            </p>

            <div className="skill-gaps__list">

              {report.skillGaps.map((gap, index) => (
                <span
                  key={index}
                  className={`skill-tag skill-tag--${gap.severity}`}
                >
                  {gap.skill}
                </span>
              ))}

            </div>

          </div>

        </aside>

      </div>
    </div>
  );
};

export default Interview;

