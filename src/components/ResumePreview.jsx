import "../pages/ResumeBuilder.css";

export function stripHtml(html) {
  if (!html) return "";
  return html.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim();
}

export function normalizeResumeData(data = {}) {
  return {
    info:       data.info       ?? { name: "", jobTitle: "", email: "", phone: "", location: "", website: "", linkedin: "" },
    summary:    data.summary    ?? "",
    experience: data.experience ?? [],
    education:  data.education  ?? [],
    skills:     data.skills     ?? [],
    projects:   data.projects   ?? [],
    custom:     data.custom     ?? [],
  };
}

export default function ResumePreview({ resume, previewRef }) {
  const { info, summary, experience, education, skills, projects, custom } = resume;
  const contactItems = [info.email, info.phone, info.location, info.website, info.linkedin].filter(Boolean);

  return (
    <div className="resumeSheet" ref={previewRef} id="resumePreview">
      <div className="rpHead">
        <h1 className="rpName">{info.name || "Your Name"}</h1>
        {info.jobTitle && <div className="rpJobTitle">{info.jobTitle}</div>}
        {contactItems.length > 0 && (
          <div className="rpContact">
            {contactItems.map((item, i) => (
              <span key={i} className="rpContactItem">{item}</span>
            ))}
          </div>
        )}
      </div>

      {stripHtml(summary) && (
        <div className="rpSection">
          <div className="rpSectionTitle">Summary</div>
          <div className="rpRich" dangerouslySetInnerHTML={{ __html: summary }} />
        </div>
      )}

      {experience.length > 0 && (
        <div className="rpSection">
          <div className="rpSectionTitle">Work Experience</div>
          {experience.map(exp => (
            <div key={exp.id} className="rpEntry">
              <div className="rpEntryRow">
                <div>
                  <div className="rpEntryTitle">{exp.title || "Job Title"}</div>
                  <div className="rpEntryMeta">
                    {exp.company && <span>{exp.company}</span>}
                    {exp.location && <span>{exp.location}</span>}
                  </div>
                </div>
                {exp.startDate && (
                  <div className="rpEntryDate">{exp.startDate}{exp.endDate ? ` – ${exp.endDate}` : ""}</div>
                )}
              </div>
              {stripHtml(exp.description) && (
                <div className="rpRich" dangerouslySetInnerHTML={{ __html: exp.description }} />
              )}
            </div>
          ))}
        </div>
      )}

      {education.length > 0 && (
        <div className="rpSection">
          <div className="rpSectionTitle">Education</div>
          {education.map(edu => (
            <div key={edu.id} className="rpEntry">
              <div className="rpEntryRow">
                <div>
                  <div className="rpEntryTitle">{edu.school || "School Name"}</div>
                  <div className="rpEntryMeta">
                    {[edu.degree, edu.field].filter(Boolean).join(" in ")}
                    {edu.gpa ? ` · GPA ${edu.gpa}` : ""}
                  </div>
                </div>
                {edu.startDate && (
                  <div className="rpEntryDate">{edu.startDate}{edu.endDate ? ` – ${edu.endDate}` : ""}</div>
                )}
              </div>
              {stripHtml(edu.description) && (
                <div className="rpRich" dangerouslySetInnerHTML={{ __html: edu.description }} />
              )}
            </div>
          ))}
        </div>
      )}

      {skills.length > 0 && (
        <div className="rpSection">
          <div className="rpSectionTitle">Skills</div>
          <div className="rpSkills">
            {skills.map(sk => (
              sk.items && (
                <div key={sk.id} className="rpSkillRow">
                  {sk.category && <span className="rpSkillCat">{sk.category}:</span>}
                  <span className="rpSkillItems">{sk.items}</span>
                </div>
              )
            ))}
          </div>
        </div>
      )}

      {projects.length > 0 && (
        <div className="rpSection">
          <div className="rpSectionTitle">Projects</div>
          {projects.map(proj => (
            <div key={proj.id} className="rpEntry">
              <div className="rpEntryRow">
                <div className="rpEntryTitle">{proj.name || "Project Name"}</div>
                {proj.url && <div className="rpEntryDate rpProjUrl">{proj.url}</div>}
              </div>
              {stripHtml(proj.description) && (
                <div className="rpRich" dangerouslySetInnerHTML={{ __html: proj.description }} />
              )}
            </div>
          ))}
        </div>
      )}

      {custom.map(cs => (
        stripHtml(cs.content) && (
          <div key={cs.id} className="rpSection">
            <div className="rpSectionTitle">{cs.title || "Custom Section"}</div>
            <div className="rpRich" dangerouslySetInnerHTML={{ __html: cs.content }} />
          </div>
        )
      ))}
    </div>
  );
}
