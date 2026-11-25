import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { apiFetch } from "./api";

function Profile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
 
  useEffect(() => {
    apiFetch(id ? `/api/Patients/${id}` : "/api/Patients/me")
      .then(setPatient)
      .catch((err) => console.error(err));
  }, [id]);

  if (!patient) return <p>Loading...</p>;

  
  const pageStyle = {
    minHeight: "100vh",
    padding: "40px 20px",
    backgroundColor: "#FEEE91",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    fontFamily: "Arial, sans-serif",
  };

  const cardStyle = {
    backgroundColor: "#FFA239",
    padding: "30px 25px",
    borderRadius: "20px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
    width: "100%",
    maxWidth: "500px",
    color: "#ffffff",
  };

  const titleStyle = {
    marginTop: 0,
    marginBottom: "15px",
    fontSize: "28px",
    textAlign: "center",
  };

  const pStyle = {
    fontSize: "16px",
    margin: "10px 0",
  };

  const ulStyle = {
    listStyleType: "none",
    padding: 0,
    margin: "10px 0 0 0",
  };

  const liStyle = {
    backgroundColor: "rgba(255,255,255,0.2)",
    padding: "8px 12px",
    borderRadius: "10px",
    marginBottom: "8px",
  };

  const buttonStyle = {
    display: "block",
    margin: "30px auto 0 auto",
    padding: "10px 20px",
    fontSize: "16px",
    backgroundColor: "#ffffff",
    color: "#FFA239",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "bold",
    transition: "all 0.3s ease",
  };

  const buttonHover = (e) => {
    e.target.style.backgroundColor = "#ffd27f";
    e.target.style.transform = "translateY(-2px)";
  };

  const buttonLeave = (e) => {
    e.target.style.backgroundColor = "#ffffff";
    e.target.style.transform = "translateY(0)";
  };

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <h1 style={titleStyle}>{patient.name}'s Profile</h1>

        <p style={pStyle}>
          <strong>Email:</strong> {patient.email}
        </p>
        <p style={pStyle}><strong>Phone:</strong> {patient.phone || "Not set"}</p>
        <p style={pStyle}><strong>Blood type:</strong> {patient.bloodType || "Not set"}</p>
        <ul style={ulStyle}>
          <li style={liStyle}>Birth date: {patient.birthDate ? new Date(patient.birthDate).toLocaleDateString() : "Not set"}</li>
        </ul>

        <button
          style={buttonStyle}
          onClick={() => navigate("/")}
          onMouseEnter={buttonHover}
          onMouseLeave={buttonLeave}
        >
          ⬅️ Back to Dashboard
        </button>
      </div>
    </div>
  );
}

export default Profile;


