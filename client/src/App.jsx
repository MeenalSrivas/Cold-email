
import { useState } from "react";
import "./App.css";
import AuthModal from "./components/AuthModal";

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [resume, setResume] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showErrors, setShowErrors] = useState(false);

  // AUTHENTICATION STATES
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(localStorage.getItem("token"))
  );

  const [showAuthModal, setShowAuthModal] = useState(
    () => !localStorage.getItem("token")
  );

  const [authMode, setAuthMode] = useState("signup");

  const [formData, setFormData] = useState({
    // Professional background
    university: "",
    degree: "",
    previousCompanies: "",
    currentCompany: "",
    currentRole: "",
    experience: "",
    technicalSkills: "",
    projects: "",

    // Career preferences
    interestedRoles: "",
    preferredTechStack: "",
    industries: "",
    startupStages: "",
    preferredLocations: "",
  });

  // Called after successful signup/login
  function handleAuthenticated(user) {
    setIsAuthenticated(true);
    setShowAuthModal(false);

    console.log("Authenticated user:", user);
  }

  // Validate professional background fields
  const validateProfessionalBackground = () => {
    const requiredFields = [
      "university",
      "degree",
      "previousCompanies",
      "currentCompany",
      "currentRole",
      "experience",
      "technicalSkills",
    ];

    const newErrors = {};

    requiredFields.forEach((field) => {
      if (!formData[field]?.trim()) {
        newErrors[field] = "This field is required";
      }
    });

    setErrors(newErrors);
    setShowErrors(true);

    return Object.keys(newErrors).length === 0;
  };

  // Validate career preferences
  const validateCareerPreferences = () => {
    const requiredFields = [
      "interestedRoles",
      "preferredTechStack",
      "industries",
      "startupStages",
      "preferredLocations",
    ];

    const newErrors = {};

    requiredFields.forEach((field) => {
      if (!formData[field]?.trim()) {
        newErrors[field] = "This field is required";
      }
    });

    setErrors(newErrors);
    setShowErrors(true);

    return Object.keys(newErrors).length === 0;
  };

  // Handle form field changes
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setErrors((previousErrors) => ({
      ...previousErrors,
      [name]: "",
    }));
  }

  // Resume upload and parsing
  const handleResumeChange = async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (file.type !== "application/pdf") {
      alert("Please upload a PDF file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("File size should not exceed 5MB.");
      event.target.value = "";
      return;
    }

    setResume(file);
    setIsUploading(true);

    const uploadData = new FormData();
    uploadData.append("resume", file);

    try {
      const response = await fetch(
        "http://localhost:5000/api/resume/parse",
        {
          method: "POST",
          body: uploadData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Resume parsing failed.");
      }

      const profile = data.structuredProfile;

      setFormData((previousData) => ({
        ...previousData,

        university: profile.education?.[0] || "",
        degree: profile.education?.[1] || "",

        previousCompanies:
          profile.previousCompanies?.join(", ") || "",

        currentCompany: profile.currentCompany || "",
        currentRole: profile.currentRole || "",
        experience: "",

        technicalSkills:
          profile.technicalSkills?.join(", ") || "",

        projects:
          profile.projects
            ?.map((project) => {
              return `${project.name} | ${project.technologies.join(", ")}
${project.description.join(" ")}`;
            })
            .join("\n\n") || "",
      }));

      setErrors({});
      setShowErrors(false);

      alert("Resume uploaded and form prefilled successfully!");
    } catch (error) {
      console.error("Resume upload error:", error);
      alert(error.message || "Could not process your resume.");
    } finally {
      setIsUploading(false);
    }
  };

  // Continue to career preferences
  const handleContinue = (event) => {
    event.preventDefault();

    // Authentication check
    if (!isAuthenticated) {
      setAuthMode("signup");
      setShowAuthModal(true);
      return;
    }

    const isValid = validateProfessionalBackground();

    if (!isValid) return;

    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Go back to professional background
  function handleBack() {
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Submit onboarding details
  const handleSubmit = async (event) => {
    event.preventDefault();

    // Authentication check
    if (!isAuthenticated) {
      setAuthMode("signup");
      setShowAuthModal(true);
      return;
    }

    // Validate career preferences
    const isValid = validateCareerPreferences();

    if (!isValid) return;

    // Convert comma-separated strings into arrays
    const toArray = (value) => {
      return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    };

    // Prepare data according to MongoDB schema
    const profileData = {
      professionalBackground: {
        education: [
          formData.university,
          formData.degree,
        ].filter(Boolean),

        previousCompanies: toArray(formData.previousCompanies),

        currentCompany: formData.currentCompany,
        currentRole: formData.currentRole,
        workExperience: formData.experience,

        technicalSkills: toArray(formData.technicalSkills),

        projects: formData.projects
          .split(/\n\s*\n/)
          .map((project) => project.trim())
          .filter(Boolean),
      },

      careerPreferences: {
        interestedRoles: toArray(formData.interestedRoles),
        preferredTechStack: toArray(formData.preferredTechStack),
        industries: toArray(formData.industries),
        startupStages: toArray(formData.startupStages),
        preferredLocations: toArray(formData.preferredLocations),
      },
    };

    try {
      setIsSaving(true);

      const response = await fetch(
        "http://localhost:5000/api/profiles",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",

            // Send JWT token to backend
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify(profileData),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save profile.");
      }

      console.log("Saved profile:", data.profile);

      alert("Your profile has been saved successfully!");

    } catch (error) {
      console.error("Profile submission error:", error);

      alert(error.message || "Something went wrong.");

    } finally {
      setIsSaving(false);
    }
  };

  // Reusable required-field error display
  const renderError = (field) => {
    if (!showErrors || !errors[field]) return null;

    return <p className="error-message">{errors[field]}</p>;
  };

  return (
    <div className="app">
      <header className="navbar">
        <a href="/" className="logo">
          Coldmail<span>.</span>
        </a>

        <div className="nav-right">
          <span>Already have an account?</span>

          <button
            type="button"
            className="login-link"
            onClick={() => {
              setAuthMode("login");
              setShowAuthModal(true);
            }}
          >
            Log in
          </button>
        </div>
      </header>

      <main className="onboarding-container">
        {/* INTRO SECTION */}

        <section className="intro-section">
          <div className="eyebrow">
            <span className="eyebrow-dot"></span>
            YOUR CAREER JOURNEY STARTS HERE
          </div>

          <h1>
            {currentStep === 1 ? (
              <>
                Let's get to know
                <span> your journey.</span>
              </>
            ) : (
              <>
                Where do you
                <span> want to go?</span>
              </>
            )}
          </h1>

          <p className="intro-description">
            {currentStep === 1
              ? "Tell us what you've done so far. We'll use your background to find relevant startups and people who can help you move forward."
              : "Tell us what you're looking for next. We'll use your preferences to find startups and people aligned with your career goals."}
          </p>

          <div className="privacy-note">
            <span className="privacy-icon">✦</span>
            <p>
              Your information stays private and is used only to
              personalise your recommendations.
            </p>
          </div>
        </section>

        {/* FORM SECTION */}

        <section className="form-section">
          <div className="step-indicator">
            Step {currentStep}/2
          </div>

          {currentStep === 1 ? (
            <>
              <div className="form-heading">
                <span className="section-label">
                  PROFESSIONAL BACKGROUND
                </span>

                <h2>What have you done so far?</h2>

                <p>
                  Add your experience so we can understand where
                  you're coming from.{" "}
                  <span className="required-star">*</span>
                </p>
              </div>

              {/* RESUME UPLOAD */}

              <div className="resume-upload">
                <label htmlFor="resume-upload" className="upload-area">
                  <span className="upload-icon">↑</span>

                  <strong>
                    {isUploading
                      ? "Processing resume..."
                      : "Upload your resume"}
                  </strong>

                  <span>PDF format · Maximum 5 MB</span>

                  <input
                    id="resume-upload"
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleResumeChange}
                    disabled={isUploading}
                  />
                </label>

                {resume && (
                  <div className="file-info">
                    <span>📄 {resume.name}</span>

                    <button
                      type="button"
                      onClick={() => {
                        setResume(null);
                      }}
                      className="remove-file"
                      disabled={isUploading}
                    >
                      Remove
                    </button>
                  </div>
                )}

                <p className="upload-hint">
                  Optional: Upload your resume or enter your details
                  manually below. You can edit all information before
                  submitting.
                </p>
              </div>

              <form onSubmit={handleContinue} noValidate>
                {/* GENERAL VALIDATION MESSAGE */}

                {showErrors && Object.keys(errors).length > 0 && (
                  <div className="form-error-banner">
                    Please fill in all required fields before continuing.
                  </div>
                )}

                {/* EDUCATION */}

                <div className="form-divider">
                  <span>EDUCATION</span>
                </div>

                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="university">
                      University / Institution{" "}
                      <span className="required-star">*</span>
                    </label>

                    <input
                      id="university"
                      name="university"
                      placeholder="e.g. Delhi University"
                      value={formData.university}
                      onChange={handleChange}
                      required
                      className={
                        showErrors && errors.university
                          ? "input-error"
                          : ""
                      }
                    />

                    {renderError("university")}
                  </div>

                  <div className="form-field">
                    <label htmlFor="degree">
                      Degree <span className="required-star">*</span>
                    </label>

                    <input
                      id="degree"
                      name="degree"
                      placeholder="e.g. B.Sc. Computer Science"
                      value={formData.degree}
                      onChange={handleChange}
                      required
                      className={
                        showErrors && errors.degree
                          ? "input-error"
                          : ""
                      }
                    />

                    {renderError("degree")}
                  </div>
                </div>

                {/* WORK EXPERIENCE */}

                <div className="form-divider">
                  <span>WORK EXPERIENCE</span>
                </div>

                <div className="form-field">
                  <label htmlFor="currentCompany">
                    Current company{" "}
                    <span className="required-star">*</span>
                  </label>

                  <input
                    id="currentCompany"
                    name="currentCompany"
                    placeholder="Where do you currently work?"
                    value={formData.currentCompany}
                    onChange={handleChange}
                    required
                    className={
                      showErrors && errors.currentCompany
                        ? "input-error"
                        : ""
                    }
                  />

                  {renderError("currentCompany")}
                </div>

                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="currentRole">
                      Current role{" "}
                      <span className="required-star">*</span>
                    </label>

                    <input
                      id="currentRole"
                      name="currentRole"
                      placeholder="e.g. Frontend Developer"
                      value={formData.currentRole}
                      onChange={handleChange}
                      required
                      className={
                        showErrors && errors.currentRole
                          ? "input-error"
                          : ""
                      }
                    />

                    {renderError("currentRole")}
                  </div>

                  <div className="form-field">
                    <label htmlFor="experience">
                      Total work experience{" "}
                      <span className="required-star">*</span>
                    </label>

                    <select
                      id="experience"
                      name="experience"
                      value={formData.experience}
                      onChange={handleChange}
                      required
                      className={
                        showErrors && errors.experience
                          ? "input-error"
                          : ""
                      }
                    >
                      <option value="">Select experience</option>
                      <option value="Fresher">Fresher</option>
                      <option value="Less than 1 year">
                        Less than 1 year
                      </option>
                      <option value="1-2 years">1-2 years</option>
                      <option value="2-4 years">2-4 years</option>
                      <option value="4-6 years">4-6 years</option>
                      <option value="6+ years">6+ years</option>
                    </select>

                    {renderError("experience")}
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="previousCompanies">
                    Previous companies{" "}
                    <span className="required-star">*</span>
                  </label>

                  <input
                    id="previousCompanies"
                    name="previousCompanies"
                    placeholder="e.g. Company A, Company B"
                    value={formData.previousCompanies}
                    onChange={handleChange}
                    required
                    className={
                      showErrors && errors.previousCompanies
                        ? "input-error"
                        : ""
                    }
                  />

                  {renderError("previousCompanies")}

                  <small>
                    Separate multiple companies with commas.
                  </small>
                </div>

                {/* SKILLS AND PROJECTS */}

                <div className="form-divider">
                  <span>SKILLS & PROJECTS</span>
                </div>

                <div className="form-field">
                  <label htmlFor="technicalSkills">
                    Technical skills{" "}
                    <span className="required-star">*</span>
                  </label>

                  <textarea
                    id="technicalSkills"
                    name="technicalSkills"
                    rows="3"
                    placeholder="e.g. React, JavaScript, Node.js, MongoDB"
                    value={formData.technicalSkills}
                    onChange={handleChange}
                    required
                    className={
                      showErrors && errors.technicalSkills
                        ? "input-error"
                        : ""
                    }
                  />

                  {renderError("technicalSkills")}

                  <small>
                    Separate multiple skills with commas.
                  </small>
                </div>

                <div className="form-field">
                  <label htmlFor="projects">Projects</label>

                  <textarea
                    id="projects"
                    name="projects"
                    rows="4"
                    placeholder="Add your project names, descriptions and technologies..."
                    value={formData.projects}
                    onChange={handleChange}
                  />
                </div>

                <button
                  type="submit"
                  className="continue-button"
                  disabled={isUploading}
                >
                  Continue to career preferences
                  <span>→</span>
                </button>

                <p className="form-footer">
                  You can always edit your information later.
                </p>
              </form>
            </>
          ) : (
            <>
              <div className="form-heading">
                <span className="section-label">
                  CAREER PREFERENCES
                </span>

                <h2>What are you looking for next?</h2>

                <p>
                  Tell us about your goals so we can find relevant
                  startups and people for you.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                {/* GENERAL VALIDATION MESSAGE */}

                {showErrors && Object.keys(errors).length > 0 && (
                  <div className="form-error-banner">
                    Please fill in all required fields before continuing.
                  </div>
                )}

                {/* ROLE PREFERENCES */}

                <div className="form-divider">
                  <span>ROLE PREFERENCES</span>
                </div>

                <div className="form-field">
                  <label htmlFor="interestedRoles">
                    Interested roles <span className="required-star">*</span>
                  </label>

                  <textarea
                    id="interestedRoles"
                    name="interestedRoles"
                    rows="2"
                    placeholder="e.g. Backend Developer, Full Stack Developer"
                    value={formData.interestedRoles}
                    onChange={handleChange}
                  />

                  <small>
                    You can mention multiple roles, separated by commas.
                  </small>
                </div>

                <div className="form-field">
                  <label htmlFor="preferredTechStack">
                    Preferred tech stack <span className="required-star">*</span>
                  </label>

                  <textarea
                    id="preferredTechStack"
                    name="preferredTechStack"
                    rows="2"
                    placeholder="e.g. Node.js, Express, MongoDB, PostgreSQL"
                    value={formData.preferredTechStack}
                    onChange={handleChange}
                  />

                  <small>
                    Mention technologies you want to work with.
                  </small>
                </div>

                {/* STARTUP PREFERENCES */}

                <div className="form-divider">
                  <span>STARTUP PREFERENCES</span>
                </div>

                <div className="form-field">
                  <label htmlFor="industries">
                    Industries you're interested in{" "}
                    <span className="required-star">*</span>
                  </label>

                  <textarea
                    id="industries"
                    name="industries"
                    rows="2"
                    placeholder="e.g. SaaS, Fintech, AI, E-commerce"
                    value={formData.industries}
                    onChange={handleChange}
                  />

                  <small>
                    You can mention multiple industries.
                  </small>
                </div>

                <div className="form-field">
                  <label htmlFor="startupStages">
                    Preferred startup stages{" "}
                    <span className="required-star">*</span>
                  </label>

                  <input
                    id="startupStages"
                    name="startupStages"
                    placeholder="e.g. Seed, Series A, Series B"
                    value={formData.startupStages}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="preferredLocations">
                    Preferred locations{" "}
                    <span className="required-star">*</span>
                  </label>

                  <input
                    id="preferredLocations"
                    name="preferredLocations"
                    placeholder="e.g. Bengaluru, Delhi NCR, Remote"
                    value={formData.preferredLocations}
                    onChange={handleChange}
                  />

                  <small>
                    Mention cities or remote work preferences.
                  </small>
                </div>

                {/* NAVIGATION */}

                <div className="navigation-buttons">
                  <button
                    type="button"
                    className="back-button"
                    onClick={handleBack}
                  >
                    <span>←</span>
                    Back
                  </button>

                  <button
                    type="submit"
                    className="continue-button"
                    disabled={isSaving}
                  >
                    {isSaving
                      ? "Saving your profile..."
                      : "Complete onboarding"}
                    {!isSaving && <span>→</span>}
                  </button>
                </div>

                <p className="form-footer">
                  You can always edit your information later.
                </p>
              </form>
            </>
          )}
        </section>
      </main>

      {/* AUTHENTICATION MODAL */}

      {showAuthModal && (
        <AuthModal
          initialMode={authMode}
          onClose={() => setShowAuthModal(false)}
          onAuthenticated={handleAuthenticated}
        />
      )}
    </div>
  );
}

export default App;
