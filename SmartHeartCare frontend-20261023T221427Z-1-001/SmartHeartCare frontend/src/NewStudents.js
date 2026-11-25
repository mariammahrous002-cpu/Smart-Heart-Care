import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "./api";

function NewStudents() {
  const [patients, setPatients] = useState([]);

  const fetchPatients = () => {
    apiFetch("/api/Patients")
      .then(data => setPatients(data || []))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h1>Patients</h1>
      {patients.length === 0 && <p>No patients found.</p>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
        {patients.map(patient => (
          <div key={patient.id} style={{ border: "1px solid #ccc", padding: "15px", borderRadius: "10px", width: "250px" }}>
            <h3>{patient.name}</h3>
            <p>{patient.email}</p>
            <p>Blood type: {patient.bloodType || "Not set"}</p>
            <Link to={`/profile/${patient.id}`}>
              <button>Open Profile</button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default NewStudents;

